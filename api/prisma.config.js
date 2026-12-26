'use strict';

// Prisma 7 config. Migrations use DIRECT_URL (Neon's non-pooled host) because
// schema changes can't run through Neon's PgBouncer pooler. The running API
// uses DATABASE_URL (the pooled "-pooler" host) — see src/config/db.js.
require('dotenv').config();
const { defineConfig } = require('prisma/config');

module.exports = defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node scripts/seed.js',
  },
  // Omitted when unset so `prisma generate` works in CI and Vercel builds.
  ...(process.env.DIRECT_URL ? { datasource: { url: process.env.DIRECT_URL } } : {}),
});
