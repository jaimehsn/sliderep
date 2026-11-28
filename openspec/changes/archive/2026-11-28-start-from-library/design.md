# Design

## Context

- **The session context.** `SessionProvider` (`hooks/use-session.tsx`) is mounted by `app/session/_layout.tsx`, so its state lives exactly as long as the `session/` group. Leaving the group clears it with no reset code. A screen outside the group, such as the Library detail, can't call `useSession()`.
- **How the flow is fed today.** `session/wod.tsx` writes the picked workout with `setWorkout(workout)` and pushes `/session/setup` with no params. Setup, run and result read the workout from the context and `router.replace('/session/wod')` when it's missing.
- **The nested stack.** Setup → run → result each `replace` the previous one, so only one screen of the group sits in the nested stack once setup is passed. Today `session/wod` sits under it, so back lands there.
- **The Library detail.** `app/library/[id].tsx` loads its workout with `getWorkout`, and its DUPLICATE and ARCHIVE actions use `router.push` and `router.dismissTo('/library')`.

See proposal.md for why, and the delta specs for the behavior.

## Goals / Non-Goals

**Goals:**
- START on the Library detail enters the existing session flow without changing what happens from role selection on.
- Leaving the flow still clears it, and no stale workout can be judged.

**Non-Goals:**
- Starting from anywhere else, such as History or the editor after SAVE.
- Changing the session context's shape, or moving `SessionProvider`.
- Restyling the Library beyond adding START.

## Decisions

### 1. START passes the workout id as a route param, and setup loads it into the context
START calls `router.push({ pathname: '/session/setup', params: { wodId } })`. Setup reads `wodId` with `useLocalSearchParams`. When the context has no workout, setup loads it with `getWorkout(db, wodId)` and calls `setWorkout`. Setup shows its blank placeholder until then, as it already does while the profile loads.

A missing `wodId`, or an id `getWorkout` doesn't find, redirects to `/library`, so nothing is chosen on the owner's behalf. Workouts are immutable, so reading by id at START time can't go stale.

- **Alternative:** lift `SessionProvider` to `app/_layout.tsx` so the Library detail can call `setWorkout` directly. Rejected:
  - the state would outlive the flow;
  - it would need a manual reset everywhere the flow can be left (✕, abort, hardware back, `dismissTo`);
  - it would undo the property the flow relies on today.
- **Alternative:** a new `session/start/[wodId]` route that loads and replaces to setup. Rejected: it adds a screen whose only job setup can do in one effect.

### 2. Back lands on the Library detail without extra code
With `session/wod` gone, the session group's nested stack holds a single screen once setup is pushed, and each later step replaces it. Leaving it, whether by setup's ✕ (`router.back()`), abort (`router.back()`) or hardware back on the result, pops the whole group. That returns to `library/[id]`, which pushed it, and unmounts the provider. The result's ✕ keeps `router.dismissTo('/')`.

### 3. Redirects point to `/library`
`setup.tsx`, `run.tsx` and `result.tsx` change their `router.replace('/session/wod')` to `router.replace('/library')`. That covers deep links and a reload inside the flow.

### 4. START is the detail's first action, in the accent style
START is a full-width button on its own row, below the breakdown and above the DUPLICATE / ARCHIVE row. It reuses the hub's NEW SESSION look (`selectBtn`: 1.5 accent border, display font), because it is now the screen's main action. The comment "no START here" above the actions goes. It needs no profile gate: judging works without a profile, as NEW SESSION did.

### 5. No START guard for archived workouts
The Library lists only non-archived workouts. ARCHIVE `dismissTo('/library')`s, and DUPLICATE lands on the new copy, so an archived workout's detail isn't reachable from the app. `Workout` carries no archived flag, and adding one only for a deep-link case isn't worth it. Judging an archived workout would still save and show correctly, because `getWorkout` resolves archived workouts.

## Risks / Trade-offs

- **One more tap to start** (NEW SESSION → card → detail → START). → Accepted by the owner. The detail shows the breakdown before judging.
- **Conflicts with `design-system-unification`**, which restyles `app/index.tsx`, `app/library/index.tsx`, `app/library/[id].tsx` and `app/session/wod.tsx`. → Built on `master` by the owner's choice. When merging, keep `session/wod.tsx` deleted and convert START's literal styles to that branch's tokens (its amber-outline primary button).
- **Setup's brief blank while it loads the workout.** → It's one local SQLite read, the same as the detail's own load, and it shows the existing placeholder.

## Migration Plan

None. No stored data changes, and `/session/wod` had no deep links outside the app.
