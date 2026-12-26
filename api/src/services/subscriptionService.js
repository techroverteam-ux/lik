'use strict';

const crypto = require('crypto');
const { DateTime } = require('luxon');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');
const { timingSafeEqual } = require('../utils/crypto');
const logger = require('../config/logger');

// account: GoldPricing.js pricing, kept server-side as the source of truth
// so a compromised/modified client can never negotiate its own price.
const PLAN_CATALOG = {
  gold_monthly: { amountPaise: 39900, durationMonths: 1, label: '1 month' },
  gold_quarterly: { amountPaise: 89900, durationMonths: 3, label: '3 months' },
  gold_yearly: { amountPaise: 249900, durationMonths: 12, label: '12 months' },
};

function assertConfigured() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new ApiError(500, 'Payments are not configured', { code: 'PAYMENTS_NOT_CONFIGURED' });
  }
}

async function createOrder(userId, plan) {
  const catalogEntry = PLAN_CATALOG[plan];
  if (!catalogEntry) throw new ApiError(400, 'Unknown plan', { code: 'BAD_PLAN' });
  assertConfigured();

  const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
  const receipt = `lik_${userId}_${Date.now()}`;

  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: catalogEntry.amountPaise, currency: 'INR', receipt, notes: { userId, plan } }),
  });
  if (!res.ok) {
    const errBody = await res.text();
    logger.error({ status: res.status, errBody }, '[razorpay] order creation failed');
    throw new ApiError(502, 'Could not start payment. Please try again.', { code: 'PAYMENT_PROVIDER_ERROR' });
  }
  const order = await res.json();

  await prisma.payment.create({
    data: {
      userId,
      provider: 'razorpay',
      providerOrderId: order.id,
      amountPaise: catalogEntry.amountPaise,
      plan,
      status: 'created',
    },
  });

  return { orderId: order.id, amountPaise: catalogEntry.amountPaise, currency: 'INR', keyId: env.RAZORPAY_KEY_ID };
}

/** Verifies the signature Razorpay's checkout SDK returns to the client
 * after a successful payment (order_id|payment_id HMAC'd with the key
 * secret) — this is the client-side confirmation path. The webhook below
 * is the authoritative, server-to-server path and is what actually
 * activates the subscription; this function alone should never grant Gold. */
function verifyCheckoutSignature({ orderId, paymentId, signature }) {
  const expected = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  // Length-checked compare: a missing/short signature returns false instead
  // of node's raw timingSafeEqual throwing RangeError (→ 500).
  return timingSafeEqual(expected, signature || '');
}

/** Verifies the X-Razorpay-Signature header on an incoming webhook against
 * the RAW request body (must be captured before JSON parsing — see
 * app.js's raw-body route for /webhooks/razorpay). */
function verifyWebhookSignature(rawBody, signatureHeader) {
  const expected = crypto.createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest('hex');
  return timingSafeEqual(expected, signatureHeader || '');
}

async function activateSubscriptionFromWebhook(event) {
  const payload = event.payload?.payment?.entity;
  if (!payload) return;

  const payment = await prisma.payment.findUnique({ where: { providerOrderId: payload.order_id } });
  if (!payment) {
    logger.warn({ orderId: payload.order_id }, '[razorpay webhook] unknown order');
    return;
  }

  const captured = event.event === 'payment.captured';

  await prisma.$transaction(async (tx) => {
    // Idempotent and race-safe: only the first delivery flips a not-yet-
    // captured payment. Razorpay redelivers webhooks, sometimes concurrently.
    const flipped = await tx.payment.updateMany({
      where: { id: payment.id, status: { not: 'captured' } },
      data: {
        status: captured ? 'captured' : 'failed',
        providerPaymentId: payload.id,
        rawWebhookEvent: event,
      },
    });
    if (flipped.count === 0 || !captured) return;

    const catalogEntry = PLAN_CATALOG[payment.plan];
    const user = await tx.user.findUnique({
      where: { id: payment.userId },
      select: { subscriptionPlan: true, subscriptionExpiresAt: true },
    });
    // Renewing early stacks on top of the remaining Gold time.
    const now = new Date();
    const base =
      user?.subscriptionPlan !== 'free' && user?.subscriptionExpiresAt && user.subscriptionExpiresAt > now
        ? user.subscriptionExpiresAt
        : now;
    const expiresAt = DateTime.fromJSDate(base).plus({ months: catalogEntry.durationMonths }).toJSDate();

    await tx.subscription.create({
      data: {
        userId: payment.userId,
        plan: payment.plan,
        status: 'active',
        startedAt: now,
        expiresAt,
        paymentId: payment.id,
      },
    });
    await tx.user.update({
      where: { id: payment.userId },
      data: { subscriptionPlan: payment.plan, subscriptionExpiresAt: expiresAt },
    });
  });
}

async function getMySubscription(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionPlan: true, subscriptionExpiresAt: true },
  });
  const active =
    user && user.subscriptionPlan !== 'free' && user.subscriptionExpiresAt && user.subscriptionExpiresAt > new Date();
  return {
    plan: active ? user.subscriptionPlan : 'free',
    expiresAt: active ? user.subscriptionExpiresAt : null,
  };
}

module.exports = {
  PLAN_CATALOG,
  createOrder,
  verifyCheckoutSignature,
  verifyWebhookSignature,
  activateSubscriptionFromWebhook,
  getMySubscription,
};
