'use strict';

const subscriptionService = require('../services/subscriptionService');
const { ok, created } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiResponse');

async function getPlans(req, res) {
  return ok(res, { plans: subscriptionService.PLAN_CATALOG });
}

async function getMySubscription(req, res) {
  const sub = await subscriptionService.getMySubscription(req.userId);
  return ok(res, sub);
}

async function createOrder(req, res) {
  const order = await subscriptionService.createOrder(req.userId, req.body.plan);
  return created(res, order);
}

/** Client-side confirmation right after Razorpay Checkout succeeds — a
 * fast-path UX signal only. The webhook (razorpay.controller.js) is what
 * actually activates Gold; this just tells the app "looks good, we'll
 * confirm shortly" without trusting the client to grant itself Gold. */
async function verifyPayment(req, res) {
  const { orderId, paymentId, signature } = req.body;
  const valid = subscriptionService.verifyCheckoutSignature({ orderId, paymentId, signature });
  if (!valid) throw new ApiError(400, 'Signature verification failed', { code: 'BAD_SIGNATURE' });
  return ok(res, { message: 'Payment verified — activating shortly' });
}

module.exports = { getPlans, getMySubscription, createOrder, verifyPayment };
