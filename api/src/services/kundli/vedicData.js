'use strict';

/**
 * Reference tables for Ashtakoot ("8-fold") Guna Milan — the classical
 * Vedic Moon-sign/Nakshatra compatibility system used across nearly all
 * Indian matchmaking (marriage: KundliMatch.js).
 *
 * These are standard, widely-published classical tables. A handful of
 * finer-grained traditional rules are deliberately simplified here (noted
 * inline) so the engine stays deterministic and explainable — see
 * docs/KUNDLI_ENGINE.md for exactly what's simplified and why, and use
 * KUNDLI_PROVIDER=astrologyapi|prokerala (src/services/kundli/provider.js)
 * when a family wants a professionally-certified chart instead.
 */

const RASHIS = [
  'Mesha (Aries)',
  'Vrishabha (Taurus)',
  'Mithuna (Gemini)',
  'Karka (Cancer)',
  'Simha (Leo)',
  'Kanya (Virgo)',
  'Tula (Libra)',
  'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)',
  'Makara (Capricorn)',
  'Kumbha (Aquarius)',
  'Meena (Pisces)',
];

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
  'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
  'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];

// --- Varna (spiritual class) by Moon-rashi. Hierarchy for scoring:
// Brahmin(4) > Kshatriya(3) > Vaishya(2) > Shudra(1). ---
const VARNA_BY_RASHI = [
  'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya',
  'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin',
];
const VARNA_RANK = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 };

// --- Vashya (dominion/temperament) group by Moon-rashi. Simplified to
// whole-sign groups (the classical system splits Sagittarius/Capricorn at
// their midpoint — omitted here for determinism). ---
const VASHYA_BY_RASHI = [
  'Chatushpada', 'Chatushpada', 'Manav', 'Jalachar', 'Chatushpada', 'Manav',
  'Manav', 'Vanachar', 'Chatushpada', 'Jalachar', 'Manav', 'Jalachar',
];
const VASHYA_MATRIX = {
  Chatushpada: { Chatushpada: 2, Manav: 1, Jalachar: 1, Vanachar: 0 },
  Manav: { Chatushpada: 1, Manav: 2, Jalachar: 1, Vanachar: 0 },
  Jalachar: { Chatushpada: 1, Manav: 1, Jalachar: 2, Vanachar: 0 },
  Vanachar: { Chatushpada: 0, Manav: 0, Jalachar: 0, Vanachar: 2 },
};

// --- Rashi lord (for Graha Maitri) ---
const RASHI_LORD = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
];

// Naisargika (natural) Maitri — classical, asymmetric in places.
const GRAHA_RELATIONS = {
  Sun: { friend: ['Moon', 'Mars', 'Jupiter'], neutral: ['Mercury'], enemy: ['Venus', 'Saturn'] },
  Moon: { friend: ['Sun', 'Mercury'], neutral: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemy: [] },
  Mars: { friend: ['Sun', 'Moon', 'Jupiter'], neutral: ['Venus', 'Saturn'], enemy: ['Mercury'] },
  Mercury: { friend: ['Sun', 'Venus'], neutral: ['Mars', 'Jupiter', 'Saturn'], enemy: ['Moon'] },
  Jupiter: { friend: ['Sun', 'Moon', 'Mars'], neutral: ['Saturn'], enemy: ['Mercury', 'Venus'] },
  Venus: { friend: ['Mercury', 'Saturn'], neutral: ['Mars', 'Jupiter'], enemy: ['Sun', 'Moon'] },
  Saturn: { friend: ['Mercury', 'Venus'], neutral: ['Jupiter'], enemy: ['Sun', 'Moon', 'Mars'] },
};

// --- Nakshatra -> Gana ---
const DEVA_GANA = ['Ashwini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Swati', 'Anuradha', 'Shravana', 'Revati'];
const MANUSHYA_GANA = ['Bharani', 'Rohini', 'Ardra', 'Purva Phalguni', 'Uttara Phalguni', 'Purva Ashadha', 'Uttara Ashadha', 'Purva Bhadrapada', 'Uttara Bhadrapada'];
const RAKSHASA_GANA = ['Krittika', 'Ashlesha', 'Magha', 'Chitra', 'Vishakha', 'Jyeshtha', 'Mula', 'Dhanishta', 'Shatabhisha'];

function ganaOf(nakshatraName) {
  if (DEVA_GANA.includes(nakshatraName)) return 'Deva';
  if (MANUSHYA_GANA.includes(nakshatraName)) return 'Manushya';
  if (RAKSHASA_GANA.includes(nakshatraName)) return 'Rakshasa';
  throw new Error(`Unknown nakshatra for Gana lookup: ${nakshatraName}`);
}

const GANA_MATRIX = {
  Deva: { Deva: 6, Manushya: 6, Rakshasa: 0 },
  Manushya: { Deva: 5, Manushya: 6, Rakshasa: 0 },
  Rakshasa: { Deva: 0, Manushya: 0, Rakshasa: 6 },
};

// --- Nakshatra -> Nadi ---
const AADI_NADI = ['Ashwini', 'Ardra', 'Punarvasu', 'Uttara Phalguni', 'Hasta', 'Jyeshtha', 'Mula', 'Shatabhisha', 'Purva Bhadrapada'];
const MADHYA_NADI = ['Bharani', 'Mrigashira', 'Pushya', 'Purva Phalguni', 'Chitra', 'Anuradha', 'Purva Ashadha', 'Dhanishta', 'Uttara Bhadrapada'];
const ANTYA_NADI = ['Krittika', 'Rohini', 'Ashlesha', 'Magha', 'Swati', 'Vishakha', 'Uttara Ashadha', 'Shravana', 'Revati'];

function nadiOf(nakshatraName) {
  if (AADI_NADI.includes(nakshatraName)) return 'Aadi';
  if (MADHYA_NADI.includes(nakshatraName)) return 'Madhya';
  if (ANTYA_NADI.includes(nakshatraName)) return 'Antya';
  throw new Error(`Unknown nakshatra for Nadi lookup: ${nakshatraName}`);
}

// --- Nakshatra -> Yoni animal ---
const YONI_BY_NAKSHATRA = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat',
  'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer', 'Dog',
  'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant',
];
const YONI_ENEMIES = [
  ['Cow', 'Tiger'],
  ['Elephant', 'Lion'],
  ['Horse', 'Buffalo'],
  ['Dog', 'Deer'],
  ['Rat', 'Cat'],
  ['Serpent', 'Mongoose'],
  ['Sheep', 'Monkey'],
];

function yoniScore(yoniA, yoniB) {
  if (yoniA === yoniB) return 4;
  const isEnemy = YONI_ENEMIES.some(([a, b]) => (a === yoniA && b === yoniB) || (a === yoniB && b === yoniA));
  return isEnemy ? 0 : 2;
}

module.exports = {
  RASHIS,
  NAKSHATRAS,
  VARNA_BY_RASHI,
  VARNA_RANK,
  VASHYA_BY_RASHI,
  VASHYA_MATRIX,
  RASHI_LORD,
  GRAHA_RELATIONS,
  ganaOf,
  GANA_MATRIX,
  nadiOf,
  YONI_BY_NAKSHATRA,
  yoniScore,
};
