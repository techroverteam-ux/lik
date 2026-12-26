'use strict';

const { z } = require('zod');

const phoneField = z.string().regex(/^\d{10}$/, 'Enter a 10-digit mobile number');
const countryCodeField = z.string().regex(/^\+\d{1,3}$/).default('+91');

const requestOtpSchema = z.object({
  body: z.object({
    phone: phoneField,
    countryCode: countryCodeField.optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const verifyOtpSchema = z.object({
  body: z.object({
    phone: phoneField,
    countryCode: countryCodeField.optional(),
    code: z.string().min(4).max(8),
    referralCode: z.string().trim().max(20).optional(),
    device: z
      .object({
        platform: z.string().optional(),
        appVersion: z.string().optional(),
        deviceId: z.string().optional(),
        pushToken: z.string().optional(),
      })
      .optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(10) }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

module.exports = { requestOtpSchema, verifyOtpSchema, refreshSchema };
