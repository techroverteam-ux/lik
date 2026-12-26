'use strict';

const { z } = require('zod');
const { SWIPE_ACTION, MESSAGE_TYPE } = require('../constants');

const empty = z.object({}).optional();

const discoverQuerySchema = z.object({
  body: empty,
  query: z.object({ limit: z.coerce.number().min(1).max(50).optional() }),
  params: empty,
});

const swipeSchema = z.object({
  body: z.object({ toUserId: z.string().min(1), action: z.enum(SWIPE_ACTION) }),
  query: empty,
  params: empty,
});

const matchIdParamSchema = z.object({
  body: empty,
  query: empty,
  params: z.object({ matchId: z.string().min(1) }),
});

const listMessagesSchema = z.object({
  body: empty,
  query: z.object({ page: z.coerce.number().optional(), limit: z.coerce.number().optional() }),
  params: z.object({ matchId: z.string().min(1) }),
});

const sendMessageSchema = z.object({
  body: z.object({
    type: z.enum(MESSAGE_TYPE).default('text'),
    text: z.string().max(2000).optional(),
    blobUrl: z.string().url().optional(),
  }),
  query: empty,
  params: z.object({ matchId: z.string().min(1) }),
});

module.exports = { discoverQuerySchema, swipeSchema, matchIdParamSchema, listMessagesSchema, sendMessageSchema };
