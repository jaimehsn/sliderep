// Synthetic golden-log fixtures (design.md of change unified-engine, decision 7).
// Configs are built from the frozen v2 seed through the real row parser, so the
// tests run the actual built-ins without SQLite. Never edit a case's log once
// its golden is recorded — add a new case instead.
import type { LogEntry } from '@/components/judge/types';
import type { WodConfig } from '@/constants/wod-engine';
import type { AdjustmentChange } from '@/db/session-adjustments';
import { V2_EXERCISES, V2_WORKOUTS } from '@/db/seeds/v2-builtins';
import { V5_NEW_EXERCISES } from '@/db/seeds/v5-exercises';
import { LegacyStoredBlock, StoredWindowBlock, WorkoutRow, parseWorkoutRow } from '@/db/workouts';

// The whole built-in catalog (v2's 14 plus v5's), so fixtures can use any exercise.
const names = new Map([...V2_EXERCISES, ...V5_NEW_EXERCISES].map((e) => [e.id, e.name]));

export function builtin(id: string): WodConfig {
  const row = V2_WORKOUTS.find((w) => w.id === id);
  if (!row) throw new Error(`No built-in ${id}`);
  return parseWorkoutRow(row, names).config;
}

// Synthetic workouts for cases no built-in covers (change for-time-cap: the
// built-ins have no time cap; change emom-interval-length: nor an interval other
// than 60 s). Stored rows like any own workout's, parsed by the
// same row parser.
const ft = (thrusters: number, pullUps: number) => [
  { exerciseId: 'thrusters', target: thrusters },
  { exerciseId: 'pull-ups', target: pullUps },
];
export const SYNTHETIC_WORKOUTS: WorkoutRow[] = [
  {
    // 21-15-9 THRUSTERS + PULL-UPS, 10 min cap.
    id: 'franCap10',
    name: 'FRAN CAP 10',
    blocks: JSON.stringify([{ formatId: 'forTime', lines: [ft(21, 21), ft(15, 15), ft(9, 9)], rounds: 3, durationSeconds: 600 }]),
  },
  {
    // One-round chipper of 3 stations at 20 reps, 5 min cap.
    id: 'chipperCap5',
    name: 'CHIPPER CAP 5',
    blocks: JSON.stringify([{
      formatId: 'forTime',
      lines: [[
        { exerciseId: 'burpees', target: 20 },
        { exerciseId: 'air-squats', target: 20 },
        { exerciseId: 'kb-swings', target: 20 },
      ]],
      rounds: 1,
      durationSeconds: 300,
    }]),
  },
  {
    // Change emom-interval-length: 10 intervals of 90 s alternating BURPEES 10 / KB SWINGS 15.
    id: 'emom90',
    name: 'EMOM 90',
    blocks: JSON.stringify([{
      formatId: 'emom',
      lines: [[{ exerciseId: 'burpees', target: 10 }], [{ exerciseId: 'kb-swings', target: 15 }]],
      rounds: 10,
      durationSeconds: 900,
      intervalSeconds: 90,
    }]),
  },
  {
    // Change emom-interval-length: 8 intervals of 120 s (E2MOM) of the same pair.
    id: 'e2mom8',
    name: 'E2MOM 8',
    blocks: JSON.stringify([{
      formatId: 'emom',
      lines: [[{ exerciseId: 'burpees', target: 10 }], [{ exerciseId: 'kb-swings', target: 15 }]],
      rounds: 8,
      durationSeconds: 960,
      intervalSeconds: 120,
    }]),
  },
  {
    // Change emom-multi-exercise-intervals: 6 minutes, minute 1 is 5 PULL-UPS + 10
    // PUSH-UPS, minute 2 is 15 AIR SQUATS.
    id: 'emomPair',
    name: 'EMOM PAIR',
    blocks: JSON.stringify([{
      formatId: 'emom',
      lines: [
        [{ exerciseId: 'pull-ups', target: 5 }, { exerciseId: 'push-ups', target: 10 }],
        [{ exerciseId: 'air-squats', target: 15 }],
      ],
      rounds: 6,
      durationSeconds: 360,
    }]),
  },
  {
    // Change emom-progressive-reps: 6 minutes alternating BURPEES 3 (+1) and KB SWINGS 10 (+2), no stop.
    id: 'ladder',
    name: 'LADDER',
    blocks: JSON.stringify([{
      formatId: 'emom',
      lines: [[{ exerciseId: 'burpees', target: 3, increment: 1 }], [{ exerciseId: 'kb-swings', target: 10, increment: 2 }]],
      rounds: 6,
      durationSeconds: 360,
    }]),
  },
  {
    // Change emom-progressive-reps: Death by BURPEES (1, +1), at most 20 minutes, stopping at the first miss.
    id: 'deathBy',
    name: 'DEATH BY',
    blocks: JSON.stringify([{
      formatId: 'emom',
      lines: [[{ exerciseId: 'burpees', target: 1, increment: 1 }]],
      rounds: 20,
      durationSeconds: 1200,
      stopOnMiss: true,
    }]),
  },
  {
    // Change rest-steps: 3 rounds of BURPEES 5, 60 s of rest between rounds.
    id: 'rested',
    name: 'RESTED',
    blocks: JSON.stringify([{
      formatId: 'forTime',
      lines: [0, 1, 2].map(() => [{ exerciseId: 'burpees', target: 5 }]),
      rounds: 3,
      restSeconds: 60,
    }]),
  },
  {
    // Change rest-steps: the same with a 2 min cap.
    id: 'restedCapped',
    name: 'RESTED CAPPED',
    blocks: JSON.stringify([{
      formatId: 'forTime',
      lines: [0, 1, 2].map(() => [{ exerciseId: 'burpees', target: 5 }]),
      rounds: 3,
      durationSeconds: 120,
      restSeconds: 60,
    }]),
  },
  {
    // Change rest-steps: a Tabata, 8 intervals of 30 s with 20 s of work, AIR SQUATS 8.
    id: 'tabata',
    name: 'TABATA',
    blocks: JSON.stringify([{
      formatId: 'emom',
      lines: [[{ exerciseId: 'air-squats', target: 8 }]],
      rounds: 8,
      durationSeconds: 240,
      intervalSeconds: 30,
      workSeconds: 20,
    }]),
  },
  {
    // Change multi-block-workouts: For Time BURPEES 20 → scoring 5-min AMRAP of
    // PULL-UPS 5 / AIR SQUATS 15 → For Time BURPEES 20.
    id: 'buyInAmrap',
    name: 'BUY-IN AMRAP',
    scoringBlock: 1,
    blocks: JSON.stringify([
      { formatId: 'forTime', lines: [[{ exerciseId: 'burpees', target: 20 }]], rounds: 1 },
      { formatId: 'amrap', lines: [[{ exerciseId: 'pull-ups', target: 5 }, { exerciseId: 'air-squats', target: 15 }]], durationSeconds: 300 },
      { formatId: 'forTime', lines: [[{ exerciseId: 'burpees', target: 20 }]], rounds: 1 },
    ]),
  },
  {
    // Change multi-block-workouts: 4-min AMRAP of BURPEES 10, 60 s of rest, then a
    // scoring 4-min AMRAP of AIR SQUATS 15.
    id: 'twoAmraps',
    name: 'TWO AMRAPS',
    scoringBlock: 1,
    blocks: JSON.stringify([
      { formatId: 'amrap', lines: [[{ exerciseId: 'burpees', target: 10 }]], durationSeconds: 240, restAfterSeconds: 60 },
      { formatId: 'amrap', lines: [[{ exerciseId: 'air-squats', target: 15 }]], durationSeconds: 240 },
    ]),
  },
  {
    // Change multi-block-workouts: 3-min AMRAP of BURPEES 10, then a scoring 2-round
    // For Time of AIR SQUATS 10 with a 5 min cap.
    id: 'amrapThenForTime',
    name: 'AMRAP THEN FOR TIME',
    scoringBlock: 1,
    blocks: JSON.stringify([
      { formatId: 'amrap', lines: [[{ exerciseId: 'burpees', target: 10 }]], durationSeconds: 180 },
      { formatId: 'forTime', lines: [[{ exerciseId: 'air-squats', target: 10 }], [{ exerciseId: 'air-squats', target: 10 }]], rounds: 2, durationSeconds: 300 },
    ]),
  },
];

