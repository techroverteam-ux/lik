'use strict';

const safetyService = require('../services/safetyService');
const { ok, created } = require('../utils/apiResponse');

function pathnameFromUrl(url) {
  return new URL(url).pathname.replace(/^\//, '');
}

async function report(req, res) {
  const { reportedUserId, reason, details, evidenceBlobUrls } = req.body;
  const evidenceBlobPathnames = (evidenceBlobUrls || []).map(pathnameFromUrl);
  const result = await safetyService.fileReport({
    reporterId: req.userId,
    reportedUserId,
    reason,
    details,
    evidenceBlobPathnames,
  });
  return created(res, { report: { id: result.id, status: result.status } });
}

async function block(req, res) {
  const { userId, reason } = req.body;
  await safetyService.blockUser(req.userId, userId, reason);
  return ok(res, { message: 'Blocked' });
}

async function unblock(req, res) {
  await safetyService.unblockUser(req.userId, req.params.userId);
  return ok(res, { message: 'Unblocked' });
}

async function listBlocked(req, res) {
  const blocks = await safetyService.listMyBlocks(req.userId);
  return ok(res, { blocked: blocks.map((b) => ({ id: b.blockedUser?.id, name: b.blockedUser?.name })) });
}

module.exports = { report, block, unblock, listBlocked };
