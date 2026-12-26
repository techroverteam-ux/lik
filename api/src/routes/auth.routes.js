'use strict';

const router = require('express').Router();
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { authLimiter, otpDispatchLimiter } = require('../middleware/rateLimit');
const { requestOtpSchema, verifyOtpSchema, refreshSchema } = require('../validators/auth.validators');
const ctrl = require('../controllers/auth.controller');

router.post('/otp/request', otpDispatchLimiter, authLimiter, validate(requestOtpSchema), ctrl.requestOtp);
router.post('/otp/verify', authLimiter, validate(verifyOtpSchema), ctrl.verifyOtp);
router.post('/refresh', authLimiter, validate(refreshSchema), ctrl.refresh);
router.post('/logout', validate(refreshSchema), ctrl.logout);
router.post('/logout-all', requireAuth, ctrl.logoutAllDevices);

module.exports = router;
