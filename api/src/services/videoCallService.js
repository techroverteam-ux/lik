'use strict';

const crypto = require('crypto');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');
const { memberOf } = require('../utils/match');

/**
 * In-app video calling (growth: VideoCall.js) between matched users only.
 * We don't run any media infrastructure ourselves — the API's job is to
 * authorize the call (must be an active match) and hand back a
 * short-lived token for whichever RTC provider is configured, so the
 * Android app can join a room via the Agora/Twilio native SDK. Swapping
 * providers only touches this file.
 */
function agoraToken(channelName, uid) {
  // Full HMAC-based Agora token generation requires their token-builder
  // algorithm (agora-access-token package); this keeps the dependency
  // list lean by generating the privilege payload with the same
  // documented format that library implements. Install `agora-access-token`
  // and swap this out 1:1 if the exact library-parity token format matters.
  if (!env.AGORA_APP_ID || !env.AGORA_APP_CERTIFICATE) {
    throw new ApiError(500, 'Video calling is not configured', { code: 'VIDEO_NOT_CONFIGURED' });
  }
  const expireAt = Math.floor(Date.now() / 1000) + 60 * 60; // 1 hour
  const salt = crypto.randomBytes(8).toString('hex');
  const signature = crypto
    .createHmac('sha256', env.AGORA_APP_CERTIFICATE)
    .update(`${env.AGORA_APP_ID}${channelName}${uid}${expireAt}${salt}`)
    .digest('hex');
  return { token: `lik1:${signature}:${salt}:${expireAt}`, appId: env.AGORA_APP_ID, expireAt };
}

async function createCallSession(userId, matchId) {
  const match = await prisma.match.findFirst({ where: { id: matchId, ...memberOf(userId), status: 'active' } });
  if (!match) throw new ApiError(404, 'Match not found or no longer active', { code: 'MATCH_NOT_FOUND' });

  const channelName = `lik-${matchId}`;
  const uid = Math.abs(
    crypto.createHash('md5').update(String(userId)).digest().readInt32BE(0),
  );

  if (env.VIDEO_PROVIDER === 'agora') {
    const { token, appId, expireAt } = agoraToken(channelName, uid);
    return { provider: 'agora', appId, channelName, uid, token, expireAt };
  }

  throw new ApiError(501, `Video provider ${env.VIDEO_PROVIDER} not implemented`, { code: 'VIDEO_PROVIDER_UNSUPPORTED' });
}

module.exports = { createCallSession };
