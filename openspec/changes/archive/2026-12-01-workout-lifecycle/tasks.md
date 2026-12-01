# Tasks

## 1. Before starting

- [x] 1.1 Build on `master` as it stands, ahead of `design-system-unification` (the owner's choice). New styles use the current literal values. Verify that `git branch --show-current` is `master` and that the working tree is clean apart from this change.

## 2. Storage

- [x] 2.1 Add `getWorkoutSessions(db, wodId, athleteId)` to `db/sessions.ts`. It returns `{ own, foreignCount }`, with own sessions newest first, and with `athleteId` null every session is foreign. Verify that `npx tsc --noEmit` passes.
- [x] 2.2 Add `updateWorkout(db, id, ownerId, { name, blocks, scoringBlock })` and `deleteWorkout(db, id, ownerId)` to `db/workouts.ts`. Each is guarded by `origin = 'user' AND ownerId = ? AND NOT EXISTS (SELECT 1 FROM sessions WHERE wodId = ?)` and returns whether a row changed. Reword the "immutable" comment to "immutable from first use". Verify that `npx tsc --noEmit` passes.

## 3. Shared date format

- [x] 3.1 Move `app/history/index.tsx`'s `formatDate` to `components/format-date.ts` as `formatSessionDate`, keeping the output, and use it in History. Add `tests/format-date.test.ts`, covering "Oct 15, 2026 · 09:41" and a single-digit day and hour. Verify that `pnpm test` passes and that a History row still shows the same date.

## 4. Editor edit mode

- [x] 4.1 In `app/library/new.tsx`, add `?edit=<id>`, which wins over `from`:
  - it loads with `workoutDraftFromConfig(config, config.name)` and shows the title EDIT WORKOUT;
  - SAVE validates as now and calls `updateWorkout`, then `router.back()`;
  - a refused update shows the "Workout in use" alert and goes back;
  - a missing workout replaces to `/library`, and one that isn't own goes back.

  Verify that `npx tsc --noEmit` and `pnpm lint` pass.

## 5. Library detail

- [x] 5.1 In `app/library/[id].tsx`, load the workout and `getWorkoutSessions` in the `useFocusEffect`, and drop the one-shot `useEffect`. Show the actions by state:
  - built-in: START, DUPLICATE;
  - own and unused: START, then EDIT, DUPLICATE, DELETE;
  - own and used: START, then DUPLICATE, ARCHIVE;
  - only START and DUPLICATE until usage has loaded.

  EDIT pushes `/library/new?edit=<id>`. DELETE confirms with "Delete workout?" and "This cannot be undone.", calls `deleteWorkout`, and then `router.dismissTo('/library')`, or alerts "Workout in use" when refused. Verify that `npx tsc --noEmit` and `pnpm lint` pass.
- [x] 5.2 Add `components/library/previous-results.tsx` and render it between the breakdown and START when the workout is used:
  - the line `PREVIOUS RESULTS · N` with a rotated `›`, closed by default;
  - the panel, a `ScrollView` with a `maxHeight` of about 4 rows;
  - own rows showing `formatSessionDate` and the unadjusted `deriveResult` score, which push `/history/[id]`;
  - `Judged for others · M` last, only when M > 0.

  Verify that `npx tsc --noEmit` and `pnpm lint` pass.

## 6. Docs

- [x] 6.1 Update `CLAUDE.md`:
  - `library/[id].tsx` (actions by usage, previous results, refetch on focus);
  - `library/new.tsx` (`?edit=`);
  - `history/index.tsx` (`formatSessionDate`);
  - `db/workouts.ts` (`updateWorkout`, `deleteWorkout`, and the "nothing ever updates one's content" sentence);
  - `db/sessions.ts` (`getWorkoutSessions`);
  - the new component and helper;
  - `hooks/use-session.tsx`'s "workouts are immutable" wording.

  In `docs/ROADMAP.md`, change "Exercises and WODs are immutable" so it says that a WOD is immutable from its first use (change `workout-lifecycle`), and add a note on sync. Verify that every symbol named exists in the code.

## 7. Verification

- [x] 7.1 On a 360 × 640 dp screen, check the following:
  - FRAN, if already judged, shows START and DUPLICATE only, plus the collapsed line;
  - a new own workout shows START, EDIT, DUPLICATE and DELETE, with no line;
  - EDIT changes a rep count, SAVE shows it on the detail, and the Library lists it once;
  - ✕ in EDIT changes nothing;
  - DELETE, when cancelled, keeps the workout, and when confirmed returns to the Library without it;
  - judging the workout from START and coming back shows ARCHIVE and `PREVIOUS RESULTS · 1`;
  - opening the panel lists the result, which opens its History detail;
  - with 6 or more results the panel scrolls at a fixed height, and the buttons stay visible;
  - judging another athlete with an unused own workout shows `PREVIOUS RESULTS · 0` and `Judged for others · 1`;
  - deleting a workout's only own session in History, with no foreign ones, brings EDIT and DELETE back.
- [x] 7.2 Run `pnpm test` and `openspec validate workout-lifecycle --strict`. Verify that every test passes and that the change is reported as valid.

## Workflow follow-up

- Archive with `/opsx:archive`, syncing `workout-editor` and `library`.
- At archive time, edit the `workout-editor` main spec's Purpose by hand. Its "without ever editing a saved workout" becomes something like "editing or deleting own workouts until they are first used".
- When merging `design-system-unification`, convert the new detail styles and the panel to its tokens.
