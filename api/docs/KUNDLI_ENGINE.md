# Kundli (Ashtakoot Guna Milan) engine

Implements the classical 36-point, 8-koota ("Ashtakoot") Vedic Moon-chart compatibility system used across nearly all Indian matchmaking — the same system behind `marriage: KundliMatch.js` in the app. Three ways to get a result, all live at once:

1. **Internal engine** (`KUNDLI_PROVIDER=internal`, the default) — computes a real sidereal Moon chart from birth date/time/place using [`astronomy-engine`](https://github.com/cosinekitty/astronomy) and scores all 8 kootas against standard published classical tables. `src/services/kundli/`.
2. **Third-party provider** (`KUNDLI_PROVIDER=astrologyapi` or `prokerala`) — routes the same request to a paid astrology API for a professionally-maintained result. `src/services/kundli/provider.js`. Falls back to the internal engine automatically if the provider call fails, and always attaches the internal result as `internalCrossCheck` so a large disagreement between the two is visible.
3. **Love score** (`GET /kundli/love-score/:userId`) — a lightweight, explicitly-labeled-as-not-astrology fun number for casual use, similar to old FLAMES-style "love calculators." Never presented as a real reading.

## How the internal engine works

1. Convert birth date + local time + place timezone to a UTC instant (`luxon`).
2. Compute the Moon's and Sun's **apparent tropical geocentric ecliptic longitude** at that instant (`Astronomy.EclipticGeoMoon`, `Astronomy.SunPosition`).
3. Subtract the **Lahiri ayanamsa** (sidereal correction) to get the sidereal longitude — the number Vedic astrology actually uses.
4. Derive Moon-rashi (30° slices), nakshatra (13°20' slices) and pada (3°20' slices) from the sidereal Moon longitude.
5. Score all 8 kootas from the two charts' rashi/nakshatra against classical lookup tables (`src/services/kundli/vedicData.js`, `ashtakoot.js`).

## Known simplifications (read this before treating a score as certified)

- **Ayanamsa**: uses a linear approximation of the Lahiri ayanamsa (anchored at J2000.0, advancing at the general precession rate) rather than a full nutation-aware ephemeris. Accurate to roughly an arcminute over a human lifetime — enough to place almost every birth in the right nakshatra/pada, but a birth within a few minutes of a boundary could land on the wrong side. `src/services/kundli/chart.js` has the exact formula and the accuracy note inline.
- **Vashya koota**: the classical system splits Sagittarius and Capricorn at their midpoint into different Vashya groups; this engine treats each sign as a whole for determinism. Documented in `vedicData.js`.
- **Yoni koota**: scored as same-animal (4) / classical-enemy-pair (0) / everything else (2) — the intermediate "friend" tier some traditional tables use for specific animal pairs is folded into the "2" bucket rather than guessed at.
- **Graha Maitri koota**: derived from the standard Naisargika (natural) planetary friendship table via a documented, deterministic scoring formula (see `ashtakoot.js`'s `grahaMaitriKoota`) — internally consistent, but different published sources score the friend/neutral/enemy combinations slightly differently in the middle of the range.

None of these change the overall shape of a result (the important signals — Nadi Dosha, Bhakoot Dosha, a very high or very low total — are unaffected), but if a family wants a certified, professionally-liable chart for a serious match, point `KUNDLI_PROVIDER` at a paid provider instead of relying on self-hosted output for that conversation.

## Testing it

`test/kundli.test.js` unit-tests the chart math (bounds, determinism, invalid-timezone handling) and the scoring engine (score bounds, self-match sanity checks, verdict bands) without needing a database. Run with `npm test`.
