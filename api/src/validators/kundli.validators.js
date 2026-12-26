'use strict';

const { z } = require('zod');

const empty = z.object({}).optional();

const userIdParamSchema = z.object({
  body: empty,
  query: empty,
  params: z.object({ userId: z.string().min(1) }),
});

module.exports = { userIdParamSchema };
