'use strict';

const rateLimit = require('express-rate-limit');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');

function handler(req, res, next) {
  next(new ApiError(429, 'Too many requests — please slow down.', { code: 'RATE_LIMITED' }));
}

/** General API-wide limiter: generous, just there to blunt scraping/abuse. */
const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

/** Tight limiter for auth endpoints (OTP request/verify, login) — these are
 * the highest-value brute-force / SMS-bombing targets. Keyed by phone
 * number when present so one attacker can't just rotate IPs freely without
 * also needing many phone numbers, on top of the per-IP limit. */
const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${req.ip}:${req.body?.phone || 'no-phone'}`,
  handler,
});

/** Strict per-number limiter specifically for OTP dispatch, to control SMS
 * cost/abuse independent of the broader auth limiter. */
const otpDispatchLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `otp:${req.body?.phone || req.ip}`,
  handler,
});

module.exports = { generalLimiter, authLimiter, otpDispatchLimiter };
