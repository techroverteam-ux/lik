'use strict';

const { prisma } = require('../config/db');
const { hmacIndex } = require('../utils/crypto');
const { normalizePhone } = require('./otpService');
const { ApiError } = require('../utils/apiResponse');

/** Invite a friend by phone (growth: InviteFriends.js). Doesn't send the SMS
 * itself (that's a marketing flow, distinct from OTP) — it records the invite
 * so it can be linked and rewarded once the friend signs up. When the friend
 * later verifies their phone, userService.findOrCreateByPhone links it. */
async function inviteByPhone(inviterId, { phone, countryCode = '+91' }) {
  const phoneE164 = normalizePhone(countryCode, phone);
  const phoneHash = hmacIndex(phoneE164);

  const existingUser = await prisma.user.findUnique({ where: { phoneHash }, select: { id: true } });
  if (existingUser && existingUser.id === inviterId) {
    throw new ApiError(400, "You can't invite yourself", { code: 'SELF_INVITE' });
  }

  try {
    return await prisma.referral.upsert({
      where: { inviterId_inviteePhoneHash: { inviterId, inviteePhoneHash: phoneHash } },
      update: existingUser ? { inviteeId: existingUser.id, status: 'signed_up' } : {},
      create: {
        inviterId,
        inviteePhoneHash: phoneHash,
        inviteeId: existingUser?.id,
        status: existingUser ? 'signed_up' : 'invited',
      },
    });
  } catch (err) {
    // Already linked to this person through the signup-code path.
    if (err.code === 'P2002' && existingUser) {
      return prisma.referral.findUnique({
        where: { inviterId_inviteeId: { inviterId, inviteeId: existingUser.id } },
      });
    }
    throw err;
  }
}

/** Called after a new user finishes onboarding — marks their pending
 * referral(s) verified and grants the reward exactly once (the
 * rewardGranted=false condition makes a retry or double call a no-op). */
async function markRefereeVerified(userId) {
  await prisma.referral.updateMany({
    where: { inviteeId: userId, rewardGranted: false },
    data: { status: 'verified', rewardGranted: true },
  });
}

async function listMyReferrals(userId) {
  const referrals = await prisma.referral.findMany({
    where: { inviterId: userId },
    orderBy: { createdAt: 'desc' },
    include: { invitee: { select: { name: true, area: true } } },
  });
  return referrals.map((r) => ({
    id: r.id,
    name: r.invitee?.name,
    area: r.invitee?.area,
    status: r.status,
  }));
}

async function applyReferralCodeCheck(code) {
  const referrer = await prisma.user.findUnique({ where: { referralCode: code.toUpperCase() }, select: { id: true } });
  if (!referrer) throw new ApiError(404, 'Invalid referral code', { code: 'BAD_REFERRAL_CODE' });
  return referrer;
}

module.exports = { inviteByPhone, markRefereeVerified, listMyReferrals, applyReferralCodeCheck };