// Change shared-clock: workouts in the new stored shape (a clock + its structures),
// several parts under one clock.
const once = (exerciseId: string, target: number) => ({ kind: 'rounds', rounds: [[{ exerciseId, target }]] });
export const SHARED_CLOCK_WORKOUTS: WorkoutRow[] = [
  {
    // The owner's example 1: 12 min cap; 15 RING MUSCLE-UPS, 5 rounds of 1 LEGLESS
    // ROPE CLIMBS + 3 FRONT SQUATS, 15 RING MUSCLE-UPS (50 reps).
    id: 'example1',
    name: 'EXAMPLE 1',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 720 },
      structures: [
        once('ring-muscle-ups', 15),
        { kind: 'rounds', rounds: [0, 1, 2, 3, 4].map(() => [{ exerciseId: 'legless-rope-climbs', target: 1 }, { exerciseId: 'front-squats', target: 3 }]) },
        once('ring-muscle-ups', 15),
      ],
    }]),
  },
  {
    // 12 minutes: 50 ROW, then an AMRAP of 5 PULL-UPS, 10 PUSH-UPS, 15 AIR SQUATS in the time left.
    id: 'rowThenAmrap',
    name: 'ROW THEN AMRAP',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 720 },
      structures: [
        once('row', 50),
        { kind: 'cycle', lines: [{ exerciseId: 'pull-ups', target: 5 }, { exerciseId: 'push-ups', target: 10 }, { exerciseId: 'air-squats', target: 15 }] },
      ],
    }]),
  },
  {
    // No cap: 10 BURPEES, then 3 rounds of 5 THRUSTERS with 30 s of rest between them
    // (none between the parts).
    id: 'restedParts',
    name: 'RESTED PARTS',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous' },
      structures: [
        once('burpees', 10),
        { kind: 'rounds', rounds: [0, 1, 2].map(() => [{ exerciseId: 'thrusters', target: 5 }]), restSeconds: 30 },
      ],
    }]),
  },
];

/** A legacy stored block in the window shape (change shared-clock): how the editor now saves the same block. */
export function asWindowBlock(b: LegacyStoredBlock): StoredWindowBlock {
  const after = b.restAfterSeconds != null ? { restAfterSeconds: b.restAfterSeconds } : {};
  if (b.formatId === 'emom') {
    return {
      clock: {
        kind: 'intervals',
        everySeconds: b.intervalSeconds ?? 60,
        count: b.rounds ?? 0,
        ...(b.workSeconds != null ? { workSeconds: b.workSeconds } : {}),
        ...(b.stopOnMiss ? { stopOnMiss: true } : {}),
      },
      intervals: b.lines,
      ...after,
    };
  }
  const clock = { kind: 'continuous' as const, ...(b.durationSeconds ? { limitSeconds: b.durationSeconds } : {}) };
  if (b.formatId === 'amrap') return { clock, structures: [{ kind: 'cycle', lines: b.lines[0] }], ...after };
  return { clock, structures: [{ kind: 'rounds', rounds: b.lines, ...(b.restSeconds != null ? { restSeconds: b.restSeconds } : {}) }], ...after };
}

/** A golden case's workout: a built-in by id, or one of `SYNTHETIC_WORKOUTS` / `SHARED_CLOCK_WORKOUTS` / `MAX_LINE_WORKOUTS` / `MAX_DISTANCE_WORKOUTS` / `AMRAP_REST_WORKOUTS` / `REST_WINDOW_WORKOUTS` / `SUMMED_WORKOUTS` / `LADDER_WORKOUTS`. */
export function workout(id: string): WodConfig {
  const row = [...SYNTHETIC_WORKOUTS, ...SHARED_CLOCK_WORKOUTS, ...MAX_LINE_WORKOUTS, ...MAX_DISTANCE_WORKOUTS, ...AMRAP_REST_WORKOUTS, ...REST_WINDOW_WORKOUTS, ...SUMMED_WORKOUTS, ...LADDER_WORKOUTS].find((w) => w.id === id);
  return row ? parseWorkoutRow(row, names).config : builtin(id);
}

type Kind = 'rep' | 'noRep';

/** `count` events of one kind, the first at `from` ms, then every `gap` ms. */
function run(from: number, count: number, gap: number, kind: Kind = 'rep'): { t: number; kind: Kind }[] {
  return Array.from({ length: count }, (_, i) => ({ t: from + i * gap, kind }));
}

function toLog(events: { t: number; kind: Kind }[]): LogEntry[] {
  return events.map((e, i) => ({ id: i, ok: e.kind === 'rep', t: e.t }));
}

/** One valid rep every `gap` ms, plus a no-rep right after every `every`-th rep. */
function withNoReps(from: number, count: number, gap: number, every: number) {
  return run(from, count, gap).flatMap((e, i) =>
    (i + 1) % every === 0 ? [e, { t: e.t + gap / 2, kind: 'noRep' as Kind }] : [e],
  );
}

/** EMOM: `reps[m]` valid reps in minute m, starting 1 s into the minute, 2 s apart. */
function perMinute(reps: number[]) {
  return reps.flatMap((n, m) => run(m * 60000 + 1000, n, 2000));
}

/** EMOM of `intervalMs` intervals: `reps[i]` valid reps in interval i, starting 1 s in, 2 s apart. */
function perInterval(intervalMs: number, reps: number[]) {
  return reps.flatMap((n, i) => run(i * intervalMs + 1000, n, 2000));
}

/**
 * Change no-rep-review: events in time order where `accept` marks a no-rep the judge
 * accepts — the log records it as a no-rep, and the case's changes accept its index.
 */
function reviewed(events: { t: number; kind: Kind | 'accept' }[]): { log: LogEntry[]; changes: AdjustmentChange[] } {
  const sorted = [...events].sort((a, b) => a.t - b.t);
  return {
    log: toLog(sorted.map((e) => ({ t: e.t, kind: e.kind === 'accept' ? 'noRep' : e.kind }))),
    changes: sorted.flatMap((e, i) => (e.kind === 'accept' ? [{ type: 'acceptNoRep' as const, eventIdx: i }] : [])),
  };
}

const accept = (t: number) => ({ t, kind: 'accept' as const });
const noRep = (t: number) => ({ t, kind: 'noRep' as Kind });

export type GoldenCase = {
  name: string;
  /** A built-in id, or a `SYNTHETIC_WORKOUTS` id. */
  wodId: string;
  log: LogEntry[];
  changes?: AdjustmentChange[];
};

