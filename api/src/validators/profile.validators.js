'use strict';

const { z } = require('zod');

const empty = z.object({}).optional();

const fcmTokenSchema = z.object({
  body: z.object({ token: z.string().min(10) }),
  query: empty,
  params: empty,
});

const bioSchema = z.object({
  body: z.object({ bio: z.string().max(500) }),
  query: empty,
  params: empty,
});

const userIdParamSchema = z.object({
  body: empty,
  query: empty,
  params: z.object({ userId: z.string().min(1) }),
});

module.exports = { fcmTokenSchema, bioSchema, userIdParamSchema };
