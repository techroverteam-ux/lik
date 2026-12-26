'use strict';

const { computeChart } = require('../src/services/kundli/chart');
const { matchAshtakoot } = require('../src/services/kundli/ashtakoot');
const { NAKSHATRAS, RASHIS } = require('../src/services/kundli/vedicData');

describe('kundli chart computation', () => {
  test('returns a valid rashi/nakshatra/pada for a known birth', () => {
    const chart = computeChart({
      dob: new Date('1998-04-12T00:00:00Z'),
      timeOfBirth: '14:30',
      placeOfBirth: { label: 'Jodhpur', lat: 26.2967, lng: 73.0181, timezone: 'Asia/Kolkata' },
    });

    expect(chart.moonRashi).toBeGreaterThanOrEqual(0);
    expect(chart.moonRashi).toBeLessThan(12);
    expect(RASHIS[chart.moonRashi]).toBe(chart.moonRashiName);

    expect(chart.nakshatra).toBeGreaterThanOrEqual(0);
    expect(chart.nakshatra).toBeLessThan(27);
    expect(NAKSHATRAS[chart.nakshatra]).toBe(chart.nakshatraName);

    expect(chart.nakshatraPada).toBeGreaterThanOrEqual(1);
    expect(chart.nakshatraPada).toBeLessThanOrEqual(4);

    expect(chart.moonLongitude).toBeGreaterThanOrEqual(0);
    expect(chart.moonLongitude).toBeLessThan(360);
  });

  test('is deterministic for the same input', () => {
    const input = {
      dob: new Date('2000-01-01T00:00:00Z'),
      timeOfBirth: '09:00',
      placeOfBirth: { label: 'Mumbai', lat: 19.076, lng: 72.8777, timezone: 'Asia/Kolkata' },
    };
    const a = computeChart(input);
    const b = computeChart(input);
    expect(a.moonLongitude).toBeCloseTo(b.moonLongitude, 10);
    expect(a.nakshatra).toBe(b.nakshatra);
    expect(a.moonRashi).toBe(b.moonRashi);
  });

  test('throws on an invalid timezone', () => {
    expect(() =>
      computeChart({
        dob: new Date('2000-01-01T00:00:00Z'),
        timeOfBirth: '09:00',
        placeOfBirth: { label: 'Nowhere', lat: 0, lng: 0, timezone: 'Not/A_Zone' },
      }),
    ).toThrow();
  });
});

describe('ashtakoot guna milan scoring', () => {
  const chartA = computeChart({
    dob: new Date('1998-04-12T00:00:00Z'),
    timeOfBirth: '14:30',
    placeOfBirth: { label: 'Jodhpur', lat: 26.2967, lng: 73.0181, timezone: 'Asia/Kolkata' },
  });
  const chartB = computeChart({
    dob: new Date('1999-08-20T00:00:00Z'),
    timeOfBirth: '06:15',
    placeOfBirth: { label: 'Jaipur', lat: 26.9124, lng: 75.7873, timezone: 'Asia/Kolkata' },
  });

  test('total score is between 0 and 36 and equals the sum of all kootas', () => {
    const result = matchAshtakoot(chartA, chartB);
    expect(result.totalScore).toBeGreaterThanOrEqual(0);
    expect(result.totalScore).toBeLessThanOrEqual(36);

    const sum = Object.values(result.koota).reduce((s, k) => s + k.score, 0);
    expect(Math.round(sum * 10) / 10).toBe(result.totalScore);
  });

  test('every koota score is within its own max', () => {
    const result = matchAshtakoot(chartA, chartB);
    Object.values(result.koota).forEach((k) => {
      expect(k.score).toBeGreaterThanOrEqual(0);
      expect(k.score).toBeLessThanOrEqual(k.max);
    });
  });

  test('a chart matched against itself scores full Varna, Vashya, Graha Maitri and Nadi Dosha (same Nadi)', () => {
    const result = matchAshtakoot(chartA, chartA);
    expect(result.koota.varna.score).toBe(1);
    expect(result.koota.vashya.score).toBe(2);
    expect(result.koota.grahaMaitri.score).toBe(5);
    // Same nakshatra => same Nadi => classical Nadi Dosha => 0, by design.
    expect(result.koota.nadi.score).toBe(0);
    expect(result.doshas.nadi).toBe(true);
  });

  test('verdict band matches the total score', () => {
    const result = matchAshtakoot(chartA, chartB);
    if (result.totalScore >= 32) expect(result.verdict).toBe('excellent');
    else if (result.totalScore >= 24) expect(result.verdict).toBe('good');
    else if (result.totalScore >= 18) expect(result.verdict).toBe('average');
    else expect(result.verdict).toBe('not_recommended');
  });
});
