'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/misc.validators');
const ctrl = require('../controllers/safety.controller');

router.use(requireAuth);
router.post('/report', validate(v.reportSchema), ctrl.report);
router.post('/block', validate(v.blockSchema), ctrl.block);
router.delete('/block/:userId', validate(v.unblockParamsSchema), ctrl.unblock);
router.get('/blocked', ctrl.listBlocked);

module.exports = router;
