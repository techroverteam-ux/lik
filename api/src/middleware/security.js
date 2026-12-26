'use strict';

const helmet = require('helmet');
const cors = require('cors');
const hpp = require('hpp');
const { corsOrigins, isProd } = require('../config');
const { ApiError } = require('../utils/apiResponse');

/** Helmet with sane defaults; the API serves JSON only, so a strict CSP that
 * would matter for HTML responses is not needed, but the rest (HSTS,
 * noSniff, frameguard, hidePoweredBy, etc.) all apply. */
const helmetMiddleware = helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // media served via signed Vercel Blob URLs
});

/** Native mobile clients (Android) send no Origin header and must always be
 * allowed. Browser-based origins (admin panel, staging tools) are checked
 * against an allowlist so a random website can't call the API with a
 * user's cookies/token via their browser. */
const corsMiddleware = cors((req, callback) => {
  const origin = req.get('origin');
  // No Origin: native app / server-to-server. Same host: the /admin panel.
  const sameHost = origin && origin.replace(/^https?:\/\//, '') === req.get('host');
  if (!origin || !isProd || sameHost || corsOrigins.includes(origin)) {
    return callback(null, { origin: true, credentials: true, maxAge: 600 });
  }
  return callback(new ApiError(403, 'Origin not allowed', { code: 'CORS_FORBIDDEN' }));
});

/** Prisma sends every value as a bound parameter, so SQL injection via
 * request data isn't possible. This strips prototype-pollution keys
 * (__proto__, constructor, prototype) and "$"-prefixed keys from the body so
 * a crafted JSON payload can't smuggle filter operators or poison objects
 * that later get spread into a Prisma `where`/`data`. */
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function stripDangerousKeys(value, depth = 0) {
  if (depth > 20 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => stripDangerousKeys(v, depth + 1));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (FORBIDDEN_KEYS.has(k) || k.startsWith('$')) continue;
    out[k] = stripDangerousKeys(v, depth + 1);
  }
  return out;
}
function sanitizeMiddleware(req, res, next) {
  if (req.body && typeof req.body === 'object') req.body = stripDangerousKeys(req.body);
  next();
}

/** Blocks HTTP Parameter Pollution (?sort=a&sort=b confusing downstream
 * logic/queries), keeping an allowlist of params that are legitimately
 * repeatable. */
const hppMiddleware = hpp({ whitelist: ['tags', 'interests'] });

/**
 * Neutralizes HTML tags in free-text fields (bio, chat, prompts) that may
 * later be rendered in the admin web panel.
 *
 * Only `<` and `>` are escaped. The earlier version escaped `/ = & " '` too,
 * which silently corrupted every structured value in a request body:
 * "https://…blob.vercel-storage.com/…" became "https:&#47;&#47;…" (so every
 * media upload confirm failed URL validation) and "Asia/Kolkata" became
 * "Asia&#47;Kolkata" (so every Kundli chart failed). Without `<` a string
 * can't open a tag, and the admin panel must still escape on render (React
 * does by default) — this is defence in depth, not the primary control.
 */
function escapeTags(str) {
  return str.replace(/[<>]/g, (c) => (c === '<' ? '&lt;' : '&gt;'));
}

function deepSanitize(value, depth = 0) {
  if (depth > 20) return value;
  if (typeof value === 'string') return escapeTags(value);
  if (Array.isArray(value)) return value.map((v) => deepSanitize(v, depth + 1));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = deepSanitize(v, depth + 1);
    return out;
  }
  return value;
}

/** Only sanitizes req.body — query/params are left for validators (zod). */
function xssSanitize(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = deepSanitize(req.body);
  }
  next();
}

module.exports = {
  helmetMiddleware,
  corsMiddleware,
  sanitizeMiddleware,
  hppMiddleware,
  xssSanitize,
};
