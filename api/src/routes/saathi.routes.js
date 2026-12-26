'use strict';

const router = require('express').Router();
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/misc.validators');
const ctrl = require('../controllers/saathi.controller');

router.use(requireAuth, requireOnboarded);
router.post('/message', validate(v.saathiMessageSchema), ctrl.send);
router.get('/history', ctrl.history);
router.delete('/history', ctrl.clear);

module.exports = router;
