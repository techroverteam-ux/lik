'use strict';

const { prisma } = require('../config/db');
const { ONBOARDING_STEP } = require('../constants');
const { ok } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiResponse');
const kundliService = require('../services/kundliService');
const mediaService = require('../services/mediaService');
const { encryptField } = require('../utils/crypto');
const referralService = require('../services/referralService');

function pathnameFromUrl(url) {
  return new URL(url).pathname.replace(/^\//, '');
}

/** Onboarding only ever moves forward: re-saving an earlier screen (going
 * back to edit Basics) must not rewind the funnel position. */
function nextStep(current, step) {
  return ONBOARDING_STEP.indexOf(step) > ONBOARDING_STEP.indexOf(current) ? step : current;
}

async function loadUser(userId, extra = {}) {
  const user = await prisma.user.findUnique({ where: { id: userId }, ...extra });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

/** Applies `data` and advances the funnel to `step` in one update. */
async function saveStep(userId, step, data) {
  const user = await loadUser(userId, { select: { onboardingStep: true } });
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { ...data, onboardingStep: nextStep(user.onboardingStep, step) },
    select: { onboardingStep: true },
  });
  return updated.onboardingStep;
}

async function saveBasics(req, res) {
  const { name, dob, gender, showMe } = req.body;
  const onboardingStep = await saveStep(req.userId, 'basics', {
    name,
    dob: new Date(dob),
    gender,
    ...(showMe && { showMe }),
  });
  return ok(res, { onboardingStep });
}

async function saveLocation(req, res) {
  const { city, area, lat, lng } = req.body;
  const onboardingStep = await saveStep(req.userId, 'location', { city, area, lat, lng });
  return ok(res, { onboardingStep });
}

async function saveLifestyleWork(req, res) {
  const { work, profession, smoking, drinking, diet, marital, children } = req.body;
  const user = await loadUser(req.userId, { select: { lifestyle: true } });
  const lifestyle = {
    ...(user.lifestyle || {}),
    ...(profession && { profession }),
    ...(smoking && { smoking }),
    ...(drinking && { drinking }),
    ...(diet && { diet }),
    ...(marital && { marital }),
    ...(children && { children }),
  };
  const onboardingStep = await saveStep(req.userId, 'lifestyle_work', { lifestyle, ...(work && { work }) });
  return ok(res, { onboardingStep });
}

async function saveIntent(req, res) {
  const onboardingStep = await saveStep(req.userId, 'intent', { intent: req.body.intent });
  return ok(res, { onboardingStep });
}

async function savePrompts(req, res) {
  const onboardingStep = await saveStep(req.userId, 'prompts', { prompts: req.body.prompts });
  return ok(res, { onboardingStep });
}

async function savePreferences(req, res) {
  const { ageMin, ageMax, distanceKm, intent } = req.body;
  const user = await loadUser(req.userId, { select: { preferences: true } });
  const current = user.preferences || {};
  const onboardingStep = await saveStep(req.userId, 'preferences', {
    preferences: { ...current, ageMin, ageMax, distanceKm, intent: intent || current.intent || [] },
  });
  return ok(res, { onboardingStep });
}

async function saveKycConsent(req, res) {
  const onboardingStep = await saveStep(req.userId, 'kyc_consent', { kycConsent: true, kycConsentAt: new Date() });
  return ok(res, { onboardingStep });
}

/** Marks onboarding fully complete once photos + selfie + id checks have
 * been done via their own endpoints. The Android app calls this after the
 * last onboarding screen (Verified.js). */
async function completeOnboarding(req, res) {
  const user = await loadUser(req.userId, { select: { kycConsent: true, _count: { select: { photos: true } } } });
  if (user._count.photos === 0) {
    throw new ApiError(422, 'Add at least one photo before finishing onboarding', { code: 'PHOTOS_REQUIRED' });
  }
  if (!user.kycConsent) {
    throw new ApiError(422, 'KYC consent is required before finishing onboarding', { code: 'KYC_REQUIRED' });
  }
  await prisma.user.update({ where: { id: req.userId }, data: { onboardingStep: 'completed' } });
  referralService.markRefereeVerified(req.userId).catch(() => {});
  return ok(res, { onboardingStep: 'completed' });
}

/** Saves birth details and eagerly computes the Kundli chart (marriage:
 * KundliMatch.js needs this before it can show any match). */
async function saveKundliDetails(req, res) {
  const { dob, timeOfBirth, placeOfBirth } = req.body;
  await loadUser(req.userId, { select: { id: true } });
  const profile = await kundliService.computeAndSaveProfile({ userId: req.userId, dob, timeOfBirth, placeOfBirth });
  return ok(res, {
    moonRashi: profile.moonRashiName,
    nakshatra: profile.nakshatraName,
    nakshatraPada: profile.nakshatraPada,
  });
}

/** Selfie check (onboarding: SelfieMatch.js). Stored privately (never
 * publicly reachable) and queued for manual review. An automated liveness +
 * face-match vendor (HyperVerge, IDfy…) is a drop-in replacement for the
 * "pending" status set here — see docs/SECURITY.md. */
async function saveSelfieMatch(req, res) {
  const { blobUrl } = req.body;
  const meta = await mediaService.confirmUpload({ blobUrl, kind: 'selfie_check', userId: req.userId });
  const user = await loadUser(req.userId, {
    select: { onboardingStep: true, selfieBlobUrl: true },
  });
  if (user.selfieBlobUrl && user.selfieBlobUrl !== meta.url) await mediaService.deleteBlob(user.selfieBlobUrl);

  const updated = await prisma.user.update({
    where: { id: req.userId },
    data: {
      selfieStatus: 'pending',
      selfieBlobUrl: meta.url,
      selfieBlobPathname: pathnameFromUrl(meta.url),
      selfieCheckedAt: new Date(),
      verified: false,
      onboardingStep: nextStep(user.onboardingStep, 'selfie_match'),
    },
    select: { selfieStatus: true, onboardingStep: true },
  });
  return ok(res, { selfieStatus: updated.selfieStatus, onboardingStep: updated.onboardingStep });
}

/** Government ID check (onboarding: IdCheck.js). Document number encrypted
 * at rest; the image is private and queued for admin review. */
async function saveIdCheck(req, res) {
  const { blobUrl, documentType, documentNumber } = req.body;
  const meta = await mediaService.confirmUpload({ blobUrl, kind: 'id_document', userId: req.userId });
  const user = await loadUser(req.userId, {
    select: { onboardingStep: true, idDocumentBlobUrl: true },
  });
  if (user.idDocumentBlobUrl && user.idDocumentBlobUrl !== meta.url) await mediaService.deleteBlob(user.idDocumentBlobUrl);

  const updated = await prisma.user.update({
    where: { id: req.userId },
    data: {
      idStatus: 'pending',
      idDocumentType: documentType,
      idDocumentNumberEncrypted: encryptField(documentNumber),
      idDocumentBlobUrl: meta.url,
      idDocumentBlobPathname: pathnameFromUrl(meta.url),
      idCheckedAt: new Date(),
      verified: false,
      onboardingStep: nextStep(user.onboardingStep, 'id_check'),
    },
    select: { idStatus: true, onboardingStep: true },
  });
  return ok(res, { idCheckStatus: updated.idStatus, onboardingStep: updated.onboardingStep });
}

module.exports = {
  saveBasics,
  saveLocation,
  saveLifestyleWork,
  saveIntent,
  savePrompts,
  savePreferences,
  saveKycConsent,
  completeOnboarding,
  saveKundliDetails,
  saveSelfieMatch,
  saveIdCheck,
};
