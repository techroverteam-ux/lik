'use strict';

const router = require('express').Router();
const { z } = require('zod');
const { requireAuth, requireOnboarded } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const ctrl = require('../controllers/stories.controller');

const storyIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ storyId: z.string().min(1) }),
});

router.use(requireAuth, requireOnboarded);
router.get('/feed', ctrl.getFeed);
router.post('/:storyId/view', validate(storyIdSchema), ctrl.view);
router.delete('/:storyId', validate(storyIdSchema), ctrl.remove);

module.exports = router;
