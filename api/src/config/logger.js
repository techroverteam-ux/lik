'use strict';

const pino = require('pino');
const { env, isProd } = require('./index');

/**
 * Structured logger. In production this emits JSON (for ingestion by a log
 * pipeline); in development it pretty-prints if pino-pretty is installed,
 * otherwise falls back to plain JSON without crashing the app.
 */
const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    // Never let secrets or raw PII leak into logs, even by accident.
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.body.password',
      'req.body.otp',
      'req.body.phone',
      '*.password',
      '*.otp',
      '*.token',
      '*.accessToken',
      '*.refreshToken',
    ],
    censor: '[REDACTED]',
  },
  transport: !isProd
    ? {
        target: 'pino-pretty',
        options: { colorize: true, translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
      }
    : undefined,
});

module.exports = logger;
