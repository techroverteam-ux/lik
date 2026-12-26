'use strict';

const moderationService = require('../services/moderationService');
const adminService = require('../services/adminService');
const settingsService = require('../services/settingsService');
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

const overview = async (req, res) => ok(res, { counts: await adminService.overview(), integrations: adminService.integrations() });
const listMembers = async (req, res) => ok(res, await adminService.listMembers(req.query));
const setMemberStatus = async (req, res) => ok(res, { member: await adminService.setMemberStatus(req.params.userId, req.body.status) });
const verificationQueue = async (req, res) => ok(res, { queue: await adminService.verificationQueue() });
const listPayments = async (req, res) => ok(res, await adminService.listPayments(req.query));
const getSettings = async (req, res) => ok(res, { settings: await settingsService.getSettings() });
const saveSettings = async (req, res) => ok(res, { settings: await settingsService.saveSettings(req.body) });

module.exports = {
  login, getQueue, actionReport, getVerificationDocs, decideVerification, stats,
  overview, listMembers, setMemberStatus, verificationQueue, listPayments, getSettings, saveSettings,
};
