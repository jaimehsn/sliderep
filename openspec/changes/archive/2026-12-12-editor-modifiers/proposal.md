# Proposal

## Why

The workout editor shows every optional setting as a field that is always there, on the same rows as the required ones: TIME CAP and REST (SEC) beside ROUNDS, WORK (SEC) beside EVERY and INTERVALS, a `+/ROUND` field and a MAX checkbox on EMOM lines, a load field on every line. A plain 21-15-9 looks as busy as a Tabata. Three changes that add new optional settings are planned next: a rest after each AMRAP round, a rest at a fixed clock time, and a summed score. The owner wants these settings named and grouped as **modifiers** first, so each of those changes only adds an entry to a menu.

## What Changes

- **Modifier:** an optional setting that changes how a block, part or line is run, scored or described. It is distinct from a **parameter**, which is required and shapes the content: the exercise, reps, rounds, an AMRAP's duration, EVERY, INTERVALS. It is also distinct from an **editing aid**: the template, "same reps every round".
- **Modifiers today, by level:**

  | Level | Modifiers |
  | --- | --- |
  | Block, FOR TIME | CAP |
  | Block, EMOM | WORK, STOP AT FIRST MISSED INTERVAL |
  | Any block but the last of several | REST AFTER |
  | ROUNDS part of 2 rounds or more | REST between rounds |
  | Line | EACH REP, LOAD |
  | EMOM line | `+/ROUND` |
  | Last line of an EMOM interval | MAX |

- **Showing them:**
  - Each block, part and line shows only the modifiers it has, each as a row with its value and a ✕ that removes it.
  - A "+ MODIFIER" control offers only the modifiers that apply at that level and aren't there yet. A block of one part has no part header, so its block and part modifiers share one control, as its parameters already share a row.
  - Required settings stay always visible: EVERY, INTERVALS, ROUNDS, an AMRAP block's DURATION, reps.
- **Order:** a block reads TEMPLATE → parameters → modifiers → exercises. A line reads exercise → reps → modifiers.
- **Values are unchanged:**
  - Each modifier keeps its range and validation.
  - A modifier that is added but left empty saves as none, as an empty field does today.
  - EDIT and DUPLICATE show the modifiers the workout has.
  - Removing a modifier clears its value.
  - Picking a template behaves as before; EVERY + BUY-IN + MAX shows WORK 120 and a MAX line as modifiers.
- **Unchanged:** the stored workout shape, the engine, judging, results, the Library detail and every golden and presentation snapshot. No stored workout changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `workout-editor`:
  - a new requirement defines modifiers and how they are shown, added and removed;
  - the requirements that name an optional field now name it as a modifier: Workout editor (EACH REP, LOAD), For Time content (CAP), EMOM progression and stop, Rest fields, Several blocks (REST AFTER), Parts, Time setting and MAX lines.

## Impact

- **Editor:**
  - `components/editor/draft.ts`: an optional setting's draft field becomes absent until it is added, so the screen knows which modifiers to show. It stays pure.
  - `components/editor/block-editor.tsx`: modifier rows and the "+ MODIFIER" control for blocks, parts and lines.
  - `app/library/new.tsx`: REST AFTER moves into the block's modifiers.
- **Tests:** `tests/draft.test.ts` gains cases for adding, removing and round-tripping modifiers. Engine, golden and presentation tests are unaffected.
- **Docs:** `CLAUDE.md`'s editor sections; `docs/ROADMAP.md` gains the modifiers plan (this change, then `amrap-round-rest`, `rest-window`, `summed-score`).
- **Sequencing:** built on `master`. The parked `design-system-unification` branch also touches the editor and will conflict.
