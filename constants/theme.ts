import { Outfit_300Light } from '@expo-google-fonts/outfit/300Light';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import type { TextStyle } from 'react-native';

/**
 * The app's look, in one place (change visual-identity): every color and typeface a screen uses
 * comes from here, and so do text styles, spacing, line widths and opacities (change design-system-unification).
 */

/** The identity's own values. */
const palette = {
  tinta: '#1B1B19',
  hueso: '#ECE9E2',
  ambar: '#C27A2E',
} as const;

/**
 * Keep these 6-digit hex: `side-rails.tsx` makes a translucent color by appending an alpha.
 * The greys are Hueso over Tinta at the percentage noted, written out flat so they don't blend
 * with whatever is behind them.
 */
export const colors = {
  bg: palette.tinta,
  ink: palette.hueso,
  inkDim: '#ADABA6', // 70 %
  muted: '#8E8C88', // 55 %, a segment of the symbol
  mutedDim: '#4F4E4B', // 25 %, a segment of the symbol: only placeholders and decorative marks
  hairline: '#30302D', // 10 %
  hairlineStrong: '#3C3C39', // 16 %
  accent: palette.ambar,
  rep: palette.hueso,
  noRep: palette.ambar,
  // My QR is dark-on-light whatever the theme, for the camera's sake.
  qrPaper: '#ffffff',
  qrInk: '#0a0a0a',
  qrMuted: '#6a6a62',
} as const;

const OUTFIT_LIGHT = 'Outfit_300Light';
const OUTFIT_REGULAR = 'Outfit_400Regular';

/** Font roles. Using another weight takes its value here and its entry in `fontAssets`. */
export const fonts = {
  /** Titles and big numbers. */
  display: OUTFIT_REGULAR,
  /** Labels, notes and body text. */
  ui: OUTFIT_REGULAR,
  /** The `sliderep` wordmark, and nothing else. */
  wordmark: OUTFIT_LIGHT,
} as const;

/**
 * Named text styles (change design-system-unification), one per role, from the style guide
 * (https://claude.ai/artifact/KMLgXE4f2GnxEJt1NgQi87). Family, size, letter spacing and, only where
 * it is part of the look, line height — no color and no case: a screen spreads one and adds its own
 * (`{ ...text.label, color: colors.muted }`). Screens never write these four properties by hand
 * (ESLint); the judging components and My QR are the exceptions.
 */
export const text = {
  /** Pre-start 10-second countdown. */
  numCountdown: { fontFamily: fonts.display, fontSize: 140, letterSpacing: -4, lineHeight: 140 },
  /** The result's score. */
  numScore: { fontFamily: fonts.display, fontSize: 76, letterSpacing: -2, lineHeight: 72 },
  /** The score on Adjust. */
  numScoreSm: { fontFamily: fonts.display, fontSize: 48, letterSpacing: -1 },
  /** A workout's name in a detail header. */
  titleXl: { fontFamily: fonts.display, fontSize: 42, letterSpacing: 3, lineHeight: 42 },
  /** A workout's name in a list card, on the result, in the editor. */
  titleLg: { fontFamily: fonts.display, fontSize: 28, letterSpacing: 2, lineHeight: 28 },
  /** The title of a centered question screen. */
  titleMd: { fontFamily: fonts.display, fontSize: 24, letterSpacing: 2 },
  /** The primary button's label. */
  cta: { fontFamily: fonts.display, fontSize: 18, letterSpacing: 4 },
  /** An exercise in a workout breakdown or an editor line. */
  rowLg: { fontFamily: fonts.display, fontSize: 20, letterSpacing: 1.5 },
  /** An exercise in the catalog, a split, an editor block title. */
  rowMd: { fontFamily: fonts.display, fontSize: 18, letterSpacing: 1.5 },
  /** A navigation row (hub, Settings). */
  rowSm: { fontFamily: fonts.display, fontSize: 14, letterSpacing: 2 },
  /** A list card's `›`. */
  arrow: { fontFamily: fonts.display, fontSize: 28, letterSpacing: 0 },
  /** A typed value, a split's cumulative time. */
  input: { fontFamily: fonts.ui, fontSize: 16, letterSpacing: 0 },
  /** The ✕ that leaves a screen. */
  glyph: { fontFamily: fonts.ui, fontSize: 18, letterSpacing: 0, lineHeight: 22 },
  /** The ✕ that removes an editor line, part or block. */
  glyphSm: { fontFamily: fonts.ui, fontSize: 14, letterSpacing: 0 },
  /** A text button, an exercise's reps. */
  body: { fontFamily: fonts.ui, fontSize: 12, letterSpacing: 1.5 },
  /** Small numbers and marks with no tracking. */
  data: { fontFamily: fonts.ui, fontSize: 12, letterSpacing: 0 },
  /** A screen title, SCORE, an action row's buttons. */
  label: { fontFamily: fonts.ui, fontSize: 11, letterSpacing: 2 },
  /** Durations, group / part / block titles, REST, segments, + buttons. */
  meta: { fontFamily: fonts.ui, fontSize: 11, letterSpacing: 1.5 },
  /** Status and notes. */
  note: { fontFamily: fonts.ui, fontSize: 11, letterSpacing: 1 },
  /** A centered explanation under a question title. */
  hint: { fontFamily: fonts.ui, fontSize: 11, letterSpacing: 1, lineHeight: 18 },
  /** A split's reps and lap. */
  dataSm: { fontFamily: fonts.ui, fontSize: 11, letterSpacing: 0 },
  /** A workout's mode above its name, a field label, a section label. */
  eyebrow: { fontFamily: fonts.ui, fontSize: 10, letterSpacing: 2 },
  /** Small outline buttons, checkbox labels, part titles. */
  caption: { fontFamily: fonts.ui, fontSize: 10, letterSpacing: 1.5 },
  /** A card's description, a validation problem. */
  small: { fontFamily: fonts.ui, fontSize: 10, letterSpacing: 1 },
  /** A card's mode, tags, categories, sub-lines: the smallest text. */
  micro: { fontFamily: fonts.ui, fontSize: 9, letterSpacing: 2 },
  /** `sliderep`, lowercase, 0.04 em. */
  wordmark: { fontFamily: fonts.wordmark, fontSize: 32, letterSpacing: 32 * 0.04 },
} as const satisfies Record<string, TextStyle>;

/** The spacing scale: steps of 4, plus 2, 14 (compact rows) and 52 (the primary button's side padding). */
export const space = {
  '0.5': 2,
  1: 4,
  2: 8,
  3: 12,
  '3.5': 14,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  cta: 52,
} as const;

/** Line widths: no shadows or elevation anywhere. */
export const border = {
  hairline: 1,
  /** The primary button. */
  strong: 1.5,
} as const;

export const opacity = {
  /** Any tappable element while pressed. */
  pressed: 0.5,
  /** Visible but not tappable (Adjust's ACCEPTED / SURPLUS). */
  locked: 0.6,
  disabled: 0.3,
} as const;

/** What `app/_layout.tsx` loads, once, before the first screen shows. */
export const fontAssets = {
  [OUTFIT_LIGHT]: Outfit_300Light,
  [OUTFIT_REGULAR]: Outfit_400Regular,
};
