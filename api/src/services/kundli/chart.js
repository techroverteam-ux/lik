'use strict';

const Astronomy = require('astronomy-engine');
const { DateTime } = require('luxon');
const { RASHIS, NAKSHATRAS } = require('./vedicData');

const NAKSHATRA_SPAN = 360 / 27; // 13°20'
const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20'
const RASHI_SPAN = 30;

/**
 * Lahiri (Chitrapaksha) ayanamsa, linear approximation anchored at
 * J2000.0 (23°51'22" ≈ 23.8561°) advancing at the general precession rate
 * (~50.29"/year ≈ 0.013944°/year). Accurate to roughly an arcminute over a
 * human lifetime — good enough to place a birth Moon in the right
 * nakshatra/pada for all but births within a few minutes of a boundary.
 * See docs/KUNDLI_ENGINE.md for the accuracy tradeoff and how to swap in
 * a professional ephemeris (Swiss Ephemeris) if arcsecond precision is
 * ever required.
 */
function lahiriAyanamsa(date) {
  const J2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
  const yearsSinceJ2000 = (date.getTime() - J2000) / (365.25 * 24 * 60 * 60 * 1000);
  return 23.8561 + 0.013944 * yearsSinceJ2000;
}

function normalizeDegrees(deg) {
  const d = deg % 360;
  return d < 0 ? d + 360 : d;
}

function toSidereal(tropicalLongitude, date) {
  return normalizeDegrees(tropicalLongitude - lahiriAyanamsa(date));
}

/** Converts local birth date/time/place into a UTC JS Date using the given
 * IANA timezone (never assume the server's local time). `dobDate` is read
 * with UTC getters because a date-only value (e.g. from a "YYYY-MM-DD"
 * input) parses to UTC midnight in JS — reading it with local getters would
 * shift the calendar day depending on the server's own timezone. */
function toUtcDate(dobDate, timeOfBirth, timezone) {
  const d = new Date(dobDate);
  const [hh, mm] = timeOfBirth.split(':').map(Number);
  const local = DateTime.fromObject(
    { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: hh, minute: mm },
    { zone: timezone },
  );
  if (!local.isValid) throw new Error(`Invalid date/time/timezone: ${local.invalidReason}`);
  return local.toUTC().toJSDate();
}

function rashiIndex(siderealLon) {
  return Math.floor(siderealLon / RASHI_SPAN) % 12;
}

function nakshatraIndex(siderealLon) {
  return Math.floor(siderealLon / NAKSHATRA_SPAN) % 27;
}

function padaOf(siderealLon) {
  const withinNakshatra = siderealLon % NAKSHATRA_SPAN;
  return Math.floor(withinNakshatra / PADA_SPAN) + 1; // 1-4
}

/**
 * Computes the sidereal Moon (and Sun) longitude for a birth moment and
 * derives rashi/nakshatra/pada — the only inputs Ashtakoot Guna Milan
 * actually needs (it is purely Moon-chart based, not a full Lagna chart).
 */
function computeChart({ dob, timeOfBirth, placeOfBirth }) {
  const utcDate = toUtcDate(dob, timeOfBirth, placeOfBirth.timezone);
  const astroTime = Astronomy.MakeTime(utcDate);

  const moonTropical = Astronomy.EclipticGeoMoon(astroTime).lon;
  const sunTropical = Astronomy.SunPosition(astroTime).elon;

  const moonSidereal = toSidereal(moonTropical, utcDate);
  const sunSidereal = toSidereal(sunTropical, utcDate);

  const rIdx = rashiIndex(moonSidereal);
  const nIdx = nakshatraIndex(moonSidereal);

  return {
    utcDate,
    moonLongitude: moonSidereal,
    sunLongitude: sunSidereal,
    moonRashi: rIdx,
    moonRashiName: RASHIS[rIdx],
    nakshatra: nIdx,
    nakshatraName: NAKSHATRAS[nIdx],
    nakshatraPada: padaOf(moonSidereal),
  };
}

module.exports = { computeChart, lahiriAyanamsa, toSidereal, normalizeDegrees, toUtcDate };
