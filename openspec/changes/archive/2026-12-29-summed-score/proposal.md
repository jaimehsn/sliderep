# Proposal

## Why

A workout of several blocks is scored by exactly one block. Some workouts score the work of several blocks together, for example two AMRAPs where the athlete's result is every rep of both. This is step 4 of the editor modifiers plan (option a: the total of valid reps), and it brings back, as an option, the global sum that change `max-lines` left out.

## What Changes

- On a workout of several blocks, SCORES becomes a checkbox on each block. At least one block stays marked; block 1 is marked by default.
- One marked block scores as today. Nothing changes for a workout that marks one block, the built-ins and every existing workout included.
- Two or more marked blocks give a **summed score**: label TOTAL, value "<N> reps", N being every valid rep of the marked blocks, whatever each block's format. Reps on a MAX line with a segment are added in its unit, one total per unit in first-seen order ("60 m · 312 reps"), as a MAX score already reads.
- Each block's group title keeps its own result ("BLOCK 2 · 12-MIN AMRAP · 7 + 12").
- An accepted no-rep in a marked block counts in the total, with the same per-block rules as today.
- The mode of a summed workout reads "TOTAL REPS · <N> BLOCKS"; its description is unchanged.
- The Library detail and the pre-start summary show SCORES on each marked block.
- Storage: workouts gain an optional list of scoring blocks, written only when 2 or more are marked. Rows without it keep reading their one `scoringBlock`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wod-formats`: "Workouts of several blocks" allows one or more scoring blocks; "Mode and description of several blocks" adds the summed mode label.
- `session-results`: "Results of several blocks" covers the summed score; a new requirement defines it.
- `result-adjustment`: "Accepted no-reps on several blocks" recomputes a summed score.
- `workout-editor`: "Several blocks" turns SCORES into one checkbox per block.
- `library`: the breakdown marks every scoring block.

## Impact

- `constants/wod-engine.ts`: `SequenceConfig.scoringBlocks`, `buildSequenceConfig` and the mode label. The fold and the live engine don't change, and `engineVersion` stays 1.
- `components/result/replay.ts`: `combineBlockResults` sums the marked blocks; this also covers `deriveAdjustedResult`.
- `db/workouts.ts`, `db/migrations.ts`: schema v8 adds a nullable `scoringBlocks` column; reading and writing go through it.
- `components/editor/draft.ts`, `app/library/new.tsx`: the draft holds `scoringBlocks`, and SCORES toggles.
- `components/workout-breakdown.tsx`: one SCORES tag per marked block.
- Tests: new `SUMMED_WORKOUTS` / `SUMMED_CASES` goldens and presentation snapshots, plus draft tests. No existing golden or presentation file changes.
