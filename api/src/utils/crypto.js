'use strict';

const crypto = require('crypto');
const { env } = require('../config');

/**
 * Field-level encryption for PII at rest (phone numbers, government ID
 * numbers, precise birth time/place, exact GPS coordinates). Even if the
 * database is ever exfiltrated, these fields are ciphertext without the
 * FIELD_ENCRYPTION_KEY, which lives only in the environment, never in Mongo.
 *
 * AES-256-GCM: authenticated encryption — tampering with the ciphertext (or
 * decrypting with the wrong key) throws instead of silently returning junk.
 */
const ALGO = 'aes-256-gcm';
const KEY = Buffer.from(env.FIELD_ENCRYPTION_KEY, 'hex'); // 32 bytes
const IV_LENGTH = 12; // recommended for GCM

function encryptField(plaintext) {
  if (plaintext === null || plaintext === undefined) return plaintext;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  // Store as iv:authTag:ciphertext, all base64, so it round-trips through Mongo/JSON safely.
  return [iv.toString('base64'), authTag.toString('base64'), encrypted.toString('base64')].join(':');
}

function decryptField(payload) {
  if (payload === null || payload === undefined) return payload;
  const parts = String(payload).split(':');
  if (parts.length !== 3) {
    // Not our ciphertext format — likely legacy plaintext data. Fail closed
    // by returning null rather than leaking a value that was never encrypted
    // as expected. Callers should treat this as "needs re-encryption".
    return null;
  }
  const [ivB64, tagB64, dataB64] = parts;
  try {
    const decipher = crypto.createDecipheriv(ALGO, KEY, Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64')), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return null; // tampered ciphertext or wrong key — never throw raw crypto errors upward
  }
}

/**
 * Deterministic HMAC "blind index" for encrypted fields you still need to
 * query by equality (e.g. look up a user by phone number). We can't query
 * AES-GCM ciphertext directly since the IV is random per-encryption, so we
 * additionally store an HMAC-SHA256 of the normalized value and index THAT.
 */
function hmacIndex(value) {
  if (value === null || value === undefined) return value;
  return crypto.createHmac('sha256', KEY).update(String(value)).digest('hex');
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

/** Cryptographically-random numeric OTP as a zero-padded string. */
function generateNumericOtp(length = 6) {
  const max = 10 ** length;
  const n = crypto.randomInt(0, max);
  return String(n).padStart(length, '0');
}

function timingSafeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = {
  encryptField,
  decryptField,
  hmacIndex,
  sha256,
  generateNumericOtp,
  timingSafeEqual,
};
