'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/core.validators');
const ctrl = require('../controllers/discover.controller');

router.use(requireAuth, requireOnboarded);
router.get('/deck', validate(v.discoverQuerySchema), ctrl.getDeck);

module.exports = router;
