'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/notifications.controller');

router.use(requireAuth);
router.get('/', ctrl.list);
router.post('/read', ctrl.markRead);

module.exports = router;
