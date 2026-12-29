# Design

## Context

`WodLine.increment?` already exists on every line, and `db/workouts.ts`'s `parseLine` reads it on any non-MAX line. Only an EMOM uses it. In `targetAt` (`constants/wod-engine.ts`), any shape other than `perInterval` returns `line.target`, and a `perInterval` shape adds `increment × floor(minuteIdx / sequence length)`.

Every reader of a target goes through `targetAt`: `apply`'s completion, `view`, the replay splits, `intervalLineAt` and `adjust.ts`'s review. `partAtRound(window, roundIdx)` already gives a continuous window's round within its part, for both `rounds` and `cycle` parts.

In the editor (`components/editor/draft.ts`):
- an `EmomRow` has `increment?: string`;
- `parseIncrement` accepts digits only;
- `lineModifiers` offers `increment` only on non-MAX EMOM lines;
- a `RoundsPart` stores its reps per round while "same reps" is off, or `reps[0]` while it's on;
- `draftToStoredBlock` writes one `rounds` entry per round, each a copy of the lines.

## Goals / Non-Goals

**Goals:**
- One `+/ROUND` meaning, "+X or −X per round", on EMOM, AMRAP and For Time lines.
- No change for any stored workout: every existing golden and presentation file stays the same.

**Non-Goals:**
- Steps every N rounds, pyramids, or a ladder on a distance or load (left for later).
- A score for ladders other than today's (`rounds + reps`, TIME, CAP).
- `+/ROUND` on a 1-round part, or on a part with "same reps" off.

## Decisions

1. **`targetAt` reads `increment` on continuous windows.**
   - With an increment on a `rounds` or `cycle` line, the target is `target + increment × partAtRound(window, pos.roundIdx).round`.
   - When the increment is negative, the result is floored at 1 with `Math.max(1, …)`. The `perInterval` formula is unchanged and gets the same floor for a negative increment.
   - For positive increments, no current workout changes: For Time and AMRAP lines carry no increment today, and EMOM increments are ≥ 0, which the floor never touches.
   - Alternative: write out a For Time's per-round targets when storing. Rejected by the user: EDIT and DUPLICATE would lose the rule.

2. **A For Time ladder is stored as identical rounds, each line carrying `increment`.**
   - This is the shape "same reps" already writes, plus the step.
   - `sameEveryRound` then still reads the rounds as equal, so the mode is "N ROUNDS FOR TIME" and the breakdown takes its one-row-per-line path. That path and the AMRAP path show `amountOf(l)` plus ` (+X)` / ` (-X)`, the same suffix the EMOM detail uses (now with a sign).

3. **Storage: `increment` must be a non-zero integer.**
   - `parseLine` refuses one that isn't, and still refuses one on a MAX line.
   - The writer stores it only when it is non-zero, as today.
   - No migration is needed: no row holds an increment it would now refuse.

4. **The draft keeps the sign in the string.**
   - `increment` on `ForTimeRow` / `RepsRow` / `EmomRow` holds the text, possibly with a leading `-` ("-1").
   - `parseIncrement` accepts `-?\d+`, with `''` as 0.
   - The sign selector toggles the leading `-`, and the number field (number pad) edits only the digits.
   - Keeping one string means `draftFromWindow` maps both ways with `String(line.increment)`.

5. **Ladder checks in `validateDraft`.**
   - A ROUNDS line: `reps + inc × (rounds − 1) ≥ 1`.
   - An EMOM line: `reps + inc × (n − 1) ≥ 1`, n being how many times its entry comes round: `ceil((intervals − slot) / sequence length)`.
   - An AMRAP line has no check, since the engine floors it.
   - The problem is reported on the line key (`line:<i>`) with "Reps must stay at 1 or more".
   - A `+/ROUND` on a ROUNDS part with fewer than 2 rounds is flagged ("Needs 2 rounds or more"), like a rest kept on a 1-round part.

6. **`setSameReps(part, false)` writes the ladder out.**
   - Each round's reps become `reps + inc × r`, and the increment is removed, so turning "same reps" off never silently changes what is asked.
   - Turning it back on keeps round 1's reps, as today.

7. **The modifier catalog.**
   - `lineModifiers` offers `increment` on:
     - a non-MAX EMOM line;
     - an AMRAP part's line;
     - a ROUNDS part's line when "same reps" is on and the part has 2 or more rounds, or while one is set.
   - `lineModifierOn` / `Value` / `set` handle the three row kinds.
   - The row's kind becomes `'increment'`: the sign selector plus a number.

8. **Tests.**
   - `LADDER_WORKOUTS`:
     - AMRAP LADDER (10-min AMRAP of BURPEES 1 +1);
     - AMRAP DOWN (PULL-UPS 5 −2 with AIR SQUATS 10);
     - TEN TO ONE (10-round For Time of BURPEES 10 −1);
     - EMOM DOWN (10 × BURPEES 10 −1);
     - BUY-IN LADDER (1-round ROW then an AMRAP of BURPEES 1 +1, the ladder counted within its part).
   - `LADDER_CASES`: each workout, plus a `review-*` case on TEN TO ONE.
   - New presentation snapshots.
   - Draft tests for the sign, the checks and `setSameReps`, and modifier tests for where `+/ROUND` is offered.

## Risks / Trade-offs

- **[A floored AMRAP ladder sits at 1 for many rounds.]** The score still counts its rounds. → This is the behaviour the user chose, and it is shown in the breakdown as "5 (-2)".
- **[The EMOM's `(+X)` detail now has a sign.]** Existing EMOM presentations keep "(+1)", because positive steps keep their `+`. → Existing presentation files stay unchanged.
- **[`sameEveryRound` now treats a ladder as "same reps".]** That is true of the stored lines, and the `(±X)` in the detail tells the rounds apart. The mode reads "10 ROUNDS FOR TIME", which matches how coaches write "10 rounds, 10 to 1".
