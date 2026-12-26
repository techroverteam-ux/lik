'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');
const { extractToken } = require('./auth');

/**
 * Admin/moderator auth is deliberately separate from the regular user auth
 * system (different secret, different collection, no crossover) so a bug or
 * leaked token in the consumer-facing auth flow can never grant admin
 * moderation or PII access, and vice versa.
 */
function requireAdmin(minRole = 'moderator') {
  const roleRank = { moderator: 1, admin: 2, super_admin: 3 };

  return async function adminAuthMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) throw new ApiError(401, 'Missing admin bearer token', { code: 'NO_TOKEN' });

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
        issuer: env.JWT_ISSUER,
        audience: `${env.JWT_AUDIENCE}-admin`,
      });
    } catch {
      throw new ApiError(401, 'Invalid or expired admin token', { code: 'INVALID_TOKEN' });
    }

    const admin = await prisma.adminUser.findUnique({ where: { id: String(payload.sub) } });
    if (!admin || !admin.active) throw new ApiError(403, 'Admin account not active', { code: 'ADMIN_INACTIVE' });

    if (roleRank[admin.role] < roleRank[minRole]) {
      throw new ApiError(403, 'Insufficient admin privileges', { code: 'ADMIN_FORBIDDEN' });
    }

    req.admin = { id: admin.id, role: admin.role, email: admin.email };
    next();
  };
}

module.exports = { requireAdmin };
