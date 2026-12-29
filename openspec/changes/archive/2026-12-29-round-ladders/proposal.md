# Proposal

## Why

The editor can only make reps climb in an EMOM, and only upwards (`+/ROUND`, change `emom-progressive-reps`). Ladders that go up or down by a fixed step every round are common in AMRAPs and For Times too: "1, 2, 3… burpees" AMRAPs, and "10 to 1" For Times. Today an AMRAP ladder can't be written at all. A For Time ladder has to be typed out round by round, and DUPLICATE and EDIT then lose the rule.

## What Changes

- `+/ROUND` becomes one line modifier that means the same everywhere: the line's reps change by **+X or −X every round**. It applies to:
  - an EMOM line that isn't MAX, where it already exists and now also takes −X;
  - an AMRAP part's line (new);
  - a line of a ROUNDS part with 2 or more rounds and "same reps every round" on (new).
- What counts as a "round": the repetition of the interval sequence on an EMOM, as today; the AMRAP's round, counted from that part's start; the round within the part on a For Time.
- **AMRAP with −X:** the target never goes below 1. It stays at 1 once it reaches it.
- **EMOM and For Time with −X:** the editor refuses a ladder that would reach 0 within the workout's intervals or rounds.
- Editor: the `+/ROUND` row gets a `+` / `−` selector beside its number field, because Android's number pad has no minus sign. Turning "same reps" off writes each round's reps out from the ladder and removes `+/ROUND`. A ROUNDS part brought down to 1 round flags its `+/ROUND`.
- Presentation: an AMRAP or For Time line shows its ladder as an EMOM's does: "10 (-1)", "1 (+1)". The modes, descriptions and scores don't change.
- `engineVersion` stays 1: no stored workout has an increment outside an EMOM, or a negative one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wod-formats`: "Progressive EMOM reps" takes −X; a new requirement covers ladder reps in AMRAP and For Time parts and how they are shown.
- `workout-editor`: "Modifiers" offers `+/ROUND` on AMRAP and ROUNDS lines; "EMOM progression and stop" takes −X; a new requirement covers the sign selector, the ladder checks and the interplay with "same reps".

## Impact

- `constants/wod-engine.ts`: `targetAt` reads `increment` on `rounds` and `cycle` parts (round within the part, from `partAtRound`), with a floor of 1 for a negative step; `summarize` shows the step on those lines.
- `db/workouts.ts`: a stored increment must be a non-zero whole number, positive or negative, and never on a MAX line (as today).
- `components/editor/draft.ts`, `modifiers.ts`, `block-editor.tsx`:
  - `ForTimeRow` / `RepsRow` gain `increment?`;
  - `parseIncrement` takes a sign;
  - ladder checks;
  - `setSameReps` expands the ladder;
  - `lineModifiers` offers `+/ROUND` on the new lines;
  - the sign selector.
- Tests: new `LADDER_WORKOUTS` / `LADDER_CASES` goldens and presentation snapshots, plus draft and modifier tests. No existing golden or presentation file changes.
