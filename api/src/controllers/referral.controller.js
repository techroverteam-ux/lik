'use strict';

const referralService = require('../services/referralService');
const { prisma } = require('../config/db');
const { ok, created } = require('../utils/apiResponse');

async function getMyCode(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: { referralCode: true } });
  return ok(res, { referralCode: user.referralCode });
}

async function invite(req, res) {
  const referral = await referralService.inviteByPhone(req.userId, req.body);
  return created(res, { referral });
}

async function listMine(req, res) {
  const referrals = await referralService.listMyReferrals(req.userId);
  return ok(res, { referrals });
}

module.exports = { getMyCode, invite, listMine };
