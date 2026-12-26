'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/misc.validators');
const ctrl = require('../controllers/referral.controller');

router.use(requireAuth);
router.get('/me', ctrl.getMyCode);
router.post('/invite', validate(v.inviteSchema), ctrl.invite);
router.get('/', ctrl.listMine);

module.exports = router;
