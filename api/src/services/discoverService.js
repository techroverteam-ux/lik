'use strict';

const { prisma } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const { toPublicProfile, PROFILE_INCLUDE } = require('./profileService');
const { distanceKm } = require('../utils/geo');

const SHOW_ME_TO_GENDER = {
  Men: ['Man'],
  Women: ['Woman'],
  Everyone: ['Man', 'Woman', 'Non-binary'],
};

// What a candidate's own "show me" must allow for *me* to appear to them.
const GENDER_TO_SHOW_ME = {
  Man: ['Men', 'Everyone'],
  Woman: ['Women', 'Everyone'],
  'Non-binary': ['Everyone'],
};

const KM_PER_DEG_LAT = 111.32;

/** Lat/lng box that fully contains a circle of `radiusKm` — a cheap,
 * index-friendly prefilter; exact haversine distance is applied after. */
function boundingBox(lat, lng, radiusKm) {
  const dLat = radiusKm / KM_PER_DEG_LAT;
  const dLng = radiusKm / (KM_PER_DEG_LAT * Math.max(Math.cos((lat * Math.PI) / 180), 0.01));
  return { minLat: lat - dLat, maxLat: lat + dLat, minLng: lng - dLng, maxLng: lng + dLng };
}

/**
 * Builds the swipe deck (core: Discover.js): people the user hasn't already
 * swiped on, within their stated preferences, mutually compatible on
 * "show me", excluding blocks in either direction and the user themself.
 * Nearest-first when both sides have coordinates, otherwise same-city by
 * recent activity.
 */
async function getDiscoverDeck(userId, { limit = 15 } = {}) {
  const me = await prisma.user.findUnique({ where: { id: userId } });
  if (!me) throw new ApiError(404, 'User not found');

  const prefs = { ageMin: 21, ageMax: 40, distanceKm: 25, intent: [], ...(me.preferences || {}) };
  const genderFilter = SHOW_ME_TO_GENDER[me.showMe] || SHOW_ME_TO_GENDER.Everyone;

  const minDob = new Date();
  minDob.setFullYear(minDob.getFullYear() - prefs.ageMax - 1);
  const maxDob = new Date();
  maxDob.setFullYear(maxDob.getFullYear() - prefs.ageMin);

  const where = {
    id: { not: userId },
    status: 'active',
    onboardingStep: 'completed',
    gender: { in: genderFilter },
    dob: { gte: minDob, lte: maxDob },
    // Not already swiped by me (NOT EXISTS — scales without loading ids).
    likesReceived: { none: { fromUserId: userId } },
    // No block in either direction.
    blocksMade: { none: { blockedUserId: userId } },
    blockedBy: { none: { blockerId: userId } },
  };
  if (me.gender && GENDER_TO_SHOW_ME[me.gender]) where.showMe = { in: GENDER_TO_SHOW_ME[me.gender] };
  if (Array.isArray(prefs.intent) && prefs.intent.length) where.intent = { in: prefs.intent };

  const hasGeo = typeof me.lat === 'number' && typeof me.lng === 'number';

  if (hasGeo) {
    const box = boundingBox(me.lat, me.lng, prefs.distanceKm);
    const rows = await prisma.user.findMany({
      where: {
        ...where,
        lat: { gte: box.minLat, lte: box.maxLat },
        lng: { gte: box.minLng, lte: box.maxLng },
      },
      include: PROFILE_INCLUDE,
      orderBy: { lastActiveAt: 'desc' },
      take: Math.min(limit * 8, 400), // over-fetch, then trim the box corners by exact distance
    });
    return rows
      .map((c) => ({ c, km: distanceKm([me.lng, me.lat], [c.lng, c.lat]) }))
      .filter(({ km }) => km <= prefs.distanceKm)
      .sort((a, b) => a.km - b.km)
      .slice(0, limit)
      .map(({ c, km }) => toPublicProfile(c, { distanceKm: km }));
  }

  // No coordinates yet (location step skipped/pending) — same city, most
  // recently active first.
  const rows = await prisma.user.findMany({
    where: { ...where, ...(me.city ? { city: me.city } : {}) },
    include: PROFILE_INCLUDE,
    orderBy: { lastActiveAt: 'desc' },
    take: limit,
  });
  return rows.map((c) => toPublicProfile(c));
}

module.exports = { getDiscoverDeck };
