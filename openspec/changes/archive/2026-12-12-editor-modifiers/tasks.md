# Tasks

## 1. Before starting

- [x] 1.1 Build on `master` as it stands. `design-system-unification` is parked, so new styles use the current literal values. Verify that `git branch --show-current` is `master` and that the working tree is clean apart from this change.

## 2. Draft: presence of optional settings

- [x] 2.1 In `components/editor/draft.ts`, make these fields optional, with `undefined` meaning "not added" (design decision 1): `ContinuousDraft.minutes`, `RoundsPart.rest`, `EmomDraft.work`, `EmomRow.increment`, `LineFields.load` and `BlockDraft.restAfter`.
  - Every reader treats `undefined` as `''`: `validateDraft`, `validateWorkoutDraft`, `draftToStoredBlock`, `workoutToStoredBlocks` and `templateOf`.
  - `draftFromWindow` and `workoutDraftFromConfig` set a field only when the stored value exists.
  - `emptyDraft` and `emptyPart` omit them; `everyBuyInMax` keeps `work: '120'`.
  - `removeBlock` sets the new last block's `restAfter` to `undefined`.

  Verify that `npx tsc --noEmit` passes.
- [x] 2.2 Make the kind switch keep the time value (design decision 2): when `setPartKind` makes the last part AMRAP, `minutes` becomes `minutes ?? ''`; when it makes it ROUNDS, an empty `minutes` becomes `undefined`. In `tests/draft.test.ts`, update the expectations that compared whole empty drafts and add cases for:
  - a round trip of a stored block with and without each optional field, checking that absent stays absent;
  - an added but empty field saving as none;
  - a cap becoming the duration and back.

  Verify that `pnpm test` passes.

## 3. Modifier catalog

- [x] 3.1 Add `components/editor/modifiers.ts` (design decision 3): `ModifierId`, one entry per id (menu label, row label and unit, takes a value, `isOn`, `add`, `remove`), and `blockModifiers(draft, { restAfter })`, `partModifiers(part)`, `lineModifiers(set, index)` in a fixed order. Add `tests/modifiers.test.ts` covering:
  - an EMOM block offers WORK and STOP and no TIME CAP;
  - a block ending in AMRAP offers no TIME CAP;
  - REST AFTER is offered only when asked for;
  - REST BETWEEN ROUNDS is offered from 2 rounds or while on;
  - `+/ROUND` is offered only on non-MAX EMOM lines, and MAX only on an interval's last line;
  - adding EACH REP sets empty reps to 1;
  - adding MAX clears reps and increment, and removing it leaves empty reps;
  - removing clears the value.

  Verify that `pnpm test` passes.

## 4. Editor screen

- [x] 4.1 In `components/editor/block-editor.tsx`, add `ModifierRow` and `ModifierMenu` (design decision 4), and lay out:
  - each block: TEMPLATE → parameters (ROUNDS and DURATION, or EVERY, INTERVALS and TOTAL) → "same reps" → modifiers → exercises;
  - a block of one part: its block and part modifiers merged;
  - a block of several parts: the block's modifiers under the parameter row, and each part's inside the part;
  - each line: header → reps → modifier rows → "+ MODIFIER".

  Remove the always-visible TIME CAP, REST (SEC), WORK (SEC), STOP checkbox, `+/ROUND` field, MAX checkbox, "+ REP DESCRIPTION" link and load field. Verify that `npx tsc --noEmit` and `pnpm lint` pass.
- [x] 4.2 Give `BlockEditor` an optional `restAfter` prop (`{ value, onChange, problem }`) shown as a block modifier. In `app/library/new.tsx`, pass it for every block but the last and remove the REST AFTER (SEC) field under each block. Verify that `npx tsc --noEmit` and `pnpm lint` pass.

## 5. Docs

- [x] 5.1 Update `CLAUDE.md`'s editor text: `app/library/new.tsx`, `draft.ts` (optional fields, `undefined` = not added), `block-editor.tsx` (modifier rows and menu) and the new `modifiers.ts`. In `docs/ROADMAP.md`, add a "Modifiers plan" section under the WOD editor plan:
  - the definitions of modifier, parameter and editing aid;
  - the order `editor-modifiers` → `amrap-round-rest` → `rest-window` → `summed-score`, with the accepted defaults (the clock never stops; a fixed-time rest counts in wall-clock duration; several SCORES sum total reps);
  - per-part cap and AMRAP ladder noted for later.

  Verify that every symbol named exists in the code.

## 6. Verification

- [x] 6.1 On a 360 × 640 dp screen, check the following:
  - a new FOR TIME shows no cap, rest or load fields;
  - adding and removing each block, part and line modifier works, and SAVE stores it (seen on the Library detail's duration line and breakdown);
  - an added but empty modifier saves as none;
  - EDIT and DUPLICATE of FRAN, CINDY, a capped and rested For Time, a Tabata, a Death by and an EVERY + BUY-IN + MAX workout show exactly their modifiers;
  - turning a capped block's last part into AMRAP shows the duration;
  - REST AFTER appears on every block but the last and goes when the last block is removed;
  - extremes: a 4-part block with a rest on each part, and EMOM lines with EACH REP, a long LOAD and `+/ROUND`, all wrap with nothing cut off, including with the keyboard open.
- [x] 6.2 Run `pnpm test`, `pnpm lint` and `openspec validate editor-modifiers --strict`. Verify that everything passes, and that no golden or presentation snapshot changed (`git status tests/__goldens__ tests/__presentation__` is clean).

## Workflow follow-up

- Archive with `/opsx:archive`, syncing `workout-editor`.
- Next change in the plan: `amrap-round-rest`, which adds a REST BETWEEN ROUNDS modifier to AMRAP parts.
