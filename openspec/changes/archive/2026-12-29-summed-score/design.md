# Design

## Context

A workout of several blocks is a `SequenceConfig` (`constants/wod-engine.ts`). It is built by `buildSequenceConfig(name, parts, restAfter, scoringBlock)`, and its `window` / `timerMode` / `totalSeconds` / `mode` come from the scoring part. `components/result/replay.ts` derives each block on its own: `blockLogs` takes one fold and gives each block its own log, then `deriveResult` derives each part. `combineBlockResults` keeps the scoring part's `scoreLabel` / `scoreValue` and groups every block's splits under "BLOCK n · mode · score". `deriveAdjustedResult` goes through the same `combineBlockResults`.

`maxScore(splits)` already totals splits per unit: a segment's `reps × amount` in its unit, plain reps otherwise, in first-seen order.

The `workouts` table has `scoringBlock INTEGER NOT NULL`, and `db/workouts.ts` reads it and checks it is in range. The editor's `WorkoutDraft` holds `scoringBlock: number`, set by a single SCORES marker in `app/library/new.tsx`. The schema is at version 7.

## Goals / Non-Goals

**Goals:**
- One or more scoring blocks per workout. With 2 or more, the score is the total of the reps they counted, per unit.
- Every existing workout and result stays byte-for-byte the same.

**Non-Goals:**
- Weighted or per-block scoring rules, tie-breaks, or adding up times.
- Any change to judging, the fold or `engineVersion`.
- A summed score inside a one-block workout. Several parts under one clock are already scored as one block.

## Decisions

1. **`scoringBlocks: number[]` replaces `scoringBlock` in the config and the draft.**
   - The list is sorted, has no duplicates and is never empty.
   - With one entry, everything reads as before. The sequence's `window` / `timerMode` / `totalSeconds` / `advanceMode` / `engineVersion` come from the first scoring part.
   - Alternative: keep `scoringBlock` and add a `summed` flag. Rejected: two fields that can disagree.

2. **Storage: a nullable `scoringBlocks TEXT` column (JSON array), added by migration v8 with `ALTER TABLE ADD COLUMN`, as v4 did.**
   - Written only when 2 or more blocks score. `scoringBlock` keeps the first scoring block, so the `NOT NULL` column stays valid.
   - Reading uses `scoringBlocks` when it is non-null, otherwise `[scoringBlock]`.
   - The list must be at least 2 distinct integers, ascending and in range; otherwise the read throws, as an out-of-range `scoringBlock` already does.
   - No rows are rewritten.
   - Alternative: a `scores: true` flag in each stored block. Rejected: it hides workout-level data inside the block JSON and duplicates `scoringBlock`.

3. **The summed score is computed in `combineBlockResults` from the blocks' splits.**
   - With one scoring block: unchanged.
   - With several: `scoreLabel: 'TOTAL'`, and `scoreValue` comes from the same per-unit totalling as `maxScore`, over every split of the scoring blocks. A split's `reps` already counts every rep the fold counted at that position (no-reps and reps during a rest don't count).
   - The summed scoring applies to every split, not only MAX ones. A split with a segment counts in its unit; every other split counts in reps. So a block with no MAX lines reads "N reps".
   - `maxScore` is renamed or generalized (`unitTotals(splits)`), one function for both uses.
   - `deriveAdjustedResult` gets the summed score for free, because it already combines per-block results through this function.
   - Alternative: count `state.tagged` events. Rejected: the adjusted path works on derived results, not on one fold.

4. **The mode reads "TOTAL REPS · N BLOCKS" with several scoring blocks; the description is unchanged.** "TOTAL REPS" names what is scored; a mode copied from the first block would mislabel the result.

5. **Editor: SCORES becomes a checkbox per block.**
   - `toggleScoring(workout, i)` adds or removes `i`; removing the only entry is a no-op, so the list is never empty and no validation message is needed.
   - `removeBlock` drops the removed index, shifts the later ones, and falls back to `[0]` when the list becomes empty.
   - `workoutDraftFromConfig` reads `config.scoringBlocks`.
   - `createWorkout` / `updateWorkout` take `scoringBlocks`.

6. **`WorkoutBreakdown` shows SCORES on every index in `scoringBlocks`.**

## Risks / Trade-offs

- **[A summed workout mixes For Time and AMRAP.]** A finished For Time adds a fixed number of reps, so it doesn't change the ranking between athletes. → That is the agreed meaning (option a); the result is honest about what it counts.
- **[Old app versions reading a v8 row.]** There are none: the database never goes backwards.
- **[Units with no shared measure.]** "60 m · 38 reps" can't be ranked as one number. → The same per-unit format a MAX score already uses.
