'use strict';

const crypto = require('crypto');
const { prisma } = require('../config/db');

function generateReferralCode(name = '') {
  const prefix = (name || 'LIK').replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase().padEnd(3, 'X');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}${suffix}`;
}

async function findByPhoneHash(phoneHash) {
  return prisma.user.findUnique({ where: { phoneHash } });
}

async function uniqueReferralCode() {
  // 3 random hex bytes = 16.7M space; still check rather than trust one roll.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateReferralCode('LIK');
    // eslint-disable-next-line no-await-in-loop
    const exists = await prisma.user.findUnique({ where: { referralCode: candidate }, select: { id: true } });
    if (!exists) return candidate;
  }
  return undefined;
}

/**
 * Finds an existing user by phone or creates a bare new one after OTP
 * verification. New users start at the top of the onboarding funnel.
 *
 * Referral bookkeeping happens in the same transaction as the user insert:
 *  - "entered a friend's code at signup" → a Referral row (status signed_up)
 *    so referralService.markRefereeVerified() has something to complete;
 *  - "was invited by phone earlier" (InviteFriends) → any pending
 *    phone-invites for this number get linked to the new account.
 */
async function findOrCreateByPhone({ phoneHash, phoneEncrypted, countryCode, referredByCode }) {
  const existing = await findByPhoneHash(phoneHash);
  if (existing) return { user: existing, isNew: false };

  let referredById;
  if (referredByCode) {
    const referrer = await prisma.user.findUnique({
      where: { referralCode: referredByCode.toUpperCase() },
      select: { id: true },
    });
    if (referrer) referredById = referrer.id;
  }

  const referralCode = await uniqueReferralCode();

  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          phoneHash,
          phoneEncrypted,
          countryCode,
          referralCode,
          referredById,
          onboardingStep: 'otp_verified',
        },
      });

      if (referredById) {
        // The same friend may have *also* invited this number by phone
        // earlier — reuse that row instead of colliding on (inviter, phone).
        const pending = await tx.referral.findUnique({
          where: { inviterId_inviteePhoneHash: { inviterId: referredById, inviteePhoneHash: phoneHash } },
        });
        if (pending) {
          await tx.referral.update({
            where: { id: pending.id },
            data: { inviteeId: created.id, status: 'signed_up' },
          });
        } else {
          await tx.referral.create({
            data: { inviterId: referredById, inviteeId: created.id, inviteePhoneHash: phoneHash, status: 'signed_up' },
          });
        }
      }

      // Link every other phone-invite sent before this person signed up.
      await tx.referral.updateMany({
        where: { inviteePhoneHash: phoneHash, inviteeId: null },
        data: { inviteeId: created.id, status: 'signed_up' },
      });
      return created;
    });
    return { user, isNew: true };
  } catch (err) {
    // Two OTP verifications for the same new number racing each other: the
    // loser hits the phoneHash unique constraint — just return the winner.
    if (err.code === 'P2002') {
      const user = await findByPhoneHash(phoneHash);
      if (user) return { user, isNew: false };
    }
    throw err;
  }
}

module.exports = { findByPhoneHash, findOrCreateByPhone, generateReferralCode };
