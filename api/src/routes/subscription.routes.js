'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/misc.validators');
const ctrl = require('../controllers/subscription.controller');

router.use(requireAuth);
router.get('/plans', ctrl.getPlans);
router.get('/me', ctrl.getMySubscription);
router.post('/order', validate(v.createOrderSchema), ctrl.createOrder);
router.post('/verify', validate(v.verifyPaymentSchema), ctrl.verifyPayment);

module.exports = router;
