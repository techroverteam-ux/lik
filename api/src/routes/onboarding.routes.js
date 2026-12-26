'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const v = require('../validators/onboarding.validators');
const ctrl = require('../controllers/onboarding.controller');

router.use(requireAuth);

router.put('/basics', validate(v.basicsSchema), ctrl.saveBasics);
router.put('/location', validate(v.locationSchema), ctrl.saveLocation);
router.put('/lifestyle-work', validate(v.lifestyleWorkSchema), ctrl.saveLifestyleWork);
router.put('/intent', validate(v.intentSchema), ctrl.saveIntent);
router.put('/prompts', validate(v.promptsSchema), ctrl.savePrompts);
router.put('/preferences', validate(v.preferencesSchema), ctrl.savePreferences);
router.post('/kyc-consent', validate(v.kycConsentSchema), ctrl.saveKycConsent);
router.put('/kundli-details', validate(v.kundliDetailsSchema), ctrl.saveKundliDetails);
router.post('/selfie-match', validate(v.selfieMatchSchema), ctrl.saveSelfieMatch);
router.post('/id-check', validate(v.idCheckSchema), ctrl.saveIdCheck);
router.post('/complete', ctrl.completeOnboarding);

module.exports = router;
