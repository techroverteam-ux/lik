'use strict';

/** Prisma `include` that every public-profile read needs. */
const PROFILE_INCLUDE = { photos: { orderBy: { order: 'asc' } } };

function ageFromDob(dob) {
  if (!dob) return undefined;
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

function primaryPhotoUrl(user) {
  const photos = user?.photos || [];
  return (photos.find((p) => p.isPrimary) || photos[0])?.url;
}

/** Shapes a full User row into the public profile fields another user is
 * allowed to see — never phone, never KYC document data, never raw
 * verification internals. Used by discover, profile-detail, likes-you, etc.
 * Expects `photos` to be included (see PROFILE_INCLUDE). */
function toPublicProfile(user, { distanceKm } = {}) {
  return {
    id: user.id,
    name: user.name,
    gender: user.gender,
    age: ageFromDob(user.dob),
    city: user.city,
    area: user.area,
    distance: distanceKm !== undefined ? formatDistance(distanceKm) : undefined,
    photos: (user.photos || [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((p) => ({ id: p.id, url: p.url, isPrimary: p.isPrimary })),
    profileVideoUrl: user.profileVideoUrl || undefined,
    bio: user.bio,
    work: user.work,
    lifestyle: user.lifestyle,
    intent: user.intent,
    prompts: user.prompts,
    verified: user.verified,
    active: isRecentlyActive(user.lastActiveAt),
  };
}

/** The signed-in user's own view of their account (GET /me). Includes their
 * own settings but still no encrypted/KYC internals — those columns are
 * omitted at the Prisma client level (src/config/db.js). */
function toSelfProfile(user) {
  return {
    ...toPublicProfile(user),
    dob: user.dob,
    showMe: user.showMe,
    preferences: user.preferences,
    onboardingStep: user.onboardingStep,
    kycConsent: user.kycConsent,
    selfieStatus: user.selfieStatus,
    idStatus: user.idStatus,
    subscription: { plan: user.subscriptionPlan, expiresAt: user.subscriptionExpiresAt },
    referralCode: user.referralCode,
    status: user.status,
    createdAt: user.createdAt,
  };
}

function isRecentlyActive(lastActiveAt) {
  if (!lastActiveAt) return false;
  return Date.now() - new Date(lastActiveAt).getTime() < 15 * 60 * 1000;
}

function formatDistance(km) {
  if (km < 1) return '<1 km';
  return `${Math.round(km)} km`;
}

module.exports = { toPublicProfile, toSelfProfile, isRecentlyActive, ageFromDob, primaryPhotoUrl, PROFILE_INCLUDE };
