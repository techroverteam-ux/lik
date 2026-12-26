'use strict';

const { DateTime } = require('luxon');
const { signAccessToken, signRefreshToken, verifyRefreshToken, hashToken } = require('../utils/jwt');
const { ApiError } = require('../utils/apiResponse');
const { env } = require('../config');
const { prisma } = require('../config/db');

function ttlToDate(ttl) {
  // supports jsonwebtoken-style strings like "30d", "15m"
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) return DateTime.now().plus({ days: 30 }).toJSDate();
  const [, n, unit] = match;
  const unitMap = { s: 'seconds', m: 'minutes', h: 'hours', d: 'days' };
  return DateTime.now().plus({ [unitMap[unit]]: Number(n) }).toJSDate();
}

async function issueTokenPair(userId, deviceInfo = {}) {
  const accessToken = signAccessToken({ sub: String(userId) });
  const { token: refreshToken, jti } = signRefreshToken({ sub: String(userId) });

  await prisma.refreshToken.create({
    data: {
      userId: String(userId),
      tokenHash: hashToken(refreshToken),
      jti,
      deviceInfo: deviceInfo || {},
      expiresAt: ttlToDate(env.JWT_REFRESH_TTL),
    },
  });

  return { accessToken, refreshToken };
}

/** Rotates refresh tokens on every use (one-time-use pattern): the old
 * token is marked revoked and replaced, so a stolen-but-unused refresh
 * token that gets replayed after the legitimate client already rotated it
 * is detectable and rejected. */
async function rotateRefreshToken(oldRefreshToken, deviceInfo = {}) {
  let payload;
  try {
    payload = verifyRefreshToken(oldRefreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token', { code: 'INVALID_REFRESH_TOKEN' });
  }

  const record = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(oldRefreshToken) } });
  if (!record || record.expiresAt < new Date()) throw new ApiError(401, 'Refresh token not recognized', { code: 'INVALID_REFRESH_TOKEN' });

  if (record.revoked) {
    // Reuse of an already-rotated token — likely theft. Revoke the whole
    // chain for this user as a precaution.
    await prisma.refreshToken.updateMany({
      where: { userId: record.userId, revoked: false },
      data: { revoked: true, revokedAt: new Date() },
    });
    throw new ApiError(401, 'Refresh token reuse detected — please log in again', { code: 'REFRESH_REUSE_DETECTED' });
  }

  // Claim the old token atomically first: of two concurrent refreshes with
  // the same token, only one flips revoked=false→true; the other is treated
  // as reuse instead of both minting a fresh pair.
  const claimed = await prisma.refreshToken.updateMany({
    where: { id: record.id, revoked: false },
    data: { revoked: true, revokedAt: new Date() },
  });
  if (claimed.count === 0) {
    throw new ApiError(401, 'Refresh token reuse detected — please log in again', { code: 'REFRESH_REUSE_DETECTED' });
  }
  const { accessToken, refreshToken } = await issueTokenPair(payload.sub, deviceInfo);

  return { accessToken, refreshToken, userId: payload.sub };
}

async function revokeRefreshToken(refreshToken) {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revoked: false },
    data: { revoked: true, revokedAt: new Date() },
  });
}

async function revokeAllForUser(userId) {
  await prisma.refreshToken.updateMany({
    where: { userId: String(userId), revoked: false },
    data: { revoked: true, revokedAt: new Date() },
  });
}

module.exports = { issueTokenPair, rotateRefreshToken, revokeRefreshToken, revokeAllForUser };
