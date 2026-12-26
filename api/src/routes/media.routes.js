'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/media.validators');
const ctrl = require('../controllers/media.controller');

router.use(requireAuth);

// Step 1: mint a presigned direct-to-Vercel-Blob upload URL.
router.post('/upload-url', validate(v.uploadUrlSchema), ctrl.getUploadUrl);

// Step 2: confirm a completed upload and attach it to the right place.
router.post('/photos/confirm', validate(v.confirmProfilePhotoSchema), ctrl.confirmProfilePhoto);
router.delete('/photos/:photoId', validate(v.photoParamsSchema), ctrl.deletePhoto);
router.post('/profile-video/confirm', validate(v.confirmProfileVideoSchema), ctrl.confirmProfileVideo);
router.post('/status/confirm', validate(v.confirmStatusSchema), ctrl.confirmStatus);

module.exports = router;
