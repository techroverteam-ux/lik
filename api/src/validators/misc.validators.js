'use strict';

const { z } = require('zod');
const { REPORT_REASON } = require('../constants');

const empty = z.object({}).optional();

const createOrderSchema = z.object({
  body: z.object({ plan: z.enum(['gold_monthly', 'gold_quarterly', 'gold_yearly']) }),
  query: empty,
  params: empty,
});

const verifyPaymentSchema = z.object({
  body: z.object({
    orderId: z.string().min(1),
    paymentId: z.string().min(1),
    signature: z.string().min(1),
  }),
  query: empty,
  params: empty,
});

const inviteSchema = z.object({
  body: z.object({ phone: z.string().regex(/^\d{10}$/), countryCode: z.string().optional() }),
  query: empty,
  params: empty,
});

const reportSchema = z.object({
  body: z.object({
    reportedUserId: z.string().min(1),
    reason: z.enum(REPORT_REASON),
    details: z.string().max(1000).optional(),
    evidenceBlobUrls: z.array(z.string().url()).max(5).optional(),
  }),
  query: empty,
  params: empty,
});

const blockSchema = z.object({
  body: z.object({ userId: z.string().min(1), reason: z.string().max(300).optional() }),
  query: empty,
  params: empty,
});

const unblockParamsSchema = z.object({
  body: empty,
  query: empty,
  params: z.object({ userId: z.string().min(1) }),
});

const saathiMessageSchema = z.object({
  body: z.object({ text: z.string().min(1).max(2000), voiceInput: z.boolean().optional() }),
  query: empty,
  params: empty,
});

const videoCallSchema = z.object({
  body: z.object({ matchId: z.string().min(1) }),
  query: empty,
  params: empty,
});

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
  inviteSchema,
  reportSchema,
  blockSchema,
  unblockParamsSchema,
  saathiMessageSchema,
  videoCallSchema,
};
