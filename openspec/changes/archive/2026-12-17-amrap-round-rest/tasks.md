# Tasks

## 1. Before starting

- [x] 1.1 Build on `master` as it stands (`design-system-unification` stays parked). Verify that `git branch --show-current` is `master` and that `git status --short` shows nothing but this change.

## 2. Engine

- [x] 2.1 In `constants/wod-engine.ts`, give `cycle` an optional `restSeconds` and make `restBefore` return a `rounds` or `cycle` part's rest for any round above 0 of that part, through `partAtRound` (design decision 1). Leave `apply` and `advanceTo` as they are. Verify that `npx tsc --noEmit` passes and that `pnpm test` still passes with no snapshot file changed.
- [x] 2.2 Read the cycle's rest in presentation (design decision 3):
  - `restBetweenRounds` accepts a one-part `cycle`;
  - `sectionsOf` titles an AMRAP part ` · AMRAP · <s> s REST`;
  - `describePart` appends ` · <s> s rest` to a cycle.

  Verify that `pnpm test` passes with `tests/__presentation__/` unchanged.

## 3. Storage

- [x] 3.1 In `db/workouts.ts`, add `restSeconds?` to the stored `cycle` and copy it in `windowFromWindowBlock` when present, as for `rounds`. Verify that `npx tsc --noEmit` passes.

## 4. Goldens and presentation for the new rest

- [x] 4.1 In `tests/fixtures.ts`, add `AMRAP_REST_WORKOUTS` (RESTED AMRAP, BUY-IN RESTED AMRAP; design decision 7) and `AMRAP_REST_CASES`, covering:
  - rest between rounds;
  - a rep during a rest;
  - the end during a rest (`9 + 0`);
  - no rest after the buy-in;
  - an accepted no-rep completing a round (`reviewed`).

  Add both lists to the loops in `tests/goldens.test.ts` and `tests/presentation.test.ts`. Run `pnpm test` once to record them. Check the new files by hand against the specs:
  - round 2 starts 30 s after round 1's last rep;
  - "12 min · pull-ups, push-ups, air squats · 30 s rest";
  - "12 min · 30 s rest between rounds";
  - "PART 2 · AMRAP · 30 s REST";
  - REST in the live `view` during a rest.

  Verify that `git status tests/__goldens__ tests/__presentation__` lists only added files.

## 5. Editor

- [x] 5.1 In `components/editor/draft.ts` (design decision 6):
  - add `AmrapPart.rest?`;
  - check it from 1 to 600 in `validatePart` for AMRAP parts;
  - map it in `toStoredStructure` and `draftFromWindow`;
  - keep `rest` across `setPartKind`.

  In `tests/draft.test.ts`, cover:
  - a rested AMRAP round-tripping, with and without the rest;
  - an invalid rest flagged;
  - an added but empty rest saved as none;
  - the kind switch keeping the rest in both directions.

  Verify that `pnpm test` passes.
- [x] 5.2 In `components/editor/modifiers.ts`, offer `restBetweenRounds` on every AMRAP part and read and write `rest` on both kinds. Extend `tests/modifiers.test.ts`: an AMRAP part offers REST BETWEEN ROUNDS, and an AMRAP block offers no TIME CAP but does offer the rest. Verify that `pnpm test`, `npx tsc --noEmit` and `pnpm lint` pass.

## 6. Docs

- [x] 6.1 Update `CLAUDE.md`:
  - the engine's **Rest** paragraph (an AMRAP's rest between rounds, through `restBefore`; the end wins over a rest);
  - `db/workouts.ts` (`cycle` with `restSeconds?`);
  - `draft.ts` and `modifiers.ts` (rest on AMRAP parts);
  - the goldens paragraph (`AMRAP_REST_WORKOUTS`, `AMRAP_REST_CASES`).

  In `docs/ROADMAP.md`'s Modifiers plan, mark step 2 done. Verify that every symbol named exists in the code.

## 7. Verification

- [x] 7.1 On a 360 × 640 dp screen, check the following:
  - create a 3-min AMRAP of one exercise with REST BETWEEN ROUNDS 20;
  - its Library detail reads "3 min · 20 s rest between rounds";
  - while judging, completing a round shows REST with its countdown, the cue plays at its start and end, a swipe does nothing, and the countdown keeps running;
  - letting time run out during a rest ends judging with the end cue and a "N + 0" score;
  - a BUY-IN + AMRAP block with the rest has no rest between the buy-in and the AMRAP, and its detail shows "PART 2 · AMRAP · 20 s REST";
  - in the editor, the rest row survives switching the part between AMRAP and ROUNDS;
  - EDIT and DUPLICATE show the rest.
- [x] 7.2 Run `pnpm test`, `pnpm lint` and `openspec validate amrap-round-rest --strict`. Verify that everything passes and that no existing golden or presentation file changed.

## Workflow follow-up

- Archive with `/opsx:archive`, syncing `wod-formats`, `judging`, `session-results` and `workout-editor`.
- Next change in the plan: `rest-window`.
