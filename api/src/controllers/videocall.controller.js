'use strict';

const videoCallService = require('../services/videoCallService');
const { created } = require('../utils/apiResponse');

async function startCall(req, res) {
  const session = await videoCallService.createCallSession(req.userId, req.body.matchId);
  return created(res, session);
}

module.exports = { startCall };
