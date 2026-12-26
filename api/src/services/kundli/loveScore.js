'use strict';

const crypto = require('crypto');

/**
 * A lightweight, explicitly-not-astrology "love score" — the fun, shareable
 * number (like the old FLAMES/"love calculator" games) rather than a
 * Vedic-astrology claim. Deterministic (same two names + DOBs always give
 * the same score) but not based on any real compatibility science, and the
 * API response says so — never present this as authoritative next to the
 * real Ashtakoot result.
 */
function loveScore(nameA, dobA, nameB, dobB) {
  const key = [nameA, dobA, nameB, dobB]
    .map((s) => String(s).trim().toLowerCase())
    .sort() // order-independent: A+B gives the same score as B+A
    .join('|');
  const hash = crypto.createHash('sha256').update(key).digest();
  const score = 40 + (hash.readUInt16BE(0) % 61); // 40-100, keeps it feel-good
  return {
    score,
    label: score >= 90 ? 'Written in the stars' : score >= 75 ? 'Strong spark' : score >= 60 ? 'Worth exploring' : 'Slow burn',
    disclaimer: 'Just for fun — not an astrological reading. See Kundli Match for the real Ashtakoot compatibility score.',
  };
}

module.exports = { loveScore };
