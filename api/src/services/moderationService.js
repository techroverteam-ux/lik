'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/db');
const mediaService = require('../services/mediaService');
const { ApiError } = require('../utils/apiResponse');
const { env } = require('../config');

/** Admin tokens are signed with the admin-only audience
 * (`${JWT_AUDIENCE}-admin`) so a regular user access token can never pass
 * requireAdmin() — see middleware/adminAuth.js, which checks this exact
 * audience. */
function signAdminAccessToken(adminId) {
  return jwt.sign({ sub: String(adminId) }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL,
    issuer: env.JWT_ISSUER,
    audience: `${env.JWT_AUDIENCE}-admin`,
  });
}

async function adminLogin(email, password) {
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.toLowerCase() },
    omit: { passwordHash: false },
  });
  // Compare against a dummy hash when the email is unknown so response time
  // doesn't reveal which admin emails exist.
  const hash = admin?.passwordHash || '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.WXu5Ii9H7nYQ0VZlU6/eD5rXcO1K';
  const passwordOk = await bcrypt.compare(password, hash);
  if (!admin || !admin.active || !passwordOk) {
    throw new ApiError(401, 'Invalid credentials', { code: 'INVALID_CREDENTIALS' });
  }
  await prisma.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  const accessToken = signAdminAccessToken(admin.id);
  return { accessToken, admin: { id: admin.id, name: admin.name, role: admin.role } };
}

const SEVERITY_WEIGHT = { HIGH: 3, MEDIUM: 2, LOW: 1 };

/** HIGH first, oldest-first within a severity — mirrors admin: AdminPanel.js.
 * (Severity is text, so it's ranked in JS rather than by ORDER BY.) */
async function getQueue({ status = 'open', limit = 30 } = {}) {
  const take = Math.min(Math.max(Number(limit) || 30, 1), 100);
  const reports = await prisma.report.findMany({
    where: { status },
    orderBy: { createdAt: 'asc' },
    take: 500,
    include: {
      reportedUser: { select: { id: true, name: true, area: true, status: true } },
      reporter: { select: { id: true, name: true } },
    },
  });
  return reports
    .sort((a, b) => SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity] || a.createdAt - b.createdAt)
    .slice(0, take)
    .map((r) => ({
      id: r.id,
      reportedUser: r.reportedUser,
      reporter: r.reporter,
      reason: r.reason,
      severity: r.severity,
      note: r.details,
      createdAt: r.createdAt,
    }));
}

async function actionReport(adminId, reportId, { action, note }) {
  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) throw new ApiError(404, 'Report not found');

  const ops = [];
  if (action === 'ban') {
    ops.push(prisma.user.update({ where: { id: report.reportedUserId }, data: { status: 'banned' } }));
    // A ban should take effect now, not when the access token next expires.
    ops.push(
      prisma.refreshToken.updateMany({
        where: { userId: report.reportedUserId, revoked: false },
        data: { revoked: true, revokedAt: new Date() },
      }),
    );
  } else if (action === 'shadow_ban') {
    ops.push(prisma.user.update({ where: { id: report.reportedUserId }, data: { status: 'shadow_banned' } }));
  }
  // 'warn' is recorded on the report itself.
  ops.push(
    prisma.report.update({
      where: { id: reportId },
      data: {
        status: action === 'dismiss' ? 'dismissed' : 'actioned',
        reviewedById: adminId,
        reviewedAt: new Date(),
        resolutionNote: note,
      },
    }),
  );
  const results = await prisma.$transaction(ops);
  return results[results.length - 1];
}

/** Admins reviewing selfie/ID verification need a freshly signed, short-
 * lived URL — the underlying blob is private and never has a bare public
 * URL (see mediaService.presignPrivateRead). */
async function getVerificationDocs(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      selfieStatus: true,
      selfieBlobPathname: true,
      idStatus: true,
      idDocumentType: true,
      idDocumentBlobPathname: true,
    },
  });
  if (!user) throw new ApiError(404, 'User not found');

  const [selfieUrl, docUrl] = await Promise.all([
    user.selfieBlobPathname ? mediaService.presignPrivateRead(user.selfieBlobPathname) : null,
    user.idDocumentBlobPathname ? mediaService.presignPrivateRead(user.idDocumentBlobPathname) : null,
  ]);

  return {
    name: user.name,
    selfieCheck: { status: user.selfieStatus, url: selfieUrl },
    idCheck: { status: user.idStatus, documentType: user.idDocumentType, url: docUrl },
  };
}

/** Records a moderator's selfie/ID decision. A user is `verified` only when
 * both checks are approved — whichever one is approved second flips it.
 * Rejecting either one clears it again. */
async function decideVerification(userId, { kind, approve }) {
  const status = approve ? 'verified' : 'rejected';
  const field = kind === 'selfie' ? 'selfieStatus' : 'idStatus';
  const user = await prisma.user.update({
    where: { id: userId },
    data: { [field]: status, [kind === 'selfie' ? 'selfieCheckedAt' : 'idCheckedAt']: new Date() },
    select: { selfieStatus: true, idStatus: true },
  });
  const bothVerified = user.selfieStatus === 'verified' && user.idStatus === 'verified';
  await prisma.user.update({ where: { id: userId }, data: { verified: bothVerified } });
  return { selfieStatus: user.selfieStatus, idStatus: user.idStatus, verified: bothVerified };
}

module.exports = { adminLogin, getQueue, actionReport, getVerificationDocs, decideVerification };
