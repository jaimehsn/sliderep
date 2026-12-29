# Design

## Context

Rests today come in two kinds:

- **State-driven:** `EngineState.restUntil`, set when a round ends. Used by For Time between rounds (`rest-steps`) and AMRAP (`amrap-round-rest`).
- **Clock phases with no state:** an EMOM's work/rest split (`inIntervalRest`).

`isResting(config, state)` is the single check behind both:

- `apply` (`inPlay`), so nothing counts during a rest;
- `view` (REST mm:ss);
- `use-judge.ts`'s live gesture drop and its cue, which fires on any change of `isResting`.

A rest window is a clock phase on a continuous window, which is the EMOM model, so it slots in beside `inIntervalRest`.

The block's length is `config.totalSeconds`. The AMRAP end (`advanceTo`'s cycle branch), the cap (`capSeconds`, the rounds branch), the countdown and the sequence's block ends all read it. Its mode, description and cap text read `windowSeconds(window)`, the clock's limit.

## Goals / Non-Goals

**Goals:**
- One rest window per continuous block. The position is kept and the clock never stops.
- The duration and cap the owner writes are work time.
- Every existing golden and presentation snapshot unchanged, with `engineVersion` 1.

**Non-Goals:**
- Several windows per block.
- Windows on EMOM blocks: WORK already covers rest there.
- Windows across blocks (REST AFTER covers that).
- Pausing the clock.

## Decisions

### 1. The window lives on the continuous clock

- `ContinuousClock` gains `restWindow?: { atSeconds: number; seconds: number }`.
- The stored clock carries the same shape. It is read by `windowFromWindowBlock`, which requires `atSeconds` > 0 and a whole minute, and `seconds` 1–600.
- `buildWodConfig` checks the rule that depends on the window's shape: `atSeconds` below `limitSeconds` when there is a limit.
- Legacy blocks never have a window.

*Alternative:* a `rest` structure between parts. Rejected, because the window cuts at a clock time, wherever the athlete is, and a structure would have to sit at a position instead.

### 2. Work time in, clock time everywhere else

- `windowSeconds` stays the limit, so the mode, the description and the "N min cap" text are unchanged.
- `totalSeconds` becomes `limit + seconds` when the window starts before the limit, and stays the limit (0 for no cap) otherwise.
- Everything that reads `totalSeconds` then uses the clock length with no change of its own:
  - the AMRAP end and countdown;
  - the cap check and `capSeconds`, and so the timer label "cap 11:00";
  - a sequence's block ends.
- An uncapped For Time has `totalSeconds` 0, as today.

*Alternative:* store the clock length. Rejected, because the owner writes "12-min AMRAP, rest at 6:00", and the mode and cap text would have to subtract the rest again.

### 3. `isResting` covers the window

- `inRestWindow(config, t)` is true for t in `[atSeconds, atSeconds + seconds)`, in ms.
- `isResting` becomes `state.restUntil != null || inIntervalRest(...) || inRestWindow(...)`, still false once finished.
- `restLeftSeconds` takes the later end of the window and `restUntil` while either is running. Overlapping rests therefore read as one rest that doesn't add, and a round rest that ends inside the window gives way to it.
- `restUntil` is still cleared by `advanceTo` when it passes, whether or not the window is running. The window has no state.

What follows from the existing readers:

- `apply`'s `inPlay`, the live gesture drop and the cue need no change.
- `view` already shows REST for any rest. It must keep the current exercise, count and target during a window. Only `restUntil` moved the position, and a window doesn't.
- A For Time that finishes before the window: `finished` makes `isResting` false.

### 4. Presentation

- The description appends ` · <s> s rest at <m>:00` last.
- `durationLine` takes its minutes ("12 min", "10 min cap") from the limit (`windowSeconds`) instead of `totalSeconds`; on every existing workout they are the same. It then appends `<s> s rest at <m>:00`, and `<m:ss> total` (`formatLength(totalSeconds)`) when the block has a limit.
- An uncapped For Time shows only the rest. Before this change it had no duration line at all (`durationLine` was null).
- A block of several parts appends to the joined description in the same way.

### 5. Adjustments shift in work time

- `review` (`components/result/adjust.ts`) computes the shifts from work times: `work(t) = t < at ? t : t - seconds`, since in-play events are never inside the window.
- A shift's `after` and `by` are both in work time. Each kept event is mapped to work time, shifted, and mapped back: `w < at ? w : w + seconds`.
- Order is kept and no event lands in the window, because work time skips it. Without a window, `work` is the identity, so every existing review golden is untouched.
- AMRAP and EMOM still never shift.

### 6. Editor

- `ContinuousDraft.restWindow?: { at: string; seconds: string }`, with the same absent / `''` convention as the other modifiers.
- `validateDraft` adds `restWindowAt` and `restWindowSeconds` problems:
  - AT must be ≥ 1 and below `minutes` when `minutes` is set;
  - REST must be 1–600.
- `draftToStoredBlock` and `draftFromWindow` map it both ways, in minutes and seconds.
- `restWindowTotal(draft)` returns the `m:ss` clock length when `minutes` and the window are valid, for the TOTAL line.
- `applyTemplate` keeps nothing of the time setting, so a template switch drops the window, as it drops a cap.
- `modifiers.ts` gains `restWindow` (menu label REST AT, kind `restWindow`), offered by `blockModifiers` on every continuous block, ordered after TIME CAP.
- `block-editor.tsx` renders its row with two number inputs (AT `MIN`, REST `SEC`), and `TOTAL m:ss` under the block's parameters.

### 7. Test fixtures

- `tests/fixtures.ts` gains `REST_WINDOW_WORKOUTS`:
  - **WINDOW AMRAP:** a 12-min AMRAP of PULL-UPS 5, PUSH-UPS 10, AIR SQUATS 15, with 60 s at 6:00;
  - **WINDOW FOR TIME:** 5 rounds of BURPEES 10 and AIR SQUATS 15, 10-min cap, 60 s at 5:00;
  - **WINDOW ROUND REST:** the same For Time without a cap and with 60 s between rounds, for the overlap.
- `REST_WINDOW_CASES` covers:
  - position kept across the window;
  - a rep in the window;
  - the AMRAP ending at 13:00;
  - the For Time finishing after the window;
  - the For Time finishing before it;
  - capped at 11:00;
  - the overlap;
  - review cases of time given back before and across the window.
- The golden, presentation and live = result loops include them. Only new files are written.

## Risks / Trade-offs

- [Several readers of `totalSeconds` change meaning for windowed blocks only, and one might read it as "the limit".] → The mode, the description and `durationLine`'s minutes are the places that mean the limit, and they read `windowSeconds`. `capSeconds` keeps returning `totalSeconds`, the clock cap, for the cap check, the CAP score and the timer label. All of this is pinned by the presentation snapshots and goldens of the new workouts.
- [The capped timer label shows the clock cap ("cap 11:00"), not the written cap ("10 min cap").] → Accepted: the label is about when the clock stops. The written cap stays in the description.
- [Only whole-minute AT values.] → Matches DURATION and TIME CAP in minutes. Revisit if a box writes "rest at 7:30".
- [One window per block.] → Covers the WODs seen so far. Several windows would make `restWindow` a list later, with the same engine rule.

## Migration Plan

None: an optional stored field, read only when present.
