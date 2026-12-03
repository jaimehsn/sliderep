# Proposal

## Why

Today only a saved session the owner judged with a profile can be adjusted. A session in which the owner was judged, or one judged by an owner without a profile, keeps any wrong no-rep for good. Right after a workout the judge and the athlete are both present, so they can be trusted to correct the result together, whoever owns the phone. The owner wants every session that is saved to be adjustable at that moment.

## What Changes

- **Who can adjust:** ADJUST RESULT is offered on the result shown right after judging for every session that is saved, whatever the owner's role and whether they have a profile. The other conditions are unchanged:
  - the session was saved;
  - it has fewer than 3 packages;
  - at least one no-rep is left to accept.
- **When:** unchanged. Adjusting is possible only right after judging, never from History. That is the moment the trust assumption holds, when the judge and the athlete are both present.
- **Unsaved sessions:** an anonymous judged athlete, or an owner judged without a profile, is still never saved and still can't be adjusted.
- **Who approves:** a saved package records the session's judge as its approver: the scanned judge's id, or the owner's id when the owner judged with a profile. It is left empty when the judge was anonymous or the owner judged without a profile. **BREAKING** for the stored shape only: `session_adjustments.approvedBy` becomes nullable. Existing packages were all approved by the owner as judge, so they already match the new rule and are kept as they are.
- **CERTIFIED:** unchanged. It still depends only on the judge being scanned, and adjusting neither grants nor removes it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `result-adjustment`:
  - who can adjust becomes every saved session, still only right after judging;
  - a package's approver becomes the session's judge, empty when the judge is anonymous.

## Impact

- **Screens:**
  - `app/session/result.tsx`: `canAdjust` becomes "this session is saved";
  - `app/session/adjust.tsx`: signs packages with the session's `judgeId` instead of the local profile's id, so it no longer needs a profile.
- **Storage:**
  - `db/session-adjustments.ts`: `approvedBy` becomes `string | null`;
  - `db/migrations.ts`: schema v7 rebuilds `session_adjustments` with a nullable `approvedBy`, keeping every row.
- **Tests:** none new. The vitest suite covers pure TS only, and the SQLite layer and migrations have no tests. Engine, golden, presentation and review tests are unaffected, because adjusted results are derived the same way.
- **Docs:**
  - `CLAUDE.md`;
  - `docs/ROADMAP.md`: "Only a registered judge can approve", "Adjustments only if the owner was the judge", the route map's `session/result.tsx` line and History's "(the owner was not the judge)" note;
  - the `result-adjustment` spec's Purpose ("Lets a registered judge…"), edited by hand at archive time.
- **Sequencing:** built on `master`, like the last changes. `app/session/result.tsx` and `app/session/adjust.tsx` may conflict with the unmerged `design-system-unification` branch.
