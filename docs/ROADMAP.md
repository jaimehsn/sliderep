# SlideRep — Roadmap

Working agreement: work is split in two tracks. **Track A** (foundations) is defined step by step, in conversation, *before* any feature work. **Track B** (short-term tasks) is implemented right after Track A's setup is done. **All five Track A topics are decided**; Track B is next. Each topic lists its unconfirmed assumptions — validate them when they start to matter instead of assuming.

## Product context

- Android app, aimed at the popular phones held in portrait (from 360 × 640 dp up; decided 2026-11-05 in `responsive-review`). Tested on Android only; tablets, open foldables, screens narrower than 360 dp, landscape and iOS are out for now (scope may change later: iOS, stores).
- Text follows the system font size up to 1.3×; the judging timer, rep count, reps left and result scores keep their size (`components/text.tsx`).
- **One judge counts one athlete's reps at a time**, minimizing visual attention.
- UI language: **English**.
- Visual style: the identity's tokens in `constants/theme.ts` (dark, Outfit, Ámbar as the only accent) are the reference. The judging screen follows the **"Ghost · base"** design from Claude Design (see *Design: screens and routes*); its handoff bundle is kept locally in `design/`, which is git-ignored.
- Package manager: **pnpm**.
- No tests for now (verify with `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm exec expo export`, and manual device checks).

## Track A — Foundations for scale (to be defined together)

Goal: persist the **minimum information needed** for the app to work, while keeping data and results long-term.

