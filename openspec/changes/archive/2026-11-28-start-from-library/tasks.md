# Tasks

## 1. Before starting

- [x] 1.1 Build on `master` as it stands, ahead of `design-system-unification` (the owner's choice, 2026-11-28). New styles use the current literal values. Verify that `git branch --show-current` is `master`, and that `certified-sessions` is committed, so this change's diff stands alone.

## 2. Enter the session flow from the Library

- [x] 2.1 In `app/session/setup.tsx`, read a `wodId` route param. When the context has no workout, load it with `getWorkout` and `setWorkout`, showing the existing blank placeholder meanwhile. A missing or unknown id `router.replace('/library')`s. Verify that `npx tsc --noEmit` and `pnpm lint` pass.
- [x] 2.2 In `app/library/[id].tsx`, add a full-width START button below the breakdown and above the DUPLICATE / ARCHIVE row, styled like the hub's `selectBtn`, that pushes `/session/setup` with `{ wodId: workout.id }`. Remove the "no START here" comment. Verify that `npx tsc --noEmit` and `pnpm lint` pass.
- [x] 2.3 Change the redirects in `app/session/setup.tsx`, `app/session/run.tsx` and `app/session/result.tsx` from `/session/wod` to `/library`. Delete `app/session/wod.tsx`. Verify that `grep -rn "session/wod" app components hooks` finds nothing, and that `npx tsc --noEmit` and `pnpm lint` pass.

## 3. Hub

- [x] 3.1 In `app/index.tsx`, make NEW SESSION `router.push('/library')` and remove the LIBRARY row. Verify that `npx tsc --noEmit` and `pnpm lint` pass, and that the hub shows NEW SESSION, HISTORY and SETTINGS only.

## 4. Docs

- [x] 4.1 Update `CLAUDE.md`:
  - the hub entry (`app/index.tsx`);
  - `library/[id].tsx` (START);
  - the session flow section: remove `session/wod.tsx`, add setup's `wodId` loading, the `/library` redirects and back to the Library detail;
  - `hooks/use-workouts.ts` and `hooks/use-session.tsx`, which mention `session/wod.tsx`.

  In `docs/ROADMAP.md`, update the route map (`session/wod.tsx` removed, Flow: Hub → Library → detail → setup → run → result), and add to the superseded "Read-only library" note that the Library now starts sessions (change `start-from-library`). Verify that `grep -n "session/wod" CLAUDE.md` finds only historical mentions, and that every symbol named exists in the code.

## 5. Verification

- [x] 5.1 On a 360 × 640 dp screen, check the following:
  - the hub shows NEW SESSION, HISTORY and SETTINGS;
  - NEW SESSION opens the Library;
  - CINDY's detail shows START, DUPLICATE and no ARCHIVE;
  - an own workout with a long name shows START, DUPLICATE and ARCHIVE without clipping;
  - START → role selection for CINDY, and its ✕ returns to CINDY's detail;
  - judging and aborting returns to the detail;
  - finishing, then hardware back on the result, returns to the detail;
  - finishing, then ✕ on the result, returns to the hub;
  - starting again after any of these works with a fresh role choice (the flow was cleared);
  - an own workout judged from its detail saves and shows in History.
- [x] 5.2 Run `pnpm test` and `openspec validate start-from-library --strict`. Verify that every test passes and that the change is reported as valid.

## Workflow follow-up

- Archive with `/opsx:archive`, syncing the `app-shell`, `library`, `session-flow` and `judging` requirements.
- When merging `design-system-unification`, keep `app/session/wod.tsx` deleted and convert START's styles to that branch's primary-button tokens.
