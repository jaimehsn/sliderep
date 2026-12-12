# Design

## Context

The editor's state is `components/editor/draft.ts`, pure data covered by `tests/draft.test.ts`. Every optional setting is a string that is always there, with `''` meaning none: `ContinuousDraft.minutes`, `RoundsPart.rest`, `EmomDraft.work`, `EmomRow.increment`, `LineFields.load` and `BlockDraft.restAfter`. The exceptions are `repDescription` (`null` for none), `stopOnMiss` (a boolean) and `max` (an optional flag). `block-editor.tsx` renders all of them as fields beside the required ones. REST AFTER lives in `app/library/new.tsx`, under each block.

`draftToStoredBlock` and `workoutToStoredBlocks` already write an optional field only when it is set. The stored shape therefore needs no change; only the draft and the screen do.

## Goals / Non-Goals

**Goals:**
- One place that says which modifiers apply at each level, so the next three changes each add an entry there and to the screen, and nothing else in the layout.
- A modifier is shown, and stays shown, from the moment it is added, even while empty.

**Non-Goals:**
- No change to validation messages, ranges, problem keys or the stored shape.
- No new modifier. The SCORES marker and "same reps every round" stay where they are.
- No generic modifier list in the stored workout (path A, decided in explore).

## Decisions

### 1. Presence lives in the draft: an absent field means "not added"

An optional setting's draft field becomes optional (`rest?: string`, `work?: string`, `increment?: string`, `load?: string`, `restAfter?: string`, `minutes?: string`):

| Value | Meaning |
| --- | --- |
| `undefined` | not added: no row |
| `''` | added, empty: row shown, saves as none |
| a value | added and set |

`repDescription` keeps `null` for "not added". `stopOnMiss` and `max` are already "on while shown".

- Every reader treats `undefined` as `''` today did, so validation and `draftToStoredBlock` keep their outputs. `draftFromWindow` sets a field only when the stored block has the value, which is what makes EDIT and DUPLICATE show exactly the modifiers the workout has.
- *Alternative:* keep the strings and track which rows are open in component state. Rejected: lines and parts are addressed by index, so a removed line would hand its open rows to the next one. The state would also be outside the pure, tested draft.

### 2. `minutes` is both a parameter and a modifier

- A block ending in AMRAP always shows DURATION (`minutes ?? ''`) as a parameter and never offers TIME CAP.
- A block of ROUNDS parts shows TIME CAP only when `minutes !== undefined`.
- Switching the last part's kind keeps the value: a set cap becomes the duration, and a duration becomes a cap row when it has a value (`undefined` when it was empty). This matches the spec scenario "A cap becomes the duration". The value is never silently dropped.

### 3. One pure catalog of modifiers

A new `components/editor/modifiers.ts`, pure and tested in `tests/modifiers.test.ts`, holds:

- `ModifierId`: `timeCap | work | stopOnMiss | restAfter | restBetweenRounds | eachRep | load | increment | max`.
- One entry per id: its menu label, its row label and unit, whether it takes a value, `isOn(target)`, `add(target)` and `remove(target)`. `add` sets `''`, `true`, or `{ amount: '', unit: 'm' }` through `setRepDescription`, so the "reps default to 1" rule still applies. `remove` sets `undefined`, `false` or `null`; for MAX it calls `setLineMax(…, false)`.
- `blockModifiers(draft, { restAfter })`, `partModifiers(part)` and `lineModifiers(set, index)`: the ids that apply at that level, in a fixed order. The screen shows the ones that are on as rows and offers the rest in the menu.

The applicability rules live there and nowhere else:

- `restBetweenRounds` is offered only from 2 parsed rounds, or while it is on;
- `increment` is offered only on a non-MAX EMOM line;
- `max` is offered only on an interval's last line (`isLastInSlot`).

### 4. Screen layout

- **Shared components:** a `ModifierRow` (label, optional input with unit, ✕) and a `ModifierMenu` ("+ MODIFIER", which opens an inline row of pills in the template-segment style; picking one adds it and closes). The menu isn't rendered when nothing is left to add. A modal was ruled out: the editor already has one, the exercise picker, and a choice among two to four items doesn't need another.
- **Order:**
  - **Block:** TEMPLATE, then the parameter row (ROUNDS and DURATION; or EVERY, INTERVALS and TOTAL), then "same reps", then the modifier rows and the menu, then the exercises.
  - **Block of one part:** the block's and the part's ids are merged into one list.
  - **Block of several parts:** the block's modifiers sit under the parameter row, and each part's sit after its ROUNDS row inside the part.
  - **Line:** its header, then reps, then the modifier rows and a small "+ MODIFIER".
- **REST AFTER:** `BlockEditor` gains an optional `restAfter` prop (`{ value, onChange, problem }`). `new.tsx` passes it for every block but the last and drops its own field. `removeBlock` sets the new last block's `restAfter` to `undefined`.

### 5. Templates

- `applyTemplate` keeps a line's EACH REP and LOAD, as now. It resets the block's time setting, its parts and each increment, so the template defines which block and part modifiers exist.
- `emptyDraft('everyBuyInMax')` keeps `work: '120'` and its MAX line, which are now shown as rows.
- The other templates start with no modifiers.
- `templateOf` keeps comparing values, so an added but empty modifier doesn't stop a block matching its template.

## Risks / Trade-offs

- [Existing draft tests build drafts with `rest: ''`, compare `emptyDraft` results, and so on.] → The values stay valid: `''` reads as "added, empty". Expectations that compare whole empty drafts are updated to the absent fields. That is an update to our own tests, not to goldens.
- [A modifier is now one tap further away, and someone who doesn't know about it may not find it.] → "+ MODIFIER" sits at each level, and its menu names every modifier that applies there.
- [Narrow screens with every modifier on (a 4-part block with a rest on each, lines with EACH REP, LOAD and `+/ROUND`).] → Rows wrap like the current parameter rows. The device check covers that extreme at 360 dp, per the phone-layout contract.
- [The parked `design-system-unification` branch also restyles the editor.] → Accepted. Whoever un-parks it rebases on this change.

## Migration Plan

None: no stored data changes. Rolling back is reverting the change.
