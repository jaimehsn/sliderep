# Tasks

## 1. Before starting

- [x] 1.1 Build on `master`. Verify that `git branch --show-current` is `master` and that `git status --short` shows nothing but this change.

## 2. Engine

- [x] 2.1 In `constants/wod-engine.ts`, add the window to the model and the rest checks (design decisions 1–3):
  - `ContinuousClock.restWindow?`;
  - `buildWodConfig` refuses a window that doesn't start below the limit;
  - `totalSeconds` becomes `limit + seconds` when there is a window;
  - `inRestWindow` is added, and `isResting` and `restLeftSeconds` use it, taking the later end when two rests overlap.

  Leave `apply`, `advanceTo` and `view` as they are. Verify that `npx tsc --noEmit` passes, and that `pnpm test` passes with no snapshot file changed.
- [x] 2.2 Presentation (design decision 4):
  - the description appends ` · <s> s rest at <m>:00`;
  - `durationLine` takes its minutes from `windowSeconds`, then appends the rest and `<m:ss> total` when there is a limit.

  Verify that `pnpm test` passes with `tests/__presentation__/` unchanged.

## 3. Storage

- [x] 3.1 In `db/workouts.ts`, add `restWindow?: { atSeconds, seconds }` to the stored continuous clock and copy it in `windowFromWindowBlock`. Refuse an `atSeconds` that isn't a positive whole minute, and a `seconds` outside 1–600. Verify that `npx tsc --noEmit` passes.

## 4. Adjustments

- [x] 4.1 In `components/result/adjust.ts`'s `review`, compute the For Time shifts in work time, and map each kept event to work time and back around the window (design decision 5). Without a window this changes nothing. Verify that `pnpm test` passes with every existing `review-*` golden unchanged.

## 5. Goldens and presentation for the window

- [x] 5.1 In `tests/fixtures.ts`, add `REST_WINDOW_WORKOUTS` (WINDOW AMRAP, WINDOW FOR TIME, WINDOW ROUND REST) and `REST_WINDOW_CASES` (design decision 7). Add both to the loops in `tests/goldens.test.ts`, `tests/presentation.test.ts` and `tests/engine.test.ts`'s live = result.

  Add engine tests:
  - during the window: REST with its time left, and the count and target of the current position;
  - the AMRAP ends at 13:00;
  - the cap falls at 11:00;
  - the overlap reads as one rest until 6:00;
  - no window before a finish.

  Run `pnpm test` once to record the new files, and check them by hand against the specs:
  - "12 min · 60 s rest at 6:00 · 13:00 total";
  - mode 12-MIN AMRAP and `totalSeconds` 780;
  - TIME and laps include the window;
  - the review cases move no event into the window.

  Verify that `git status tests/__goldens__ tests/__presentation__` lists only added files.

## 6. Editor

- [x] 6.1 In `components/editor/draft.ts` (design decision 6):
  - add `ContinuousDraft.restWindow?`;
  - add its validation (`restWindowAt` and `restWindowSeconds`);
  - map it in `draftToStoredBlock` and `draftFromWindow`;
  - add `restWindowTotal`.

  In `tests/draft.test.ts`, cover:
  - round-tripping with and without a window;
  - AT at or past the duration flagged;
  - REST 700 flagged;
  - an empty window saved as none;
  - TOTAL "13:00";
  - a template switch dropping the window.

  Verify that `pnpm test` passes.
- [x] 6.2 In `components/editor/modifiers.ts`, add `restWindow` (REST AT), offered on every continuous block after TIME CAP. In `components/editor/block-editor.tsx`, add its two-field row (AT `MIN`, REST `SEC`) with both problems, and the `TOTAL m:ss` line under the block's parameters.

  Extend `tests/modifiers.test.ts`: an AMRAP block and a FOR TIME block offer REST AT, and an EMOM block doesn't.

  Verify that `pnpm test`, `npx tsc --noEmit` and `pnpm lint` pass.

## 7. Docs

- [x] 7.1 Update `CLAUDE.md`:
  - the engine's **Rest** paragraph (the rest window, work time in and clock time out, the overlap);
  - `db/workouts.ts`;
  - `adjust.ts` (shifting in work time);
  - `draft.ts`, `modifiers.ts` and `block-editor.tsx`;
  - the goldens paragraph.

  In `docs/ROADMAP.md`'s Modifiers plan, mark step 3 done. Verify that every symbol named exists in the code.

## 8. Verification

- [x] 8.1 On a 360 × 640 dp screen, check the following:
  - **AMRAP in the editor:** create a 4-min AMRAP of one exercise with REST AT 2 and REST 30. The block shows TOTAL 4:30. The detail reads "4 min · 30 s rest at 2:00 · 4:30 total". EDIT and DUPLICATE show the row.
  - **AMRAP while judging:**
    - the countdown starts at 4:30;
    - at 2:00 a cue plays and REST counts down, with the count kept;
    - a swipe does nothing;
    - at 2:30 a cue plays and the same exercise continues at its count;
    - the AMRAP ends at 4:30 with its score.
  - **For Time:**
    - a 5-min cap with REST AT 2 shows "cap 05:30" in the timer label and ends at 5:30;
    - an uncapped For Time finished before AT never rests.
  - **Extreme content:** REST AT with REST 600 on a 40-character name, at the largest system font. The editor row, the TOTAL line, the detail line and REST 10:00 while judging all fit.
- [x] 8.2 Run `pnpm test`, `pnpm lint` and `openspec validate rest-window --strict`. Verify that everything passes and that no existing golden or presentation file changed.

## Workflow follow-up

- Archive with `/opsx:archive`, syncing `wod-formats`, `judging`, `session-results`, `result-adjustment` and `workout-editor`.
- Next change in the plan: `summed-score`.
