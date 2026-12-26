'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/core.validators');
const ctrl = require('../controllers/likes.controller');

router.use(requireAuth, requireOnboarded);
router.post('/swipe', validate(v.swipeSchema), ctrl.swipe);
router.get('/likes-you', ctrl.getLikesYou);

module.exports = router;
