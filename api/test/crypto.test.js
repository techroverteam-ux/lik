'use strict';

process.env.FIELD_ENCRYPTION_KEY = process.env.FIELD_ENCRYPTION_KEY || 'a'.repeat(64);

const { encryptField, decryptField, hmacIndex, generateNumericOtp, timingSafeEqual } = require('../src/utils/crypto');

describe('field encryption', () => {
  test('round-trips a value', () => {
    const cipher = encryptField('+919876543210');
    expect(cipher).not.toBe('+919876543210');
    expect(decryptField(cipher)).toBe('+919876543210');
  });

  test('produces different ciphertext each time (random IV) but same plaintext', () => {
    const a = encryptField('hello');
    const b = encryptField('hello');
    expect(a).not.toBe(b);
    expect(decryptField(a)).toBe('hello');
    expect(decryptField(b)).toBe('hello');
  });

  test('tampered ciphertext fails closed (returns null, never throws or leaks)', () => {
    const cipher = encryptField('secret-value');
    const tampered = `${cipher.slice(0, -2)}zz`;
    expect(decryptField(tampered)).toBeNull();
  });

  test('hmacIndex is deterministic (needed for phone lookup)', () => {
    expect(hmacIndex('+919876543210')).toBe(hmacIndex('+919876543210'));
    expect(hmacIndex('+919876543210')).not.toBe(hmacIndex('+919876543211'));
  });
});

describe('OTP generation', () => {
  test('generates a zero-padded numeric code of the requested length', () => {
    for (let i = 0; i < 50; i += 1) {
      const otp = generateNumericOtp(6);
      expect(otp).toMatch(/^\d{6}$/);
    }
  });
});

describe('timingSafeEqual', () => {
  test('correctly compares equal and unequal strings', () => {
    expect(timingSafeEqual('abc123', 'abc123')).toBe(true);
    expect(timingSafeEqual('abc123', 'abc124')).toBe(false);
    expect(timingSafeEqual('short', 'muchlonger')).toBe(false);
  });
});
