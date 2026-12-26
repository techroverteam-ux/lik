'use strict';

const moderationService = require('../services/moderationService');
const { prisma } = require('../config/db');
const { ok } = require('../utils/apiResponse');

async function login(req, res) {
  const { email, password } = req.body;
  const result = await moderationService.adminLogin(email, password);
  return ok(res, result);
}

async function getQueue(req, res) {
  const queue = await moderationService.getQueue(req.query);
  return ok(res, { queue });
}

async function actionReport(req, res) {
  const { reportId } = req.params;
  const report = await moderationService.actionReport(req.admin.id, reportId, req.body);
  return ok(res, { report });
}

async function getVerificationDocs(req, res) {
  const docs = await moderationService.getVerificationDocs(req.params.userId);
  return ok(res, docs);
}

async function decideVerification(req, res) {
  await moderationService.decideVerification(req.params.userId, req.body);
  return ok(res, { message: 'Recorded' });
}

async function stats(req, res) {
  const [total, verified, banned, activeToday] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { verified: true } }),
    prisma.user.count({ where: { status: 'banned' } }),
    prisma.user.count({ where: { lastActiveAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
  ]);
  return ok(res, { total, verified, banned, activeToday });
}

module.exports = { login, getQueue, actionReport, getVerificationDocs, decideVerification, stats };
