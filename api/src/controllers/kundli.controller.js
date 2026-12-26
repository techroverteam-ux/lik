'use strict';

const kundliService = require('../services/kundliService');
const { prisma } = require('../config/db');
const { buildPairKey } = require('../utils/match');
const { ok } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiResponse');

async function getMyChart(req, res) {
  const profile = await prisma.kundliProfile.findUnique({ where: { userId: req.userId } });
  if (!profile) throw new ApiError(404, 'Add your birth details first', { code: 'KUNDLI_PROFILE_MISSING' });
  return ok(res, {
    moonRashi: profile.moonRashiName,
    nakshatra: profile.nakshatraName,
    nakshatraPada: profile.nakshatraPada,
  });
}

/** Kundli matching is only revealed between two people who have actually
 * matched (marriage: KundliMatch.js is reached from a match/conversation),
 * both to respect privacy and to match how the app screen is reached. */
async function matchWithUser(req, res) {
  const { userId } = req.params;
  const match = await prisma.match.findFirst({ where: { pairKey: buildPairKey(req.userId, userId), status: 'active' } });
  if (!match) throw new ApiError(403, 'You can only view Kundli match for a mutual match', { code: 'NOT_MATCHED' });

  const result = await kundliService.matchUsers(req.userId, userId);
  return ok(res, result);
}

async function loveScoreWithUser(req, res) {
  const { userId } = req.params;
  const result = await kundliService.fetchLoveScore(req.userId, userId);
  return ok(res, result);
}

module.exports = { getMyChart, matchWithUser, loveScoreWithUser };
