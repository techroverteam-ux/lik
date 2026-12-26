'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/kundli.validators');
const ctrl = require('../controllers/kundli.controller');

router.use(requireAuth, requireOnboarded);

router.get('/me', ctrl.getMyChart);
router.get('/match/:userId', validate(v.userIdParamSchema), ctrl.matchWithUser);
router.get('/love-score/:userId', validate(v.userIdParamSchema), ctrl.loveScoreWithUser);

module.exports = router;
