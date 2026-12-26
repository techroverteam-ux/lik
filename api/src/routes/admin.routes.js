'use strict';

const router = require('express').Router();
const { requireAdmin } = require('../middleware/adminAuth');
const { validate } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimit');
const v = require('../validators/admin.validators');
const ctrl = require('../controllers/admin.controller');

// Login is unauthenticated by definition — everything else requires an
// admin bearer token issued by it, on the admin-only audience.
router.post('/login', authLimiter, validate(v.loginSchema), ctrl.login);

router.get('/stats', requireAdmin('moderator'), ctrl.stats);
router.get('/moderation/queue', requireAdmin('moderator'), validate(v.queueQuerySchema), ctrl.getQueue);
router.post('/moderation/reports/:reportId/action', requireAdmin('moderator'), validate(v.actionSchema), ctrl.actionReport);
router.get('/moderation/users/:userId/verification-docs', requireAdmin('moderator'), validate(v.userIdParamSchema), ctrl.getVerificationDocs);
router.post('/moderation/users/:userId/verification-decision', requireAdmin('moderator'), validate(v.verificationDecisionSchema), ctrl.decideVerification);

module.exports = router;
