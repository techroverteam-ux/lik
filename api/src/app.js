'use strict';

require('express-async-errors'); // must load before routes are required, patches Express to catch async route errors

const path = require('path');
const express = require('express');
const compression = require('compression');
const pinoHttp = require('pino-http');
const { env } = require('./config');
const logger = require('./config/logger');
const {
  helmetMiddleware,
  corsMiddleware,
  sanitizeMiddleware,
  hppMiddleware,
  xssSanitize,
} = require('./middleware/security');
const { generalLimiter } = require('./middleware/rateLimit');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { ok } = require('./utils/apiResponse');
const razorpayWebhookController = require('./controllers/razorpayWebhook.controller');
const apiRoutes = require('./routes');

const app = express();

app.set('trust proxy', 1); // correct req.ip behind a load balancer/reverse proxy (Render, Nginx, etc.)
app.disable('x-powered-by');

app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/health' } }));
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compression());

// Razorpay webhook needs the RAW body for HMAC signature verification —
// mounted before express.json() so it never gets re-serialized.
app.post(
  '/api/v1/webhooks/razorpay',
  express.raw({ type: 'application/json', limit: '1mb' }),
  razorpayWebhookController.handleWebhook,
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(sanitizeMiddleware);
app.use(hppMiddleware);
app.use(xssSanitize);
app.use(generalLimiter);

app.get('/health', (req, res) => ok(res, { status: 'ok', env: env.NODE_ENV, time: new Date().toISOString() }));

app.get('/downloadapp', (req, res) => res.sendFile(path.join(__dirname, '../public/downloadapp.html')));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../public/index.html')));
app.get('/favicon.png', (req, res) => res.sendFile(path.join(__dirname, '../public/favicon.png')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, '../public/admin.html')));

// Vercel Cron calls this; long-running hosts use node-cron (src/jobs) instead.
app.get('/cron/maintenance', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ success: false });
  }
  const jobs = require('./jobs');
  await jobs.expireSubscriptions();
  await jobs.purgeExpiredRows();
  return ok(res, { status: 'done' });
});

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
