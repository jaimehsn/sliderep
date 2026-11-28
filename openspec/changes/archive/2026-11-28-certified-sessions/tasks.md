# Tasks

## 1. Before starting

- [x] 1.1 Build on `master` as it stands, without waiting for `design-system-unification` (the owner's choice, 2026-11-28). The new styles copy the current literal values of the Library's `mineTag`, and the conflicts are resolved when that branch is merged. Verify that `git branch --show-current` is `master` and that the working tree has no changes outside this change and the existing `package.json`/`pnpm-lock.yaml` bump.

## 2. The certified check

- [x] 2.1 Add `isCertified(session)` (`session.judgeId != null`) to `db/sessions.ts`, beside `StoredSession`. Add `tests/sessions.test.ts`, covering a session with a judge id, one with a null judge id, and a pre-change row (the same shape). Verify that `pnpm test` passes.

## 3. History screens

- [x] 3.1 In `app/history/index.tsx`, wrap the row's mode in a `cardTags` row and add a `CERTIFIED` tag when `isCertified(session)`. Style it like the Library's `mineTag`. Verify that `npx tsc --noEmit` and `pnpm lint` pass.
- [x] 3.2 Add an optional `certified` prop (default `false`) to `components/result/result-screen.tsx`. It renders the same tag beside the judging label, in one row where the label shrinks and wraps before the tag. Pass `certified={isCertified(session)}` from `app/history/[id].tsx` only. Verify that `npx tsc --noEmit` and `pnpm lint` pass, and that `app/session/result.tsx` doesn't pass the prop.
- [x] 3.3 Update `CLAUDE.md`:
  - `history/index.tsx`, `history/[id].tsx`, `result-screen.tsx`'s `certified` prop;
  - `isCertified` in `db/sessions.ts`.

  Add a note to `docs/ROADMAP.md`'s Users section: "certified" means an identified judge (`judgeId` set), derived and never stored, while `verification` stays reserved for accounts. Verify that every symbol named exists in the code.

## 4. Verification

- [x] 4.1 On a 360 × 640 dp screen with a profile:
  - be judged once by a scanned judge whose alias is 24 characters long;
  - be judged once with SKIP — ANONYMOUS;
  - open History.

  Check the following:
  - only the first row shows `CERTIFIED` beside its mode;
  - its detail shows "Judged by <alias>" and the tag on one line without clipping, or with the alias wrapped;
  - the anonymous detail shows "Judged by anonymous" with no tag;
  - the result right after judging showed no tag in either case;
  - an older session with a scanned judge (if the device has one) shows the tag.
- [x] 4.2 Run `openspec validate certified-sessions --strict` and verify that it reports the change as valid.

## Workflow follow-up

- Archive with `/opsx:archive`, syncing the `history` requirements.
