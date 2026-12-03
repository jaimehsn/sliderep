# Design

## Context

- **Who can adjust today.** `app/session/result.tsx` decides it with `canAdjust = setup.role === 'judge' && judgeId != null`. `ResultScreen` then shows ADJUST RESULT only once there is a `sessionId`, while fewer than 3 packages exist and a no-rep is still open. `history/[id].tsx` always passes `canAdjust={false}`.
- **Who signs.** `app/session/adjust.tsx` loads the session with `getSession`. Its SAVE PACKAGE requires a local profile and calls `addAdjustment(db, sessionId, changes, profile.id)`.
- **The table.** Schema v1 created `session_adjustments` with `approvedBy TEXT NOT NULL` and `sessionId REFERENCES sessions(id)`. SQLite can't drop a `NOT NULL` in place. Schema v2 already rebuilt `sessions` the same way (`*_new`, copy, drop, rename, with `foreign_keys` off around it).
- **Existing packages.** Every package was saved by the owner as judge with a profile, so its `approvedBy` equals its session's `judgeId`.

See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- Every saved session can be adjusted right after judging.
- A package's approver is always the session's judge, or empty, and never someone else.

**Non-Goals:**
- Adjusting from History, or at any later time.
- Telling signed and unsigned adjustments apart anywhere in the UI.
- Any change to how adjusted results are derived.

## Decisions

### 1. `canAdjust` is "this session is saved"
In `session/result.tsx`, `canAdjust = judgedAthleteId != null`. That is the same condition under which the session is saved at all. The rest stays with `ResultScreen`:
- the button still waits for a `sessionId`, so "Saving…" and "Couldn't save" never show it;
- the 3-package cap and the open-no-rep check are unchanged.

### 2. The adjust screen signs with the session's `judgeId`
`session/adjust.tsx` calls `addAdjustment(db, sessionId, changes, session.judgeId)` from the row it already loaded. It drops `useProfile` and its `!profile` guard. That `judgeId` is:
- the scanned judge's id when the owner was judged;
- the owner's id when they judged with a profile;
- null for an anonymous judge, or for an owner who judged without a profile.

- **Alternative:** sign with the local profile's id whenever there is one. Rejected: when the owner was judged, that names the athlete as the approver, which is false.

### 3. Schema v7 rebuilds `session_adjustments` with a nullable `approvedBy`
`DATABASE_VERSION` becomes 7, and a `version === 6` block follows the v2 pattern:
- turn `foreign_keys` off;
- in one transaction:
  - create `session_adjustments_new` with the same columns and constraints except `approvedBy TEXT`;
  - `INSERT … SELECT *`;
  - drop the old table;
  - rename the new one;
- turn `foreign_keys` back on (the function's final `ON` already does that).

Every row is kept unchanged, and the old values already satisfy the new rule. `db/session-adjustments.ts`'s `approvedBy` becomes `string | null` in its row type and in `addAdjustment`'s parameter.

- **Alternative:** keep `NOT NULL` and store a sentinel such as `''` for an anonymous judge. Rejected: every reader would have to know the sentinel, and the rebuild is a one-off with a proven pattern.

## Risks / Trade-offs

- **An athlete with an anonymous judge can accept their own no-reps.** → This is accepted by the proposal's trust assumption: both people are present right after judging, and the window closes when they leave the result. The package records no approver, so a future sync or account system can tell it apart.
- **A failed migration leaves the app unopenable.** → The rebuild runs in one transaction, copying by `SELECT *` with identical column order. Check it on a device with existing packages: they must still apply after the update.
- **Conflicts with `design-system-unification`** in `session/result.tsx` and `session/adjust.tsx`. → Built on `master` by the owner's choice, like the last changes. Neither file gains new styles.

## Migration Plan

Schema v7, as in decision 3, applied on the first launch after the update. There is no rollback, since migrations are forward-only. A v7 database works with any later code.
