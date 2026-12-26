'use strict';

require('dotenv').config();
const { z } = require('zod');

/**
 * Every setting the API needs, validated once at boot. Fail fast and loud
 * rather than limping along with an undefined secret — that is how field
 * encryption keys end up blank in production.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  API_BASE_URL: z.string().default('http://localhost:4000'),
  APP_NAME: z.string().default('Lik'),
  CORS_ORIGINS: z.string().default(''),

  // Neon: pooled connection string (host contains "-pooler") for the app,
  // direct (non-pooled) string for `prisma migrate` only.
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required (Neon pooled connection string)'),
  DIRECT_URL: z.string().optional().default(''),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),

  REDIS_URL: z.string().default('redis://localhost:6379'),
  USE_REDIS: z.string().default('false'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be a long random string'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be a long random string'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('30d'),
  JWT_ISSUER: z.string().default('lik-api'),
  JWT_AUDIENCE: z.string().default('lik-app'),

  FIELD_ENCRYPTION_KEY: z
    .string()
    .refine((v) => /^[0-9a-fA-F]{64}$/.test(v), 'FIELD_ENCRYPTION_KEY must be 32 bytes (64 hex chars)'),
  HASH_PEPPER: z.string().min(8, 'HASH_PEPPER should be a non-trivial secret'),

  OTP_LENGTH: z.coerce.number().int().min(4).max(8).default(6),
  OTP_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive().default(30),
  OTP_DEV_BYPASS_CODE: z.string().default(''),

  SMS_PROVIDER: z.enum(['console', 'msg91', 'twilio', '2factor']).default('console'),
  MSG91_AUTH_KEY: z.string().optional().default(''),
  MSG91_TEMPLATE_ID: z.string().optional().default(''),
  MSG91_SENDER_ID: z.string().optional().default('LIKAPP'),
  TWILIO_ACCOUNT_SID: z.string().optional().default(''),
  TWILIO_AUTH_TOKEN: z.string().optional().default(''),
  TWILIO_FROM_NUMBER: z.string().optional().default(''),

  BLOB_READ_WRITE_TOKEN: z.string().optional().default(''),
  BLOB_MAX_IMAGE_MB: z.coerce.number().positive().default(15),
  BLOB_MAX_VIDEO_MB: z.coerce.number().positive().default(150),

  KUNDLI_AYANAMSA: z.enum(['lahiri']).default('lahiri'),
  KUNDLI_PROVIDER: z.enum(['internal', 'astrologyapi', 'prokerala']).default('internal'),
  ASTROLOGYAPI_USER_ID: z.string().optional().default(''),
  ASTROLOGYAPI_KEY: z.string().optional().default(''),
  PROKERALA_CLIENT_ID: z.string().optional().default(''),
  PROKERALA_CLIENT_SECRET: z.string().optional().default(''),

  RAZORPAY_KEY_ID: z.string().optional().default(''),
  RAZORPAY_KEY_SECRET: z.string().optional().default(''),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(''),

  FCM_PROJECT_ID: z.string().optional().default(''),
  FCM_CLIENT_EMAIL: z.string().optional().default(''),
  FCM_PRIVATE_KEY: z.string().optional().default(''),

  VIDEO_PROVIDER: z.enum(['agora', 'twilio']).default('agora'),
  AGORA_APP_ID: z.string().optional().default(''),
  AGORA_APP_CERTIFICATE: z.string().optional().default(''),

  SAATHI_PROVIDER: z.enum(['anthropic', 'openai', 'disabled']).default('disabled'),
  ANTHROPIC_API_KEY: z.string().optional().default(''),
  SAATHI_ANTHROPIC_MODEL: z.string().default('claude-sonnet-5-5'),
  OPENAI_API_KEY: z.string().optional().default(''),

  ADMIN_BOOTSTRAP_EMAIL: z.string().optional().default(''),
  ADMIN_BOOTSTRAP_PASSWORD: z.string().optional().default(''),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),

  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment configuration:\n', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const env = parsed.data;
const isProd = env.NODE_ENV === 'production';

if (isProd) {
  const insecureDefaults = [];
  if (env.HASH_PEPPER.length < 16) insecureDefaults.push('HASH_PEPPER');
  if (!env.BLOB_READ_WRITE_TOKEN) insecureDefaults.push('BLOB_READ_WRITE_TOKEN');
  if (env.ADMIN_BOOTSTRAP_PASSWORD === 'change-me-immediately') {
    insecureDefaults.push('ADMIN_BOOTSTRAP_PASSWORD (still the template default)');
  }
  if (insecureDefaults.length) {
    // eslint-disable-next-line no-console
    console.warn('[config] Production is running with weak/missing settings:', insecureDefaults.join(', '));
  }
}

module.exports = {
  env,
  isProd,
  isDev: env.NODE_ENV === 'development',
  isTest: env.NODE_ENV === 'test',
  corsOrigins: env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
};
