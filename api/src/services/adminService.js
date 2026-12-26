'use strict';

const { prisma } = require('../config/db');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');

const PAGE = 25;

// Explicit allow-list: phone, ID numbers and blob paths never leave the server here.
const MEMBER = {
  id: true, name: true, gender: true, city: true, area: true, status: true, verified: true,
  selfieStatus: true, idStatus: true, subscriptionPlan: true, subscriptionExpiresAt: true,
  onboardingStep: true, createdAt: true, lastActiveAt: true,
};

async function paged(model, args, page) {
  const [items, total] = await Promise.all([
    model.findMany({ ...args, take: PAGE, skip: (page - 1) * PAGE }),
    model.count({ where: args.where }),
  ]);
  return { items, total, page, pageSize: PAGE };
}

function listMembers({ q, status, page = 1 }) {
  const where = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { city: { contains: q, mode: 'insensitive' } }] } : {}),
  };
  return paged(prisma.user, { where, select: MEMBER, orderBy: { createdAt: 'desc' } }, page);
}

async function setMemberStatus(userId, status) {
  const ops = [prisma.user.update({ where: { id: userId }, data: { status }, select: MEMBER })];
  if (status === 'banned') {
    ops.push(prisma.refreshToken.updateMany({ where: { userId, revoked: false }, data: { revoked: true, revokedAt: new Date() } }));
  }
  const [member] = await prisma.$transaction(ops);
  return member;
}

function verificationQueue() {
  return prisma.user.findMany({
    where: { OR: [{ selfieStatus: 'pending' }, { idStatus: 'pending' }] },
    select: MEMBER,
    orderBy: { createdAt: 'asc' },
    take: 100,
  });
}

function listPayments({ page = 1 }) {
  return paged(prisma.payment, {
    select: { id: true, amountPaise: true, currency: true, plan: true, status: true, createdAt: true, user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  }, page);
}

async function overview() {
  const day = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [members, verified, banned, activeToday, matches, likes, openReports, gold, companionMessages] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { verified: true } }),
    prisma.user.count({ where: { status: 'banned' } }),
    prisma.user.count({ where: { lastActiveAt: { gte: day } } }),
    prisma.match.count(),
    prisma.like.count({ where: { action: { in: ['like', 'superlike'] } } }),
    prisma.report.count({ where: { status: 'open' } }),
    prisma.user.count({ where: { subscriptionPlan: { not: 'free' }, subscriptionExpiresAt: { gt: new Date() } } }),
    prisma.saathiMessage.count({ where: { role: 'user', createdAt: { gte: day } } }),
  ]);
  return { members, verified, banned, activeToday, matches, likes, openReports, gold, companionMessages };
}

/** Which integrations have credentials. Booleans only, never values. */
function integrations() {
  return {
    'AI companion': env.SAATHI_PROVIDER !== 'disabled',
    'SMS for OTP': env.SMS_PROVIDER !== 'console',
    'Photo and video storage': Boolean(env.BLOB_READ_WRITE_TOKEN),
    'Payments (Razorpay)': Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
    'Push notifications': Boolean(env.FCM_PROJECT_ID),
    'Video calls': Boolean(env.AGORA_APP_ID),
  };
}

function assertFound(err) {
  if (err.code === 'P2025') throw new ApiError(404, 'Member not found');
  throw err;
}

module.exports = {
  listMembers, setMemberStatus: (id, s) => setMemberStatus(id, s).catch(assertFound),
  verificationQueue, listPayments, overview, integrations,
};
