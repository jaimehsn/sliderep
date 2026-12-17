# Proposal

## Why

Some box AMRAPs give a mandatory rest after every round ("12-min AMRAP, 30 s rest after each round"). The editor can already rest between the rounds of a For Time, but an AMRAP has no rest at all. This change is the second step of the modifiers plan (`docs/ROADMAP.md` → Modifiers plan), and the first one to add behaviour to the engine.

## What Changes

- **Rest between AMRAP rounds:**
  - an AMRAP, or an AMRAP part closing a block of several parts, MAY have a rest between rounds, in whole seconds from 1 to 600;
  - after each completed round, judging rests that long before the next round starts;
  - the clock never stops, as with a For Time rest (decided 2026-12-05), so the rest uses AMRAP time;
  - if the AMRAP's time ends during a rest, the AMRAP is complete, with no reps in the round that never started;
  - there is no rest between a buy-in part and the AMRAP's first round, as parts still have none between them.
- **During the rest:** judging shows REST with its time left, ignores gestures, plays the cue at its start and end, and shows the next round in the header, as a For Time rest does.
- **Results:**
  - the score stays "<rounds> + <reps>", and laps include the rests;
  - a rep recorded during a rest never counts, with or without adjustments;
  - an accepted no-rep never moves an AMRAP's times.
- **Presentation:**
  - the description gains " · 30 s rest";
  - the detail and pre-start summary read "12 min · 30 s rest between rounds";
  - a part reads "PART n · AMRAP · 30 s REST";
  - the mode is unchanged.
- **Editor:** the REST BETWEEN ROUNDS modifier is now also offered on AMRAP parts, always, since an AMRAP has no fixed number of rounds. Switching a part between ROUNDS and AMRAP keeps its rest.
- **Storage:** a stored `cycle` structure MAY carry `restSeconds`, written only when set. Nothing is migrated and `engineVersion` stays 1, because no recorded log was ever judged against an AMRAP rest.
- **Unchanged:** every existing golden and presentation snapshot. New cases are added for the new rest.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wod-formats`: a new requirement for the rest between AMRAP rounds.
- `judging`: Rest during judging covers an AMRAP's rest too.
- `session-results`: Results with rest covers an AMRAP's rests and its end during one.
- `workout-editor`: REST BETWEEN ROUNDS applies to AMRAP parts (Modifiers, Rest fields).

## Impact

- **Engine:**
  - `constants/wod-engine.ts`: `cycle` gains `restSeconds?`, `restBefore` covers cycle rounds, and the description, duration line and part titles read it.
  - `advanceTo`'s cycle branch already clears `restUntil`, and `isResting`, `view` and the cues already read it.
- **Storage:** `db/workouts.ts` reads `restSeconds` on a stored `cycle`, as it already does on `rounds`.
- **Editor:**
  - `components/editor/draft.ts`: `AmrapPart.rest?`, its validation and conversions, and `setPartKind` keeping the rest;
  - `components/editor/modifiers.ts`: `partModifiers` offers the rest on AMRAP parts.
- **Tests:**
  - `tests/fixtures.ts` gains `AMRAP_REST_WORKOUTS` and `AMRAP_REST_CASES` (new golden and presentation files only);
  - draft and modifier tests are extended.
- **Docs:** `CLAUDE.md` (engine rest, editor) and `docs/ROADMAP.md` (step 2 done).
- **Sequencing:** built on `master`. The parked `design-system-unification` branch is untouched by the engine part, and the editor part is a one-line change.