const FRAN_REPS = 90; // 21+21+15+15+9+9
const FILTHY_REPS = 500;
const EMOM_TARGETS = [10, 15, 10, 15, 10, 15, 10, 15, 10, 15];
const DEATH_BY_12 = Array.from({ length: 12 }, (_, m) => m + 1); // 1, 2, … 12
const RESTED_ROUNDS = [...run(2000, 5, 2000), ...run(72000, 5, 2000), ...run(142000, 5, 2000)];
const TABATA_8 = [8, 8, 8, 8, 8, 8, 8, 8];
const BUY_IN_RUN = [...run(2000, 20, 2000), ...run(42000, 90, 3000), ...run(342000, 20, 2000)];
const TABATA_REST_REPS = [{ t: 25000, kind: 'rep' as Kind }, { t: 52000, kind: 'rep' as Kind }];

export const CASES: GoldenCase[] = [
  // FRAN (For Time, 3 rounds)
  { name: 'fran-complete', wodId: 'fran', log: toLog(run(2000, FRAN_REPS, 2000)) },
  { name: 'fran-mid-round', wodId: 'fran', log: toLog(run(2000, 30, 2000)) },
  { name: 'fran-no-reps', wodId: 'fran', log: toLog(withNoReps(2000, FRAN_REPS, 2000, 5)) },
  { name: 'fran-reps-after-last', wodId: 'fran', log: toLog(run(2000, FRAN_REPS + 3, 2000)) },
  { name: 'fran-empty', wodId: 'fran', log: [] },
  { name: 'fran-unsorted', wodId: 'fran', log: toLog(run(2000, 30, 2000).reverse()) },

  // FILTHY FIFTY (For Time, 1 round of 10 stations)
  { name: 'filthy-complete', wodId: 'filthyFifty', log: toLog(run(1000, FILTHY_REPS, 1000)) },
  { name: 'filthy-mid-station', wodId: 'filthyFifty', log: toLog(run(1000, 137, 1000)) },

  // CINDY (12-min AMRAP of 5/10/15)
  { name: 'cindy-partial-round', wodId: 'cindy', log: toLog(run(3000, 239, 3000)) },
  { name: 'cindy-reps-after-12min', wodId: 'cindy', log: toLog(run(3000, 243, 3000)) },
  { name: 'cindy-no-reps', wodId: 'cindy', log: toLog(withNoReps(3000, 200, 3000, 7)) },
  { name: 'cindy-empty', wodId: 'cindy', log: [] },
  // Change fix-amrap-partial-reps: "+ N" is the whole unfinished round (CINDY rounds are 30 reps).
  { name: 'cindy-two-lines-into-round', wodId: 'cindy', log: toLog(run(3000, 195, 3000)) },
  { name: 'cindy-round-just-finished', wodId: 'cindy', log: toLog(run(3000, 180, 3000)) },

  // EVERY MINUTE (10-min EMOM alternating 10 burpees / 15 KB swings)
  { name: 'emom-all-completed', wodId: 'everyMinute', log: toLog(perMinute(EMOM_TARGETS)) },
  { name: 'emom-missed-minutes', wodId: 'everyMinute', log: toLog(perMinute([10, 6, 10, 0, 8, 15, 10, 15, 3, 15])) },
  { name: 'emom-extra-reps', wodId: 'everyMinute', log: toLog(perMinute([12, 15, 14, 15, 10, 17, 10, 15, 10, 15])) },
  {
    name: 'emom-reps-at-or-after-10min',
    wodId: 'everyMinute',
    log: toLog([...perMinute(EMOM_TARGETS), { t: 600000, kind: 'rep' }, { t: 605000, kind: 'rep' }]),
  },
  {
    name: 'emom-no-reps',
    wodId: 'everyMinute',
    log: toLog([...perMinute([10, 15, 10]), ...run(30500, 4, 1000, 'noRep')].sort((a, b) => a.t - b.t)),
  },
  {
    // Named before change no-rep-review, which retired its target/duration change: only its result stays pinned.
    name: 'emom-adjusted-target',
    wodId: 'everyMinute',
    log: toLog(perMinute([10, 12, 10, 15, 10, 15, 10, 15, 10, 15])),
  },
  { name: 'emom-empty', wodId: 'everyMinute', log: [] },

  // Change for-time-cap: synthetic capped workouts (FRAN CAP 10 is 90 reps, the
  // chipper 60). A rep at the cap or later doesn't count.
  { name: 'fran-cap-finished-under', wodId: 'franCap10', log: toLog(run(2000, FRAN_REPS, 2000)) },
  // Round 1 (42 reps) and 9 THRUSTERS of round 2: the spec's CAP · 51 reps.
  { name: 'fran-cap-mid-position', wodId: 'franCap10', log: toLog(run(5000, 51, 10000)) },
  {
    name: 'fran-cap-rep-at-cap',
    wodId: 'franCap10',
    log: toLog([...run(5000, 51, 10000), { t: 600000, kind: 'rep' }, { t: 600500, kind: 'rep' }]),
  },
  {
    // Named before change no-rep-review, which retired its target/duration change: only its result stays pinned.
    name: 'fran-cap-adjusted-shorter',
    wodId: 'franCap10',
    log: toLog(run(6000, FRAN_REPS, 6000)),
  },
  { name: 'chipper-cap-finished-under', wodId: 'chipperCap5', log: toLog(run(1000, 60, 4000)) },
  { name: 'chipper-cap-mid-station', wodId: 'chipperCap5', log: toLog(run(3000, 47, 5000)) },

  // Change emom-interval-length: synthetic EMOMs of 10 × 90 s and 8 × 120 s
  // (BURPEES 10 / KB SWINGS 15 alternating).
  { name: 'emom90-all-completed', wodId: 'emom90', log: toLog(perInterval(90000, EMOM_TARGETS)) },
  {
    // Interval 2 gets 6 reps plus one 0.5 s after the 90 s boundary, before its own run.
    name: 'emom90-missed-intervals',
    wodId: 'emom90',
    log: toLog([...perInterval(90000, [10, 6, 10, 0, 8, 15, 10, 15, 3, 15]), { t: 90500, kind: 'rep' as Kind }].sort((a, b) => a.t - b.t)),
  },
  {
    name: 'emom90-reps-at-or-after-end',
    wodId: 'emom90',
    log: toLog([...perInterval(90000, EMOM_TARGETS), { t: 900000, kind: 'rep' }, { t: 905000, kind: 'rep' }]),
  },
  { name: 'e2mom8-all-completed', wodId: 'e2mom8', log: toLog(perInterval(120000, EMOM_TARGETS.slice(0, 8))) },
  { name: 'e2mom8-missed-intervals', wodId: 'e2mom8', log: toLog(perInterval(120000, [10, 15, 4, 15, 10, 0, 10, 12])) },

  // Change emom-multi-exercise-intervals: EMOM PAIR, 6 minutes alternating
  // 5 PULL-UPS + 10 PUSH-UPS (15 reps) and 15 AIR SQUATS.
  { name: 'pair-all-completed', wodId: 'emomPair', log: toLog(perMinute([15, 15, 15, 15, 15, 15])) },
  // Minute 1: 5 PULL-UPS and 7 PUSH-UPS; minute 3: 3 PULL-UPS only.
  { name: 'pair-second-unfinished', wodId: 'emomPair', log: toLog(perMinute([12, 15, 3, 15, 15, 0])) },
  // Extra reps after the last exercise stay on it (minute 1: PUSH-UPS 12, minute 4: AIR SQUATS 18).
  { name: 'pair-extra-reps', wodId: 'emomPair', log: toLog(perMinute([17, 15, 15, 18, 15, 15])) },
  {
    // Named before change no-rep-review, which retired its target/duration change: only its result stays pinned.
    name: 'pair-adjusted-target-second-down',
    wodId: 'emomPair',
    log: toLog(perMinute([12, 15, 15, 15, 15, 15])),
  },
  {
    // Named before change no-rep-review, which retired its target/duration change: only its result stays pinned.
    // 8 reps after the end (at or after 6:00), which don't count.
    name: 'pair-adjusted-duration-raised',
    wodId: 'emomPair',
    log: toLog([...perMinute([15, 15, 15, 15, 15, 15]), ...run(361000, 8, 2000)]),
  },

  // Change emom-progressive-reps: LADDER (3 +1 / 10 +2, no stop) and DEATH BY
  // (BURPEES 1 +1, 20 minutes at most, stopping at the first miss).
  { name: 'ladder-all-completed', wodId: 'ladder', log: toLog(perMinute([3, 10, 4, 12, 5, 14])) },
  { name: 'ladder-missed-minute', wodId: 'ladder', log: toLog(perMinute([3, 10, 2, 12, 5, 14])) },
  // Minutes 1–12 completed, minute 13 ends with 9 of 13.
  { name: 'deathby-stopped-13', wodId: 'deathBy', log: toLog(perMinute([...DEATH_BY_12, 9])) },
  { name: 'deathby-all-completed', wodId: 'deathBy', log: toLog(perMinute(Array.from({ length: 20 }, (_, m) => m + 1))) },
  { name: 'deathby-empty', wodId: 'deathBy', log: [] },
  {
    name: 'deathby-rep-after-stop',
    wodId: 'deathBy',
    log: toLog([...perMinute([...DEATH_BY_12, 9]), { t: 790000, kind: 'rep' }]),
  },

  // Change rest-steps: RESTED (3 × BURPEES 5, 60 s rest), RESTED CAPPED (the same,
  // 2 min cap) and TABATA (8 × 30 s, 20 s of work, AIR SQUATS 8). Each round starts
  // 2 s after the previous rest ends: round 1 ends at 10 s, round 2 runs 72–80 s,
  // round 3 runs 142–150 s.
  { name: 'rested-completed', wodId: 'rested', log: toLog(RESTED_ROUNDS) },
  {
    // A crafted rep inside round 1's rest (live never records one): not counted.
    name: 'rested-rep-in-rest',
    wodId: 'rested',
    log: toLog([...RESTED_ROUNDS, { t: 40000, kind: 'rep' as Kind }].sort((a, b) => a.t - b.t)),
  },
  // Round 2 ends at 80 s; its rest runs past the 120 s cap: CAP · 10 reps.
  { name: 'rested-capped-in-rest', wodId: 'restedCapped', log: toLog(RESTED_ROUNDS.slice(0, 10)) },
  { name: 'tabata-all-completed', wodId: 'tabata', log: toLog(perInterval(30000, TABATA_8)) },
  {
    // Crafted reps in the rests of intervals 1 and 2: not counted.
    name: 'tabata-reps-in-rest',
    wodId: 'tabata',
    log: toLog([...perInterval(30000, TABATA_8), ...TABATA_REST_REPS].sort((a, b) => a.t - b.t)),
  },

  // Change multi-block-workouts. BUY-IN AMRAP: the buy-in runs 2–40 s (ends at 40 s),
  // the AMRAP 40–340 s (90 reps from 42 s, 4 + 10), the cash-out from 342 s (ends at
  // 380 s, 00:40 on its own clock).
  { name: 'buyin-complete', wodId: 'buyInAmrap', log: toLog(BUY_IN_RUN) },
  {
    // TWO AMRAPS: 70 reps in block 1 (7 + 0), a rep in the 240–300 s rest (not
    // counted), 50 reps in block 2 from 303 s (3 + 5).
    name: 'two-amraps-rep-in-rest',
    wodId: 'twoAmraps',
    log: toLog([...run(3000, 70, 3000), { t: 270000, kind: 'rep' as Kind }, ...run(303000, 50, 3000)]),
  },
  // AMRAP THEN FOR TIME: 40 reps in the 3-min AMRAP (4 + 0), then the capped For
  // Time from 180 s: 20 reps finish it (00:40), 15 reach the cap (CAP · 15 reps).
  { name: 'amrap-then-for-time-complete', wodId: 'amrapThenForTime', log: toLog([...run(3000, 40, 3000), ...run(182000, 20, 2000)]) },
  { name: 'amrap-then-for-time-capped', wodId: 'amrapThenForTime', log: toLog([...run(3000, 40, 3000), ...run(182000, 15, 2000)]) },

  // Change no-rep-review: accepted no-reps (design.md decision 1). FRAN's last
  // position: 81 reps to 2:42, then PULL-UPS 7 to 4:40, a no-rep at 4:43, the 8th at
  // 4:46 and the 9th at 4:49 — accepted, it completes at 4:46 and 4:49 is surplus.
  {
    name: 'review-fran-last-position',
    wodId: 'fran',
    ...reviewed([...run(2000, 81, 2000), ...run(268000, 7, 2000), accept(283000), ...run(286000, 2, 3000)]),
  },
  // Round 1 THRUSTERS: a no-rep at 3 s, then 21 reps 4–44 s; accepted, they complete
  // at 42 s and every later event moves 2 s earlier: 03:02 becomes 03:00.
  { name: 'review-fran-round-1', wodId: 'fran', ...reviewed([accept(3000), ...run(4000, 21, 2000), ...run(46000, 69, 2000)]) },
  // Round 1 THRUSTERS: a no-rep at 30 s among 20 reps to 41 s, a no-rep at 42 s, the
  // 21st at 44 s; accepting the first makes the 42 s no-rep and the 44 s rep surplus,
  // 3 s back: 03:02 becomes 02:59.
  {
    name: 'review-fran-later-no-rep-surplus',
    wodId: 'fran',
    ...reviewed([...run(2000, 14, 2000), accept(30000), ...run(32000, 5, 2000), { t: 41000, kind: 'rep' }, noRep(42000), { t: 44000, kind: 'rep' }, ...run(46000, 69, 2000)]),
  },
  // FRAN CAP 10: 81 reps to 8:02, PULL-UPS 8 to 9:20, a no-rep at 9:47, the cap:
  // CAP · 89 reps; accepted, the last position completes: TIME 09:47.
  { name: 'review-fran-cap-completes', wodId: 'franCap10', ...reviewed([...run(2000, 81, 6000), ...run(490000, 8, 10000), accept(587000)]) },
  // A no-rep at 2 s, then 51 reps from 5 s every 10 s to the cap: the THRUSTERS'
  // 21st rep becomes surplus, the 52nd valid rep takes its place: still CAP · 51 reps.
  { name: 'review-fran-cap-completed-position', wodId: 'franCap10', ...reviewed([accept(2000), ...run(5000, 51, 10000)]) },
  // RESTED: a no-rep at 1 s before round 1's 5 reps; accepted, round 1 ends at 8 s,
  // its rest 2 s earlier, and the TIME 02:30 becomes 02:28.
  { name: 'review-rested-across-rest', wodId: 'rested', ...reviewed([accept(1000), ...RESTED_ROUNDS]) },
  // CINDY 14 + 7 (427 reps every 1.5 s): a no-rep at 0.7 s in round 1's PULL-UPS,
  // a completed position — still 14 + 7.
  { name: 'review-cindy-completed-position', wodId: 'cindy', ...reviewed([accept(700), ...run(1500, 427, 1500)]) },
  // The same, with the no-rep at 10:45 among the unfinished round's PUSH-UPS (2/10): 14 + 8.
  { name: 'review-cindy-unfinished-round', wodId: 'cindy', ...reviewed([...run(1500, 427, 1500), accept(645000)]) },
  // EVERY MINUTE: 9 BURPEES and a no-rep in minute 1, then the targets: 9/10 · 124
  // reps; accepted, 10/10 · 125 reps.
  { name: 'review-emom-missed-minute', wodId: 'everyMinute', ...reviewed([...perMinute([9, ...EMOM_TARGETS.slice(1)]), accept(30000)]) },
  // Every target met, and a no-rep in minute 1 after its 10 BURPEES: 10/10 · 126 reps.
  { name: 'review-emom-beyond-target', wodId: 'everyMinute', ...reviewed([...perMinute(EMOM_TARGETS), accept(30000)]) },
  // EMOM PAIR minute 1: 4 PULL-UPS, a no-rep, a 5th PULL-UP and 10 PUSH-UPS; accepted,
  // the 5th PULL-UP is surplus and PUSH-UPS keeps its 10.
  {
    name: 'review-pair-first-line',
    wodId: 'emomPair',
    ...reviewed([...run(1000, 4, 2000), accept(8000), { t: 9000, kind: 'rep' }, ...run(11000, 10, 2000), ...perMinute([0, 15, 15, 15, 15, 15])]),
  },
  // DEATH BY: 12 minutes completed, 12 reps and a no-rep in minute 13 (12 + 12);
  // accepted, minute 13 is completed and it stops at the empty minute 14: 13 + 0.
  { name: 'review-deathby-missed-minute', wodId: 'deathBy', ...reviewed([...perMinute([...DEATH_BY_12, 12]), accept(750000)]) },
  // BUY-IN AMRAP: a no-rep at 1 s in the buy-in; accepted, the buy-in's TIME is 00:38
  // instead of 00:40, the AMRAP block (the score) and the cash-out unchanged.
  { name: 'review-buyin-no-rep', wodId: 'buyInAmrap', ...reviewed([accept(1000), ...BUY_IN_RUN]) },
];

