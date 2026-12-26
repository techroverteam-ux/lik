'use strict';

const { z } = require('zod');
const { GENDER, SHOW_ME, INTENT, MARITAL_STATUS, CHILDREN_PREF, DIET, HABIT } = require('../constants');

const empty = z.object({}).optional();

const basicsSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(60),
    dob: z.coerce.date().refine((d) => {
      const age = (Date.now() - d.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      return age >= 18 && age <= 100;
    }, 'You must be at least 18 years old'),
    gender: z.enum(GENDER),
    showMe: z.enum(SHOW_ME).optional(),
  }),
  query: empty,
  params: empty,
});

const locationSchema = z.object({
  body: z.object({
    city: z.string().trim().min(1).max(80),
    area: z.string().trim().max(80).optional(),
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
  }),
  query: empty,
  params: empty,
});

const lifestyleWorkSchema = z.object({
  body: z.object({
    work: z.string().trim().max(120).optional(),
    profession: z.string().trim().max(120).optional(),
    smoking: z.enum(HABIT).optional(),
    drinking: z.enum(HABIT).optional(),
    diet: z.enum(DIET).optional(),
    marital: z.enum(MARITAL_STATUS).optional(),
    children: z.enum(CHILDREN_PREF).optional(),
  }),
  query: empty,
  params: empty,
});

const intentSchema = z.object({
  body: z.object({ intent: z.enum(INTENT) }),
  query: empty,
  params: empty,
});

const promptsSchema = z.object({
  body: z.object({
    prompts: z
      .array(z.object({ question: z.string().min(1).max(120), answer: z.string().min(1).max(300) }))
      .min(1)
      .max(3),
  }),
  query: empty,
  params: empty,
});

const preferencesSchema = z.object({
  body: z
    .object({
      ageMin: z.coerce.number().min(18).max(70),
      ageMax: z.coerce.number().min(18).max(70),
      distanceKm: z.coerce.number().min(1).max(500),
      intent: z.array(z.enum(INTENT)).optional(),
    })
    .refine((v) => v.ageMin <= v.ageMax, { message: 'ageMin must be <= ageMax', path: ['ageMin'] }),
  query: empty,
  params: empty,
});

const kycConsentSchema = z.object({
  body: z.object({ consent: z.literal(true) }),
  query: empty,
  params: empty,
});

const kundliDetailsSchema = z.object({
  body: z.object({
    dob: z.coerce.date(),
    timeOfBirth: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Use 24h HH:mm format'),
    placeOfBirth: z.object({
      label: z.string().min(1).max(120),
      lat: z.coerce.number().min(-90).max(90),
      lng: z.coerce.number().min(-180).max(180),
      timezone: z.string().min(1),
    }),
  }),
  query: empty,
  params: empty,
});

const selfieMatchSchema = z.object({
  body: z.object({ blobUrl: z.string().url() }),
  query: empty,
  params: empty,
});

const idCheckSchema = z.object({
  body: z.object({
    blobUrl: z.string().url(),
    documentType: z.enum(['aadhaar', 'pan', 'passport', 'driving_licence', 'voter_id']),
    documentNumber: z.string().trim().min(4).max(30),
  }),
  query: empty,
  params: empty,
});

module.exports = {
  basicsSchema,
  locationSchema,
  lifestyleWorkSchema,
  intentSchema,
  promptsSchema,
  preferencesSchema,
  kycConsentSchema,
  kundliDetailsSchema,
  selfieMatchSchema,
  idCheckSchema,
};
