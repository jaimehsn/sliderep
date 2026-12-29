# Tasks

## 1. Before starting

- [x] 1.1 Build on `master`. Verify that `git branch --show-current` is `master` and that `git status --short` shows nothing but this change.

## 2. Engine and presentation

- [x] 2.1 In `constants/wod-engine.ts`, change `targetAt` as in design decision 1: on a `rounds` or `cycle` line with an increment, return `target + increment × partAtRound(...).round`; with a negative increment, never return less than 1 (on `perInterval` too). Verify that `pnpm test` passes with no snapshot file changed.
- [x] 2.2 In `summarize`, show ` (+X)` / ` (-X)` after the amount of an increment line on the one-row-per-line rounds path and on the AMRAP path, and give the EMOM detail the sign of negative steps (design decision 2). Verify that `pnpm test` passes with `tests/__presentation__/` unchanged.

## 3. Storage

- [x] 3.1 In `db/workouts.ts`'s `parseLine`, refuse an increment that isn't a non-zero integer (design decision 3). Keep refusing one on a MAX line. Verify that `npx tsc --noEmit` passes and the built-ins still load in the tests.

## 4. Editor

- [x] 4.1 In `components/editor/draft.ts` (design decisions 4–6):
  - `increment?` on `ForTimeRow` and `RepsRow`;
  - `parseIncrement` accepts a leading `-`;
  - `setLineIncrement` works on any line set;
  - `draftToStoredBlock` / `draftFromWindow` map it both ways on rounds and cycle lines;
  - the ladder checks and the 1-round flag in `validateDraft`;
  - `setSameReps(part, false)` writes the ladder out and removes `+/ROUND`.
- [x] 4.2 In `components/editor/modifiers.ts`, offer `increment` on AMRAP lines and on ROUNDS lines with "same reps" on and 2 or more rounds (or while one is set). Give it the kind `'increment'`, and handle its on / value / set for all three row kinds (design decision 7).
- [x] 4.3 In `components/editor/block-editor.tsx`, render the `'increment'` row: a `+` / `-` selector that toggles the value's leading `-`, then a number field with `keyboardType="number-pad"` for the digits, then ✕ and its problem.

## 5. Tests

- [x] 5.1 In `tests/fixtures.ts`, add `LADDER_WORKOUTS` and `LADDER_CASES` (design decision 8), and add both to the loops in `tests/goldens.test.ts`, `tests/presentation.test.ts` and `tests/engine.test.ts`'s live = result. Record the new files. Check each new golden by hand against the spec scenarios:
  - AMRAP LADDER: 15 reps give 5 + 0;
  - AMRAP DOWN: the rounds ask 5, 3, 1, 1;
  - TEN TO ONE: finishes on rep 55;
  - EMOM DOWN: minute 10 asks for 1;
  - BUY-IN LADDER: the AMRAP starts at 1.

  Verify that `git status tests/__goldens__ tests/__presentation__` lists only added files.
- [x] 5.2 In `tests/engine.test.ts`, cover the floor at 1 and the round counted within its part with `targetAt`.
- [x] 5.3 In `tests/draft.test.ts`, cover:
  - signed `parseIncrement`;
  - the ladder checks (For Time and EMOM refused below 1, AMRAP accepted);
  - the 1-round flag;
  - `setSameReps` writing the ladder out;
  - the round trip of a negative increment through `draftFromWindow`.

  In `tests/modifiers.test.ts`, cover where `+/ROUND` is offered.

## 6. Docs

- [x] 6.1 Update `CLAUDE.md`:
  - the goldens paragraph (`LADDER_WORKOUTS`);
  - the WOD System text on progressive reps (now on every shape, signed, floor at 1);
  - `workouts.ts`'s stored increment;
  - `draft.ts`'s rows and checks;
  - `modifiers.ts`'s `+/ROUND`;
  - `block-editor.tsx`'s sign selector.

  In `docs/ROADMAP.md`, note that the AMRAP ladder is done. Verify that every symbol named exists in the code.

## 7. Verification

- [x] 7.1 On a 360 × 640 dp screen, check:
  - **AMRAP ladder:** create a 4-min AMRAP of BURPEES 1 with `+/ROUND` +1. The detail shows "1 (+1)". Judging asks for 1, 2, 3… with the count resetting each round.
  - **10 to 1:** create a 10-round For Time of BURPEES 10, "same reps" on, `+/ROUND` `-` 1. The detail reads "10 ROUNDS FOR TIME" and "10 (-1)". Judging asks for 10, 9, … and finishes on rep 55. EDIT shows `-` and 1.
  - **Checks:** BURPEES 5 with `-1` over 10 rounds refuses SAVE. AMRAP PULL-UPS 5 with `-2` saves, and judging stays at 1 from round 3.
  - **Same reps off:** writes 10, 9, 8… and removes the row.
  - **EMOM down:** a 10-min EMOM of BURPEES 10 `-1` asks for 1 in minute 10.
  - **Extreme content:** at the largest system font, the `+/ROUND` row (label, selector, field, ✕) wraps cleanly on a 360 dp screen.
- [x] 7.2 Run `pnpm test`, `pnpm lint`, `npx tsc --noEmit` and `openspec validate round-ladders --strict`. Verify that everything passes and that no existing golden or presentation file changed.
