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

module.exports = { loginSchema, queueQuerySchema, actionSchema, userIdParamSchema, verificationDecisionSchema };
