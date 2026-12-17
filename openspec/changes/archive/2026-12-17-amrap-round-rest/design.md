# Design

## Context

The engine already rests between rounds, for a For Time (change `rest-steps`):

- `apply` sets `EngineState.restUntil` when a counted rep moves to a new round, through `restBefore(window, roundIdx)`, which reads a `rounds` structure's `restSeconds` within its part;
- `advanceTo` clears `restUntil` when the rest ends;
- `isResting`, `restLeftSeconds` and `view` (REST mm:ss) and `use-judge.ts`'s cues all read `restUntil`, whatever the shape.

The `cycle` branch of `advanceTo` already clears `restUntil` (added by `shared-clock`, for rests in rounds parts before the cycle), after checking the AMRAP's end.

A cycle's rounds are path rounds from `prefixLength(config)` on (`shared-clock`), so `restBefore` only needs to know that a path round past the prefix belongs to the cycle.

## Goals / Non-Goals

**Goals:**
- An AMRAP rest that reuses the For Time rest mechanism, with no new state and no new cue logic.
- Every existing golden and presentation snapshot unchanged, and `engineVersion` 1.

**Non-Goals:**
- A rest at a fixed clock time (`rest-window`) and a rest between parts.
- Pausing the AMRAP clock during a rest (decided: the clock never stops).

## Decisions

### 1. `cycle` gains `restSeconds?`, read by `restBefore`

- `Structure`'s `cycle` becomes `{ kind: 'cycle'; lines; restSeconds? }`.
- `restBefore(window, roundIdx)` drops its "past the prefix" early return and reads the part through `partAtRound`, which already maps a path round past the prefix to the cycle with a round counted from the cycle's start. It returns `restSeconds` for a `rounds` or `cycle` part when that round is above 0. The first cycle round gets none, so there is still no rest between parts.
- `apply` is unchanged: it already calls `restBefore` when `next.roundIdx > pos.roundIdx`, which is true for every cycle round change, since cycle rounds count on along the path.
- *Alternative:* a separate cycle rest field on the state. Rejected, because `restUntil` already means exactly "no counting until t" and every reader handles it.

### 2. The AMRAP's end wins over a rest

`advanceTo`'s cycle branch checks the end before clearing `restUntil`, so an end during a rest finishes the AMRAP. Once finished, `isResting` is false, as it is for every shape.

Finishing at the end also clears a rest that ran out before it. Live ticking has already cleared it, while the result fold jumps straight to the end; without this, the two states differed (found by the live = result test on `rested-amrap-rep-in-rest`). The score is not affected.

The v1 quirk that a cycle still counts events after its end (only old logs have any) is left as it is. Rested AMRAPs are new, so no such log exists for them.

### 3. Presentation reads the cycle's rest like a rounds rest

- `restBetweenRounds(window)`, the one-part check behind the description and `durationLine`, accepts a `cycle` too.
- `sectionsOf` gives an AMRAP part the title ` · AMRAP · <s> s REST`.
- `describePart` appends ` · <s> s rest` to a cycle's reading.

The mode is untouched, so no existing snapshot changes; only workouts with an AMRAP rest read differently.

### 4. Storage mirrors `rounds`

- `StoredStructure`'s `cycle` gains `restSeconds?`.
- `windowFromWindowBlock` copies it when present, as it does for `rounds`.
- Legacy `amrap` blocks never have one.

Nothing is migrated: the editor only writes the window shape.

### 5. Results and adjustments need no code

- Splits come from the fold's tagged events, so laps include the rests.
- The score is the final state's `completedRounds + roundReps`.
- Reps during a rest are tagged `inPlay: false`, so the no-rep review never lists one.
- `review` shifts times only on `rounds` windows; an AMRAP never moves.
- An acceptance that completes a round earlier starts that rest earlier. The next round's events were all recorded after the original rest ended, so they still fall after the new one and keep their positions.

The new goldens pin all of this.

### 6. Editor

- `AmrapPart` gains `rest?: string`.
- `validatePart` checks it from 1 to 600 on an AMRAP part, with no rounds condition.
- `toStoredStructure` and `draftFromWindow` map `restSeconds` both ways.
- `setPartKind` keeps `rest` in both directions. An AMRAP part switched to a 1-round ROUNDS part then shows its rest flagged on SAVE, which follows the "never silently drop a value" choice made for `minutes`.
- `partModifiers` returns `['restBetweenRounds']` for every AMRAP part. `partModifierOn`, `partModifierValue` and `setPartModifierValue` read `rest` on both kinds.
- `applyTemplate` still resets parts, so a template switch drops the rest.

### 7. Test fixtures

- `tests/fixtures.ts` gains `AMRAP_REST_WORKOUTS`:
  - **RESTED AMRAP:** a 12-min AMRAP of PULL-UPS 5, PUSH-UPS 10, AIR SQUATS 15, with 30 s of rest;
  - **BUY-IN RESTED AMRAP:** 50 ROW, then that AMRAP as its final part.
- It also gains `AMRAP_REST_CASES`, with logs for:
  - a rest between rounds;
  - a rep during a rest, which doesn't count;
  - the end falling during a rest (`9 + 0`);
  - the buy-in, with no rest before the first AMRAP round;
  - an accepted no-rep that completes a round.
- `goldens.test.ts` and `presentation.test.ts` add the two lists to their loops, so only new snapshot files are written. Existing files must stay unchanged; the check is `git status tests/__goldens__ tests/__presentation__`, which should show only added files.

## Risks / Trade-offs

- [A path round index past the prefix is cycle-relative only through `prefixLength`; an off-by-one would put a rest between the buy-in and the AMRAP.] → The BUY-IN RESTED AMRAP golden pins the first AMRAP round starting at once.
- [The kind switch keeping the rest gives a 1-round ROUNDS part a flagged rest.] → Accepted: the row is visible and the flag explains it, and nothing is lost silently.
- [New golden files are written on the first run.] → Expected, as with every earlier change that added cases. Review them by hand once before committing: they are the recorded truth from then on.

## Migration Plan

None: an optional stored field, read only when present. Rolling back is reverting the change, provided no workout was saved with an AMRAP rest in the meantime. If one was, the older code would ignore its `restSeconds` on read.
