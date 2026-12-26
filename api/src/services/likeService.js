'use strict';

const { prisma } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const { sortedPair, buildPairKey } = require('../utils/match');
const { toPublicProfile, PROFILE_INCLUDE } = require('./profileService');
const { getSettings } = require('./settingsService');
const notificationService = require('./notificationService');
const { emitToUser } = require('../sockets/io');

const FREE_DAILY_LIKE_LIMIT = 10;
const GOLD_PLANS = ['gold_monthly', 'gold_quarterly', 'gold_yearly'];

function isGoldActive(user) {
  return (
    GOLD_PLANS.includes(user?.subscriptionPlan) &&
    Boolean(user.subscriptionExpiresAt) &&
    new Date(user.subscriptionExpiresAt) > new Date()
  );
}

/**
 * Consumes one free like in a single SQL statement: the reset-or-increment
 * decision and the limit check happen inside Postgres under a row lock, so two
 * simultaneous swipes can never both read "9 used" and both pass. Returns the
 * new count, or throws OUT_OF_LIKES when the row didn't qualify.
 */
async function consumeDailyLike(tx, userId, limit = FREE_DAILY_LIKE_LIMIT) {
  const rows = await tx.$queryRaw`
    UPDATE "users"
    SET
      "dailyLikeCount" = CASE
        WHEN "dailyLikeResetAt" <= NOW() - INTERVAL '24 hours' THEN 1
        ELSE "dailyLikeCount" + 1
      END,
      "dailyLikeResetAt" = CASE
        WHEN "dailyLikeResetAt" <= NOW() - INTERVAL '24 hours' THEN NOW()
        ELSE "dailyLikeResetAt"
      END
    WHERE "id" = ${userId}
      AND (
        "dailyLikeResetAt" <= NOW() - INTERVAL '24 hours'
        OR "dailyLikeCount" < ${limit}
      )
    RETURNING "dailyLikeCount"`;
  if (rows.length === 0) {
    throw new ApiError(403, "You're out of likes for today", { code: 'OUT_OF_LIKES' });
  }
  return rows[0].dailyLikeCount;
}

/**
 * Records a swipe. The like-quota consumption and the Like insert share one
 * transaction: if the insert fails (e.g. already swiped — unique on
 * fromUserId+toUserId) the consumed like is rolled back too.
 *
 * On a mutual like/superlike, the Match is upserted on its unique pairKey, so
 * both users swiping at the same instant still produce exactly one match.
 */
async function recordSwipe(fromUserId, toUserId, action) {
  if (String(fromUserId) === String(toUserId)) {
    throw new ApiError(400, "You can't swipe on yourself", { code: 'SELF_SWIPE' });
  }

  const [fromUser, toUser] = await Promise.all([
    prisma.user.findUnique({ where: { id: fromUserId } }),
    prisma.user.findUnique({ where: { id: toUserId }, select: { id: true, name: true, status: true } }),
  ]);
  if (!fromUser) throw new ApiError(404, 'User not found');
  if (!toUser || toUser.status !== 'active') throw new ApiError(404, 'Profile not available', { code: 'PROFILE_NOT_FOUND' });

  const isPositive = action === 'like' || action === 'superlike';

  const { freeDailyLikes } = await getSettings();

  try {
    await prisma.$transaction(async (tx) => {
      if (isPositive && !isGoldActive(fromUser)) await consumeDailyLike(tx, fromUserId, freeDailyLikes);
      await tx.like.create({ data: { fromUserId, toUserId, action } });
    });
  } catch (err) {
    if (err.code === 'P2002') throw new ApiError(409, 'Already swiped on this profile', { code: 'ALREADY_SWIPED' });
    throw err;
  }

  if (!isPositive) return { matched: false };

  const reciprocal = await prisma.like.findFirst({
    where: { fromUserId: toUserId, toUserId: fromUserId, action: { in: ['like', 'superlike'] } },
    select: { id: true },
  });
  if (!reciprocal) return { matched: false };

  const [userAId, userBId] = sortedPair(fromUserId, toUserId);
  const pairKey = buildPairKey(fromUserId, toUserId);
  const match = await prisma.match.upsert({
    where: { pairKey },
    update: {}, // already matched (e.g. both swiped at once) — keep the existing row
    create: { userAId, userBId, pairKey, status: 'active', matchedAt: new Date() },
  });

  await Promise.all([
    notificationService.notifyUser(fromUserId, {
      icon: 'heart',
      title: `It's a match with ${toUser.name || 'someone new'}!`,
      data: { type: 'match', matchId: match.id },
    }),
    notificationService.notifyUser(toUserId, {
      icon: 'heart',
      title: `It's a match with ${fromUser.name || 'someone new'}!`,
      data: { type: 'match', matchId: match.id },
    }),
  ]);
  emitToUser(fromUserId, 'match:new', { matchId: match.id, userId: toUserId });
  emitToUser(toUserId, 'match:new', { matchId: match.id, userId: fromUserId });

  return { matched: true, match };
}

function likesYouWhere(userId) {
  return {
    toUserId: userId,
    action: { in: ['like', 'superlike'] },
    fromUser: {
      status: 'active',
      likesReceived: { none: { fromUserId: userId } },
      blocksMade: { none: { blockedUserId: userId } },
      blockedBy: { none: { blockerId: userId } },
    },
  };
}

async function countLikesYou(userId) {
  return prisma.like.count({ where: likesYouWhere(userId) });
}

/** People who liked me that I haven't swiped on yet (core: LikesYou.js),
 * newest first, as public profiles — never full user rows. */
async function getLikesYou(userId, { limit, skip } = {}) {
  const likes = await prisma.like.findMany({
    where: likesYouWhere(userId),
    orderBy: { createdAt: 'desc' },
    skip: skip || 0,
    take: limit || 20,
    include: { fromUser: { include: PROFILE_INCLUDE } },
  });
  return likes.map((l) => ({ ...toPublicProfile(l.fromUser), superlike: l.action === 'superlike', likedAt: l.createdAt }));
}

module.exports = { recordSwipe, getLikesYou, countLikesYou, isGoldActive, FREE_DAILY_LIKE_LIMIT };
