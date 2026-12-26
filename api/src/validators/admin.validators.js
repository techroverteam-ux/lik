'use strict';

const { z } = require('zod');

const empty = z.object({}).optional();

const loginSchema = z.object({
  body: z.object({ email: z.string().email(), password: z.string().min(8) }),
  query: empty,
  params: empty,
});

const queueQuerySchema = z.object({
  body: empty,
  query: z.object({
    status: z.enum(['open', 'in_review', 'actioned', 'dismissed']).optional(),
    limit: z.coerce.number().min(1).max(100).optional(),
  }),
  params: empty,
});

const actionSchema = z.object({
  body: z.object({
    action: z.enum(['ban', 'shadow_ban', 'warn', 'dismiss']),
    note: z.string().max(500).optional(),
  }),
  query: empty,
  params: z.object({ reportId: z.string().min(1) }),
});

const userIdParamSchema = z.object({
  body: empty,
  query: empty,
  params: z.object({ userId: z.string().min(1) }),
});

const verificationDecisionSchema = z.object({
  body: z.object({ kind: z.enum(['selfie', 'id']), approve: z.boolean() }),
  query: empty,
  params: z.object({ userId: z.string().min(1) }),
});

const page = z.coerce.number().int().min(1).optional();
const status = z.enum(['active', 'shadow_banned', 'banned', 'deleted']);

const pageQuerySchema = z.object({ body: empty, query: z.object({ page }), params: empty });
const membersQuerySchema = z.object({
  body: empty,
  query: z.object({ page, q: z.string().max(60).optional(), status: status.optional() }),
  params: empty,
});
const memberStatusSchema = z.object({
  body: z.object({ status: z.enum(['active', 'shadow_banned', 'banned']) }),
  query: empty,
  params: z.object({ userId: z.string().min(1) }),
});
const settingsSchema = z.object({
  body: z.object({
    companionEnabled: z.boolean(),
    companionGuidance: z.string().max(1500),
    freeDailyLikes: z.number().int().min(1).max(500),
  }).partial().refine((b) => Object.keys(b).length > 0, 'Nothing to save'),
  query: empty,
  params: empty,
});

module.exports = { pageQuerySchema, membersQuerySchema, memberStatusSchema, settingsSchema, loginSchema, queueQuerySchema, actionSchema, userIdParamSchema, verificationDecisionSchema };
