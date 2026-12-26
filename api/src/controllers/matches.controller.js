'use strict';

const matchService = require('../services/matchService');
const { ok } = require('../utils/apiResponse');

async function listMyMatches(req, res) {
  const matches = await matchService.listMatches(req.userId);
  return ok(res, { matches });
}

async function unmatch(req, res) {
  const { matchId } = req.params;
  await matchService.unmatch(req.userId, matchId);
  return ok(res, { message: 'Unmatched' });
}

module.exports = { listMyMatches, unmatch };
