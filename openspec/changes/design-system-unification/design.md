# Design

## Context

See `proposal.md` for the motivation and `specs/visual-identity/spec.md` for the required behavior. The reference is the style guide artifact (https://claude.ai/artifact/KMLgXE4f2GnxEJt1NgQi87): its tokens, components and *Unificación* section were read from the code at `58c46ad`.

Current state:

- `constants/theme.ts` exports `colors`, `fonts` and `fontAssets`. Change `visual-identity` decided, as a non-goal, that `fontSize`/`letterSpacing` stay in each screen's styles. This change reverses that decision: the drift it allowed is what the guide documents.
- In scope there are about 150 text styles across 22 files, all in `StyleSheet.create` blocks except `app/+not-found.tsx`'s two inline ones. No style computes a font property at run time outside the judging components.
- Pressed opacities in scope: 0.4 (12 places), 0.5 (7), 0.55 (8); disabled 0.3 (2); Adjust's locked toggle 0.6.
- `eslint.config.js` already enforces one style rule (`no-restricted-imports` for `Text`/`TextInput`).

## Goals / Non-Goals

**Goals:**

- A screen's text is set by naming a style, never by writing a size.
- The rule is checked by `pnpm lint`, not by review.
- Every change in appearance is one listed in the mapping below.

**Non-Goals:**

- Shared UI components (`PrimaryButton`, `ScreenHeader`, `WorkoutCard`…). The duplicated style blocks remain, now built from the same tokens; extracting components is a follow-up if wanted.
- Enforcing the spacing scale. Spacing tokens replace the literals that match them; off-scale values that are layout-specific (52 CTA padding is a token; `minWidth`s, the 1/5 px tag paddings, 6/10/18 one-offs) stay as written unless listed below.
- The judging screen and My QR (proposal → out of scope).

## Decisions

### 1. Tokens in `constants/theme.ts`

```ts
export const text = { … } as const satisfies Record<string, TextStyle>;
export const space = { '0.5': 2, 1: 4, 2: 8, 3: 12, '3.5': 14, 4: 16, 5: 20, 6: 24, 8: 32, cta: 52 } as const;
export const border = { hairline: 1, strong: 1.5 } as const;
export const opacity = { pressed: 0.5, locked: 0.6, disabled: 0.3 } as const;
```

A text style carries `fontFamily`, `fontSize`, `letterSpacing` and, only where it is part of the look today, `lineHeight`. It carries **no color and no `textTransform`**: uppercase is a property of the content (many strings are already uppercase literals, and an uppercase transform on a `TextInput` would change what the user sees typing), and color is per use. A screen uses a style as `{ ...text.label, color: colors.muted }`.

Alternative considered: full recipes with color and case (the guide's components). Rejected for now — the same style appears in `muted`, `accent` and `ink`, and recipes would multiply the tokens.

Names follow the guide (camelCase). The set:

| Token | Family | Size / tracking / line height | Replaces |
| --- | --- | --- | --- |
| `numCountdown` | display | 140 / -4 / 140 | start-overlay countdown |
| `numScore` | display | 76 / -2 / 72 | result score |
| `numScoreSm` | display | 48 / **-1** / — | Adjust score (was 0) |
| `titleXl` | display | 42 / 3 / 42 | Library detail, pre-start name; **Setup name (32/2/32)** |
| `titleLg` | display | 28 / 2 / 28 | list card names; **result name (28/1, no lh)**; editor name input |
| `titleMd` | display | 24 / 2 / — | Profile, Setup, Scan titles; **First run (26)**, **Adjust (22)** |
| `cta` | display | 18 / 4 / — | primary button labels; **START (20/5)**, **SAVE PACKAGE (16/3)**, **editor SAVE (20/3)** |
| `rowLg` | display | 20 / 1.5 / — | breakdown and editor exercise names |
| `rowMd` | display | 18 / 1.5 / — | catalog and picker rows; **split labels (17/0)**, **editor block title (18/2)** |
| `rowSm` | display | 14 / 2 / — | hub and Settings rows, not-found link |
| `arrow` | display | 28 / 0 / — | list `›` |
| `input` | ui | 16 / 0 / — | inputs, split cumulative time, not-found title; **picker search (14/1)** |
| `glyph` | ui | 18 / 0 / 22 | ✕; **Profile, Adjust ✕ (20, no lh)** |
| `glyphSm` | ui | 14 / 0 / — | editor line remove ✕ |
| `body` | ui | 12 / 1.5 / — | text buttons; **breakdown detail (12/1)**, **load input (12/1)**, **camera cancel (12/2)** |
| `data` | ui | 12 / 0 / — | no-rep time, `[x]`, camera error; **History score (13)** |
| `label` | ui | 11 / 2 / — | screen titles, SCORE, DUPLICATE/ARCHIVE |
| `meta` | ui | 11 / 1.5 / — | duration, group/part/block titles, REST, segments, toggles, + buttons |
| `note` | ui | 11 / 1 / — | Judging X, saved, empty, back link, exercise note, NO-REP |
| `hint` | ui | 11 / 1 / 18 | centered explanation; **Setup, Scan, First run (0.5)** |
| `dataSm` | ui | 11 / 0 / — | split reps and lap |
| `eyebrow` | ui | 10 / 2 / — | WOD mode in a header, editor field label, Library section, run's BLOCK label; **result mode (11/2)** |
| `caption` | ui | 10 / 1.5 / — | small outline buttons, checkbox label, line index, part title, hub subtitle |
| `small` | ui | 10 / 1 / — | card description, validation problem, Adjust subtitle and unadjusted |
| `micro` | ui | 9 / 2 / — | card mode, tags, categories; **hub/Settings sub-lines, SCORES, editor small labels (9/1.5)** |
| `wordmark` | wordmark | 32 / 1.28 / — | hub `sliderep` |

Bold entries are visible changes. Where the guide's own tables differ from this set (it gave every style a line height, mapped the editor field label to `caption` and the result mode to `caption`), this set wins and the guide is updated at the end (task 4.3): line heights are added only where screens already had one, so no line box moves unless listed.

### 2. Colors that change with a role

- Result screen's mode: `muted` → `accent`, like every other WOD mode above a name.
- Profile's secondary text button: `ink-dim` → `muted` (text buttons are `muted`, or `accent` when destructive).
- Editor SAVE: fill `ink` / text `bg` → outline `border.strong` `accent` / text `accent`; disabled stays `opacity.disabled`.

### 3. Spacing changes

Header `paddingTop` 24 → 20 (Library detail, Setup, pre-start header and countdown header). Score block padding: result 28 → 24, Adjust 20 → 24. Pre-start footer vertical 28 → 24. Library `+ NEW` from 10 × 4 to the small outline size 12 × 8. Everything else keeps its value, written as `space[...]` where it is on the scale.

### 4. Enforcement: ESLint `no-restricted-syntax`

In `eslint.config.js`, for `app/**` and `components/**` except the judging components and `app/my-qr.tsx`:

```js
'no-restricted-syntax': ['error', {
  selector: "Property[key.name=/^(fontFamily|fontSize|letterSpacing|lineHeight)$/]",
  message: 'Set text with a style from constants/theme.ts (text.*), not by hand.',
}]
```

It matches object properties by name, so it catches `StyleSheet.create` and inline styles alike; spreads (`...text.label`) are not `Property` nodes and pass. Alternative considered: a vitest test scanning sources — rejected, lint is where the other style rule lives and it reports at the line.

The excluded judging files are listed explicitly (`components/judge/{judge-header,exercise-name,swipe-band,count-readout,side-rails,round-pips}.tsx`), not the whole folder, so `start-overlay.tsx` is checked. `components/judge/count-size.ts`, which computes the count readout's sizes at run time, is excluded with them (found while applying: its metrics objects are `fontSize`/`lineHeight`/`letterSpacing` properties).

Pressed opacity is not linted (an `opacity` literal is legitimate elsewhere, e.g. the swipe band); task 3.2 checks it by search.

## Risks / Trade-offs

- [`titleLg`'s line height 28 on the result name and the editor's name `TextInput` could clip descenders or accents on Android] → device check of both with long two-line names and `Ñ`/`Ç` (task 4.2); if it clips, the input alone gets its own style without line height, recorded here.
- [Setup's WOD name at 42 takes more height on 360 × 640 with long names] → the header already lets the name wrap and the content below scrolls; checked in the device review.
- [Many files touched at once make visual regressions easy to miss] → the migration goes file by file in the order of the tasks, each verified on screen against the guide's component previews.
- [A future screen needs a style not in the set] → add it to `theme.ts` and to the guide in the same change; the lint message points to the theme.

## Migration Plan

No data or native changes: a reload shows it. Rollback is a revert of the commit.
