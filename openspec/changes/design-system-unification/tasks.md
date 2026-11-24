# Tasks

## 1. Tokens

- [x] 1.1 Add `text`, `space`, `border` and `opacity` to `constants/theme.ts` with exactly the values of design decision 1 (typed `satisfies Record<string, TextStyle>` for `text`), and verify `pnpm exec tsc --noEmit` passes
- [x] 1.2 Update `CLAUDE.md`'s `constants/theme.ts` entry (text styles, spacing, borders and opacities live there; screens no longer write sizes or tracking; judging components and My QR excepted) and link the style guide artifact, and verify the entry no longer says sizes "stay in each screen's styles"

## 2. Migrate screens

Each task: replace `fontFamily`/`fontSize`/`letterSpacing`/`lineHeight` with a spread of the mapped `text.*` style (design decision 1), on-scale spacing with `space[...]`, `borderWidth` 1 / 1.5 with `border.*`, pressed/disabled/locked opacities with `opacity.*`, and apply that file's listed changes (decisions 2–3). Verify each by viewing the screen in `pnpm start` next to the guide's matching component preview, and that a search for `fontSize|letterSpacing|lineHeight|fontFamily` in the files touched finds nothing.

- [x] 2.1 Hub, Settings, First run and not-found (`app/index.tsx`, `app/settings.tsx`, `app/first-run.tsx`, `app/+not-found.tsx`): First run's title 26 → `titleMd`, its hint 0.5 → `hint`, sub-lines → `micro`
- [x] 2.2 Profile (`app/profile.tsx`): ✕ → `glyph`, secondary text button `ink-dim` → `muted`
- [x] 2.3 History (`app/history/index.tsx`, `app/history/[id].tsx`): score 13 → `data`
- [x] 2.4 Library (`app/library/index.tsx`, `app/library/[id].tsx`, `components/workout-breakdown.tsx`): detail header top 24 → 20, `+ NEW` to 12 × 8, section label → `eyebrow`, breakdown detail → `body`, SCORES tag → `micro`
- [x] 2.5 Editor (`app/library/new.tsx`, `components/editor/block-editor.tsx`, `components/editor/exercise-picker.tsx`): SAVE becomes the amber-outline primary button with `cta` (disabled keeps `opacity.disabled`), block title → `rowMd`, small labels → `micro`, load input → `body`, search → `input`, name input → `titleLg`; verify SAVE on screen is outlined, not filled
- [x] 2.6 Session setup (`app/session/wod.tsx`, `app/session/setup.tsx`, `components/session/scan-person.tsx`, `app/session/run.tsx`'s BLOCK label only): Setup header top 24 → 20, Setup name 32 → `titleXl`, hints → `hint`, camera cancel → `body`; verify `run.tsx`'s judging layout is otherwise untouched with `git diff`
- [x] 2.7 Pre-start summary (`components/judge/start-overlay.tsx`): header and countdown header top 24 → 20, footer 28 → 24, START → `cta`, countdown → `numCountdown`
- [x] 2.8 Result (`components/result/result-screen.tsx`, `app/session/result.tsx`): mode → `eyebrow` in `accent`, name → `titleLg`, score padding 28 → 24, split labels → `rowMd`, split reps and lap → `dataSm`
- [x] 2.9 Adjust (`app/session/adjust.tsx`): title 22 → `titleMd`, ✕ → `glyph`, score → `numScoreSm` (-1 tracking), score padding 20 → 24, SAVE PACKAGE → `cta`, split labels → `rowMd`

## 3. Enforcement

- [x] 3.1 Add the `no-restricted-syntax` rule of design decision 4 to `eslint.config.js`, scoped to `app/**` and `components/**` except `app/my-qr.tsx` and the six judging components, and verify `pnpm lint` passes and that adding `fontSize: 12` to a style in `app/settings.tsx` makes it fail (then remove it)
- [x] 3.2 Verify a search for `opacity: 0.4` and `opacity: 0.55` in `app/` and `components/` finds only the judging components (the timer's pressed state), and that every in-scope `Pressable`'s pressed style uses `opacity.pressed`

## 4. Integration

- [x] 4.1 Run `pnpm lint`, `pnpm exec tsc --noEmit` and `pnpm test`, and verify all pass with `git status` showing nothing under `tests/__goldens__/` or `tests/__presentation__/`
- [ ] 4.2 Device review of every touched screen against the `phone-layout` spec at 360 × 640 and 1.3× system font, with extreme content (40-character names on two lines, names with `Ñ`/`Ç`/`Á`, 3-digit reps, a 4-block workout): nothing cut off, the result name and the editor name input show descenders and accents unclipped (else apply the fallback in design → Risks and record it there), Setup's 42 name wraps and the screen scrolls
- [x] 4.3 Update the style guide artifact to what shipped: the token set of design decision 1 (line heights only where listed, `eyebrow`/`data`/`dataSm`/`glyph`/`glyphSm`/`arrow`/`small`, no case in tokens), My QR out of scope, the *Unificación* section marked applied with its four decisions resolved; verify by reading the published `project/tokens.json` and `project/unificacion.md` back

## Workflow follow-up

- Archive the change once the device review is done.
