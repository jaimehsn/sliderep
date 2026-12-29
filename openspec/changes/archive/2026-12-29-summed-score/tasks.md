# Tasks

## 1. Before starting

- [x] 1.1 Build on `master`. Verify that `git branch --show-current` is `master` and that `git status --short` shows nothing but this change.

## 2. Config

- [x] 2.1 In `constants/wod-engine.ts`, replace `SequenceConfig.scoringBlock` with `scoringBlocks: number[]`, and `buildSequenceConfig` takes the list (design decisions 1 and 4):
  - `window` / `timerMode` / `totalSeconds` / `advanceMode` / `engineVersion` come from the first scoring part;
  - with 2 or more, the mode is `TOTAL REPS · <N> BLOCKS`; with one, it stays as it is.

  Update every caller: `db/workouts.ts`, `components/result/replay.ts`, `components/workout-breakdown.tsx`, `components/editor/draft.ts` and the tests. Verify that `npx tsc --noEmit` passes, and that `pnpm test` passes with no snapshot file changed.

## 3. Score

- [x] 3.1 In `components/result/replay.ts`, generalize `maxScore` into `unitTotals(splits)` (MAX keeps calling it on its MAX splits). With 2 or more scoring blocks, `combineBlockResults` gives `scoreLabel: 'TOTAL'` and the `unitTotals` of every split of the scoring blocks (design decision 3). With one, nothing changes. Verify that `pnpm test` passes with every existing golden unchanged.

## 4. Storage

- [x] 4.1 In `db/migrations.ts`, add schema v8: `ALTER TABLE workouts ADD COLUMN scoringBlocks TEXT`, with `DATABASE_VERSION` set to 8 (design decision 2).
- [x] 4.2 In `db/workouts.ts`:
  - select `scoringBlocks` in both queries;
  - `parseWorkoutRow` reads it when it is non-null, and otherwise `[scoringBlock]`. It refuses a list that isn't at least 2 distinct, ascending, in-range integers;
  - `createWorkout` / `updateWorkout` take `scoringBlocks`. They write `scoringBlock` as its first entry, and `scoringBlocks` as JSON only when the list has 2 or more entries, NULL otherwise.

  Verify that `npx tsc --noEmit` passes.

## 5. Editor and breakdown

- [x] 5.1 In `components/editor/draft.ts`, the `WorkoutDraft` holds `scoringBlocks: number[]` (default `[0]`). Add `toggleScoring` (removing the only entry is a no-op). `removeBlock` drops the removed index, shifts the later ones and falls back to `[0]` when the list becomes empty. `workoutDraftFromConfig` reads the list (design decision 5).
- [x] 5.2 In `app/library/new.tsx`, each block's SCORES checkbox calls `toggleScoring` and shows `[x]` when the block is in the list. Saving passes `scoringBlocks`.
- [x] 5.3 In `components/workout-breakdown.tsx`, show SCORES on every block in `scoringBlocks` (design decision 6).

## 6. Tests

- [x] 6.1 In `tests/fixtures.ts`, add `SUMMED_WORKOUTS` and `SUMMED_CASES`:
  - SUMMED AMRAPS: a 4-min AMRAP of BURPEES 10, 60 s of rest, then a 4-min AMRAP of AIR SQUATS 15, both scoring. Cases: ending 3 + 4 / 2 + 10 (TOTAL 74 reps), and one with an accepted no-rep in block 2;
  - BUY-IN SUMMED: a For Time of BURPEES 20 that doesn't score, then the two scoring AMRAPs;
  - SUMMED FOR TIME + AMRAP: a scoring 1-round For Time of BURPEES 20, then a scoring 4-min AMRAP of AIR SQUATS 15;
  - SUMMED MAX: two scoring EMOM blocks with a MAX ROW of 5 m segments and a plain MAX line.

  Add both to the loops in `tests/goldens.test.ts`, `tests/presentation.test.ts` and `tests/engine.test.ts`'s live = result. Run `pnpm test` once to record the new files. Check every new golden's score by hand against the specs' scenarios. Verify that `git status tests/__goldens__ tests/__presentation__` lists only added files.
- [x] 6.2 In `tests/draft.test.ts`, cover:
  - `toggleScoring`, including the last checked one staying;
  - `removeBlock` with several scoring blocks;
  - a round trip through `workoutDraftFromConfig`;
  - `parseWorkoutRow` with and without `scoringBlocks`, and refusing a list that is out of range, not ascending or a single entry.

## 7. Docs

- [x] 7.1 Update `CLAUDE.md`:
  - the goldens paragraph (`SUMMED_WORKOUTS`);
  - the several-blocks text in WOD System;
  - `replay.ts`'s `combineBlockResults`;
  - `draft.ts`'s `WorkoutDraft`;
  - `workouts.ts`;
  - `migrations.ts` (schema v8);
  - the editor's SCORES in `app/library/new.tsx`.

  In `docs/ROADMAP.md`'s Modifiers plan, mark step 4 done. Verify that every symbol named exists in the code.

## 8. Verification

- [x] 8.1 On a 360 × 640 dp screen, check:
  - **Editor:** two AMRAP blocks. Check SCORES on both and save. Tapping the only checked SCORES leaves it checked.
  - **Detail:** the mode reads "TOTAL REPS · 2 BLOCKS" and both blocks show SCORES.
  - **Result:** judge it. The score reads TOTAL N reps, and each group title keeps its own result.
  - **History and previous results:** both show the same total.
  - **Adjust:** accepting a no-rep raises the total by one.
  - **Unchanged:** an existing workout of several blocks with one scoring block shows its score exactly as before.
- [x] 8.2 Run `pnpm test`, `pnpm lint`, `npx tsc --noEmit` and `openspec validate summed-score --strict`. Verify that everything passes and that no existing golden or presentation file changed.
