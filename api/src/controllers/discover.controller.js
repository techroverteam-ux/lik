'use strict';

const discoverService = require('../services/discoverService');
const { ok } = require('../utils/apiResponse');

async function getDeck(req, res) {
  const deck = await discoverService.getDiscoverDeck(req.userId, { limit: req.query.limit });
  return ok(res, { deck });
}

module.exports = { getDeck };
