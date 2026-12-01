# Design

## Context

- **Schema.** `sessions.wodId REFERENCES workouts(id)` is the only foreign key into `workouts`. `derivedFrom` is plain text, and nothing else points at a workout.
- **Existing writes.** `db/workouts.ts` has `createWorkout`, an insert, and `archiveWorkout`, an `UPDATE` guarded by `origin = 'user' AND ownerId = ?`. Nothing updates a workout's content yet, and the code comments and the ROADMAP state that nothing ever will.
- **The editor.** `app/library/new.tsx` opens empty, or with `?from=<id>` (DUPLICATE) prefilled through `workoutDraftFromConfig(config, copyName(name))`. It saves with `createWorkout` and then `router.replace`s to the new detail.
- **The detail.** `app/library/[id].tsx` loads its workout once, in a `useEffect`, and only refreshes the profile on focus.
- **History.** `app/history/index.tsx` scores rows with `deriveResult` (unadjusted) and formats dates with a private `formatDate`.

See proposal.md for why, and the delta specs for the behavior.

## Goals / Non-Goals

**Goals:**
- A saved result can never change. A guard in SQL decides that, not the screen state.
- One query tells the detail both whether the workout is used and what to list.

**Non-Goals:**
- Editing or deleting a used workout, or a built-in one.
- Showing adjusted scores in the panel. The History detail that a row opens shows them.
- Remembering whether the panel is open, or animating it.
- Listing foreign sessions one by one.

## Decisions

### 1. "Used" is any `sessions` row with the workout's `wodId`
`getWorkoutSessions(db, wodId, athleteId)` in `db/sessions.ts` returns `{ own: StoredSession[], foreignCount: number }`. It runs one `SELECT` on `wodId` ordered `createdAt DESC`, and splits the rows by `judgedAthleteId = athleteId`. With no profile, every row is foreign. The workout is used when `own.length + foreignCount > 0`.

- **Alternative:** a `usedAt` column set when a session is saved. Rejected: it needs a migration, it must be cleared when sessions are deleted, and it can drift from the truth that the sessions table already holds.

### 2. Edit and delete are guarded in SQL
- `updateWorkout(db, id, ownerId, { name, blocks, scoringBlock })` runs `UPDATE workouts SET name, blocks, scoringBlock WHERE id = ? AND origin = 'user' AND ownerId = ? AND NOT EXISTS (SELECT 1 FROM sessions WHERE wodId = ?)`.
- `deleteWorkout(db, id, ownerId)` runs `DELETE` with the same condition.
- Both return whether a row changed, so `false` means refused.

The screen's own usage state only decides which buttons appear. The guard is what keeps a saved result from changing, even if a screen was stale.

`createdAt`, `derivedFrom` and `origin` are left as they are, so an edited workout keeps its place in the Library. A legacy-layout own workout is rewritten in the window shape on edit (`workoutToStoredBlocks`). That is safe, because no result depends on it.

- **Alternative:** edit as delete plus create. Rejected: the id would change under the detail route and lose `createdAt`, for no gain.

### 3. The editor gains `?edit=<id>`
- **Loading:** it loads the workout as DUPLICATE does, with `workoutDraftFromConfig(config, config.name)`, so the name doesn't get " COPY".
- **Title:** EDIT WORKOUT.
- **Saving:** SAVE calls `updateWorkout` with `savedWorkoutName` and `workoutToStoredBlocks`, as creation does. On success it calls `router.back()` to the detail, which refetches on focus. On refusal it shows `Alert.alert('Workout in use', 'It was used in a session and can no longer be edited.')` and then calls `router.back()`.
- **Bad targets:** a workout that isn't own, is missing, or is already used when the editor opens redirects to its detail (`router.back()`), or to `/library` if it is missing.

`edit` and `from` are exclusive, and `edit` wins.

### 4. The detail refetches the workout and its sessions on focus
The detail moves `getWorkout` into the existing `useFocusEffect`, next to `refreshProfile`, together with `getWorkoutSessions`. Three cases need this:
- coming back from EDIT shows the changes;
- coming back from a session started with START shows the new result and locks the workout;
- coming back from a History delete can unlock it.

The actions follow the usage state:

| Workout | Actions |
|---|---|
| built-in | START, DUPLICATE |
| own, unused | START, EDIT, DELETE, DUPLICATE |
| own, used | START, DUPLICATE, ARCHIVE |

The secondary row grows to three buttons when unused: EDIT, DUPLICATE, DELETE. DELETE uses the accent text that ARCHIVE has now, as the destructive action. Until usage has loaded, the detail shows only START and DUPLICATE, which every workout offers, so EDIT never flashes on a used workout.

### 5. Previous results is a small component in the detail
`components/library/previous-results.tsx` takes `{ config, own, foreignCount }`, keeps its own `open` state (default `false`), and renders the following:
- **The line:** `PREVIOUS RESULTS · N` with the cards' `›` glyph, rotated -90° while closed (pointing up) and 90° while open.
- **The panel:** a `ScrollView` with `maxHeight` of 4 rows, roughly 4 × 40 dp. It is only as tall as its rows when there are fewer.
- **Each own row:** `formatSessionDate(createdAt)` and `deriveResult(config, log).scoreValue`, pressed into `/history/[id]`.
- **The foreign line:** `Judged for others · M` last, only when M > 0.

It is placed between the breakdown's `ScrollView` and the START row, so the buttons keep their place at the bottom.

### 6. One shared date formatter
`history/index.tsx`'s `formatDate` moves to `components/format-date.ts` as `formatSessionDate`, with output unchanged ("Oct 15, 2026 · 09:41"). Both History and the panel use it, and `tests/format-date.test.ts` covers it, using a local-time date built from parts so the result doesn't depend on the time zone.

## Risks / Trade-offs

- **"Immutable" is weaker as a stated rule.** → The guarantee that matters, that saved results never change, is enforced in SQL by the `NOT EXISTS` guard. The ROADMAP and comments are reworded to "immutable from first use".
- **Future sync.** The ROADMAP's "conflict-free union" relied on immutable workouts. → An edited workout has never been in a session, so nothing that would be delivered depends on it. Revisit when sync is designed.
- **A deleted workout leaves dangling `derivedFrom` values on its copies.** → It is descriptive only, and nothing reads it.
- **On 360 × 640 dp, the open panel takes about 160 dp from the breakdown.** → It starts collapsed, the breakdown scrolls, and the device check covers it.
- **Conflicts with `design-system-unification`** in `app/library/[id].tsx` and `app/history/index.tsx`. → Built on `master` by the owner's choice. Convert the new styles to tokens when merging.

## Migration Plan

None. The schema is unchanged and no stored row is rewritten.
