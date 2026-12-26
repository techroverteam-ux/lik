// Design tokens pulled from the "Lik" Claude Design prototype (Lik App v2).
// Colors below were re-extracted directly from the .dc.html artifact's
// literal hex values (2026-09-25 pixel-fidelity pass) rather than sampled
// visually, so they now match the source of truth exactly.
//
// Typeface: Manrope everywhere, exactly as the artifact (font-family:Manrope).

export const colors = {
  bg: '#FFF8F5', // screen background — the prototype's phone fill
  bgAlt: '#FDF6F3',
  card: '#FFFFFF', // card surface: white on the #FFF8F5 screen, as in the prototype (rendered side-by-side check, 2026-11-11)
  primary: '#B4485C', // maroon — buttons, progress, selected states
  primaryDark: '#8E3247',
  primarySoft: '#F6E4E6', // selected chip / soft tint background
  selectedBg: '#FDEFEC', // prototype sel(): selected option card / chip fill (with maroon border)
  ink: '#2A1F22', // near-black warm text — the artifact's dominant text color
  inkSoft: '#4A3A3E',
  muted: '#7E666B', // secondary/help text (body sub-copy)
  mutedLabel: '#A48C90', // uppercase micro-labels, step counters, hints — a distinct, lighter tone from `muted`
  mutedLight: '#B9A9AC',
  border: '#F0DCD9',
  borderSoft: '#F3E2DF',
  success: '#3F7D5F',
  successBg: '#EDF6F1',
  successText: '#2F6349', // darker green used for confirmation copy (location "Detected…", KYC badge)
  warning: '#B98A21',
  danger: '#241A1D',
  white: '#FFFFFF',
  overlayDark: 'rgba(36,26,29,0.92)',
  placeholder: '#F2CFCB', // chip/placeholder fill
  placeholderStripe: '#F2DDD8',
  backCircleBg: '#FBE6E4', // header back-button circle
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// The artifact's real spacing is more granular than this 4/8pt scale (it
// repeats 17, 18, 11, 14, 15, 9, 13, 7px throughout). Rather than widen this
// shared scale (which would ripple into screens never audited against the
// artifact), screens that have been checked against the artifact now use
// literal pixel values matching it directly in their own StyleSheet, and
// this scale remains the sane default for anything not yet audited.
export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 30,
  pill: 999,
};

export const font = {
  heading: 'Manrope_800ExtraBold',
  headingBold: 'Manrope_700Bold',
  headingSemi: 'Manrope_600SemiBold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemi: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
};

export const shadow = {
  card: {
    shadowColor: '#5B2B36',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  soft: {
    shadowColor: '#5B2B36',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
};
