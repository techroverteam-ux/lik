'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/core.validators');
const ctrl = require('../controllers/matches.controller');

router.use(requireAuth, requireOnboarded);
router.get('/', ctrl.listMyMatches);
router.delete('/:matchId', validate(v.matchIdParamSchema), ctrl.unmatch);

module.exports = router;
