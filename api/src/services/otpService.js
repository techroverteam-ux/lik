'use strict';

const bcrypt = require('bcryptjs');
const { env } = require('../config');
const { generateNumericOtp, hmacIndex, encryptField } = require('../utils/crypto');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');
const { sendOtp } = require('./smsProvider');

const BCRYPT_ROUNDS = 10;

function normalizePhone(countryCode, phone) {
  const digits = String(phone).replace(/\D/g, '');
  return `${countryCode}${digits}`;
}

async function requestOtp({ countryCode = '+91', phone, purpose = 'login', ip }) {
  const phoneE164 = normalizePhone(countryCode, phone);
  const phoneHash = hmacIndex(phoneE164);

  // Cooldown: don't let a client spam-resend before the previous code could
  // plausibly have arrived.
  const recent = await prisma.otpSession.findFirst({ where: { phoneHash }, orderBy: { createdAt: 'desc' } });
  if (recent && Date.now() - recent.createdAt.getTime() < env.OTP_RESEND_COOLDOWN_SECONDS * 1000) {
    const waitSeconds = Math.ceil(
      (env.OTP_RESEND_COOLDOWN_SECONDS * 1000 - (Date.now() - recent.createdAt.getTime())) / 1000,
    );
    throw new ApiError(429, `Please wait ${waitSeconds}s before requesting another code`, {
      code: 'OTP_COOLDOWN',
    });
  }

  const code = generateNumericOtp(env.OTP_LENGTH);
  const codeHash = await bcrypt.hash(`${code}${env.HASH_PEPPER}`, BCRYPT_ROUNDS);

  await prisma.otpSession.create({
    data: {
      phoneHash,
      codeHash,
      purpose,
      ip,
      expiresAt: new Date(Date.now() + env.OTP_TTL_SECONDS * 1000),
    },
  });

  await sendOtp(phoneE164, code);

  return { phoneE164, phoneHash, expiresInSeconds: env.OTP_TTL_SECONDS };
}

async function verifyOtp({ countryCode = '+91', phone, code, purpose = 'login' }) {
  const phoneE164 = normalizePhone(countryCode, phone);
  const phoneHash = hmacIndex(phoneE164);

  // Dev convenience: a fixed bypass code, only ever honoured outside production.
  if (env.NODE_ENV !== 'production' && env.OTP_DEV_BYPASS_CODE && code === env.OTP_DEV_BYPASS_CODE) {
    return { phoneE164, phoneHash, phoneEncrypted: encryptField(phoneE164) };
  }

  const session = await prisma.otpSession.findFirst({
    where: { phoneHash, purpose, consumed: false },
    orderBy: { createdAt: 'desc' },
    omit: { codeHash: false },
  });

  if (!session) throw new ApiError(400, 'No active code for this number. Request a new one.', { code: 'OTP_NOT_FOUND' });
  if (session.expiresAt < new Date()) throw new ApiError(400, 'Code expired. Request a new one.', { code: 'OTP_EXPIRED' });
  if (session.attempts >= env.OTP_MAX_ATTEMPTS) {
    throw new ApiError(429, 'Too many incorrect attempts. Request a new code.', { code: 'OTP_LOCKED' });
  }

  const match = await bcrypt.compare(`${code}${env.HASH_PEPPER}`, session.codeHash);
  if (!match) {
    // Atomic increment — parallel wrong guesses can't each read the same
    // count and slip past OTP_MAX_ATTEMPTS.
    const updated = await prisma.otpSession.update({
      where: { id: session.id },
      data: { attempts: { increment: 1 } },
      select: { attempts: true },
    });
    throw new ApiError(400, 'Incorrect code', {
      code: 'OTP_INCORRECT',
      details: { attemptsLeft: Math.max(env.OTP_MAX_ATTEMPTS - updated.attempts, 0) },
    });
  }

  // Consume atomically so one correct code can't be redeemed twice by two
  // simultaneous requests.
  const consumed = await prisma.otpSession.updateMany({
    where: { id: session.id, consumed: false },
    data: { consumed: true },
  });
  if (consumed.count === 0) {
    throw new ApiError(400, 'No active code for this number. Request a new one.', { code: 'OTP_NOT_FOUND' });
  }

  return { phoneE164, phoneHash, phoneEncrypted: encryptField(phoneE164) };
}

module.exports = { requestOtp, verifyOtp, normalizePhone };