// Change shared-clock: cases on SHARED_CLOCK_WORKOUTS, enabled once the engine runs them.
// EXAMPLE 1: 50 reps every 4 s from 2 s; the buy-in ends at 58 s, the last rep at 3:18.
const EXAMPLE1_RUN = run(2000, 50, 4000);
// ROW THEN AMRAP: 50 row reps every 2 s from 1 s (to 99 s), then 187 AMRAP reps every
// 3 s from 101 s (to 10:59): 6 rounds of 30 and 5 PULL-UPS + 2 PUSH-UPS, 6 + 7.
const ROW_THEN_AMRAP_RUN = [...run(1000, 50, 2000), ...run(101000, 187, 3000)];
export const SHARED_CLOCK_CASES: GoldenCase[] = [
  { name: 'example1-complete', wodId: 'example1', log: toLog(EXAMPLE1_RUN) },
  // 30 reps every 20 s from 5 s: the buy-in, 3 rounds and LEGLESS ROPE CLIMBS 1 +
  // FRONT SQUATS 2 of round 4, then the cap: CAP · 30 reps.
  { name: 'example1-capped-in-rounds', wodId: 'example1', log: toLog(run(5000, 30, 20000)) },
  { name: 'rowthenamrap-reached', wodId: 'rowThenAmrap', log: toLog(ROW_THEN_AMRAP_RUN) },
  // 38 row reps every 10 s from 5 s, then 12:00: CAP · 38 reps.
  { name: 'rowthenamrap-not-reached', wodId: 'rowThenAmrap', log: toLog(run(5000, 38, 10000)) },
  // BURPEES 1–10 s, THRUSTERS 12–20 s (no rest after the buy-in), rest to 50 s,
  // 52–60 s, rest to 90 s, 92–100 s: TIME 01:40.
  {
    name: 'restedparts-complete',
    wodId: 'restedParts',
    log: toLog([...run(1000, 10, 1000), ...run(12000, 5, 2000), ...run(52000, 5, 2000), ...run(92000, 5, 2000)]),
  },
  // A no-rep at 1 s in the buy-in; accepted, the buy-in ends at 54 s and every later
  // event moves 4 s earlier, across parts: 03:18 becomes 03:14.
  { name: 'review-example1-buyin-no-rep', wodId: 'example1', ...reviewed([accept(1000), ...EXAMPLE1_RUN]) },
  // A no-rep at 0.5 s in the row; accepted, the row's 50th rep is surplus and nothing
  // moves in a block ending in an AMRAP part: still 6 + 7.
  { name: 'review-rowthenamrap-row-no-rep', wodId: 'rowThenAmrap', ...reviewed([accept(500), ...ROW_THEN_AMRAP_RUN]) },
];

