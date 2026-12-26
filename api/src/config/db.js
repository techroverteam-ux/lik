'use strict';

const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { env } = require('./index');
const logger = require('./logger');

/**
 * Neon Postgres via Prisma 7 + the node-postgres driver adapter.
 *
 * DATABASE_URL should be Neon's *pooled* connection string (the host with
 * "-pooler" in it). The API is a long-running process (Socket.io, cron), so a
 * normal TCP pool is the right fit — Neon's serverless/WebSocket driver is for
 * edge/serverless functions and isn't needed here.
 *
 * `omit` hides sensitive columns from every query by default — the Postgres
 * equivalent of the old Mongoose `select: false`. A query that genuinely needs
 * one of them opts back in with `omit: { field: false }` (see otpService,
 * moderationService, onboarding.controller).
 */
const SENSITIVE_OMIT = {
  user: {
    phoneEncrypted: true,
    selfieBlobUrl: true,
    selfieBlobPathname: true,
    idDocumentNumberEncrypted: true,
    idDocumentBlobUrl: true,
    idDocumentBlobPathname: true,
  },
  adminUser: { passwordHash: true },
  otpSession: { codeHash: true },
  payment: { rawWebhookEvent: true },
};

function createClient() {
  const adapter = new PrismaPg({
    connectionString: env.DATABASE_URL,
    max: env.DB_POOL_MAX,
    // Neon suspends idle computes; keep connection attempts patient enough
    // to ride out a cold start (~0.5–2s) without hanging forever.
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
  });
  return new PrismaClient({
    adapter,
    omit: SENSITIVE_OMIT,
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

// One client per process (also survives nodemon/jest module re-evaluation).
const prisma = global.__likPrisma || createClient();
if (env.NODE_ENV !== 'production') global.__likPrisma = prisma;

async function connectDB() {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  logger.info('[db] connected to Postgres');
  return prisma;
}

async function disconnectDB() {
  await prisma.$disconnect();
}

module.exports = { prisma, connectDB, disconnectDB, SENSITIVE_OMIT };
