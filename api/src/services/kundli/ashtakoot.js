'use strict';

const {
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
  NAKSHATRAS,
} = require('./vedicData');

const MAX_SCORE = 36;

function varnaKoota(groomRashi, brideRashi) {
  const groomVarna = VARNA_BY_RASHI[groomRashi];
  const brideVarna = VARNA_BY_RASHI[brideRashi];
  const score = VARNA_RANK[groomVarna] >= VARNA_RANK[brideVarna] ? 1 : 0;
  return { score, max: 1, detail: { groomVarna, brideVarna } };
}

function vashyaKoota(groomRashi, brideRashi) {
  const groomGroup = VASHYA_BY_RASHI[groomRashi];
  const brideGroup = VASHYA_BY_RASHI[brideRashi];
  const score = VASHYA_MATRIX[groomGroup][brideGroup];
  return { score, max: 2, detail: { groomGroup, brideGroup } };
}

/** Counting rule: nakshatra number (1-27) from one partner to the other,
 * reduced mod 9 into one of the 9 "Tara" (star) positions. Odd positions
 * (Janma, Vipat, Pratyak, Naidhana = 1,3,5,7) are inauspicious; even
 * positions (Sampat, Kshema, Sadhana, Mitra, Parama Mitra = 2,4,6,8,9(≡0))
 * are auspicious. */
function taraDirection(fromNakshatra, toNakshatra) {
  const count = (((toNakshatra - fromNakshatra + 27) % 27) + 1); // 1..27
  const taraPosition = ((count - 1) % 9) + 1; // 1..9
  const inauspicious = [1, 3, 5, 7].includes(taraPosition);
  return { taraPosition, auspicious: !inauspicious };
}

function taraKoota(groomNakshatra, brideNakshatra) {
  const groomToBride = taraDirection(groomNakshatra, brideNakshatra);
  const brideToGroom = taraDirection(brideNakshatra, groomNakshatra);
  const auspiciousCount = [groomToBride, brideToGroom].filter((t) => t.auspicious).length;
  const score = auspiciousCount === 2 ? 3 : auspiciousCount === 1 ? 1.5 : 0;
  return { score, max: 3, detail: { groomToBride, brideToGroom } };
}

function yoniKoota(groomNakshatra, brideNakshatra) {
  const groomYoni = YONI_BY_NAKSHATRA[groomNakshatra];
  const brideYoni = YONI_BY_NAKSHATRA[brideNakshatra];
  const score = yoniScore(groomYoni, brideYoni);
  return { score, max: 4, detail: { groomYoni, brideYoni } };
}

function relationOf(lordA, lordB) {
  if (lordA === lordB) return 'same';
  const rel = GRAHA_RELATIONS[lordA];
  if (rel.friend.includes(lordB)) return 'friend';
  if (rel.enemy.includes(lordB)) return 'enemy';
  return 'neutral';
}

function grahaMaitriKoota(groomRashi, brideRashi) {
  const groomLord = RASHI_LORD[groomRashi];
  const brideLord = RASHI_LORD[brideRashi];

  if (groomLord === brideLord) return { score: 5, max: 5, detail: { groomLord, brideLord, note: 'same lord' } };

  const aToB = relationOf(groomLord, brideLord);
  const bToA = relationOf(brideLord, groomLord);
  const tierValue = { friend: 2, neutral: 1, enemy: 0 };
  const combined = tierValue[aToB] + tierValue[bToA]; // 0..4

  // Map combined natural-friendship strength (0-4) onto the 5-point koota.
  const scoreTable = [0, 1, 3, 4, 5];
  const score = scoreTable[combined];

  return { score, max: 5, detail: { groomLord, brideLord, groomToBride: aToB, brideToGroom: bToA } };
}

function ganaKoota(groomNakshatraName, brideNakshatraName) {
  const groomGana = ganaOf(groomNakshatraName);
  const brideGana = ganaOf(brideNakshatraName);
  const score = GANA_MATRIX[groomGana][brideGana];
  return { score, max: 6, detail: { groomGana, brideGana } };
}

