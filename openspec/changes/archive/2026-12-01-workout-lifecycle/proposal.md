# Proposal

## Why

A saved workout can never be edited or deleted, so a typo or a wrong rep count means duplicating it and archiving the original. Workouts are immutable so that saved results never change, because every result is re-derived from the workout and its log. A workout no session uses has no results to protect. The owner wants own workouts to stay editable and deletable until they are first used. They also want the detail to show, without stating it, why a used workout no longer offers that: its previous results.

## What Changes

- **Used workout:** a workout is used once any saved session on the device refers to it, whether it is the owner's own session or a foreign one kept for delivery. A running session doesn't count, because sessions are saved only when judging ends. Deleting the last session of a workout in History makes it unused again.
- **Unused own workout:**
  - its detail offers START, EDIT, DELETE and DUPLICATE, and no ARCHIVE;
  - EDIT opens the editor prefilled with the workout as it is, without " COPY", and SAVE updates it in place, keeping its id;
  - DELETE asks for confirmation and removes the workout for good;
  - both are refused if the workout became used in the meantime.
- **Used own workout:** its detail offers START, DUPLICATE and ARCHIVE, and no EDIT or DELETE.
- **Previous results:** the detail of any used workout, built-in or own, shows a line `PREVIOUS RESULTS · N ^` above START, where N is the number of the owner's own sessions with it.
  - The panel is collapsed whenever the detail opens. Tapping the line opens a panel of up to about 4 rows that scrolls, and tapping it again closes it.
  - Each row shows an own session's date and time and its unadjusted score, newest first, and opens that session's History detail.
  - Foreign sessions show as one non-interactive line, `Judged for others · M`. They are still never listed one by one.
  - An unused workout shows no line.
- **Built-in workouts:** unchanged. They are never editable, deletable or archivable.
- **Rule change:** "a saved workout is never edited" becomes "a workout is immutable from its first use". Saved results still never change. **BREAKING** for the stated invariant only, since no stored data changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `workout-editor`:
  - saving creates a workout or, in edit mode, updates an unused own workout;
  - new requirements for editing and deleting an unused own workout;
  - archiving is offered only for a used own workout.
- `library`:
  - the workout detail's actions depend on whether the workout is used;
  - a new requirement for the previous-results line and panel.

## Impact

- **Storage:**
  - `db/workouts.ts`: `updateWorkout` and `deleteWorkout`, each guarded in SQL, and a usage check;
  - `db/sessions.ts`: the sessions of one workout, own ones listed and foreign ones counted.

  There is no migration: the schema already allows this.
- **Screens:**
  - `app/library/[id].tsx`: the actions by usage, and the previous-results line and panel, refetched on focus;
  - `app/library/new.tsx`: an `?edit=<id>` mode;
  - `app/history/index.tsx`: its date formatter moves to a shared helper.
- **Tests:** a test for the date helper. Engine, golden and presentation tests are unaffected.
- **Docs:**
  - `CLAUDE.md`;
  - `docs/ROADMAP.md`, where "WODs are immutable" becomes "immutable from first use";
  - the `workout-editor` spec's Purpose, which says "without ever editing a saved workout" and is updated by hand at archive time, since a delta can't change it.
- **Sequencing:** built on `master`, like the last two changes. `app/library/[id].tsx` and `app/history/index.tsx` will conflict with the unmerged `design-system-unification` branch.