// Change max-lines: EMOM blocks whose intervals end in a MAX line (no target,
// counts every rep of its work time), in the window stored shape.
const maxLine = (exerciseId: string, extra: object = {}) => ({ exerciseId, max: true, ...extra });
export const MAX_LINE_WORKOUTS: WorkoutRow[] = [
  {
    // The owner's example 2 (the box's "AMRAP"): every 3:00 × 5, 2:00 of work; 200 m
    // ROW, 8 BURPEES, then max POWER SNATCHES. Scored by the POWER SNATCHES total.
    id: 'boxAmrap',
    name: 'BOX AMRAP',
    blocks: JSON.stringify([{
      clock: { kind: 'intervals', everySeconds: 180, count: 5, workSeconds: 120 },
      intervals: [[
        { exerciseId: 'row', target: 1, repDescription: { amount: 200, unit: 'm' } },
        { exerciseId: 'burpees', target: 8 },
        maxLine('power-snatches', { load: '60/40 kg' }),
      ]],
    }]),
  },
  {
    // Every minute × 6, alternating max POWER SNATCHES and 5 BURPEES then max WALL BALL.
    id: 'alternatingMax',
    name: 'ALTERNATING MAX',
    blocks: JSON.stringify([{
      clock: { kind: 'intervals', everySeconds: 60, count: 6 },
      intervals: [[maxLine('power-snatches')], [{ exerciseId: 'burpees', target: 5 }, maxLine('wall-ball')]],
    }]),
  },
  {
    // Every minute × 10, stopping at the first missed minute: 8 BURPEES then max POWER SNATCHES.
    id: 'stoppingMax',
    name: 'STOPPING MAX',
    blocks: JSON.stringify([{
      clock: { kind: 'intervals', everySeconds: 60, count: 10, stopOnMiss: true },
      intervals: [[{ exerciseId: 'burpees', target: 8 }, maxLine('power-snatches')]],
    }]),
  },
];

/**
 * BOX AMRAP interval `i` (3:00 each): the ROW rep at 5 s, `burpees` BURPEES every 2 s
 * from 40 s, then `max` POWER SNATCHES every 4 s from 60 s (all within 2:00 of work).
 */
function boxInterval(i: number, burpees: number, max: number) {
  const start = i * 180000;
  return [{ t: start + 5000, kind: 'rep' as Kind }, ...run(start + 40000, burpees, 2000), ...run(start + 60000, max, 4000)];
}
// 11, 10, 9, 12 and 8 POWER SNATCHES: 50 reps.
const BOX_ALL = [11, 10, 9, 12, 8].flatMap((max, i) => boxInterval(i, 8, max));
// Interval 4 stops at 6 BURPEES, so its POWER SNATCHES are never reached: 11 + 10 + 9 + 0 + 8 = 38.
const BOX_MISSED = [11, 10, 9, 0, 8].flatMap((max, i) => boxInterval(i, i === 3 ? 6 : 8, max));

