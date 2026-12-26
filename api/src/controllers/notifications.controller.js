'use strict';

const { prisma } = require('../config/db');
const { ok } = require('../utils/apiResponse');
const { parsePagination, paginationMeta } = require('../utils/pagination');

/** marriage: Notifications.js — newest first, with an unread badge count. */
async function list(req, res) {
  const { limit, page, skip } = parsePagination(req.query);
  const where = { userId: req.userId };
  const [notifications, total, unread] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { ...where, readAt: null } }),
  ]);
  return ok(res, { notifications, unread, meta: paginationMeta({ page, limit, total }) });
}

/** Marks everything read, or just the ids given in the body. */
async function markRead(req, res) {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((x) => typeof x === 'string').slice(0, 200) : null;
  const result = await prisma.notification.updateMany({
    where: { userId: req.userId, readAt: null, ...(ids ? { id: { in: ids } } : {}) },
    data: { readAt: new Date() },
  });
  return ok(res, { marked: result.count });
}

module.exports = { list, markRead };
