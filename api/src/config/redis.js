'use strict';

const Redis = require('ioredis');
const { env } = require('./index');
const logger = require('./logger');

/**
 * Redis is optional. When USE_REDIS=false (single-instance / dev), everything
 * that would use Redis (OTP throttling counters, refresh-token blacklist,
 * distributed rate limiting) falls back to an in-process Map so the app
 * still runs correctly on one instance without extra infra to stand up.
 *
 * In a real multi-instance production deployment, set USE_REDIS=true so rate
 * limits and token revocation are consistent across every server.
 */
class InMemoryStore {
  constructor() {
    this.map = new Map();
  }

  async get(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.map.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key, value, ttlSeconds) {
    this.map.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
    });
    return 'OK';
  }

  async incr(key) {
    const current = Number((await this.get(key)) || 0) + 1;
    const existing = this.map.get(key);
    this.map.set(key, { value: String(current), expiresAt: existing ? existing.expiresAt : null });
    return current;
  }

  async expire(key, ttlSeconds) {
    const entry = this.map.get(key);
    if (entry) entry.expiresAt = Date.now() + ttlSeconds * 1000;
    return 1;
  }

  async del(key) {
    return this.map.delete(key) ? 1 : 0;
  }
}

let client;

if (env.USE_REDIS === 'true') {
  client = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 3, lazyConnect: true });
  client.on('error', (err) => logger.error({ err }, '[redis] error'));
  client.connect().catch((err) => logger.error({ err }, '[redis] failed to connect, falling back is NOT automatic — fix REDIS_URL'));
} else {
  client = new InMemoryStore();
  logger.warn('[redis] USE_REDIS=false — using in-process store. Fine for one instance, not for a cluster.');
}

module.exports = client;
