'use strict';

const { prisma } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const { buildPairKey } = require('../utils/match');

// Reasons that imply immediate real-world risk get escalated straight to
// HIGH regardless of report volume — everything else starts LOW/MEDIUM and
// severity climbs with repeat reports against the same person, matching the
// moderation queue shown in admin: AdminPanel.js.
const HIGH_RISK_REASONS = new Set(['asking_for_money', 'underage_suspected', 'offline_scam', 'harassment']);

function initialSeverity(reason) {
  if (HIGH_RISK_REASONS.has(reason)) return 'HIGH';
  if (reason === 'fake_profile' || reason === 'inappropriate_photos') return 'MEDIUM';
  return 'LOW';
}

async function fileReport({ reporterId, reportedUserId, reason, details, evidenceBlobPathnames }) {
  if (String(reporterId) === String(reportedUserId)) {
    throw new ApiError(400, "You can't report yourself", { code: 'SELF_REPORT' });
  }
  const target = await prisma.user.findUnique({ where: { id: reportedUserId }, select: { id: true } });
  if (!target) throw new ApiError(404, 'User not found', { code: 'USER_NOT_FOUND' });

  let report = await prisma.report.create({
    data: {
      reporterId,
      reportedUserId,
      reason,
      details,
      evidenceBlobPathnames: evidenceBlobPathnames || [],
      severity: initialSeverity(reason),
    },
  });

  // Repeat offenders (3+ non-dismissed reports, this one included) get
  // bumped, mirroring the "3 reports" language of the moderation queue.
  const priorCount = await prisma.report.count({ where: { reportedUserId, status: { not: 'dismissed' } } });
  if (priorCount >= 3 && report.severity !== 'HIGH') {
    report = await prisma.report.update({ where: { id: report.id }, data: { severity: 'HIGH' } });
  }
  return report;
}

async function blockUser(blockerId, blockedUserId, reason) {
  if (String(blockerId) === String(blockedUserId)) {
    throw new ApiError(400, "You can't block yourself", { code: 'SELF_BLOCK' });
  }
  const target = await prisma.user.findUnique({ where: { id: blockedUserId }, select: { id: true } });
  if (!target) throw new ApiError(404, 'User not found', { code: 'USER_NOT_FOUND' });

  await prisma.$transaction([
    prisma.safetyBlock.upsert({
      where: { blockerId_blockedUserId: { blockerId, blockedUserId } },
      update: { reason },
      create: { blockerId, blockedUserId, reason },
    }),
    // Blocking also ends any active match between the two, same as unmatch.
    prisma.match.updateMany({
      where: { pairKey: buildPairKey(blockerId, blockedUserId), status: 'active' },
      data: { status: 'blocked', unmatchedById: blockerId },
    }),
  ]);
}

async function unblockUser(blockerId, blockedUserId) {
  await prisma.safetyBlock.deleteMany({ where: { blockerId, blockedUserId } });
}

async function listMyBlocks(blockerId) {
  return prisma.safetyBlock.findMany({
    where: { blockerId },
    orderBy: { createdAt: 'desc' },
    include: { blockedUser: { select: { id: true, name: true } } },
  });
}

module.exports = { fileReport, blockUser, unblockUser, listMyBlocks };
