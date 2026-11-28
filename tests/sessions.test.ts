import { describe, expect, it } from 'vitest';

import { isCertified, StoredSession } from '@/db/sessions';

function session(judgeId: string | null, judgeAlias: string | null): StoredSession {
  return {
    id: 'mf0a1b2c-x1y2z3w4',
    wodId: 'fran',
    engineVersion: 1,
    judgedAthleteId: 'athlete-1',
    judgedAlias: 'ANA',
    judgeId,
    judgeAlias,
    verification: 'unverified',
    startedAt: 1_760_000_000_000,
    endT: 272_000,
    events: [{ t: 1_000, kind: 'rep' }],
    createdAt: 1_760_000_300_000,
  };
}

describe('isCertified', () => {
  it('is true for a session whose judge was scanned', () => {
    expect(isCertified(session('judge-1', 'LEO'))).toBe(true);
  });

  it('is false for a session with an anonymous judge', () => {
    expect(isCertified(session(null, null))).toBe(false);
  });

  it('reads a row saved before certification existed the same way', () => {
    // Rows saved before this change have exactly the stored shape: nothing was migrated.
    const old = { ...session('judge-2', 'MIA'), createdAt: 1_700_000_000_000 };
    expect(isCertified(old)).toBe(true);
    expect(old.verification).toBe('unverified');
  });
});
