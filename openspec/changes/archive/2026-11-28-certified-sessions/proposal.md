# Proposal

## Why

Every session in which the owner is judged is already saved, whether the judge scanned a QR or stayed anonymous (`session-storage`: "Owner is judged with a profile"). History shows them all the same, though, so the owner can't tell a result another app user stood behind from one an anonymous judge counted. Marking the first kind as **certified** keeps every result while making the stronger ones recognizable.

## What Changes

- **Certified session:** an own session whose judge was identified by QR, i.e. its stored judge id isn't empty. It is derived from that id, which every saved session already holds, so nothing is stored or migrated. Sessions saved before this change are marked correctly from the start.
- **History list:** a certified session's row shows a `CERTIFIED` tag beside the workout's mode, in the same style as the Library's `MINE` tag. A session judged anonymously shows no tag.
- **Session detail:** a certified session shows the same `CERTIFIED` tag beside "Judged by <alias>". An anonymous one keeps "Judged by anonymous" with no tag.
- **Unchanged:**
  - which sessions are saved, and what is stored. The `verification` column stays `'unverified'`: it is reserved for verification by real accounts, a stronger guarantee than a scanned QR;
  - the result shown right after judging, which shows no tag;
  - foreign sessions, which are still never listed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `history`: the row content and the session detail show `CERTIFIED` for a session with an identified judge.

## Impact

- **Screens:**
  - `app/history/index.tsx`: the row tag;
  - `app/history/[id].tsx`: passes the flag;
  - `components/result/result-screen.tsx`: an optional `certified` prop that renders the tag beside the judging label, passed only by the History detail.
- **Storage:** none, since `judgeId` is already read by `getOwnSessions` and `getSession`.
- **Tests:** none of the engine, golden or presentation tests are affected. The change is checked on the device.
- **Docs:** `CLAUDE.md` (History routes) and `docs/ROADMAP.md`. The ROADMAP gets a note in the Users section that "certified" (an identified judge) is separate from the reserved "verified" (accounts).
- **Sequencing:** the unmerged `design-system-unification` branch rewrites the styles of all three screens, so this change should be built on top of it once it is merged.
