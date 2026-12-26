'use strict';

const { prisma } = require('../config/db');
const { ok } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiResponse');
const { toPublicProfile, toSelfProfile, PROFILE_INCLUDE } = require('../services/profileService');
const authService = require('../services/authService');

async function getMe(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.userId }, include: PROFILE_INCLUDE });
  if (!user) throw new ApiError(404, 'User not found');
  return ok(res, { user: toSelfProfile(user) });
}

async function updateBio(req, res) {
  const user = await prisma.user.update({ where: { id: req.userId }, data: { bio: req.body.bio }, select: { bio: true } });
  return ok(res, { bio: user.bio });
}

async function registerFcmToken(req, res) {
  const { token } = req.body;
  // Postgres-side "add to set": append only when not already present.
  await prisma.$executeRaw`
    UPDATE "users" SET "fcmTokens" = array_append("fcmTokens", ${token})
    WHERE "id" = ${req.userId} AND NOT (${token} = ANY("fcmTokens"))`;
  return ok(res, { message: 'Registered' });
}

async function removeFcmToken(req, res) {
  const { token } = req.body;
  await prisma.$executeRaw`
    UPDATE "users" SET "fcmTokens" = array_remove("fcmTokens", ${token}) WHERE "id" = ${req.userId}`;
  return ok(res, { message: 'Removed' });
}

async function getPublicProfile(req, res) {
  const { userId } = req.params;
  const blocked = await prisma.safetyBlock.findFirst({
    where: {
      OR: [
        { blockerId: req.userId, blockedUserId: userId },
        { blockerId: userId, blockedUserId: req.userId },
      ],
    },
    select: { id: true },
  });
  if (blocked) throw new ApiError(404, 'Profile not available');

  const user = await prisma.user.findFirst({ where: { id: userId, status: 'active' }, include: PROFILE_INCLUDE });
  if (!user) throw new ApiError(404, 'Profile not found');
  return ok(res, { profile: toPublicProfile(user) });
}

async function heartbeat(req, res) {
  await prisma.user.update({ where: { id: req.userId }, data: { lastActiveAt: new Date() }, select: { id: true } });
  return ok(res, { message: 'ok' });
}

/** Soft-delete: keeps records for legal/reporting retention windows but the
 * account stops appearing anywhere, can't log in, and is scrubbed from
 * discovery immediately. */
async function deleteMyAccount(req, res) {
  await prisma.user.update({
    where: { id: req.userId },
    data: { status: 'deleted', deletedAt: new Date(), fcmTokens: [] },
    select: { id: true },
  });
  await authService.revokeAllForUser(req.userId);
  return ok(res, { message: 'Account deleted' });
}

module.exports = { getMe, updateBio, registerFcmToken, removeFcmToken, getPublicProfile, heartbeat, deleteMyAccount };
