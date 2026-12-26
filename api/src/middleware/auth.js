'use strict';

const { verifyAccessToken } = require('../utils/jwt');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');

function extractToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme === 'Bearer' && token) return token;
  return null;
}

/** Requires a valid access token. Attaches req.user (lean profile, no PII
 * decrypted unless a route explicitly needs it) and req.userId. */
async function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, 'Missing bearer token', { code: 'NO_TOKEN' });

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    const code = err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN';
    throw new ApiError(401, 'Invalid or expired token', { code });
  }

  const user = await prisma.user.findUnique({
    where: { id: String(payload.sub) },
    select: { id: true, status: true, onboardingStep: true },
  });
  if (!user) throw new ApiError(401, 'Account no longer exists', { code: 'ACCOUNT_NOT_FOUND' });
  if (user.status === 'banned') throw new ApiError(403, 'Account has been suspended', { code: 'ACCOUNT_BANNED' });
  if (user.status === 'deleted') throw new ApiError(401, 'Account was deleted', { code: 'ACCOUNT_DELETED' });

  req.userId = user.id;
  req.user = user;
  req.tokenPayload = payload;
  next();
}

/** Like requireAuth, but does not fail if there's no token — used on routes
 * (e.g. discover feed) that behave slightly differently for logged-in users
 * but are otherwise public within the app's own auth boundary. In this API
 * almost every route requires auth; this exists for completeness. */
async function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    await requireAuth(req, res, next);
  } catch {
    next();
  }
}

/** Blocks users who haven't finished onboarding from hitting core social
 * features (discover, chat) — mirrors the app's OnboardingNavigator gate. */
function requireOnboarded(req, res, next) {
  if (req.user.onboardingStep !== 'completed') {
    throw new ApiError(403, 'Complete onboarding before using this feature', { code: 'ONBOARDING_INCOMPLETE' });
  }
  next();
}

module.exports = { requireAuth, optionalAuth, requireOnboarded, extractToken };
