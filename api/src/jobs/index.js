'use strict';

const cron = require('node-cron');
const logger = require('../config/logger');
const { prisma } = require('../config/db');
const mediaService = require('../services/mediaService');

/**
 * Periodic maintenance. Postgres has no TTL indexes (MongoDB used them for
 * OtpSession, RefreshToken and Story), so expiry is enforced in every query
 * *and* expired rows are purged here so tables don't grow forever.
 *
 * If you run more than one API instance, run jobs on just one of them
 * (set RUN_JOBS=false on the others) — every job is idempotent, so a double
 * run is harmless, just wasted work.
 */

async function expireSubscriptions() {
  const now = new Date();
  const expired = await prisma.subscription.updateMany({
    where: { status: 'active', expiresAt: { lt: now } },
    data: { status: 'expired' },
  });
  // Drop users whose cached Gold expiry has passed back to free, so
  // likeService.isGoldActive and the likes-you gate stay correct even if the
  // user never opens the app again.
  const users = await prisma.user.updateMany({
    where: { subscriptionPlan: { not: 'free' }, subscriptionExpiresAt: { lt: now } },
    data: { subscriptionPlan: 'free' },
  });
  if (expired.count || users.count) {
    logger.info({ subscriptions: expired.count, users: users.count }, '[jobs] expired subscriptions swept');
  }
}

async function purgeExpiredRows() {
  const now = new Date();
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [otps, tokens] = await Promise.all([
    prisma.otpSession.deleteMany({ where: { expiresAt: { lt: dayAgo } } }),
    prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);

  // Stories: delete the media blob first, then the row (in batches).
  let stories = 0;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const batch = await prisma.story.findMany({
      where: { expiresAt: { lt: now } },
      select: { id: true, mediaUrl: true },
      take: 100,
    });
    if (batch.length === 0) break;
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(batch.map((s) => mediaService.deleteBlob(s.mediaUrl)));
    // eslint-disable-next-line no-await-in-loop
    await prisma.story.deleteMany({ where: { id: { in: batch.map((s) => s.id) } } });
    stories += batch.length;
    if (batch.length < 100) break;
  }

  if (otps.count || tokens.count || stories) {
    logger.info({ otps: otps.count, refreshTokens: tokens.count, stories }, '[jobs] purged expired rows');
  }
}

function schedule(expression, name, fn) {
  cron.schedule(expression, async () => {
    try {
      await fn();
    } catch (err) {
      logger.error({ err }, `[jobs] ${name} failed`);
    }
  });
}

function startJobs() {
  if (process.env.RUN_JOBS === 'false') {
    logger.info('[jobs] RUN_JOBS=false — scheduled jobs disabled on this instance');
    return;
  }
  schedule('0 * * * *', 'expireSubscriptions', expireSubscriptions); // hourly
  schedule('*/15 * * * *', 'purgeExpiredRows', purgeExpiredRows); // every 15 min
  logger.info('[jobs] scheduled jobs registered');
}

module.exports = { startJobs, expireSubscriptions, purgeExpiredRows };
