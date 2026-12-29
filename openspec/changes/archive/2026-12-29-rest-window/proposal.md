# Proposal

## Why

Some box workouts stop everyone at a fixed moment of the clock: "20-min AMRAP, 2 min rest at 10:00", or "For Time, 20 min cap, 1 min rest at 8:00". The athlete stops wherever they are and carries on from the same spot afterwards. Today a rest can only follow a round or a block, so this can't be written. This is step 3 of the modifiers plan (`docs/ROADMAP.md` → Modifiers plan).

## What Changes

- **New modifier, rest window:** a FOR TIME or AMRAP block MAY have one rest at a fixed clock time, written as AT (whole minutes) and REST (1 to 600 seconds).
- **During the window:**
  - no rep counts and the position is kept, unlike a rest between rounds, which moves to the next round;
  - judging shows REST with its time left, ignores gestures, and plays the interval cue at the start and end;
  - afterwards the athlete continues on the same exercise with the same count.
- **The clock never stops** (decided 2026-12-05):
  - the block's DURATION or TIME CAP is work time, so the block lasts that plus the rest on the clock;
  - "12-min AMRAP, 60 s rest at 6:00" ends at 13:00, counting down from 13:00;
  - a capped For Time's cap moves the same way;
  - a For Time's TIME includes the rest.
- **Placement:**
  - the window MUST start before the block's duration or cap, when it has one;
  - a For Time that finishes before AT never rests;
  - a window that overlaps a rest between rounds doesn't add to it; the rest lasts until the later of the two ends.
- **Results:**
  - scores keep their usual form, and laps include the window;
  - an accepted no-rep on a For Time gives time back around the window, never into it.
- **Presentation:**
  - the description gains " · 60 s rest at 6:00";
  - the detail and pre-start summary add "60 s rest at 6:00", and "13:00 total" when the block has a duration or cap;
  - the mode is unchanged ("12-MIN AMRAP");
  - a capped timer label shows the cap on the clock ("cap 13:00").
- **Editor:**
  - "+ MODIFIER" on a FOR TIME or AMRAP block offers REST AT, a row with AT (MIN) and REST (SEC);
  - the block shows `TOTAL m:ss` once a duration or cap and a valid window are set, as an EMOM does.
- **Storage:**
  - a stored continuous clock MAY carry `restWindow: { atSeconds, seconds }`;
  - nothing is migrated, and `engineVersion` stays 1, because no recorded log was ever judged against a window.
- **Unchanged:** every existing golden and presentation snapshot. New cases are added for the window.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wod-formats`: two new requirements, the window's behaviour and its presentation.
- `judging`: a new requirement for the window during judging.
- `session-results`: a new requirement for results with a window.
- `result-adjustment`: a new requirement, time given back around a window.
- `workout-editor`: Modifiers lists REST AT, plus a new requirement for its fields and TOTAL.

## Impact

- **Engine (`constants/wod-engine.ts`):**
  - `ContinuousClock.restWindow?`, with the block's `totalSeconds` counted on the clock (work plus rest);
  - `isResting` and `restLeftSeconds` cover the window, and with them `apply`, `view`, the live gesture drop and `use-judge.ts`'s cues;
  - the description and `durationLine` read the window, and `buildWodConfig` checks it.
- **Adjustments:** `components/result/adjust.ts`'s `review` shifts For Time times in work time, so nothing moves into the window.
- **Storage:** `db/workouts.ts` reads and checks `clock.restWindow`.
- **Editor:**
  - `components/editor/draft.ts`: `ContinuousDraft.restWindow?`, validation, conversions and the TOTAL;
  - `components/editor/modifiers.ts`: the `restWindow` modifier;
  - `components/editor/block-editor.tsx`: its two-field row and the TOTAL line.
- **Tests:**
  - `tests/fixtures.ts` gains `REST_WINDOW_WORKOUTS` and `REST_WINDOW_CASES`, producing only new golden and presentation files;
  - engine, draft and modifier tests are extended.
- **Docs:** `CLAUDE.md` and `docs/ROADMAP.md` (step 3 done).
