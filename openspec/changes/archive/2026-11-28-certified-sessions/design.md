# Design

## Context

Every saved session already stores `judgeId` and `judgeAlias`. Both are filled from the scanned QR, or both are null for an anonymous judge (`app/session/result.tsx`). `getOwnSessions` and `getSession` already return them as `StoredSession` (`db/sessions.ts`). The `verification` column has existed since schema v1 and is always `'unverified'`. The ROADMAP's Users section reserves it for verification by real accounts.

The History detail renders `ResultScreen` (`components/result/result-screen.tsx`), which `app/session/result.tsx` also renders right after judging. Its header shows mode, name, the judging label ("Judged by <alias>") and the saved banner. The Library row already has a tag beside the mode (`MINE`: a `cardTags` row holding the mode and a bordered micro-text tag).

See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- Show `CERTIFIED` in the History row and detail, derived from what's stored. See `specs/history/spec.md`.

**Non-Goals:**
- A schema change, a migration, or any change to `saveSession`.
- Filtering or sorting History by certified.
- Showing the tag outside History.

## Decisions

### 1. Certified is `judgeId != null`, derived on read
One helper, `isCertified(session)` in `db/sessions.ts` beside `StoredSession`, is the only check. Both History screens call it.

- **Alternative:** store `'certified'` in `verification`. Rejected:
  - it needs a migration to backfill old rows;
  - it duplicates what `judgeId` already says;
  - it would fold the weaker "identified by QR" into the column reserved for account verification.

  `verification` stays untouched.

### 2. `ResultScreen` takes an optional `certified` prop
`certified?: boolean` (default `false`) renders the tag beside the judging label. Only `app/history/[id].tsx` passes it. The screen shown right after judging leaves it out, so that result is unchanged without any role or saved-state logic deciding it.

- **Alternative:** let `ResultScreen` derive it from `saved === 'own' && athleteAlias`. Rejected: that ties a display decision to unrelated props, and it would also tag the result right after judging.

### 3. The tag reuses the Library's `MINE` look
The row wraps the mode in a `cardTags` row, like `app/library/index.tsx`. The tag copies `mineTag`'s style: 9 pt text, `inkDim`, a hairline-strong border. The detail puts the judging label and the tag in one row the same way. The tag stays neutral, not accent, because accent already marks the mode and no-reps.

- **Alternative:** a shared `Tag` component. Deferred: with two uses it would be churn, and the design-system branch may already settle where such a component lives.

## Risks / Trade-offs

- **"Certified" overstates a scanned QR**, which anyone could forge. → It is named apart from the reserved "verified", and the ROADMAP note records that it means "identified judge", not "proven judge".
- **Conflicts with the unmerged `design-system-unification` branch**, which restyles all three files with tokens. → The owner chose to build on `master` first. The new styles copy `mineTag`'s literal values, and whoever merges that branch converts them to its tokens.
- **A long judge alias beside the tag** can overflow a 360 dp screen. → The judging label shrinks and wraps before the tag (`flexShrink: 1`), and the tag keeps its width. The device check uses a 24-character alias, the maximum.

## Migration Plan

None. Sessions saved before this change are certified from the start if their judge was scanned.
