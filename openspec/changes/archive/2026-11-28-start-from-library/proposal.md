# Proposal

## Why

Two screens list the same workouts with the same cards. NEW SESSION opens SELECT WORKOUT, where a tap starts a session, and LIBRARY opens the Library, where a tap shows the workout's detail. Seeing a workout in the Library and then having to leave to find it again under NEW SESSION feels odd.

The rule that kept the Library from starting a session, "No session start from the Library", dates from when the Library was read-only (B24). The ROADMAP already marks that premise as superseded since the editor exists. Merging the two lists leaves one place to find, inspect and start a workout.

## What Changes

- **Start from the Library:** a workout's Library detail offers START, for built-in and own workouts alike. START continues to role selection for that workout, and the session flow from there on is unchanged.
- **One workout list:** the Library's WORKOUTS list becomes workout selection. The separate SELECT WORKOUT screen is removed. **BREAKING** for the route `/session/wod`, which no longer exists.
- **Hub:** NEW SESSION opens the Library, and the LIBRARY entry is removed. The hub keeps NEW SESSION, HISTORY and SETTINGS.
- **Navigation:**
  - Going back from role selection, from the result, or after aborting judging returns to the workout's Library detail, instead of SELECT WORKOUT.
  - Reaching role selection, the run or the result without a configured session redirects to the Library.
  - ✕ on the result still returns to the hub.
- **Starting takes one more tap:** NEW SESSION → workout → detail → START, where SELECT WORKOUT went straight to role selection. In exchange, the workout's breakdown is shown before choosing.
- **Unchanged:**
  - the Library's content (WORKOUTS with NEW, EXERCISES);
  - DUPLICATE and ARCHIVE;
  - role selection, judging, results, saving and History;
  - workouts stay immutable, since editing was explored and dropped.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-shell`: the hub's NEW SESSION opens the Library, and LIBRARY is removed.
- `library`: the workout detail offers START, and "No session start from the Library" is removed.
- `session-flow`: workout selection is the Library's WORKOUTS list, reached by START from a workout's detail. Back and redirects lead to the Library.
- `judging`: an aborted session returns to the workout's Library detail.

## Impact

- **Screens:**
  - `app/index.tsx`: NEW SESSION goes to `/library`, and the LIBRARY row is removed;
  - `app/library/[id].tsx`: the START action;
  - `app/session/setup.tsx`: loads the workout from a `wodId` route parameter into the session context;
  - `app/session/run.tsx` and `app/session/result.tsx`: their redirects;
  - `app/session/wod.tsx`: deleted.
- **Session context:** `hooks/use-session.tsx` is unchanged. `SessionProvider` stays inside `app/session/`, so leaving the flow still clears it.
- **Storage and engine:** none.
- **Tests:** no engine, golden or presentation test is affected. The change is checked on the device.
- **Docs:** `CLAUDE.md` (routes, session flow) and `docs/ROADMAP.md` (route map, and the superseded "read-only library" note).
- **Sequencing:** built on `master` by the owner's choice, ahead of the unmerged `design-system-unification` branch. That merge will conflict in `app/index.tsx`, `app/library/index.tsx`, `app/library/[id].tsx` and `app/session/wod.tsx`, which is deleted here and restyled there, so keep the deletion.
