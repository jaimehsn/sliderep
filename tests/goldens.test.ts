// Golden results recorded on engineVersion 1 *before* the unified-engine refactor.
// They pin v1 as shipped, quirks included. Never re-record them with `-u`: a
// different result means a new engine version, not an updated golden. Only
// exception: a golden pinning a deviation from the spec is corrected by hand,
// on its wrong lines only, in a change of its own that lists each one (see
// change fix-amrap-partial-reps).
import { describe, expect, it } from 'vitest';
import { deriveAdjustedResult } from '@/components/result/adjust';
import { deriveResult } from '@/components/result/replay';
import { AMRAP_REST_CASES, CASES, MAX_DISTANCE_CASES, MAX_LINE_CASES, REST_WINDOW_CASES, SHARED_CLOCK_CASES, SUMMED_CASES, LADDER_CASES, workout } from './fixtures';

describe('v1 goldens', () => {
  for (const c of [...CASES, ...SHARED_CLOCK_CASES, ...MAX_LINE_CASES, ...MAX_DISTANCE_CASES, ...AMRAP_REST_CASES, ...REST_WINDOW_CASES, ...SUMMED_CASES, ...LADDER_CASES]) {
    it(c.name, async () => {
      const config = workout(c.wodId);
      const golden = {
        result: deriveResult(config, c.log),
        ...(c.changes ? { adjusted: deriveAdjustedResult(config, c.log, c.changes) } : {}),
      };
      await expect(JSON.stringify(golden, null, 2) + '\n').toMatchFileSnapshot(`__goldens__/${c.name}.json`);
    });
  }
});