export const MAX_LINE_CASES: GoldenCase[] = [
  { name: 'boxamrap-all-reached', wodId: 'boxAmrap', log: toLog(BOX_ALL) },
  { name: 'boxamrap-buyin-missed', wodId: 'boxAmrap', log: toLog(BOX_MISSED) },
  // Minutes 1, 3, 5: 7, 6, 5 POWER SNATCHES from 1 s; minutes 2, 4, 6: 5 BURPEES then
  // 8, 7, 6 WALL BALL, every 2 s from 1 s: 39 reps.
  {
    name: 'alternatingmax',
    wodId: 'alternatingMax',
    log: toLog([[7], [5, 8], [6], [5, 7], [5], [5, 6]].flatMap((reps, m) => run(m * 60000 + 1000, reps.reduce((a, b) => a + b, 0), 2000))),
  },
  // Minutes 1 and 2: 8 BURPEES then 12 and 10 POWER SNATCHES; minute 3 stops at 6
  // BURPEES: complete at 3:00 on minute 3, 22 reps.
  {
    name: 'stoppingmax-stops',
    wodId: 'stoppingMax',
    log: toLog([...run(1000, 20, 2000), ...run(61000, 18, 2000), ...run(121000, 6, 2000)]),
  },
  // A no-rep on interval 1's POWER SNATCHES, after its 11 reps; accepted, 51 reps.
  { name: 'review-boxamrap-max-no-rep', wodId: 'boxAmrap', ...reviewed([...BOX_ALL, accept(101000)]) },
  // Interval 4 judged at 7 BURPEES and a no-rep, with no POWER SNATCHES after; accepted,
  // interval 4 is completed and the total stays 38.
  {
    name: 'review-boxamrap-buyin-no-rep',
    wodId: 'boxAmrap',
    ...reviewed([...[11, 10, 9, 0, 8].flatMap((max, i) => boxInterval(i, i === 3 ? 7 : 8, max)), accept(594000)]),
  },
];

// Change max-distance: MAX lines whose rep description is their segment (each valid
// rep is one segment completed), in the window stored shape.
const metres = (amount: number) => ({ repDescription: { amount, unit: 'm' } });
export const MAX_DISTANCE_WORKOUTS: WorkoutRow[] = [
  {
    // The owner's example 3: a 15-minute rotating EMOM of 16 STEP-UPS, a 200 m RUN
    // and max HANDSTAND WALK in 5 m segments. Scored in metres.
    id: 'example3',
    name: 'EXAMPLE 3',
    blocks: JSON.stringify([{
      clock: { kind: 'intervals', everySeconds: 60, count: 15 },
      intervals: [
        [{ exerciseId: 'step-ups', target: 16, load: '2×22.5 kg' }],
        [{ exerciseId: 'run', target: 1, ...metres(200) }],
        [maxLine('handstand-walk', metres(5))],
      ],
    }]),
  },
  {
    // Every minute × 4, alternating max HANDSTAND WALK in 5 m segments and max POWER SNATCHES.
    id: 'mixedUnits',
    name: 'MIXED UNITS',
    blocks: JSON.stringify([{
      clock: { kind: 'intervals', everySeconds: 60, count: 4 },
      intervals: [[maxLine('handstand-walk', metres(5))], [maxLine('power-snatches')]],
    }]),
  },
  {
    // Every minute × 2: max HANDSTAND WALK in 5 m segments, then max SLED PUSH in 10 m ones.
    id: 'twoSegments',
    name: 'TWO SEGMENTS',
    blocks: JSON.stringify([{
      clock: { kind: 'intervals', everySeconds: 60, count: 2 },
      intervals: [[maxLine('handstand-walk', metres(5))], [maxLine('sled-push', metres(10))]],
    }]),
  },
];

/**
 * EXAMPLE 3 by rotation `r` (3 minutes each): 16 STEP-UPS every 2 s from 1 s, the RUN
 * rep at 40 s, then `walk` HANDSTAND WALK segments every 4 s from 1 s.
 */
function example3Rotation(r: number, walk: number) {
  const start = r * 180000;
  return [...run(start + 1000, 16, 2000), { t: start + 100000, kind: 'rep' as Kind }, ...run(start + 121000, walk, 4000)];
}
// 12, 10, 9, 11 and 8 segments of 5 m: 250 m.
const EXAMPLE3_RUN = [12, 10, 9, 11, 8].flatMap((walk, r) => example3Rotation(r, walk));

export const MAX_DISTANCE_CASES: GoldenCase[] = [
  { name: 'example3-metres', wodId: 'example3', log: toLog(EXAMPLE3_RUN) },
  // Minutes 1 and 3: 7 and 5 HANDSTAND WALK segments; minutes 2 and 4: 20 and 18 POWER
  // SNATCHES, every 2 s from 1 s: 60 m · 38 reps.
  { name: 'mixedunits', wodId: 'mixedUnits', log: toLog(perInterval(60000, [7, 20, 5, 18])) },
  // 4 HANDSTAND WALK segments (20 m) and 3 SLED PUSH segments (30 m): 50 m.
  { name: 'twosegments', wodId: 'twoSegments', log: toLog(perInterval(60000, [4, 3])) },
  // A no-rep on minute 3's HANDSTAND WALK, after its 12 segments; accepted, 65 m there and 255 m in all.
  { name: 'review-example3-segment-no-rep', wodId: 'example3', ...reviewed([...EXAMPLE3_RUN, accept(170000)]) },
];

// Change amrap-round-rest: AMRAPs with a rest after each round, in the window stored shape.
const CINDY_LINES = [{ exerciseId: 'pull-ups', target: 5 }, { exerciseId: 'push-ups', target: 10 }, { exerciseId: 'air-squats', target: 15 }];
export const AMRAP_REST_WORKOUTS: WorkoutRow[] = [
  {
    // A 12-min AMRAP of 5 PULL-UPS, 10 PUSH-UPS, 15 AIR SQUATS, with 30 s of rest after each round.
    id: 'restedAmrap',
    name: 'RESTED AMRAP',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 720 },
      structures: [{ kind: 'cycle', lines: CINDY_LINES, restSeconds: 30 }],
    }]),
  },
  {
    // 12 minutes: 50 ROW, then that rested AMRAP in the time left — no rest between the two.
    id: 'buyInRestedAmrap',
    name: 'BUY-IN RESTED AMRAP',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 720 },
      structures: [once('row', 50), { kind: 'cycle', lines: CINDY_LINES, restSeconds: 30 }],
    }]),
  },
];

// RESTED AMRAP: round 1's 30 reps every 2 s from 2 s end at 1:00 (rest to 1:30); round 2's
// from 1:31 end at 2:29 (rest to 2:59); then 7 reps of round 3 from 3:00.
const RESTED_AMRAP_RUN = [...run(2000, 30, 2000), ...run(91000, 30, 2000), ...run(180000, 7, 2000)];
// Nine rounds of 30 reps every 1.5 s, each 30 s after the last one's rest; round 9 ends at 11:50.
const RESTED_AMRAP_NINE = Array.from({ length: 9 }, (_, r) => run(66500 + r * 75000, 30, 1500)).flat();

