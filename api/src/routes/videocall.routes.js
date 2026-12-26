'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/misc.validators');
const ctrl = require('../controllers/videocall.controller');

router.use(requireAuth, requireOnboarded);
router.post('/start', validate(v.videoCallSchema), ctrl.startCall);

module.exports = router;
