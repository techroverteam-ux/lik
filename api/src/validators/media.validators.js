'use strict';

const { z } = require('zod');
const { MEDIA_KIND } = require('../constants');

const empty = z.object({}).optional();

const uploadUrlSchema = z.object({
  body: z.object({
    kind: z.enum(MEDIA_KIND),
    contentType: z.string().min(3).max(100),
  }),
  query: empty,
  params: empty,
});

const confirmProfilePhotoSchema = z.object({
  body: z.object({
    blobUrl: z.string().url(),
    isPrimary: z.boolean().optional(),
  }),
  query: empty,
  params: empty,
});

const confirmProfileVideoSchema = z.object({
  body: z.object({ blobUrl: z.string().url() }),
  query: empty,
  params: empty,
});

const confirmStatusSchema = z.object({
  body: z.object({
    blobUrl: z.string().url(),
    mediaType: z.enum(['image', 'video']),
    caption: z.string().max(200).optional(),
  }),
  query: empty,
  params: empty,
});

const photoParamsSchema = z.object({
  body: empty,
  query: empty,
  params: z.object({ photoId: z.string().min(1) }),
});

module.exports = {
  uploadUrlSchema,
  confirmProfilePhotoSchema,
  confirmProfileVideoSchema,
  confirmStatusSchema,
  photoParamsSchema,
};