/** Bhakoot (Rashi Koota): the Moon-sign distance between partners. A 2/12,
 * 6/8, or 5/9 sign separation is the classical "Bhakoot Dosha" and scores
 * zero regardless of direction; every other separation scores full marks. */
function bhakootKoota(groomRashi, brideRashi) {
  const diff = ((groomRashi - brideRashi + 12) % 12) + 1; // 1..12
  const doshaDistances = [2, 5, 6, 8, 9, 12];
  const score = doshaDistances.includes(diff) ? 0 : 7;
  return { score, max: 7, detail: { signDistance: diff, dosha: score === 0 } };
}

/** Nadi Koota: same Nadi (Aadi/Madhya/Antya) is the single most important
 * dosha in Ashtakoot — traditionally considered close to a hard stop for
 * marriage compatibility (health/progeny concerns in classical texts) even
 * though it is "only" 8 of 36 points. Different Nadi scores full marks. */
function nadiKoota(groomNakshatraName, brideNakshatraName) {
  const groomNadi = nadiOf(groomNakshatraName);
  const brideNadi = nadiOf(brideNakshatraName);
  const score = groomNadi === brideNadi ? 0 : 8;
  return { score, max: 8, detail: { groomNadi, brideNadi, dosha: groomNadi === brideNadi } };
}

/**
 * Full Ashtakoot Guna Milan between two Moon charts. `groom`/`bride` are
 * plain labels for the two roles the classical system scores asymmetrically
 * for (Varna, Gana, Graha Maitri) — the app uses them for calculation only,
 * never to imply anything about who initiated the match.
 */
function matchAshtakoot(groomChart, brideChart) {
  const varna = varnaKoota(groomChart.moonRashi, brideChart.moonRashi);
  const vashya = vashyaKoota(groomChart.moonRashi, brideChart.moonRashi);
  const tara = taraKoota(groomChart.nakshatra, brideChart.nakshatra);
  const yoni = yoniKoota(groomChart.nakshatra, brideChart.nakshatra);
  const grahaMaitri = grahaMaitriKoota(groomChart.moonRashi, brideChart.moonRashi);
  const gana = ganaKoota(groomChart.nakshatraName, brideChart.nakshatraName);
  const bhakoot = bhakootKoota(groomChart.moonRashi, brideChart.moonRashi);
  const nadi = nadiKoota(groomChart.nakshatraName, brideChart.nakshatraName);

  const koota = { varna, vashya, tara, yoni, grahaMaitri, gana, bhakoot, nadi };
  const totalScore = Object.values(koota).reduce((sum, k) => sum + k.score, 0);

  const hasNadiDosha = nadi.detail.dosha;
  const hasBhakootDosha = bhakoot.detail.dosha;

  let verdict;
  if (totalScore >= 32) verdict = 'excellent';
  else if (totalScore >= 24) verdict = 'good';
  else if (totalScore >= 18) verdict = 'average';
  else verdict = 'not_recommended';

  return {
    totalScore: Math.round(totalScore * 10) / 10,
    maxScore: MAX_SCORE,
    verdict,
    doshas: { nadi: hasNadiDosha, bhakoot: hasBhakootDosha },
    koota: {
      varna: { label: 'Varna', ...varna },
      vashya: { label: 'Vashya', ...vashya },
      tara: { label: 'Tara', ...tara },
      yoni: { label: 'Yoni', ...yoni },
      grahaMaitri: { label: 'Graha Maitri', ...grahaMaitri },
      gana: { label: 'Gana', ...gana },
      bhakoot: { label: 'Bhakoot', ...bhakoot },
      nadi: { label: 'Nadi', ...nadi },
    },
  };
}

module.exports = { matchAshtakoot, MAX_SCORE, NAKSHATRAS };
