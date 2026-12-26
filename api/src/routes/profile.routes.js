'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/profile.validators');
const ctrl = require('../controllers/profile.controller');

router.use(requireAuth);

router.get('/me', ctrl.getMe);
router.patch('/me/bio', validate(v.bioSchema), ctrl.updateBio);
router.post('/me/heartbeat', ctrl.heartbeat);
router.delete('/me', ctrl.deleteMyAccount);
router.post('/me/fcm-token', validate(v.fcmTokenSchema), ctrl.registerFcmToken);
router.delete('/me/fcm-token', validate(v.fcmTokenSchema), ctrl.removeFcmToken);
router.get('/:userId', validate(v.userIdParamSchema), ctrl.getPublicProfile);

module.exports = router;
