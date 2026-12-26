'use strict';

const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/onboarding', require('./onboarding.routes'));
router.use('/profile', require('./profile.routes'));
router.use('/media', require('./media.routes'));
router.use('/discover', require('./discover.routes'));
router.use('/likes', require('./likes.routes'));
router.use('/matches', require('./matches.routes'));
router.use('/chat', require('./chat.routes'));
router.use('/stories', require('./stories.routes'));
router.use('/kundli', require('./kundli.routes'));
router.use('/subscription', require('./subscription.routes'));
router.use('/referrals', require('./referral.routes'));
router.use('/safety', require('./safety.routes'));
router.use('/saathi', require('./saathi.routes'));
router.use('/notifications', require('./notifications.routes'));
router.use('/video-call', require('./videocall.routes'));
router.use('/admin', require('./admin.routes'));

module.exports = router;
