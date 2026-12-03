# Tasks

## 1. Before starting

- [x] 1.1 Build on `master` as it stands, ahead of `design-system-unification` (the owner's choice). Verify that `git branch --show-current` is `master` and that the working tree is clean apart from this change. `workout-lifecycle` must already be committed; if it isn't, ask the owner before going on.

## 2. Storage

- [x] 2.1 In `db/migrations.ts`, add schema v7 (`DATABASE_VERSION = 7`). It rebuilds `session_adjustments` with `approvedBy TEXT`, nullable, keeping the other columns and constraints (`sessionId REFERENCES sessions(id)`, `UNIQUE(sessionId, seq)`). Every row is copied with `INSERT … SELECT *` in one transaction, with `foreign_keys` off around it, as v2 did. Add a header comment like the other versions'. Verify that `npx tsc --noEmit` passes.
- [x] 2.2 In `db/session-adjustments.ts`, make `approvedBy` `string | null` in the row type and in `addAdjustment`'s parameter. Verify that `npx tsc --noEmit` passes.

## 3. Screens

- [x] 3.1 In `app/session/result.tsx`, set `canAdjust = judgedAthleteId != null`, with a comment naming this change. Verify that `npx tsc --noEmit` and `pnpm lint` pass.
- [x] 3.2 In `app/session/adjust.tsx`, sign packages with the loaded session's `judgeId` (`addAdjustment(db, sessionId, changes, session.judgeId)`), and drop `useProfile` and its `!profile` guard. Verify that `npx tsc --noEmit` and `pnpm lint` pass, and that `grep -n useProfile app/session/adjust.tsx` finds nothing.

## 4. Docs

- [x] 4.1 Update `CLAUDE.md`:
  - `session/result.tsx`: who gets ADJUST RESULT;
  - `session/adjust.tsx`: the approver;
  - `migrations.ts`: schema v7;
  - `session-adjustments.ts`: nullable `approvedBy`;
  - `result-screen.tsx`'s `canAdjust` if worded by role.

  In `docs/ROADMAP.md`, reword:
  - "Only a registered judge can approve";
  - "Modifications only exist for saved sessions";
  - "Adjustments only if the owner was the judge";
  - the route map's `session/result.tsx` line;
  - History's "(the owner was not the judge)" note;
  - the `SessionAdjustment` / `session_adjustments` shapes (`approvedBy` nullable).

  Each now says that any saved session can be adjusted right after judging, approved by its judge or by no one when the judge is anonymous (change `adjust-any-saved-session`). Verify that `grep -n "owner was the judge\|registered judge can approve" CLAUDE.md docs/ROADMAP.md` only finds lines that describe history, not the current rule.

## 5. Verification

- [x] 5.1 On a phone that already has adjusted sessions (schema v6), update the app and check the following:
  - the migration runs and the app opens;
  - those sessions still show their adjusted result, in History and right after judging;
  - judged by a scanned judge, with a no-rep: ADJUST RESULT shows, a saved package changes the score, and History's detail shows the adjusted score and no ADJUST RESULT;
  - judged by an anonymous judge, with a no-rep: ADJUST RESULT shows and saving a package works;
  - judging a scanned athlete with a profile, and also without one: ADJUST RESULT shows and saving works;
  - judging an anonymous athlete: "Not saved" and no ADJUST RESULT.
- [x] 5.2 Run `pnpm test` and `openspec validate adjust-any-saved-session --strict`. Verify that every test passes and that the change is reported as valid.

## Workflow follow-up

- Archive with `/opsx:archive`, syncing `result-adjustment`.
- At archive time, edit the `result-adjustment` main spec's Purpose by hand. "Lets a registered judge correct a just-finished session's result…" becomes something like "Lets the judge and the athlete, right after judging, correct a saved session's result…".
