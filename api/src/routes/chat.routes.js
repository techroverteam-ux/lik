'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/core.validators');
const ctrl = require('../controllers/chat.controller');

router.use(requireAuth, requireOnboarded);
router.get('/:matchId/messages', validate(v.listMessagesSchema), ctrl.getMessages);
router.post('/:matchId/messages', validate(v.sendMessageSchema), ctrl.postMessage);
router.post('/:matchId/read', validate(v.matchIdParamSchema), ctrl.postRead);

module.exports = router;
