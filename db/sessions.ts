import { SQLiteDatabase } from 'expo-sqlite';

export type StoredEvent = { t: number; kind: 'rep' | 'noRep' };

export type SaveSessionInput = {
  wodId: string;
  engineVersion: number;
  judgedAthleteId: string;
  judgedAlias: string;
  judgeId: string | null;
  judgeAlias: string | null;
  startedAt: number;
  endT: number;
  events: StoredEvent[];
};

export type StoredSession = SaveSessionInput & {
  id: string;
  verification: 'unverified';
  createdAt: number;
};

// Change certified-sessions: a session is certified when its judge was
// identified by QR. Derived from judgeId on read, never stored — the
// `verification` column stays reserved for verification by real accounts.
export function isCertified(session: Pick<StoredSession, 'judgeId'>): boolean {
  return session.judgeId != null;
}

// Short local id (timestamp + random base36) — not a real UUID. The ROADMAP
// marks UUIDv7 as an unconfirmed assumption, not a decision; this is just
// text, so it's revisable later without migrating existing rows.
export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function saveSession(db: SQLiteDatabase, input: SaveSessionInput): Promise<string> {
  const id = makeId();
  const createdAt = Date.now();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO sessions
         (id, wodId, engineVersion, judgedAthleteId, judgedAlias, judgeId, judgeAlias, verification, startedAt, endT, events, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'unverified', ?, ?, ?, ?)`,
      [
        id,
        input.wodId,
        input.engineVersion,
        input.judgedAthleteId,
        input.judgedAlias,
        input.judgeId,
        input.judgeAlias,
        input.startedAt,
        input.endT,
        JSON.stringify(input.events),
        createdAt,
      ],
    );
  });
  return id;
}

const SESSION_COLUMNS =
  'id, wodId, engineVersion, judgedAthleteId, judgedAlias, judgeId, judgeAlias, verification, startedAt, endT, events, createdAt';

export async function getSession(db: SQLiteDatabase, id: string): Promise<StoredSession | null> {
  const row = await db.getFirstAsync<Omit<StoredSession, 'events'> & { events: string }>(
    `SELECT ${SESSION_COLUMNS} FROM sessions WHERE id = ?`,
    [id],
  );
  if (!row) return null;
  return { ...row, events: JSON.parse(row.events) };
}

// "Own" sessions — the owner was the judged athlete (docs/ROADMAP.md → Design:
// screens and routes). This is exactly the set History lists.
export async function getOwnSessions(db: SQLiteDatabase, athleteId: string): Promise<StoredSession[]> {
  const rows = await db.getAllAsync<Omit<StoredSession, 'events'> & { events: string }>(
    `SELECT ${SESSION_COLUMNS} FROM sessions WHERE judgedAthleteId = ? ORDER BY createdAt DESC`,
    [athleteId],
  );
  return rows.map((row) => ({ ...row, events: JSON.parse(row.events) }));
}

/**
 * Change workout-lifecycle: every saved session of one workout, split into the
 * owner's own ones (newest first) and a count of the foreign ones. A workout
 * with any of either is "used": it can no longer be edited or deleted. With
 * no profile (`athleteId` null) every session is foreign.
 */
export async function getWorkoutSessions(
  db: SQLiteDatabase,
  wodId: string,
  athleteId: string | null,
): Promise<{ own: StoredSession[]; foreignCount: number }> {
  const rows = await db.getAllAsync<Omit<StoredSession, 'events'> & { events: string }>(
    `SELECT ${SESSION_COLUMNS} FROM sessions WHERE wodId = ? ORDER BY createdAt DESC`,
    [wodId],
  );
  const own = rows
    .filter((row) => athleteId != null && row.judgedAthleteId === athleteId)
    .map((row) => ({ ...row, events: JSON.parse(row.events) }));
  return { own, foreignCount: rows.length - own.length };
}

export async function deleteSession(db: SQLiteDatabase, id: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM session_adjustments WHERE sessionId = ?', [id]);
    await db.runAsync('DELETE FROM sessions WHERE id = ?', [id]);
  });
}
