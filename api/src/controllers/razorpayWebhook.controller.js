'use strict';

const subscriptionService = require('../services/subscriptionService');
const { ApiError } = require('../utils/apiResponse');
const logger = require('../config/logger');

/**
 * Mounted on the RAW body (see app.js — this route must NOT go through the
 * general express.json() parser, or signature verification below would be
 * checking against a re-serialized body that doesn't byte-for-byte match
 * what Razorpay signed).
 */
async function handleWebhook(req, res) {
  const signature = req.headers['x-razorpay-signature'];
  const valid = subscriptionService.verifyWebhookSignature(req.body, signature);
  if (!valid) throw new ApiError(401, 'Invalid webhook signature', { code: 'BAD_WEBHOOK_SIGNATURE' });

  const event = JSON.parse(req.body.toString('utf8'));
  logger.info({ event: event.event }, '[razorpay webhook] received');

  await subscriptionService.activateSubscriptionFromWebhook(event);

  res.status(200).json({ received: true });
}

module.exports = { handleWebhook };