export const AMRAP_REST_CASES: GoldenCase[] = [
  // 2 + 7, round 2 and 3 each starting after their 30 s of rest.
  { name: 'rested-amrap-rounds', wodId: 'restedAmrap', log: toLog(RESTED_AMRAP_RUN) },
  // A rep at 1:15, during the rest after round 1, doesn't count: 2 + 0.
  { name: 'rested-amrap-rep-in-rest', wodId: 'restedAmrap', log: toLog([...run(2000, 30, 2000), { t: 75000, kind: 'rep' }, ...run(91000, 30, 2000)]) },
  // Round 9 ends at 11:50; the AMRAP ends at 12:00 during its rest: 9 + 0.
  { name: 'rested-amrap-ends-in-rest', wodId: 'restedAmrap', log: toLog(RESTED_AMRAP_NINE) },
  // 50 ROW by 0:50, the AMRAP's round 1 at once from 0:51 (ends 1:20, rest to 1:50), then 10 reps of round 2: 1 + 10.
  { name: 'buyin-rested-amrap', wodId: 'buyInRestedAmrap', log: toLog([...run(1000, 50, 1000), ...run(51000, 30, 1000), ...run(111000, 10, 1000)]) },
  // Round 1: 29 reps to 0:58, a no-rep at 1:00 (accepted), the 30th rep at 1:02 (rest to 1:32);
  // round 2 from 1:33, then 5 reps of round 3 from 3:02. Accepted, round 1 ends at 1:00 and the
  // 1:02 rep is surplus; round 2's reps, all after the earlier rest's end, keep their positions.
  {
    name: 'review-rested-amrap-completes-round',
    wodId: 'restedAmrap',
    ...reviewed([...run(2000, 29, 2000), accept(60000), { t: 62000, kind: 'rep' }, ...run(93000, 30, 2000), ...run(182000, 5, 2000)]),
  },
];

// Change rest-window: a rest at a fixed clock time on a continuous block, in the window
// stored shape. The duration or cap is work time; the clock runs on through the rest.
const WINDOW_ROUND = [{ exerciseId: 'burpees', target: 10 }, { exerciseId: 'air-squats', target: 15 }];
export const REST_WINDOW_WORKOUTS: WorkoutRow[] = [
  {
    // A 12-min AMRAP of 5 PULL-UPS, 10 PUSH-UPS, 15 AIR SQUATS, with 60 s of rest at 6:00: ends at 13:00.
    id: 'windowAmrap',
    name: 'WINDOW AMRAP',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 720, restWindow: { atSeconds: 360, seconds: 60 } },
      structures: [{ kind: 'cycle', lines: CINDY_LINES }],
    }]),
  },
  {
    // 5 rounds of 10 BURPEES and 15 AIR SQUATS, 10 min cap, 60 s of rest at 5:00: capped at 11:00.
    id: 'windowForTime',
    name: 'WINDOW FOR TIME',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 600, restWindow: { atSeconds: 300, seconds: 60 } },
      structures: [{ kind: 'rounds', rounds: [0, 1, 2, 3, 4].map(() => WINDOW_ROUND) }],
    }]),
  },
  {
    // The same 5 rounds, no cap, 60 s of rest between rounds and 60 s at 5:00, for the overlap.
    id: 'windowRoundRest',
    name: 'WINDOW ROUND REST',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', restWindow: { atSeconds: 300, seconds: 60 } },
      structures: [{ kind: 'rounds', rounds: [0, 1, 2, 3, 4].map(() => WINDOW_ROUND), restSeconds: 60 }],
    }]),
  },
];

// WINDOW AMRAP: 89 reps every 4 s from 4 s (2 rounds + 14 AIR SQUATS of round 3 by 5:56).
const WINDOW_AMRAP_BEFORE = run(4000, 89, 4000);
// WINDOW FOR TIME, cases with no-reps: round 1's BURPEES at 9 by 0:27.
const WINDOW_FT_START = run(3000, 9, 3000);

export const REST_WINDOW_CASES: GoldenCase[] = [
  // Then 30 reps every 4 s from 7:01: round 3's last AIR SQUAT, then round 4 to 29 of 30: 3 + 29.
  { name: 'window-amrap-position-kept', wodId: 'windowAmrap', log: toLog([...WINDOW_AMRAP_BEFORE, ...run(421000, 30, 4000)]) },
  // A rep at 6:20, in the window, doesn't count; round 3's last AIR SQUAT at 7:01: 3 + 0.
  { name: 'window-amrap-rep-in-window', wodId: 'windowAmrap', log: toLog([...WINDOW_AMRAP_BEFORE, { t: 380000, kind: 'rep' }, { t: 421000, kind: 'rep' }]) },
  // A rep every 3 s from 0:03 to 5:57 and from 7:03 to 12:57 (238 reps): 7 + 28, ending at 13:00.
  { name: 'window-amrap-ends', wodId: 'windowAmrap', log: toLog([...run(3000, 119, 3000), ...run(423000, 119, 3000)]) },
  // 99 reps every 3 s to 4:57, then 26 from 6:03: finished at 7:18, the window included.
  { name: 'window-fortime-after', wodId: 'windowForTime', log: toLog([...run(3000, 99, 3000), ...run(363000, 26, 3000)]) },
  // 125 reps every 2 s: finished at 4:10, before the window.
  { name: 'window-fortime-before', wodId: 'windowForTime', log: toLog(run(2000, 125, 2000)) },
  // 59 reps every 5 s to 4:55 and 59 from 6:05: capped at 11:00 with 118 reps.
  { name: 'window-fortime-capped', wodId: 'windowForTime', log: toLog([...run(5000, 59, 5000), ...run(365000, 59, 5000)]) },
  // Round 1 to 0:50, its rest to 1:50; round 2 from 1:52 every 7 s ends at 4:40, its rest
  // would end at 5:40 but the window holds to 6:00; rounds 3–5 from 6:01, finished at 10:27.
  {
    name: 'window-round-rest-overlap',
    wodId: 'windowRoundRest',
    log: toLog([...run(2000, 25, 2000), ...run(112000, 25, 7000), ...run(361000, 25, 2000), ...run(470000, 25, 2000), ...run(579000, 25, 2000)]),
  },
  // Round 1's 10th BURPEE: a no-rep at 0:29 (accepted) before the rep at 0:31, then 89 reps to
  // 4:58 and 26 from 6:01, finished at 7:16. Accepted, 2 s of work come back: the 6:01 rep
  // moves before the window, and the TIME is 7:14.
  {
    name: 'review-window-fortime-before',
    wodId: 'windowForTime',
    ...reviewed([...WINDOW_FT_START, accept(29000), { t: 31000, kind: 'rep' }, ...run(34000, 89, 3000), ...run(361000, 26, 3000)]),
  },
  // Round 1's 10th BURPEE: a no-rep at 4:58 (accepted), then the rep at 6:01 after the window;
  // then 115 reps every 2 s from 6:04, finished at 9:52. Accepted, only 3 s of work come back
  // (the window doesn't count): the TIME is 9:49 and no event falls in the window.
  {
    name: 'review-window-fortime-across',
    wodId: 'windowForTime',
    ...reviewed([...WINDOW_FT_START, accept(298000), { t: 361000, kind: 'rep' }, ...run(364000, 115, 2000)]),
  },
];

