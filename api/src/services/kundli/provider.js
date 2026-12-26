'use strict';

const { env } = require('../../config');

/**
 * Pluggable third-party astrology provider — used when KUNDLI_PROVIDER is
 * set to something other than "internal". Both adapters below call
 * well-known Indian-market astrology API vendors; fill in credentials in
 * .env to activate one. Each adapter must return the same shape as
 * src/services/kundli/ashtakoot.js's matchAshtakoot() so callers never need
 * to know which engine actually produced the result.
 */

async function astrologyApiAdapter({ groomBirth, brideBirth }) {
  const auth = Buffer.from(`${env.ASTROLOGYAPI_USER_ID}:${env.ASTROLOGYAPI_KEY}`).toString('base64');
  const res = await fetch('https://json.astrologyapi.com/v1/match_making_ashtakoot_points', {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json', 'Accept-Language': 'en' },
    body: JSON.stringify({
      m_day: groomBirth.day, m_month: groomBirth.month, m_year: groomBirth.year,
      m_hour: groomBirth.hour, m_min: groomBirth.minute, m_lat: groomBirth.lat, m_lon: groomBirth.lng, m_tzone: groomBirth.tzOffsetHours,
      f_day: brideBirth.day, f_month: brideBirth.month, f_year: brideBirth.year,
      f_hour: brideBirth.hour, f_min: brideBirth.minute, f_lat: brideBirth.lat, f_lon: brideBirth.lng, f_tzone: brideBirth.tzOffsetHours,
    }),
  });
  if (!res.ok) throw new Error(`AstrologyAPI request failed: ${res.status}`);
  const data = await res.json();
  // Normalize AstrologyAPI's response shape into our internal shape.
  return {
    totalScore: data.total_points,
    maxScore: 36,
    verdict: data.total_points >= 32 ? 'excellent' : data.total_points >= 24 ? 'good' : data.total_points >= 18 ? 'average' : 'not_recommended',
    source: 'astrologyapi',
    raw: data,
  };
}

async function prokeralaAdapter() {
  // Prokerala uses OAuth2 client-credentials — token fetch + call omitted
  // here for brevity; wire PROKERALA_CLIENT_ID/SECRET and their
  // /v2/astrology/kundli-matching endpoint the same way as astrologyApiAdapter.
  throw new Error('Prokerala adapter not yet wired — set KUNDLI_PROVIDER=internal or astrologyapi, or implement this adapter.');
}

async function matchViaProvider(payload) {
  if (env.KUNDLI_PROVIDER === 'astrologyapi') return astrologyApiAdapter(payload);
  if (env.KUNDLI_PROVIDER === 'prokerala') return prokeralaAdapter(payload);
  throw new Error(`Unknown KUNDLI_PROVIDER: ${env.KUNDLI_PROVIDER}`);
}

function isProviderConfigured() {
  if (env.KUNDLI_PROVIDER === 'astrologyapi') return Boolean(env.ASTROLOGYAPI_USER_ID && env.ASTROLOGYAPI_KEY);
  if (env.KUNDLI_PROVIDER === 'prokerala') return Boolean(env.PROKERALA_CLIENT_ID && env.PROKERALA_CLIENT_SECRET);
  return false;
}

module.exports = { matchViaProvider, isProviderConfigured };
