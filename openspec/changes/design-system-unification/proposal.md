# Proposal

## Why

The app's look has drifted screen by screen: outside the judging screen there are 22 font sizes, 9 letter spacings and 3 pressed opacities, and the same role is styled differently in different places (the WOD name is 42, 32 or 28 in a header; the primary button label is 18/4, 20/5, 16/3 or 20/3; the ✕ is 18 or 20). `constants/theme.ts` holds colors and font roles only — sizes and tracking were left to each screen — so nothing stops the drift. The style guide published as a Design System artifact (https://claude.ai/artifact/KMLgXE4f2GnxEJt1NgQi87) fixes one style per role; this change puts it in the code so new screens are built from it.

## What Changes

- `constants/theme.ts` gains named **text styles** (family, size, letter spacing and, where it is part of the look, line height), a **spacing scale**, **border widths** and **opacities**, alongside the existing `colors` and `fonts`.
- Every screen and shared component outside the judging screen takes its type from those text styles; an ESLint rule forbids `fontFamily`, `fontSize`, `letterSpacing` and `lineHeight` written out in their styles, as `no-restricted-imports` already does for `Text`.
- Roles that differ today are unified to the guide's value (the guide's *Unificación* table), with the decisions agreed on it:
  - the editor's SAVE becomes the same amber-outline primary button as every other one (it is the app's only filled button today);
  - `hairline-strong` stays the border of secondary controls (their text identifies them);
  - the Adjust score gets -1 letter spacing, closer to the result's -2.
- Pressed feedback is one opacity (0.5) everywhere outside the judging screen; header top padding is 20 everywhere; the score block and the pre-start footer pad 24.
- Visible result: small size and spacing changes on most screens (e.g. Setup's WOD name 32 → 42, First run's title 26 → 24, split labels 17 → 18, the editor's SAVE no longer filled). No copy, color, flow or data changes.
- **Out of scope**: the judging screen (Ghost · base design: header, exercise name, swipe band, count, side rails, pips — `session/run.tsx`'s layout stays) and My QR (its own inverted, camera-first layout). Shared UI components (a `PrimaryButton`, a `ScreenHeader`…) are a possible follow-up, not part of this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `visual-identity`: adds requirements for consistent text styles per role, one look for the primary action, and one pressed feedback, outside the judging screen and My QR.

## Impact

- **Code**: `constants/theme.ts`; the styles of every file under `app/` and `components/` that sets text, except `components/judge/{judge-header,exercise-name,swipe-band,count-readout,side-rails,round-pips}.tsx` and `app/my-qr.tsx` (`components/judge/start-overlay.tsx`, the pre-start summary, is in scope); `eslint.config.js`.
- **Not affected**: the engine, stored data, the goldens and the presentation snapshots (they pin the model, not styles).
- **Docs**: `CLAUDE.md` (`constants/theme.ts` entry: sizes no longer stay in each screen), and the style guide artifact, updated to what ships.