// Change summed-score: workouts of several blocks where two or more score, summed as
// TOTAL reps, in the window stored shape.
const amrapBlock = (exerciseId: string, target: number, extra: object = {}) => ({
  clock: { kind: 'continuous', limitSeconds: 240 },
  structures: [{ kind: 'cycle', lines: [{ exerciseId, target }] }],
  ...extra,
});
const burpees20 = { clock: { kind: 'continuous' }, structures: [{ kind: 'rounds', rounds: [[{ exerciseId: 'burpees', target: 20 }]] }] };
export const SUMMED_WORKOUTS: WorkoutRow[] = [
  {
    // A 4-min AMRAP of BURPEES 10, 60 s of rest, then a 4-min AMRAP of AIR SQUATS 15, both scoring.
    id: 'summedAmraps',
    name: 'SUMMED AMRAPS',
    scoringBlock: 0,
    scoringBlocks: '[0,1]',
    blocks: JSON.stringify([amrapBlock('burpees', 10, { restAfterSeconds: 60 }), amrapBlock('air-squats', 15)]),
  },
  {
    // A For Time of BURPEES 20 that doesn't score, then the same two AMRAPs, both scoring.
    id: 'buyInSummed',
    name: 'BUY-IN SUMMED',
    scoringBlock: 1,
    scoringBlocks: '[1,2]',
    blocks: JSON.stringify([burpees20, amrapBlock('burpees', 10, { restAfterSeconds: 60 }), amrapBlock('air-squats', 15)]),
  },
  {
    // A scoring 1-round For Time of BURPEES 20, then a scoring 4-min AMRAP of AIR SQUATS 15.
    id: 'summedForTimeAmrap',
    name: 'SUMMED FOR TIME + AMRAP',
    scoringBlock: 0,
    scoringBlocks: '[0,1]',
    blocks: JSON.stringify([burpees20, amrapBlock('air-squats', 15)]),
  },
  {
    // Two scoring EMOMs of 2 minutes: max HANDSTAND WALK in 5 m segments, then BURPEES 5 and max POWER SNATCHES.
    id: 'summedMax',
    name: 'SUMMED MAX',
    scoringBlock: 0,
    scoringBlocks: '[0,1]',
    blocks: JSON.stringify([
      { clock: { kind: 'intervals', everySeconds: 60, count: 2 }, intervals: [[maxLine('handstand-walk', metres(5))]] },
      { clock: { kind: 'intervals', everySeconds: 60, count: 2 }, intervals: [[{ exerciseId: 'burpees', target: 5 }, maxLine('power-snatches')]] },
    ]),
  },
];

// SUMMED AMRAPS: 34 BURPEES every 5 s from 0:02 (3 + 4); block 2 starts at 5:00, 40 AIR SQUATS every 5 s from 5:02 (2 + 10).
const SUMMED_AMRAPS_RUN = [...run(2000, 34, 5000), ...run(302000, 40, 5000)];

export const SUMMED_CASES: GoldenCase[] = [
  // 34 + 40: TOTAL 74 reps, each group keeping its own 3 + 4 and 2 + 10.
  { name: 'summed-amraps', wodId: 'summedAmraps', log: toLog(SUMMED_AMRAPS_RUN) },
  // A no-rep at 8:19 on block 2's unfinished round, accepted: 2 + 11, TOTAL 75 reps.
  { name: 'review-summed-amraps-no-rep', wodId: 'summedAmraps', ...reviewed([...SUMMED_AMRAPS_RUN, accept(499000)]) },
  // BURPEES 20 every 2 s to 0:40 (not counted); block 2 from 0:40, 30 BURPEES every 5 s from 0:42;
  // block 3 from 5:40, 40 AIR SQUATS every 5 s from 5:42: TOTAL 70 reps.
  { name: 'buyin-summed', wodId: 'buyInSummed', log: toLog([...run(2000, 20, 2000), ...run(42000, 30, 5000), ...run(342000, 40, 5000)]) },
  // BURPEES 20 to 0:40, then 40 AIR SQUATS every 5 s from 0:42: TOTAL 60 reps.
  { name: 'summed-fortime-amrap', wodId: 'summedForTimeAmrap', log: toLog([...run(2000, 20, 2000), ...run(42000, 40, 5000)]) },
  // Block 1: 7 and 5 HANDSTAND WALK segments (60 m); block 2 from 2:00: 5 BURPEES and 14 POWER SNATCHES
  // a minute (38 reps): TOTAL 60 m · 38 reps.
  { name: 'summed-max', wodId: 'summedMax', log: toLog([...perInterval(60000, [7, 5]), ...run(121000, 19, 2000), ...run(181000, 19, 2000)]) },
];

// Change round-ladders: reps that change by a step every round, on AMRAP, For Time and
// EMOM lines, in the window stored shape.
const tenBurpeesDown = { exerciseId: 'burpees', target: 10, increment: -1 };
export const LADDER_WORKOUTS: WorkoutRow[] = [
  {
    // A 10-min AMRAP of BURPEES 1 (+1): 1, 2, 3, … a round.
    id: 'amrapLadder',
    name: 'AMRAP LADDER',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 600 },
      structures: [{ kind: 'cycle', lines: [{ exerciseId: 'burpees', target: 1, increment: 1 }] }],
    }]),
  },
  {
    // A 6-min AMRAP of PULL-UPS 5 (-2) and AIR SQUATS 10: 5, 3, then 1 PULL-UPS every round.
    id: 'amrapDown',
    name: 'AMRAP DOWN',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 360 },
      structures: [{ kind: 'cycle', lines: [{ exerciseId: 'pull-ups', target: 5, increment: -2 }, { exerciseId: 'air-squats', target: 10 }] }],
    }]),
  },
  {
    // 10 rounds For Time of BURPEES 10 (-1): 10, 9, … 1, 55 reps.
    id: 'tenToOne',
    name: 'TEN TO ONE',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous' },
      structures: [{ kind: 'rounds', rounds: Array.from({ length: 10 }, () => [tenBurpeesDown]) }],
    }]),
  },
  {
    // A 10-minute EMOM of BURPEES 10 (-1): minute 10 asks for 1.
    id: 'emomDown',
    name: 'EMOM DOWN',
    blocks: JSON.stringify([{ clock: { kind: 'intervals', everySeconds: 60, count: 10 }, intervals: [[tenBurpeesDown]] }]),
  },
  {
    // A 5-min block: ROW 500 m once, then an AMRAP of BURPEES 1 (+1) whose ladder starts at its own first round.
    id: 'buyInLadder',
    name: 'BUY-IN LADDER',
    blocks: JSON.stringify([{
      clock: { kind: 'continuous', limitSeconds: 300 },
      structures: [
        { kind: 'rounds', rounds: [[{ exerciseId: 'row', target: 1, repDescription: { amount: 500, unit: 'm' } }]] },
        { kind: 'cycle', lines: [{ exerciseId: 'burpees', target: 1, increment: 1 }] },
      ],
    }]),
  },
];

const TEN_TO_ONE_RUN = run(2000, 55, 2000);

export const LADDER_CASES: GoldenCase[] = [
  // 15 reps every 3 s: rounds of 1, 2, 3, 4 and 5: 5 + 0.
  { name: 'amrap-ladder', wodId: 'amrapLadder', log: toLog(run(2000, 15, 3000)) },
  // 53 reps every 3 s: rounds of 5+10, 3+10, 1+10, 1+10 (50 reps), then 3: 4 + 3.
  { name: 'amrap-down', wodId: 'amrapDown', log: toLog(run(2000, 53, 3000)) },
  // 55 reps every 2 s: finished on the 55th, at 1:50.
  { name: 'ten-to-one', wodId: 'tenToOne', log: toLog(TEN_TO_ONE_RUN) },
  // A no-rep at 0:01 accepted: round 1's 10 BURPEES complete one rep earlier, and every later rep 2 s earlier.
  { name: 'review-ten-to-one-no-rep', wodId: 'tenToOne', ...reviewed([accept(1000), ...TEN_TO_ONE_RUN]) },
  // 10, 9, … 1 BURPEES in minutes 1 to 10: every minute completed.
  { name: 'emom-down', wodId: 'emomDown', log: toLog(perMinute([10, 9, 8, 7, 6, 5, 4, 3, 2, 1])) },
  // The ROW at 0:10, then 6 BURPEES every 3 s from 0:20: AMRAP rounds of 1, 2, 3: 3 + 0.
  { name: 'buyin-ladder', wodId: 'buyInLadder', log: toLog([{ t: 10000, kind: 'rep' }, ...run(20000, 6, 3000)]) },
];
