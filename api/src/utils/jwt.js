'use strict';

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { env } = require('../config');

/**
 * Two-token auth: short-lived access token (bearer, sent on every request)
 * + long-lived refresh token (stored hashed in Mongo, rotated on every use,
 * revocable). This limits the blast radius of a leaked access token to
 * JWT_ACCESS_TTL, while refresh tokens can be individually revoked (device
 * logout, "log out everywhere", compromised-account response).
 */
function signAccessToken(payload) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
}

function signRefreshToken(payload) {
  const jti = crypto.randomUUID();
  const token = jwt.sign({ ...payload, jti }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
  return { token, jti };
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
}

/** Refresh tokens are stored as a SHA-256 hash, never in plaintext, so a DB
 * read alone can't be replayed as a live session token. */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
};
