'use strict';

const likeService = require('../services/likeService');
const { prisma } = require('../config/db');

// account: GoldPricing.js — "See who liked you: Free 1 · Gold All".
const FREE_LIKES_YOU_VISIBLE = 1;
const { ok, created } = require('../utils/apiResponse');

async function swipe(req, res) {
  const { toUserId, action } = req.body;
  const result = await likeService.recordSwipe(req.userId, toUserId, action);
  return created(res, result);
}

async function getLikesYou(req, res) {
  const me = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { subscriptionPlan: true, subscriptionExpiresAt: true },
  });
  const gold = likeService.isGoldActive(me);
  const [profiles, total] = await Promise.all([
    likeService.getLikesYou(req.userId, { limit: gold ? 50 : FREE_LIKES_YOU_VISIBLE }),
    likeService.countLikesYou(req.userId),
  ]);
  return ok(res, {
    profiles,
    count: total,
    hiddenCount: Math.max(total - profiles.length, 0),
    gold,
  });
}

module.exports = { swipe, getLikesYou };
