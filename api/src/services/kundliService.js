'use strict';

const { DateTime } = require('luxon');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');
const { computeChart } = require('./kundli/chart');
const { matchAshtakoot } = require('./kundli/ashtakoot');
const { matchViaProvider, isProviderConfigured } = require('./kundli/provider');
const { loveScore } = require('./kundli/loveScore');

async function computeAndSaveProfile({ userId, dob, timeOfBirth, placeOfBirth }) {
  const chart = computeChart({ dob, timeOfBirth, placeOfBirth });

  const data = {
    dob: new Date(dob),
    timeOfBirth,
    placeOfBirth,
    ayanamsa: env.KUNDLI_AYANAMSA,
    moonLongitude: chart.moonLongitude,
    sunLongitude: chart.sunLongitude,
    moonRashi: chart.moonRashi,
    moonRashiName: chart.moonRashiName,
    nakshatra: chart.nakshatra,
    nakshatraName: chart.nakshatraName,
    nakshatraPada: chart.nakshatraPada,
    computedAt: new Date(),
  };
  const profile = await prisma.kundliProfile.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });

  return profile;
}

/** Formats a koota breakdown into the {label, score, total}[] shape the
 * Lik app's KundliMatch.js screen already renders (see src/data/mock.js). */
function toUiKootaList(kootaObj) {
  return Object.values(kootaObj).map((k) => ({ label: k.label, score: k.score, total: k.max }));
}

function toBirthPayload(profile) {
  const local = DateTime.fromJSDate(new Date(profile.dob));
  const [hour, minute] = profile.timeOfBirth.split(':').map(Number);
  return {
    day: local.day,
    month: local.month,
    year: local.year,
    hour,
    minute,
    lat: profile.placeOfBirth.lat,
    lng: profile.placeOfBirth.lng,
    tzOffsetHours: DateTime.now().setZone(profile.placeOfBirth.timezone).offset / 60,
  };
}

/**
 * Matches two users' Kundli profiles. Uses the internal Ashtakoot engine by
 * default; if KUNDLI_PROVIDER points at a configured third-party API, that
 * result is used instead (and the internal result is still attached as
 * `internalCrossCheck` so a mismatch between the two is visible rather than
 * silently picking one).
 */
async function matchUsers(userIdA, userIdB) {
  const [profileA, profileB] = await Promise.all([
    prisma.kundliProfile.findUnique({ where: { userId: userIdA } }),
    prisma.kundliProfile.findUnique({ where: { userId: userIdB } }),
  ]);

  if (!profileA || !profileB) {
    throw new ApiError(422, 'Both users must complete their Kundli birth details first', { code: 'KUNDLI_PROFILE_MISSING' });
  }

  const internalResult = matchAshtakoot(profileA, profileB);
  const uiKootaList = toUiKootaList(internalResult.koota);

  if (env.KUNDLI_PROVIDER !== 'internal' && isProviderConfigured()) {
    try {
      const providerResult = await matchViaProvider({
        groomBirth: toBirthPayload(profileA),
        brideBirth: toBirthPayload(profileB),
      });
      return {
        engine: env.KUNDLI_PROVIDER,
        totalScore: providerResult.totalScore,
        maxScore: providerResult.maxScore,
        verdict: providerResult.verdict,
        koota: uiKootaList, // per-koota breakdown from the internal engine, since most providers only return the total
        doshas: internalResult.doshas,
        internalCrossCheck: { totalScore: internalResult.totalScore, verdict: internalResult.verdict },
      };
    } catch (err) {
      // Provider failure never blocks the feature — fall back to the
      // internal engine and say so, rather than a 500.
      return {
        engine: 'internal',
        providerError: err.message,
        totalScore: internalResult.totalScore,
        maxScore: internalResult.maxScore,
        verdict: internalResult.verdict,
        koota: uiKootaList,
        doshas: internalResult.doshas,
      };
    }
  }

  return {
    engine: 'internal',
    totalScore: internalResult.totalScore,
    maxScore: internalResult.maxScore,
    verdict: internalResult.verdict,
    koota: uiKootaList,
    doshas: internalResult.doshas,
  };
}

async function fetchLoveScore(userIdA, userIdB) {
  const [a, b] = await Promise.all([
    prisma.user.findUnique({ where: { id: userIdA }, select: { name: true, dob: true } }),
    prisma.user.findUnique({ where: { id: userIdB }, select: { name: true, dob: true } }),
  ]);
  if (!a || !b) throw new ApiError(404, 'User not found');
  return loveScore(a.name || 'A', String(a.dob), b.name || 'B', String(b.dob));
}

module.exports = { computeAndSaveProfile, matchUsers, fetchLoveScore };