1. **Users** — ✅ **decided**, see [Users (decided)](#users-decided) below.
2. **Workouts / WODs** — ✅ **decided**: (a) hierarchy, see [WOD hierarchy (decided)](#wod-hierarchy-decided); (b) format as data, see [WOD format as data (decided)](#wod-format-as-data-decided). Events and competitions are **not modeled for now**.
3. **Exercise sessions** — ✅ **decided**, see [Exercise sessions (decided)](#exercise-sessions-decided).
4. **Storage & persistence** — ✅ **decided**, see [Storage & persistence (decided)](#storage--persistence-decided).
5. **Design** — ✅ **decided**, see [Design: screens and routes (decided)](#design-screens-and-routes-decided).

Each topic is closed with concrete questions to the owner before writing code. Historic persistence, multi-athlete and competitions are re-evaluated inside this track.

### Users (decided)

**One entity: `Athlete`.** "Judge" is not a user type: it is a **circumstantial role** an athlete takes in a session. The only minimum athlete data is **name / alias**.

**Registered vs. anonymous** — judge and judged athlete can each be either. A session **belongs to the judged athlete**:

| Judge | Judged | Outcome |
|---|---|---|
| anonymous | anonymous | lost (shown, not saved) |
| registered | anonymous | lost (shown, not saved): the anonymous athlete can still see it momentarily |
| anonymous | registered | saved, **judge unknown** |
| registered | registered | saved **with known judge** (ideal case) |

**Identity: local now, accounts-ready.**
- "Registered" = has a **local profile** (UUID + alias) on the device. No login, no backend.
- **Nothing is valid/verified until real accounts exist.** Two separate concepts are reserved: `judgeId` (who claims to have judged; may be null) and a verification status that is always "unverified" for now.
- **Certified ≠ verified** (change `certified-sessions`, 2026-11-28). A session is **certified** when its judge was identified by QR (`judgeId` set). It is derived on read, never stored, and History tags it `CERTIFIED`. It is weaker than verified, since a QR proves nothing. The `verification` column stays reserved for verification by real accounts.
- Every record carries stable UUIDs and a reserved field to link an account later without migrating data.

**Identifying the judged athlete: QR / code.** The athlete shows a QR with their ID from their own app and the judge scans it (works offline).

**Result delivery: stays on the judge's device**, tied to the judged athlete's ID, and is delivered once sync/accounts exist. Until then only whoever holds that phone can see it.

**Self-judging: not allowed.** If `judgeId == athleteId` it is blocked.

Consequences (to confirm in later topics):
- Choosing QR over a local list assumes **one local profile per device**; the owner **chooses their role (judge or judged) at the start of each session** (decided in topic 3, see Exercise sessions), and other athletes are only known through their QR.
- The judge's device stores an **alias snapshot** of the judged athlete in each session (their profile is not on that phone).
- Needs a "My QR" screen and a QR scanner (new UI work, see Design: screens and routes).
- A QR is forgeable; acceptable because nothing is verified until accounts exist (signatures once there is a backend).
- Privacy: the judge's phone stores other athletes' data → retention/deletion policy decided in topic 4 (see Storage & persistence).
- An anonymous athlete may have an optional alias shown only during the session (not persisted). *Assumption, not confirmed.*

Conceptual draft (not code):
- `Athlete { id: UUID, alias, createdAt, accountId?: null }`
- Device state: `currentAthleteId?: UUID` (null = anonymous)
- Session participant: `{ athleteId?: UUID, alias }` (`athleteId` null = anonymous)
- Versioned QR payload: `{ v: 1, athleteId, alias }`

### WOD hierarchy (decided)

Today a WOD's identity **is** its format: `WodType = 'forTime' | 'amrap' | 'emom' | 'chipper'` is the key in the `/judge/[type]` route (`app/judge/[type].tsx`), in the list in `app/index.tsx`, in `WOD_TYPES` (`components/judge/reducer.ts`) and in `getWodConfig` (`constants/wods.ts`); there is one WOD per format. The new model separates format from content.

**Modeled levels:** `Exercise` (catalog) and `Workout` / WOD (template). **`Event` and `Competition` are not modeled for now.**

**Format is data.** Formats (For Time, AMRAP, EMOM, Chipper…) stop being code functions and are described declaratively (advance rules, timer, score). The design of that description is decided in [WOD format as data (decided)](#wod-format-as-data-decided).

**Ownership.** Any athlete can create Exercises and WODs; the creator is the `ownerId`. There is no "Organizer" role.

**Lifecycle**
- The four current WODs and a base exercise catalog are **built-in** (read-only, distinguished by `origin: 'builtin'`).
- Athletes create their own (`ownerId`), can **archive** them, and **duplicating** creates an independent copy with `derivedFrom`.
- **Exercises are immutable, and a WOD is immutable from its first use** (change `workout-lifecycle`): an own WOD no saved session refers to can still be edited in place or deleted; once any session (own or foreign) uses it, it is only duplicated or archived. Saved results never change — the guard is in SQL.

**Everything is reps.** A target is always a number of reps, and the log stores reps only. A **rep is one completion of what the WOD line describes**: "Handstand Walk, 10 m" → the rep counts when the 10 m are completed (`Row 50 cal` = 1 rep, `Plank 60 s` = 1 rep, `3 × HSW 10 m` = 3 reps).

**Exercise / WOD line**
- `Exercise`: name (English) only — **no unit**.
- WOD line: exercise, `target` (reps), optional **`repDescription: { amount, unit }`** and a **prescribed load**. The same exercise can ask 10 m in one WOD and 20 m in another, so the description lives on the line, not on the exercise. Without a description, a rep is a normal repetition.
- `unit` comes from a **closed list**, initially `m`, `cal`, `s` (extendable later).
- The description is **purely descriptive**: it enters no calculation. The UI may derive a display text ("3 reps × 10 m = 30 m").
- No movement-standard text.

**Modifications (post-judging adjustment, per session)**
- They live **in each session**, not in the WOD. A session stores: reference to the immutable WOD + event log + its list of modifications.
- Only **after judging has finished** (while judging, the effective WOD is always the original).
- **Append-only list, max 3 per session, no way out** (no fork, no consolidation).
- One modification is a **package** of changes approved by the judge in one go.
- Scope: only **accepting a no-rep** the judge gave (change `no-rep-review`, 2026-11-07, which replaced the original reps/targets and duration/time-cap changes). An accepted no-rep counts as a valid rep of its own position; the events of that position after its new completing rep become surplus; on For Time the time between the original and the new completing rep is given back to everything after it in its block. Accepting is final. They cannot change targets, duration, format, exercises, structure, load or the rep description.
- **Any saved session can be modified right after judging, whoever the judge is** (change `adjust-any-saved-session`; originally only a registered judge could approve). Judge and athlete are both present at that moment and are trusted to correct the result together. `approvedBy = judgeId` is stored (unverified until accounts exist, as in Users), or null when the judge is anonymous or judged without a profile. Adjusting never makes a session certified.
- **Effective WOD / adjusted result is derived** from `WOD + modifications (+ log)` and is **never stored**.

Consequences (to confirm in later topics):
- **Adjustments need each rep's position.** Decided in topic 3: events store only the raw input + session time; the **position** (and whether a rep counted) is **derived by replaying the log against the original WOD with the pinned engine version** (see Exercise sessions). This raises the priority of splits (B7).
- Modifications only exist for **saved sessions** (registered judged athlete), and every saved session accepts them (change `adjust-any-saved-session`). The result screen of an unsaved session allows **no** adjustments.
- **Engine only sees reps:** since units are descriptive, the current counting gesture works as is and format rules only deal with rep counts.
- **No partial credit inside a rep:** if the athlete completes 7 of the 10 m when time runs out, that rep does not count.
- **Anonymous ownership:** a null `ownerId` would collide with "built-in" → use a separate origin field (`builtin` | `user`). Decided in topic 4: anonymous athletes **cannot** create persistent WODs/Exercises; user content always has a real `ownerId` (see Storage & persistence).
- **Format as data** implies a small rules vocabulary; it is defined in [WOD format as data (decided)](#wod-format-as-data-decided) and must be in place before rewriting `constants/wods.ts`.
- The route will use the **WOD id** instead of the format.

Conceptual draft (not code):
- `Exercise { id, name, origin: 'builtin'|'user', ownerId?, derivedFrom?, archivedAt? }`
- `Workout { id, name, blocks: [{ formatId, lines: [{ exerciseId, target /* reps */, repDescription?: { amount, unit }, load? }], rounds/intervals/duration… }], scoringBlock, origin, ownerId?, derivedFrom?, archivedAt? }` (block content shape: see WOD format as data)
- `unit ∈ { 'm', 'cal', 's' }` (closed list, extendable)
- `Format` = declarative behavior data, composed of primitives (see WOD format as data).
- `SessionAdjustment { id, changes: [accepted no-rep: event index], approvedBy: judgeId?, approvedAt }` (≤ 3 per session, only after judging; change `no-rep-review`; `approvedBy` null without a judge id, change `adjust-any-saved-session`)
- Derived, not persisted: `effectiveWorkout = apply(workout, adjustments)`

### WOD format as data (decided)

Today a format is a `WodConfig` made of functions (`constants/wods.ts`: `getTarget`, `advance`, `isComplete`, `getKpi`…), and the reducer advances on reaching the target (`components/judge/reducer.ts:10`). Rereading the code showed a **real EMOM bug**: it advances a minute on reaching the target (`reducer.ts:10`) **and** every 60 s (`hooks/use-judge.ts:45`), so it skips minutes. "When does it advance" must be an explicit format rule.

**Expressiveness: composable primitives.** A **closed** vocabulary expressed as data. A new format is created by combining primitives **without writing code**; only a new primitive needs code. No formula language.

**Boundary: format = behavior; WOD = content.**
- The format defines the rules: advance trigger, repetition, timer, stop condition, score.
- The WOD defines lines, reps per round/interval, number of rounds/intervals and duration.

**Chipper is unified with For Time** (Chipper = a 1-round For Time). "Station 4/10" vs "round 2/3" is derived from whether there is one round or several.

**The vocabulary must be able to express (now or mid-term):** work/rest intervals (Tabata), progressive reps per interval (Death by / ascending EMOM), buy-in and cash-out, and rests between rounds or blocks.

**Composition by blocks.** A WOD is a **sequence of blocks**; **each block has its own format and timer** (e.g. 400 m + 12-min AMRAP + 400 m, with the AMRAP countdown starting after the buy-in). The WOD **designates one scoring block**; the others are timed but do not score.

**EMOM / intervals:** if the target is reached before the minute ends, the app **waits for the clock** (shows "done · rest"); the interval only advances when the clock does. **Extra reps are ignored.**

**EMOM / interval score:** **intervals completed out of total** (primary) + **total valid reps** (secondary). An interval is completed if its target is reached within its slot. Both are **derived from the log**, never stored.

**Authorship: built-in formats only for now**, immutable and **versioned**; the model is ready for user formats but there is no editor. A new format ships with an app version.

Primitives (draft vocabulary, not code):
- **Step:** `work` (counts reps up to a target) | `rest` (timed, no counting).
- **`advance`:** `onTarget` | `onClock(seconds)`. `rest` steps are always `onClock`.
- **`repeat`:** `once` | `rounds(n)` (with reps per round) | `cycle` (until stop) | `perInterval` (one slot per interval; alternating targets or a **per-interval target vector** for progressive reps).
- **`timer`:** `elapsed` | `countdown(duration)` | `intervalCountdown(seconds)`.
- **`stop`:** `whenAllDone` | `atDuration` | `afterIntervals(n)`, with an optional `cap` (time cap).
- **`score`:** `time` | `roundsPlusReps` | `intervalsCompleted+totalReps` | `totalReps`.
- **Block:** `{ format, content }`; the WOD is a sequence of blocks plus the scoring-block index.

Current formats as compositions:
- **For Time** (FRAN, Filthy Fifty): `rounds(n)` + `onTarget` + `elapsed` + `whenAllDone` + `time`. Chipper = `rounds(1)`.
- **AMRAP** (CINDY): `cycle` + `onTarget` + `countdown` + `atDuration` + `roundsPlusReps`.
- **Intervals / EMOM:** `perInterval` + `onClock(60)` + `intervalCountdown` + `afterIntervals(n)` + `intervalsCompleted+totalReps`. Tabata = same primitives with `work` + `rest` steps of fixed seconds.

Assumptions (not confirmed, to validate when they matter):
- ~~**For Time with time cap:** score = time; if the cap runs out unfinished, score = total reps completed.~~ Decided in change `for-time-cap`: TIME when finished before the cap, otherwise "CAP · N reps" (N = valid reps before the cap; a rep at the cap doesn't count). **AMRAP:** rounds + partial reps.
- **Missed interval** (the minute ends before the target): its partial reps are kept in the log.
- **Presentation** (header KPI and pips, exercise name, count and reps left — all that the Ghost judging screen shows) is **derived from the structure** by the engine, with optional overrides; today only `getKpi` / `getExerciseName` / `getTarget` remain as `WodConfig` functions (the section label, segment bar and hint were removed with the Ghost design). Open: how the "CHIPPER" label (`mode` in the current UI) is shown after unifying with For Time.
- A rest is a timed step that advances by clock only.

Consequences:
- A **primitive interpreter** replaces `WodConfig` / `getWodConfig` (Track B 9, now bigger: engine + blocks).
- **Engine versioning:** since results are derived from `WOD + format + log`, the semantics of a primitive **never change silently**; a format carries a schema/engine version.
- **Log position** is no longer just (round, line): it is `(block, round/interval, line)` and is **derived by replay**, not stored (see Exercise sessions).
- **Post-judging modifications:** an accepted no-rep addresses the event itself (its index in the log); its `(block, round/interval, line)` position comes from the replay (see Exercise sessions).
- **B3 (robust EMOM)** is absorbed by the `onClock` rule derived from `elapsed`; **B6 (end of WOD)** is expressed with `stop`; **B8's EMOM score question** is resolved.

**Windows and structures (decided 2026-11-12, replaces "format per block").** Real box workouts didn't fit "a list of blocks, one format and one clock each". They need several structures under one clock (buy-in → 5 rounds → cash-out inside a 12-min cap) and structures inside each interval (every 3:00: run + burpees, then max power snatches). The model is now:
- A workout is a sequence of **windows**, with optional rest between them. The UI keeps calling them blocks.
- A window is a **continuous** clock (optional time limit) or an **intervals** clock (every X s × N, optional work time, rotating sequence).
- A window holds a sequence of **structures** under that same clock: `once` | `rounds` | `cycle` | `MAX`. `cycle` and `MAX` only go last, at most one of them, and only in a window that has an end.
- Behavior is **derived from the content**: continuous + once/rounds = For Time (+cap); + cycle = classic AMRAP; + MAX = max effort; intervals + once = classic EMOM; intervals + once… then MAX = what the box calls "AMRAP" (a buy-in, then max reps of one element, every interval).
- **MAX line**: it has no target and uses the time left. Its unit is reps, or a segment size set on the line (e.g. 5 m, one swipe per segment), so "everything is reps" holds.
- **Score is global**: the sum of the MAX lines when there are any (one total per MAX line if their units differ); otherwise the window's own score.
- The editor will be guided by **templates** of the typical structures.

Plan:
- ✅ **E1 `window-model`** (archived 2026-11-14): the model and the engine on it. Stored workouts are translated on read, with no migration and no visible change.
- ✅ **E2 `shared-clock`** (archived 2026-11-15): a FOR TIME or AMRAP block holds several parts under one clock — `rounds` parts (1 round is a buy-in or cash-out; `once` stays the interval-entry kind), optionally ending in an AMRAP part whose time counts from the block's start. A block ending in an AMRAP part scores its rounds + reps, or `CAP · N reps` if it never got there. Judging shows `PART n/N` and the part's own progress; splits sit under `PART n` subheadings; parts are numbered, with no rest or cue between them. The editor starts each block from a template (FOR TIME, AMRAP, EMOM, FOR TIME + BUY-IN/CASH-OUT, BUY-IN + AMRAP) and saves only the new stored shape (the window itself); the legacy layout is still read.
- ✅ **E3 `max-lines`** (archived 2026-11-19): an EMOM interval's last line may be MAX — no target, it counts every rep of the work time once the lines before it (a buy-in) are done. A block with MAX lines scores `<N> reps`, their total; a workout of several blocks still scores by its SCORES block (the global sum was dropped). MAX only in interval blocks: a continuous buy-in + max is BUY-IN + AMRAP of one exercise. New editor template EVERY + BUY-IN + MAX (the box's "AMRAP"), and a MAX checkbox on each interval's last line.
- ✅ **E4 `max-distance`** (archived 2026-11-20): a MAX line's EACH REP is its segment — each valid rep is one segment, the count stays in reps. Judging shows the total in its unit ("m" in place of MAX), splits show it ("60 m"), and a block scores one total per unit ("60 m · 38 reps"). No stored-shape, editor or catalog change; `engineVersion` 1. This completes the window-model plan.

General nesting (a scored For Time inside each interval) waits until a real workout needs it.

### Exercise sessions (decided)

A **session** is one run of one WOD, judged for one athlete. It builds on Users (registered/anonymous, `judgeId`, unverified) and on the immutable WOD + built-in versioned format.

**Roles at session start: the owner chooses their role each session.** The device owner says whether they are the judge or the judged athlete, then scans the other person's QR or leaves them anonymous. Fully symmetric, consistent with "everyone is an athlete and judge is a circumstantial role". This amends the Users assumption "owner = usual judge". Self-judging stays blocked (`judgeId == athleteId`).

**Clock: no pause, no reset.** Once started, the clock runs. The only way out is **abort, which discards the session**. The timer's tap-to-pause and long-press-reset gestures are removed. One **session clock** (ms since start, after the countdown) spans all blocks; events are stamped with it, and block timers are derived from it.

**No recovery.** Nothing is persisted while judging. If the app is closed or killed mid-WOD, the session is lost: no drafts, no "aborted" sessions. A session is saved **once, atomically, when it finishes**, and only if the judged athlete is registered (Users table).

**Event = raw input + session time only.** `{ t, kind: 'rep' | 'noRep' }`. Position `(block, round/interval, line)`, whether a rep counted or was ignored, splits and score are all **derived by replaying the log against the original WOD with the pinned engine version**.

**Stored vs. derived**
- Stored: session header, raw events, adjustments.
- Derived (never stored): positions, counted/ignored, splits, score, effective WOD, adjusted result.
- Adjusted result: replay under the **original** WOD to get each event's position, then accept the approved no-reps **per position**, drop each position's surplus and, on For Time, give the time back; the rewritten log is replayed with the same engine. Reps are **not re-flowed** across segments (change `no-rep-review`).

Conceptual draft (not code):
- `Session { id, wodId, engineVersion, judgedAthleteId, judgedAlias, judgeId?, verification: 'unverified', startedAt, endT, events: Event[], adjustments: SessionAdjustment[] }`
- `Event { t /* ms on the session clock */, kind: 'rep' | 'noRep' }`
- Transient (memory only): the in-progress session; the result screen of an unsaved session is built from it and discarded.

Consequences:
- **The engine must be deterministic** given `(WOD, engineVersion, events)`, and its semantics can never change silently. This is now load-bearing: golden logs exist since change `unified-engine` (`tests/goldens.test.ts`, synthetic logs, snapshots in `tests/__goldens__/`).
- **Risk to watch:** with no recovery, Android killing the app mid-WOD loses the session, and JS timers may not run reliably if the screen is turned off with the power button (the screen timeout can't do it during a run since change `keep-awake`). Revisit recovery if this bites.
- Session setup needs a role/QR screen (B14); persistence happens only at finish (B15).

Assumptions (not confirmed):
- A no-rep carries no extra data (no reason/category).
- A session has no "aborted" state; it is either finished and saved (registered judged athlete) or gone.
- The session header fields above (`engineVersion`, `endT`, alias snapshot) are a first cut; the storage layout is in Storage & persistence (decided).

### Storage & persistence (decided)

Nothing is persisted today (no storage or auth dependency). Verified in the Expo SDK 57 docs: `expo-sqlite` ships with Expo Go (no dev build), supports transactions (`withTransactionAsync`), `PRAGMA user_version` migrations and `SQLiteProvider` / `useSQLiteContext`; `android.allowBackup` defaults to `true`.

**Engine: SQLite via `expo-sqlite`.** Saving a session is one transaction; queries by athlete, WOD and date; referential integrity.

**Built-ins are seeded into the DB by migrations.** Built-in WODs, Exercises and formats are inserted by **append-only migrations**, in the same tables as user content (`origin: 'builtin'`). They are never modified or deleted; a change = a new row.

**Anonymous athletes cannot create content.** Without a local profile, no WODs or Exercises are created (create the profile first). Every user-content `ownerId` is real; there are no null-owner orphans. *Resolves the open question of topic 2.*

**Retention.** The owner can **delete their own sessions** (where they are the judged athlete). **Foreign sessions are kept until delivered** (future sync) and then purged.

**Backup: `android.allowBackup: false`.** Nothing leaves the device, not even to Google Drive. Losing or changing the phone loses everything, including the owner's own sessions, until sync/accounts exist. *Accepted risk.*

**Deleting the profile = deleting what is theirs:** own sessions and own content are removed; foreign sessions pending delivery are kept.

Schema draft (not code):
- `PRAGMA user_version` (schema version); `foreign_keys = ON`; WAL.
- `device { deviceId }` · `athlete_profile { id, alias, createdAt, accountId NULL }` (single row)
- `formats { id, version, definition /*JSON*/, engineVersion, origin }`
- `exercises { id, name, origin, ownerId?, derivedFrom?, archivedAt?, createdAt }`
- `workouts { id, name, blocks /*JSON*/, scoringBlock, origin, ownerId?, derivedFrom?, archivedAt?, createdAt }`
- `sessions { id, wodId FK, engineVersion, judgedAthleteId, judgedAlias, judgeId?, verification, startedAt, endT, events /*JSON*/, createdAt }` — **immutable rows**
- `session_adjustments { id, sessionId FK, seq 1..3, changes /*JSON*/, approvedBy?, approvedAt }` — **insert-only**, `UNIQUE(sessionId, seq)`
- **Own vs. foreign:** `judgedAthleteId == athlete_profile.id` → own (deletable); otherwise foreign (retained until delivered).

Consequences:
- **Session save** = a single `withTransactionAsync` at finish, only when the judged athlete is registered (B15).
- **Migrations:** numbered, forward-only, run at startup inside a transaction; seeding built-ins is just another migration.
- **Content deleted with the profile:** an own WOD/Exercise still referenced by a retained foreign session **cannot be deleted** (it would break that session on delivery). Rule added by me: it is kept **without an owner** until those sessions are purged. Since `blocks` are JSON, a reference table (`workout_exercises`) or equivalent is needed to detect dependencies.
- **Foreign sessions accumulate** until sync exists; without it, the only way to empty them is clearing the app's data from Android. Also, a judged athlete cannot ask for their session to disappear from the judge's phone before delivery.
- **`judgeId` / `judgedAthleteId` are UUIDs without a foreign key** (other athletes are not local rows); the alias travels as a snapshot.
- **No backup and no recovery:** consistent with topic 3; real protection will come with accounts/sync.

Assumptions (not confirmed):
- **UUIDv7 ids** generated on device, `createdAt` on every record and a `deviceId` per install make future sync easy. Since sessions are immutable and adjustments append-only, syncing would be a conflict-free union (own deletions will need tombstones when the time comes). Since change `workout-lifecycle`, a WOD can change before its first use; an edited WOD has never been in a session, so nothing delivered depends on it — revisit when sync is designed (e.g. only sync WODs once used).
- **`events` as a single JSON column** (read whole to replay the log; never queried per event). Adjustments live in their own table so the session row is never mutated.
- **No ORM for now:** raw `expo-sqlite` with a thin typed repository layer (Drizzle stays an option).
- **No encryption:** low-sensitivity data (alias and reps); SQLCipher does not work in Expo Go anyway.
- **Screen flows** for creating a profile, deleting a profile and warning that a session will not be saved/delivered are decided in Design: screens and routes (topic 5). One small addition: the first-run flag (`firstRunDone`) needs a minimal app-state table in the DB.

### Design: screens and routes (decided)

Today only `/` (WOD list, `app/index.tsx`) and `/judge/[type]` (`app/judge/[type].tsx`, phases ready → countdown → judging) exist, plus `+not-found`, inside a header-less `Stack` (`app/_layout.tsx`).

**Navigation: hub with a stack, no bottom bar.** A home screen with a big **New session** button and links to History, WODs (library) and Settings; everything else stacks. The judging screen and the result are full screen.

**First run: skippable prompt.** Once, the app offers **Create profile** or **Continue anonymous**; it can be skipped and the profile created later. Without a profile everything works, but nothing is saved.

**Sections in the first version:** **History** (my sessions), **Library** (WODs and Exercises, read-only) and **Settings**. There is **no** "sessions I judged" list.

**Every saved session can be adjusted, whatever the owner's role** (change `adjust-any-saved-session`; originally only when the owner had judged with a profile). `approvedBy` is the session's judge, never the athlete, and null when the judge has no id.

**The adjustment window is only the result screen, once, right after finishing.** After leaving it, it cannot be reopened.

**Judging controls:** tapping the **timer** (in `JudgeHeader`, top-left — no new ✕ element) opens "Abort session? Data will be lost". Android's back button does the same. *Revised in B16 from the original draft*: there is no separate "Finish" button — **AMRAP / EMOM auto-finish when the clock reaches 0**, exactly like For Time / Chipper already auto-finish on the last rep, so there is nothing to confirm manually in either case.

**Judging screen layout ("Ghost · base", implemented):** top to bottom — header (timer on the left; round / minute / station value and pips on the right; pips only when the format has a total, so not in AMRAP) · exercise name · **swipe band** · count with "left" and "of target". Proportions of the 360×740 design: header 140 fixed, exercise zone 92 (flex), band 220 fixed, count zone 288 (flex). **Only the band receives gestures**: swipe right ≥ 30 px within 900 ms = rep, swipe left ≥ 30 px within 900 ms = no-rep, tap (≤ 12 px, ≤ 500 ms) = rep; anything else is ignored. The header is not interactive (no pause, no reset). Removed as too noisy: segment bar, event log, "invalid · retry" badge, hint, section label, gesture footer. Deliberate deviations from the design: flat translucent colour instead of `linear-gradient` (no `expo-linear-gradient`), no glow on the rails, pixel `lineHeight` (~0.9 × size) to avoid glyph clipping on Android, and the vertical divider beside the count is 80 px (the design's `margin: 70px 0` left it ~8 px tall).

**Unsaved-session warning:** a banner in the **setup** (when the judged athlete is anonymous: "This session won't be saved") and another on the **result**.

**"My QR":** a shortcut on the **hub** (when there is a profile) and also in Settings.

Route map (draft):

```
app/
  _layout.tsx           root Stack; SQLiteProvider (B17); first-run prompt
  index.tsx             Hub: New session (→ Library) · My QR (if profile) · History · Settings
  my-qr.tsx             My QR full screen, high contrast (needs a profile)
  profile-create.tsx    modal: create profile (alias)
  settings.tsx          profile (edit alias, delete what's mine) · version
  history/index.tsx     my sessions (where I am the judged athlete)
  history/[id].tsx      detail: result and splits · delete (no adjusting)
  library/index.tsx     WODs and Exercises (read-only)
  library/[id].tsx      WOD detail · Start (change start-from-library) · Duplicate · Archive (own)
  session/_layout.tsx   in-memory session context; blocks the back gesture
  session/wod.tsx       removed by change start-from-library (B14 built it to pick a WOD; the Library is that list now)
  session/setup.tsx     ✅ done (B14) — role (judge / judged) · scan the other person's QR or anonymous · "won't be saved" banner
  session/run.tsx       ready → countdown → judging (today's app/judge/[id].tsx) + ✕ / Finish
  session/result.tsx    score + splits + save banner · Adjust (any saved session)
  session/adjust.tsx    up to 3 packages of accepted no-reps (change no-rep-review; originally reps/targets, duration)
```

Flow: **Hub → Library → WOD detail → setup → run → result (→ adjust)** since change `start-from-library` (originally Hub → wod → setup → run → result). B13 already moved `/judge/[type]` to id-keyed `/judge/[id]` (`WOD_KEYS`/`VALID_IDS`, `WodId` in `constants/wods.ts`); B14 then built `session/wod` and `session/setup` for real (route params only, no context yet) while `app/index.tsx` stayed a thin placeholder for the hub. `/judge/[id]` still disappears entirely in favor of `session/run` when B21 builds the hub and `session/_layout.tsx`'s session context. Nothing is persisted while judging (Exercise sessions).

Consequences:
- **Foreign sessions appear on no screen:** they are stored on the judge's phone, cannot be seen or deleted, and are purged only on delivery (Storage & persistence). Together with the single adjustment window, **a judge only sees the result of what they judged on the result screen, right after finishing**.
- **History** lists only sessions where the owner is the judged athlete; they are read-only and deletable, **with no adjusting** (the window closes with the result screen); packages saved there are applied.
- **Result banners:** "saved in your history" (owner = judged), "saved on this phone; will be delivered to <alias> once sync exists" (foreign session) and "not saved" (anonymous judged athlete).
- **Camera and QR:** scanning asks for camera permission when "Scan QR" is tapped; QR generation/reading libraries are to be chosen when implementing B10/B11.
- **Style:** every new screen follows the `constants/theme.ts` tokens; only the judging screen aims to minimize looking at the phone.

Assumptions (not confirmed):
- **Flow order:** the WOD is chosen first and the roles second (today's WOD list becomes the first step of "New session").
- **Settings contains the profile** (there is no separate Profile screen); deleting what's mine asks for explicit confirmation.
- ~~**Read-only library:** "duplicate" makes no sense until a WOD editor exists.~~ Superseded by change `wod-editor`: the Library now creates (NEW), duplicates (any workout) and archives (own ones) workouts. Since change `start-from-library` (2026-11-28) it also starts sessions: START on a WOD detail opens setup with its `wodId`, and the separate `session/wod` picker is gone.
- **Open:** whether Settings should show an "N sessions pending delivery" counter (no list) for transparency.

## Track B — Short-term tasks (after Track A setup)

**Ghost UI restructure** — ✅ **done** (outside the numbered backlog, done before B6). The judging screen was rebuilt from the "Ghost · base" Claude Design handoff: new `judge-header`, `round-pips`, `exercise-name`, `swipe-band`, `count-readout` and a rewritten `side-rails`; removed `timer-strip`, `seg-bar`, `hero-counter`, `dot-trail`, `event-log`, `invalid-badge`, `gesture-footer`, `drop-strip`. `WodConfig.getKpi` now returns `{ label, current, total | null }`, and `getSectionLabel`, `getSegments`, `getHint` and `SegItem` were deleted. `useJudge` no longer returns the timer toggles, log, counts, segments or hint, and its gestures use the design's thresholds (details in *Design: screens and routes*). `start-overlay` and the WOD list were not part of the design and are unchanged.

### Independent of Track A

1. **Housekeeping** — ✅ **done**
   - Removed `package-lock.json` (`git rm`); CLAUDE.md and README commands now use pnpm. `scripts/reset-project.js` was left untouched (it generates text for a blank template).
   - UI text translated to English in `app/index.tsx` (`10 stations · 50 reps each`, `select a workout`, `+ NEW WORKOUT`, `coming soon`), `components/judge/start-overlay.tsx` (`START`) and `app/+not-found.tsx` (`Screen not found`, `Back to home`). `components/judge/gesture-footer.tsx` was already in English.
   - Fixed the `import/no-duplicates` warning in `components/judge/hero-counter.tsx`.
2. **Tap = rep** — ✅ **done**. Added a `Gesture.Tap()` → `handleRep` and composed it as `Gesture.Exclusive(pan, tap)` in `hooks/use-judge.ts` (the hook now returns `gesture` instead of `pan`; updated in `app/judge/[type].tsx`). Confirmed `runOnJS` is deprecated in the installed reanimated 4.5.1 / worklets 0.10.1 (both re-exports carry `@deprecated Use scheduleOnRN instead`); migrated both call sites to `scheduleOnRN` from `react-native-worklets`.
3. **Robust EMOM** — ✅ **done**. `WodConfig` gained a minimal `advanceMode: 'onTarget' | 'onClock'` field (the same `advance` trigger vocabulary decided for the format engine, applied now without building the full primitives engine — that stays B9). `forTime`/`amrap`/`chipper` are `'onTarget'` (unchanged); `emom` is `'onClock'`. The reducer's `REP` case only auto-advances when `advanceMode === 'onTarget'`; on `'onClock'`, `done` clamps at the target and extra reps are ignored (still logged, per the Sessions decision that events are raw input). In `hooks/use-judge.ts`, the separate 60 s `setInterval` was replaced by an effect that derives `minuteIdx` from `elapsed` (`floor(elapsed / 60)`, clamped to `ceil(totalSeconds / 60)`), so it can no longer double-advance, desyncs on pause/resume, or grow past minute 10.
4. **Sound cues** — ✅ **done**. No sound assets existed and none can be recorded or downloaded with license guarantees, so the 4 tones are self-synthesized sine waves (`scripts/gen-sounds.mjs`, pure Node, no deps) written as WAV to `assets/sounds/`: `tick.wav` (each countdown number), `go.wav` (distinct, lower/longer, at 0), `minute.wav` (EMOM minute change), `end.wav` (double beep — AMRAP reaching 0, or EMOM's last minute). Installed `expo-audio` via `expo install` (works in Expo Go; it auto-added itself to `app.json`'s `plugins`, no other config needed). New `hooks/use-sound-cue.ts` wraps `useAudioPlayer` in a stable, fire-and-forget `play()` callback (rewinds via `seekTo(0)` first so rapid replays work). Wired in `components/judge/start-overlay.tsx` (countdown) and `hooks/use-judge.ts` (EMOM minute-change effect from B3 now also fires `end` on the final minute; a new small effect fires `end` once when `elapsed` reaches `totalSeconds` for `timerMode: 'remaining'` formats, i.e. AMRAP today). No mute toggle: relies on the device's media volume, so it's silent when the device is (Android media volume, not a ring/silent switch as on iOS).
5. ❌ **dropped** — ~~**Volume buttons as rep / no-rep** — needs a native module → **dev build** (not Expo Go; EAS profile `preview3` already has `developmentClient`). Evaluate the library before committing.~~ Dropped by the owner: not relevant for now; the priority is to keep things simple and polish details later. The number is kept so the other task references (B6–B25) stay valid. Can be reopened if it ever matters.

### Depends on Track A (session/data model shapes them)

6. **End-of-WOD state** — ✅ **done**. Two paths, by `timerMode`. Rep-driven (For Time, Chipper, `elapsed`): on the last rep, the reducer detects the advanced session would satisfy `isComplete` and instead stays on the final round/station with `done` at its final value and `finished: true` — no confirmation needed, the clock freezes in the same render (`hooks/use-judge.ts` effect on `judgeState.finished`). Clock-driven (AMRAP, EMOM — `remaining`/`minLeft`): when the clock reaches its limit, the timer freezes and a local `awaitingFinish` state shows "TIME" in the exercise-name zone while **still counting reps** (the last partial round); a tap there (now a `Pressable`, `app/judge/[type].tsx`) dispatches `FINISH`. Once `finished`, the reducer ignores further `REP`/`NO_REP` and the hook skips their animations/haptics. The header's ✕/Finish spot is still open — that's B16, untouched here. *(B16 later removed `awaitingFinish`/the "TIME" tap-to-confirm entirely — AMRAP/EMOM now auto-finish on the clock, same as rep-driven formats; left here as period-accurate history of B6 itself.)*
7. **Splits** — ✅ **done** (data groundwork only). `LogEntry` (`components/judge/types.ts`, `reducer.ts`) gains `t`, in ms on its own **session clock** (`hooks/use-judge.ts`: `sessionStartRef` set to `Date.now()` inside `startTimer`, called right after the countdown) — deliberately not the second-granularity `elapsed` counter used for the visible timer. Splits, positions and scores are still **derived** by replaying the raw log with the engine, not stored in the event (see Exercise sessions); that replay/derivation is **B8** (result screen) / **B9** (declarative engine), not built yet.
8. **Result screen** — ✅ **done**. `components/result/replay.ts` derives a `WodResult` (score + splits) purely from `config` + the raw log, reusing the existing `WodConfig` functions (`getTarget`, `getExerciseName`, `getKpi`, `advance`, `isComplete`, `advanceMode`) — no new primitives, no touching `constants/wods.ts`. For Time / Chipper: score = `formatTime` of the last rep's `t`; splits = one row per exercise/station with cumulative + lap time (decided this session: show both). AMRAP: score = `completedRounds + partial reps`; EMOM: buckets the log by minute (`Math.floor(t / 60000)`, same math `hooks/use-judge.ts` already used) for "intervals completed out of total + total valid reps" (the ROADMAP's decided EMOM score), with no time column (each interval is a fixed 60 s). *Assumption, not confirmed:* "total valid reps" sums every logged rep raw (no per-interval clamp) — the alternative reading (clamp each interval at its target first, then sum) would undercount an athlete who kept going past the target. `components/result/result-screen.tsx` renders it; `app/judge/[type].tsx` shows it in place of the judging layout once `judge.finished`, still on the same route (no new navigation — that's B13/B21).
9. **`WodConfig` → declarative, serializable `WodDefinition`** — ✅ **done**, scoped to what today's 4 WODs need. `constants/wod-engine.ts` is the interpreter: a versioned, built-in `Format` (`repeat: rounds | cycle | perInterval`, `advance: onTarget | onClock`, `timer`, `stop`, `score`) plus `buildWodConfig(definition, format)`, which reconstructs `getTarget`/`getExerciseName`/`getKpi`/`advance`/`isComplete` generically from a `WodDefinition`'s `Block` (`lines: WodLine[][]`, one entry per round/interval). `constants/wods.ts` is now just the 4 `WodDefinition`s (FRAN, CINDY, the EMOM workout, Filthy Fifty) and a registry; **Chipper is a 1-round For Time** (`block.rounds === 1` switches the KPI label to "station" and counts lines instead of rounds — same `advance`/`isComplete` as For Time otherwise). `WodSession` dropped the now-unused `stationIdx`; every other consumer (`reducer.ts`, `hooks/use-judge.ts`, `components/judge/*`, `components/result/*`) is untouched, since `WodConfig`'s shape and `WodSession`'s other fields didn't change. **Deliberately not implemented** (no current WOD needs them): `rest` steps, multi-block WODs (buy-in/cash-out, Tabata), progressive per-interval reps, `cap` (time cap) — add when a real WOD needs one. No editor yet (that's later, with persistence).
10. **"My QR" screen** — ✅ **done**, behind a stub. `app/my-qr.tsx` renders the versioned payload (`{ v: 1, athleteId, alias }`, `constants/profile.ts`) with `react-native-qrcode-svg` (pure JS/SVG, no dev build needed — same reasoning that dropped B5). Deliberately **high-contrast, inverted from the app's dark theme** (white background, black modules): camera QR readers are far more reliable with dark-on-light. **Decided this session:** since the real local profile is B19 (and B19 touches B17's storage layer, neither built yet), `STUB_PROFILE` is a **fixed, non-persisted stub** — there is no way to change the alias until B19 replaces it outright. Reached via a small "MY QR" button added to `app/index.tsx`'s header (not the redesigned hub, which is B21); Settings doesn't exist yet either, so the "also in Settings" shortcut is deferred to B25. *(B19 later replaced `STUB_PROFILE` outright and renamed that header button to "PROFILE" — left here as period-accurate history of B10 itself.)*
11. **QR scanner** — ✅ **done**, inline in `app/judge/[id].tsx` (new `'scan'` phase, before `'ready'`), not `session/setup` (doesn't exist yet, that's B14/B21). `components/judge/scan-athlete.tsx`: "SCAN QR" requests camera permission at that point (`expo-camera`'s `CameraView` + `useCameraPermissions`) and decodes with `constants/profile.ts`'s new `parseQrPayload`; "SKIP — ANONYMOUS" bypasses the camera entirely. **Blocks self-judging** by comparing the scanned `athleteId` to `STUB_PROFILE.athleteId` (still the B10 stub — there is no real judge identity until B19). The scanned alias (or "anonymous") isn't persisted anywhere (no session object exists yet, B15/B17) — it only lives in `app/judge/[id].tsx`'s local state for that screen instance, shown in `start-overlay.tsx` and `result-screen.tsx` so the scan has a visible effect. *(B19 replaced the stub comparison with a real, nullable profile id — left here as period-accurate history of B11 itself.)*
12. **Post-judging adjustment screen** — ✅ **done**. Unblocked once B15/B17/B19 landed (see those entries). `db/sessions.ts`'s `saveSession` now returns the new row's id (previously discarded) and gained `getSession` to reload one; new `db/session-adjustments.ts` (`getAdjustments`/`addAdjustment`) against the `session_adjustments` table B17 already created, enforcing the decided 3-per-session cap in app code (the schema has no `CHECK` on `seq`). New `app/session/adjust.tsx`, reached only from a new "ADJUST RESULT" button on `result-screen.tsx` (shown when `role === 'judge' && judgeId != null` — owner was the judge, with a real local profile — and fewer than 3 packages exist); leaving `judge/[id].tsx` (later split by B21 into `session/run.tsx`/`session/result.tsx`; there's no History yet, B23, to come back to either way) already closes the window without any extra plumbing, so "only from the result screen, once, right after finishing" falls out of existing navigation for free. A tapped split row sets that position's new target; a duration field (only shown when the format has one — AMRAP seconds, EMOM whole minutes, since its intervals are fixed 60 s slots; For Time/Chipper have no duration concept to adjust) sets the overall cap. **The core design question, confirmed with the user before building**: the ROADMAP's own "adjusted result" text was flagged as unvalidated — asked directly, the user chose the full literal interpretation (any split's target is editable, not a narrower "last split only" MVP) over a simpler alternative. New `components/result/adjust.ts`'s `deriveAdjustedResult(config, log, changes)` implements it: for onClock (EMOM), position *is* time (`floor(t/60000)`), so overrides apply directly per minute; for onTarget (For Time/Chipper/AMRAP), a first pass (`tagOnTargetPositions`) replays the **unmodified** config to fix each event's `(roundIdx, exIdx)` — the actual position it was assigned live — and only then are target/duration overrides applied within each position's own fixed bucket. This is deliberately **not** "patch a target and do one fresh replay": that obvious-looking shortcut *does* re-flow (events that originally finished an earlier round's tail become the next round's events under a patched target), which is exactly what "reps are not re-flowed across segments" forbids. Two interpretation calls, undocumented until now and recorded here: (1) a duration cutoff drops events by raw timestamp (`t > newDurationSeconds*1000`), consistent across all formats; (2) EMOM's "total valid reps" stays unclamped by target changes (matching the already-unclamped unadjusted scoring) — a target change there only flips *completion*, not the raw rep tally. A *raised* target that the original log never reached (or a shortened cap that un-reaches an already-met one) has no "re-flow" to fall back on either — handled with a minimal, undecorated partial read-out (not a polished partial-ForTime format), since this is the edge case, not the common path. `components/result/replay.ts`'s `Split` type gained `roundIdx`/`exIdx` fields (populated by the original, unadjusted derivation too) purely so the adjust screen can identify which position a tapped row is — the plain result screen ignores them. `result-screen.tsx` itself now derives via `deriveAdjustedResult` (a no-op pass-through to the original `deriveResult` when there are no adjustments yet) and refetches adjustments on focus, so returning from `/session/adjust` updates the score immediately.
13. **Route by WOD id** — ✅ **done**. `app/judge/[type].tsx` → `app/judge/[id].tsx`; `WodType` (`'forTime'|'amrap'|'emom'|'chipper'`) replaced everywhere by `WodId` (`'fran'|'cindy'|'everyMinute'|'filthyFifty'` — the `id` each `WodDefinition` already had since B9), with `constants/wods.ts`'s `REGISTRY` reindexed to match. `WOD_TYPES` (`components/judge/reducer.ts`) was dead code (exported, never imported) — deleted. Fixed in passing: `hooks/use-judge.ts`'s EMOM minute-derivation effect used to gate on `wodType !== 'emom'` (WOD identity); now gates on `config.advanceMode !== 'onClock'` (format), so a future non-`everyMinute` WOD built on the EMOM format would still get it.
14. **Session flow screens** — ✅ **done**. `app/session/wod.tsx` (moved wholesale from `app/index.tsx`'s old card list) picks the WOD; `app/session/setup.tsx` picks the role (**"I'll judge"** / **"I'll be judged"**), then renders `components/session/scan-person.tsx` (`ScanPerson`, generalized from B11's `ScanAthlete` — same camera flow, self-check still `scannedId === STUB_PROFILE.athleteId`, works for both directions since the owner's own id doesn't depend on role) to scan the other person's QR or skip. **Banner only for `judge` + skip**: re-checking the "Users (decided)" saved/lost table, a `judged`-role skip (anonymous judge, registered — stub — judged athlete) still **saves** ("judge unknown"), so "This session won't be saved" only triggers in the one direction that's actually lost. `app/judge/[id].tsx` lost its inline `'scan'` phase entirely — it now starts at `'ready'`, receiving `role` and `otherAlias` as route params (strings; no session context yet, that's B21) and redirecting back to `session/setup` if reached without a resolved role (e.g. a direct deep link). `start-overlay.tsx` and `result-screen.tsx` both gained a `role` prop to flip "Judging X" ↔ "Judged by X". `app/index.tsx` is now just a thin entry point ("SELECT WORKOUT" → `/session/wod`, "MY QR" → `/my-qr`) until B21 builds the real hub. Added `constants/wods.ts`'s `WOD_IDS` to deduplicate the `WodId[]` list that was copy-pasted in three places. *(B19 replaced the `scannedId === STUB_PROFILE.athleteId` self-check with a `selfId` prop read from the real profile, and renamed the index button to "PROFILE"; B21 later deleted `app/judge/[id].tsx` entirely, splitting it into `session/run.tsx`/`session/result.tsx` and moving `role`/`otherAlias` off route params into the new session context — left here as period-accurate history of B14 itself.)*
15. **Persist finished session** — ✅ **done**. Built together with B17 (strict numeric order has B15 before B17, but B15 hard-depends on it — decided via a scope conversation, see B17's entry). `app/session/setup.tsx`'s `navigateToJudge` now also sends `otherId` (dropped in B14 as then-unused); `app/judge/[id].tsx` derives `judgedAthleteId`/`judgedAlias`/`judgeId` from `role` + `otherId`/`otherAlias` (role `judge` → the scanned person is the judged athlete; role `judged` → `STUB_PROFILE` is the judged athlete) and, in a `useEffect` on `judge.finished` (ref-guarded against double-firing), calls `db/sessions.ts`'s `saveSession` — but only when `judgedAthleteId` is non-null, i.e. an anonymous judged athlete is never saved, matching the Users table exactly (confirmed both `judge`+skip → not saved, and `judged`+skip → still saved since the judged athlete, the stub owner, is always "registered"). `constants/wod-engine.ts`'s `WodConfig` gained `engineVersion` (from the `Format`'s own `version`) so it travels with the saved row. `components/result/result-screen.tsx` gained a `saved: 'own' | 'foreign' | 'none'` prop rendering the banner copy already decided in *Design: screens and routes* ("Saved in your history" / "Saved on this phone — will be delivered to X once sync exists" / "Not saved") — own vs. foreign is just `judgedAthleteId === STUB_PROFILE.athleteId`. No error UI if the save fails — only `console.error`, consistent with "no tests for now". No new screen and no History UI (B23): the row lands in SQLite with nothing yet able to list it. *(B19 replaced `STUB_PROFILE` with the real, nullable local profile; B21 later moved this saving logic out of `app/judge/[id].tsx` (deleted) into the new `session/result.tsx` — left here as period-accurate history of B15 itself.)*
16. **Remove pause/reset, add abort** — ✅ **done**. Pause and reset were already gone (Ghost restructure). Two decisions revised the original text during this session (see *Design: screens and routes* → "Judging controls"): **no new ✕ element** — the existing timer block in `judge-header.tsx` (label + time, top-left) becomes the abort control, wrapped in a `Pressable` calling a new `onAbortPress` prop; and **AMRAP/EMOM now auto-finish when the clock reaches 0**, exactly like For Time/Chipper already auto-finish on the last rep, so the "Finish" button the original draft described is no longer needed at all. `hooks/use-judge.ts` lost `awaitingFinish`/`confirmFinish` entirely: both clock-end effects now `dispatch({ type: 'FINISH' })` directly instead of waiting for a manual confirmation; `exerciseName`'s `'TIME'` branch is gone. `app/judge/[id].tsx` gained `handleAbort` (`Alert.alert('Abort session?', 'Data will be lost.', [Cancel, Abort → router.back()])`, correct since `session/setup` reaches `judge/[id]` via `router.replace`, so back lands on `session/wod`, not a stale scan screen) and a `BackHandler` effect firing the same alert on Android's hardware back button while judging is in progress. The `Pressable` that used to wrap `ExerciseName` (calling the now-gone `confirmFinish`) was removed — the exercise-name zone is non-interactive again, **closing a documented deviation** from the original Ghost spec ("only the swipe band receives gestures"). *(B21 later moved `handleAbort` and the `BackHandler` effect from `app/judge/[id].tsx` (deleted) into the new `session/run.tsx`, unchanged — left here as period-accurate history of B16 itself.)*
17. **Storage layer** — ✅ **done**, pulled forward ahead of B16 after a scope conversation: B15 hard-depends on it (not just backlog order), so the user chose to build both in the same session. `pnpm exec expo install expo-sqlite` (self-configured its own config plugin in `app.json`, same as `expo-audio`/`expo-camera` before it — no manual Android permission wiring needed). `app/_layout.tsx` wraps the `Stack` in `SQLiteProvider` (`databaseName="sliderep.db"`, `onInit`). `db/migrations.ts`'s `migrateDbIfNeeded` sets `PRAGMA foreign_keys = ON` on every open, and on a fresh DB creates schema v1 inside one `execAsync` call, then sets `PRAGMA user_version`. **Schema v1 creates every table from the Storage & persistence draft up front** (`device`, `athlete_profile`, `formats`, `exercises`, `workouts`, `sessions`, `session_adjustments`) even though only `sessions` has a consumer yet — `device`/`athlete_profile` wait for B19, `formats`/`exercises`/`workouts` for B18. **Deliberate gap found while implementing**: the drafted schema makes `sessions.wodId` a FK to `workouts.id`, but `workouts` stays empty until B18 seeds it, so enabling `foreign_keys = ON` with that FK declared would make every session insert fail. `wodId` is `TEXT NOT NULL` **without** `REFERENCES workouts(id)` for now; the constraint gets added in whichever migration B18 ships, once `workouts` is guaranteed non-empty. *(B18 closed this: schema v2 rebuilds `sessions` with the FK once `workouts` is seeded — left here as period-accurate history of B17 itself.)* `db/sessions.ts`'s `saveSession` is the only repository so far (thin, no ORM, raw `db.runAsync`/`withTransactionAsync`); ids are a short local string (timestamp + random base36), not the UUIDv7 the ROADMAP flags as an unconfirmed assumption — revisable later without a migration, since ids are opaque text.
18. **Seed built-ins by migration** — ✅ **done**. New `db/seed-builtins.ts`'s `buildBuiltinSeed(createdAt)` derives the `formats`/`exercises`/`workouts` rows straight from `constants/wods.ts` + `constants/wod-engine.ts` (the same data the app already runs on) via a new `getWodDefinition(id)` export, instead of transcribing WOD content a second time: 3 `formats` rows (deduped by `Format.id` — `forTime`, `amrap`, `emom`), 14 `exercises` rows (deduped by a local `slugify(name)` id — e.g. `"KB SWINGS"` → `kb-swings`), 4 `workouts` rows reusing the existing `WodId`s as their own id (`fran`/`cindy`/`everyMinute`/`filthyFifty` — required, since `sessions.wodId` already stores exactly those strings since B15), with `blocks` as the JSON the WOD hierarchy's conceptual draft describes (`lines: [{ exerciseId, target, repDescription? }]`, one block, `scoringBlock: 0`). **Simplification**: `formats.engineVersion` and `formats.version` both get `Format.version` — no separate "interpreter version" concept exists yet. **Closed the B17 gap in the same migration** (confirmed with the user first, since it touches a table with real test data): schema v2 (`db/migrations.ts`) seeds the three tables, then rebuilds `sessions` (SQLite has no `ALTER TABLE ADD CONSTRAINT`) to add `wodId REFERENCES workouts(id)`, copying any v1 rows across. `PRAGMA foreign_keys` has to be `OFF` for that rebuild (can't toggle mid-transaction) and back `ON` after — `migrateDbIfNeeded` was restructured so that pragma is set once at the very end instead of unconditionally at the top. `db/sessions.ts` needed no changes: `saveSession` only ever writes a `wodId` from the closed `WodId` type, which is exactly what `workouts` now contains.
19. **Local profile** — ✅ **done**. New `db/profile.ts` (`getProfile`/`createProfile`/`updateAlias`/`deleteProfile` against the single-row `athlete_profile` table B17 already created empty) + `hooks/use-profile.ts` (thin `useSQLiteContext()` wrapper, `{ profile, loaded, refresh }`, no shared context yet — same "no context until B21" pattern as everything else). `db/sessions.ts`'s local `makeId()` was exported and reused instead of duplicating it. **One combined screen**, `app/profile.tsx` (create / edit alias / delete, all in one place) — the ROADMAP's draft route map splits this into `settings.tsx` + `profile-create.tsx`, but that split is B25's "Settings + profile creation" task; following B10's precedent (My QR reachable only from a plain button, Settings integration deferred), B19 ships the simpler single screen and leaves the split as B25's call. Reached from `app/index.tsx`'s header button (renamed "MY QR" → "PROFILE"); `/my-qr` itself now reads the real profile via `useProfile()` and redirects to `/profile` if there isn't one yet. **`constants/profile.ts`'s `STUB_PROFILE` is gone** — every former reader (`app/my-qr.tsx`, `app/judge/[id].tsx` — later deleted and split by B21 — `components/session/scan-person.tsx`) now reads `useProfile()` instead, which for the first time makes the **no-profile case reachable**: a `judged`-role session on a profile-less device now correctly resolves `judgedAthleteId = null` and is never saved (previously impossible to exercise, since the stub was always present), and `ScanPerson`'s self-scan check (now a `selfId` prop instead of a hardcoded constant) simply doesn't block anything when there's no local profile to compare against. **Delete applies the decided retention rule**: `deleteProfile` is one transaction — delete this profile's sessions (by `judgedAthleteId`) and their `session_adjustments`, then the profile row itself; foreign sessions (where the owner was the judge, not the judged athlete) are untouched. The "own content" half of the rule is a documented no-op for now: nothing has ever been seeded with a real `ownerId` (every row is `origin: 'builtin'`), so there's nothing to detach yet — revisit once a WOD/Exercise editor exists. `device`/`deviceId` stays untouched (nothing reads it yet; it's reserved for future sync). **Unblocks B12** (postponed pending B19 + a real saved session — both are now in place).
20. **`android.allowBackup: false`** — ✅ **done**. `app.json`'s `expo.android` block had no `allowBackup` key at all, so Android's own default (`true`) applied; added alongside the existing `adaptiveIcon`/`predictiveBackGestureEnabled`/`package` keys, matching the already-decided text in *Storage & persistence*.
21. **Route map + hub + session context** — ✅ **done**, scoped down per its own backlog text: History/Library/Settings (B23–B25) and first-run (B22) are not built here. New `hooks/use-session.tsx` — the project's first React context (`SessionProvider` + `useSession()`), mounted by new `app/session/_layout.tsx` around a nested `Stack` with `gestureEnabled: false` (blocks the OS edge-swipe-back across the whole flow; every screen in the group already has its own explicit ✕/back-link exit, so this removes no capability — a nested Stack doesn't inherit the root's `screenOptions`, so `headerShown`/`contentStyle` are repeated here too). `app/judge/[id].tsx` is gone, split into **`session/run.tsx`** (judging mechanics only: `useJudge`, countdown/judging UI, abort) and **`session/result.tsx`** (judge-identity derivation, `saveSession`, renders `ResultScreen`) — exactly the route map's two names. The context carries what used to flow through route params + component-local state across this now-real navigation boundary: `setup` (`{ wodId, role, otherId, otherAlias }`, written by `session/setup.tsx` — `otherId`/`otherAlias` are real `string | null` now, a direct improvement over the `''`-sentinel params this replaces) and `outcome` (`{ log, startedAt, endT }`, written by `run.tsx` once judging finishes, read by `result.tsx`) and `sessionId`. No `reset()`: the provider's state lifetime is exactly the `session/` group's mount lifetime — popping all the way out to the hub unmounts it for free. Navigation stays `replace` at each step (`setup→run`, `run→result`), matching the existing `setup→judge` precedent, so back from `result` lands on `wod`, not a dead finished-judging screen. `session/adjust.tsx` (B12) needed **zero changes** — it was already fully DB-driven from a `sessionId` param, never touching route params or this context. `app/index.tsx` becomes the real (scoped-down) hub: an adaptive profile shortcut (`MY QR` if a profile exists, else `PROFILE` — the only path to profile creation, so it has to survive), a real "NEW SESSION" button, and three disabled HISTORY/LIBRARY/SETTINGS placeholder rows ("coming soon," copying `session/wod.tsx`'s existing disabled "+ NEW WORKOUT" row's styling) for the backlog items that build them later. `app/_layout.tsx`'s root `Stack` drops its `session/wod`/`session/setup`/`judge/[id]` entries entirely (no replacement `session` entry added either — matching the existing precedent that `profile`/`my-qr` were never declared there, since no per-screen options are needed at the root for a nested group).
22. **First-run prompt** — ✅ **done**. New schema v3 (`db/migrations.ts`) adds `app_state`, a single-row table (`id = 1`) for the `firstRunDone` flag — the "minimal app-state table" the Storage & persistence section flagged as a small addition. `db/app-state.ts` (`getFirstRunDone`/`setFirstRunDone`) + `hooks/use-first-run.ts`'s `useFirstRun()` wrap it, same `{ done, loaded, markDone }` shape as `use-profile.ts`. New `app/first-run.tsx`: "CREATE PROFILE" marks the flag done then `router.replace('/profile')`; "CONTINUE ANONYMOUS" marks it done then `router.back()` — both navigate so that `/profile`'s own ✕ (or a later skip) correctly lands back on the hub rather than this now-dead prompt (worked out by tracing push/replace through the stack: the hub `push`es to `/first-run`, so a `replace` from there to `/profile` leaves the hub directly underneath). `app/index.tsx` checks the flag on mount: if unset and no profile exists, push to `/first-run`; if unset but a profile *already* exists (e.g. this device was used before this flag existed — true for every device this app was tested on so far), the flag is silently backfilled instead of prompting, since there's nothing left to offer. No separate ✕ on the prompt itself — skipping means tapping "Continue anonymous"; a raw hardware-back leaves the flag unset, so it's simply asked again next launch, consistent with "it can be skipped... profile created later."
23. **History** — ✅ **done**. Schema v4 (`db/migrations.ts`) adds `sessions.judgeAlias` via a plain `ALTER TABLE ... ADD COLUMN` (no table-rebuild dance needed this time, unlike v1→v2) — found while designing the detail view: `judgedAlias` was already snapshotted, but the judge's alias never was, so a session reopened long after the live session context is gone had no honest way to show "Judged by X." Filled at save time in `session/result.tsx`, symmetric to the existing `judgeId` derivation (`setup.role === 'judge' ? profile?.alias ?? null : setup.otherAlias`). `db/sessions.ts` gained `getOwnSessions(db, athleteId)` (same row shape as `getSession`, filtered to `judgedAthleteId = athleteId` — exactly "my sessions, where I am the judged athlete") and `deleteSession(db, id)` (one transaction, cascading `session_adjustments` first, same pattern `deleteProfile` already uses). New `app/history/index.tsx`: lists own sessions (`useFocusEffect`, refetches after a delete), each row showing the WOD, a small local date formatter, and a quick **unadjusted** score via the existing `deriveResult` — a deliberate simplification; the accurate, possibly-adjusted score is what the detail screen shows. New `app/history/[id].tsx`: reuses `components/result/result-screen.tsx` with `role="judged"`/`saved="own"` (always true here, since History only ever lists own sessions) and the real `sessionId` but `canAdjust={false}` — `ResultScreen` already fetches and applies any already-approved `session_adjustments` on its own (B12), so passing the real id gets the *correct*, possibly-adjusted result for free, just with the "ADJUST RESULT" button hidden, which is exactly "no adjusting." A "DELETE SESSION" button (destructive confirmation) calls `deleteSession` then returns to the list. The hub's HISTORY placeholder row (B21) is now a real link; LIBRARY/SETTINGS stay disabled (B24/B25).
24. **Library** — ✅ **done**. All four built-ins are already fully described in `constants/wods.ts` (`WOD_IDS`, `getWodConfig`, `getWodDefinition`) — the same source `session/wod.tsx` already lists from and `start-overlay.tsx` already renders a per-exercise breakdown from (`config.exercises: { name, detail }[]`, from `wod-engine.ts`'s `summarize()`). The `formats`/`exercises`/`workouts` DB tables (seeded by B18) have **no read consumers anywhere in the app**, including here: querying them would mean re-deriving the same display data from their JSON `blocks` column, strictly more complex than reusing what the live judging screen already derives — so Library reads straight from `constants/wods.ts`, not the DB. New `app/library/index.tsx`: a WORKOUTS section (same card as `session/wod.tsx`'s picker, tap → `/library/[id]`) and an EXERCISES section below it (a deduped, alphabetized, non-interactive list of exercise names across all built-ins, collected into a `Set` — there's no exercise detail route in the route map, only WOD detail). New `app/library/[id].tsx`: mode/name/duration header, then `config.exercises` as a plain read-only list (the same per-exercise breakdown `start-overlay.tsx` already renders pre-judging, just standalone, no "START" button) — guard-redirects to `/library` on an invalid id. Pure viewing throughout: no link into `/session/*` anywhere, matching the decided "read-only library" assumption ("duplicate" makes no sense until a WOD editor exists). One small duplication closed in passing: `session/wod.tsx`'s private `WOD_DESCRIPTIONS` (the picker card's one-line description) moved into `constants/wods.ts` as a shared export, since Library's index needed the identical text — now both screens read the same constant instead of two copies that could drift. The hub's LIBRARY placeholder row (B21) is now a real link; SETTINGS stays disabled (B25). *(Fixed in the same session: `library/index.tsx`'s WORKOUTS+EXERCISES list was a plain `View`, so with 4 WOD cards plus ~14 exercise names the content overflowed with no way to scroll — wrapped in a `ScrollView`, same `list`/`listContent` split `library/[id].tsx`'s exercise list already used.)*
25. **Settings + profile creation** — ✅ **done**, the last Track B backlog item. The originally-drafted `settings`/`profile-create` split never happened: B19 already shipped `app/profile.tsx` as one combined screen (create/edit alias/delete, with the explicit delete confirmation the draft asked for) reached from the hub header's adaptive "MY QR"/"PROFILE" shortcut — B19's own entry deferred "the split" to B25 and left it as B25's call to make, and re-splitting working, already-correct behavior now would be pure churn with no behavior change. So B25's actual scope was just what hadn't been built anywhere yet: new `app/settings.tsx` with a "PROFILE" row (`useProfile()` for its sub-line, → `/profile`) — satisfying the Design section's "My QR... also in Settings" decision as a link to the same screen B19 built, not a second copy of it — and a "VERSION" row reading `expo-constants`'s `Constants.expoConfig?.version` (app.json's `"version": "1.0.0"`; first use of `expo-constants` anywhere in the app, already an installed dependency, no install step needed). The "N sessions pending delivery" counter flagged under **Assumptions (not confirmed)** above was left out — it depends on sync, which doesn't exist, and was never decided, only flagged as open. The hub's SETTINGS placeholder row (B21) is now a real link to `/settings`; with no disabled rows left, the hub's dead `.map()`-over-placeholders block and its now-unused `sectionBtnDisabled` style were deleted outright. **This closes Track B's backlog (B1–B25, B5 dropped).**

## WOD editor plan

✅ **Done** (2026-11-01, with C2d).

Goal: the owner can write any reps-scored metcon, with movements and several blocks, without code. Delivered as ordered OpenSpec changes:

1. ✅ `exercise-catalog-from-db`: the 83-exercise catalog lives in the DB.
2. ✅ `workouts-from-db`: workouts are read only from the DB.
3. ✅ `unified-engine` (C1): one incremental engine for live judging and results, with vitest goldens. Followed by ✅ `fix-amrap-partial-reps`.
4. ✅ `wod-editor` (D): create, duplicate and archive single-block FOR TIME / AMRAP / EMOM workouts, with rep descriptions and load per line. The editor comes **before** the remaining engine primitives, so every later change can be tested on a device as it lands.
5. ✅ Then four changes. Each one extends the engine **and** the editor:
   - ✅ **C2a** (`for-time-cap`): time cap on For Time / Chipper — counting-up clock labelled with the cap, end sound at the cap, "CAP · N reps", adjustable cap, TIME CAP (MIN) in the editor.
   - ✅ **C2b**, split into three changes:
     - ✅ **C2b-1** (`emom-interval-length`): EMOM intervals of 10–600 s (EVERY (SEC) + INTERVALS in the editor), "E2MOM · 8" / "EVERY 1:30 · 10", "interval left", "Interval N" splits, the adjusted duration in intervals.
     - ✅ **C2b-2** (`emom-multi-exercise-intervals`): several exercises per EMOM interval, done in order (onTarget within the interval, extras on the last), one split per exercise, an interval completed only when all are, "+ EXERCISE IN MIN n" in the editor.
     - ✅ **C2b-3** (`emom-progressive-reps`): a per-line increment added each time its interval comes round (ladders, Death by), and an optional stop at the first missed interval scored "<completed> + <reps>", recomputed by adjustments; `+/ROUND` and "STOP AT FIRST MISSED INTERVAL" in the editor.
   - ✅ **C2c** (`rest-steps`): a For Time rest between rounds (clock never stops, TIME and cap include it) and an EMOM work time per interval (Tabata), REST shown with its countdown, gestures ignored and a cue at each rest change; REST (SEC) / WORK (SEC) in the editor.
   - ✅ **C2d** (`multi-block-workouts`): workouts of several blocks in any order (buy-in / cash-out, two AMRAPs with a rest), an optional rest after each block but the last, one scoring block; "BLOCK n/N" and a cue at each block change while judging, splits grouped per block with block-local times, targets adjustable in any block and the duration only in the last; "+ BLOCK", REST AFTER (SEC) and SCORES in the editor.

### Modifiers plan

Agreed 2026-12-05. The editor separates three kinds of setting:

- **Parameter:** required, shapes the content: exercise, reps, rounds, an AMRAP's duration, EVERY, INTERVALS.
- **Modifier:** optional, changes how a block, part or line is run, scored or described. It is shown only once added, from a "+ MODIFIER" menu at each level that offers only what applies there. Today's modifiers:
  - block: TIME CAP, WORK, STOP AT FIRST MISSED INTERVAL, REST AFTER;
  - part: REST BETWEEN ROUNDS;
  - line: EACH REP, LOAD, `+/ROUND`, MAX.
- **Editing aid:** the template, "same reps every round".

Modifiers stay the optional stored fields they already were; there is no generic modifier list in the stored workout. Changes, in order:

1. `editor-modifiers` (archived 2026-12-12): the editor only. Modifier rows and menus, `components/editor/modifiers.ts` as the one catalog. No engine, stored-shape, golden or presentation change.
2. `amrap-round-rest` (done 2026-12-12): a REST BETWEEN ROUNDS modifier on AMRAP parts. As with a For Time rest, the clock never stops, so the rest uses AMRAP time.
3. `rest-window` (done 2026-12-17): a rest at a fixed clock time on a continuous block. It is a phase of the clock, and the position is kept. The block's duration is wall-clock time, and the editor shows the TOTAL.
4. `summed-score` (done 2026-12-29): SCORES becomes a checkbox per block. With two or more marked, the score is the total valid reps of those blocks. This brings back, as an option, the sum E3 dropped.

Noted for later: a per-part time cap. The AMRAP ladder is done (change `round-ladders`, 2026-12-29): `+/ROUND`, up or down, on EMOM, AMRAP and For Time lines.

### Out of scope for now

Undo last rep, tests, iOS / store release, volume buttons as rep / no-rep (B5, dropped).

## Known issues (code)

- ~~**Responsive review of every view** (raised 2026-10-30): two layouts only broke on a real phone — the judging header's round pips with 30 intervals pushed "N/total" off screen, and the EMOM editor's total ran past the right edge (both fixed in `emom-progressive-reps`). Review every screen for rows that can outgrow the width (long names, many items, large numbers, the keyboard) and make them wrap, shrink or truncate; from now on, every change's device check also covers the layout of the views it touches with long or extreme content.~~ — addressed by `responsive-review` (2026-11-06): History scrolls, the setup header keeps its exit, the rep count and scores fit, result/adjust/forms scroll, names/aliases/reps are bounded and text scaling is capped; the device review on 360 × 640, ~412 × 915 and the owner's phone is done by the owner (that change's `tasks.md`, group 7).

- ~~Tap is announced ("tap = rep" in the footer) but does not count~~ — fixed, see B2.
- ~~EMOM timing desync~~ — fixed, see B3.
- ~~EMOM double advance: a minute advances on reaching the target and every 60 s, so minutes are skipped~~ — fixed, see B3.
- ~~No final state: the timer keeps running after completion / at 00:00~~ — fixed, see B6.
- ~~Timer tap pauses and long-press resets the clock, but the gesture keeps counting reps while paused and the reset does not clear the reps~~ — fixed: pause and reset were removed with the Ghost restructure; the timer tap now opens the abort confirmation instead (see B16).
- ~~`my-qr`'s close button sat under the Android status bar and didn't receive touches, because that screen never applied safe-area insets~~ — fixed: every top-level screen now goes through `components/screen.tsx`'s `Screen` wrapper, which pads for the device's safe area. `app/+not-found.tsx` had the same gap and got fixed too; `app/index.tsx` and `app/judge/[type].tsx` already did this correctly (each with its own inline, slightly different copy) and were migrated to the shared component without changing their padding.
- ~~White flash on screen transitions (push and back) — most visible between `session/wod` and `index`~~ — fixed: `app/_layout.tsx`'s `Stack` never set a `contentStyle` background, and `GestureHandlerRootView` never set one either, so the native-stack screen container's default white showed through during the slide animation, before each screen's own dark content painted over it. Fixed by setting `contentStyle: { backgroundColor: HF.bg }` on `screenOptions` and `backgroundColor: HF.bg` on `GestureHandlerRootView`. Found by extracting frames from a screen recording and checking per-frame average luma with `ffmpeg`'s `signalstats` filter — the native frame rate (203 frames @ ~15.5 fps) caught two single-frame white spikes that 10 fps sampling missed entirely.
