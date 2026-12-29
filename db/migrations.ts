import { SQLiteDatabase } from 'expo-sqlite';
import { V2_EXERCISES, V2_FORMATS, V2_WORKOUTS } from './seeds/v2-builtins';
import { V5_EXISTING_CATEGORIES, V5_NEW_EXERCISES } from './seeds/v5-exercises';

// Schema v1 (docs/ROADMAP.md → Storage & persistence): `device`, `athlete_profile`,
// `formats`, `exercises`, `workouts` are created empty, ahead of B18/B19.
// Schema v2 (B18): seeds the 4 built-in WODs into `formats`/`exercises`/`workouts`
// (from the frozen literal snapshot in `seeds/v2-builtins.ts`), then rebuilds
// `sessions` to add the `wodId -> workouts(id)` FK that v1 couldn't declare yet
// (workouts was still empty).
// Schema v3 (B22): adds `app_state`, a single-row table for the `firstRunDone` flag.
// Schema v4 (B23): adds `sessions.judgeAlias` — an alias snapshot for the judge,
// symmetric to the existing `judgedAlias`, so History's detail view (opened long
// after the live session context is gone) has something to show.
// Schema v5: adds `exercises.category` (GYMNASTICS / WEIGHTLIFTING / MONOSTRUCTURAL,
// required in app code — the column itself is nullable, same `ADD COLUMN` approach
// as v4), fills it in for the 14 exercises v2 seeded and inserts the rest of the
// built-in catalog, all from the frozen `seeds/v5-exercises.ts`.
// Schema v6 (change no-rep-review): deletes every `session_adjustments` row. They
// were all target/duration packages from test sessions; a package is now a list of
// accepted no-reps (`session-adjustments.ts`), and the old shape is no longer read.
// Schema v7 (change adjust-any-saved-session): rebuilds `session_adjustments` with a
// nullable `approvedBy` (SQLite can't drop a NOT NULL in place) — a package is
// approved by its session's judge, or by no one when that judge has no id. Every
// row is kept as it was.
// Schema v8 (change summed-score): `ALTER TABLE workouts ADD COLUMN scoringBlocks TEXT` —
// a JSON list of the blocks that score, written only when two or more do; NULL means
// `scoringBlock` alone. No row is rewritten.
const DATABASE_VERSION = 8;

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  if (version === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';

      CREATE TABLE device (
        deviceId TEXT PRIMARY KEY
      );

      CREATE TABLE athlete_profile (
        id TEXT PRIMARY KEY,
        alias TEXT NOT NULL,
        createdAt INTEGER NOT NULL,
        accountId TEXT
      );

      CREATE TABLE formats (
        id TEXT PRIMARY KEY,
        version INTEGER NOT NULL,
        definition TEXT NOT NULL,
        engineVersion INTEGER NOT NULL,
        origin TEXT NOT NULL
      );

      CREATE TABLE exercises (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        origin TEXT NOT NULL,
        ownerId TEXT,
        derivedFrom TEXT,
        archivedAt INTEGER,
        createdAt INTEGER NOT NULL
      );

      CREATE TABLE workouts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        blocks TEXT NOT NULL,
        scoringBlock INTEGER NOT NULL,
        origin TEXT NOT NULL,
        ownerId TEXT,
        derivedFrom TEXT,
        archivedAt INTEGER,
        createdAt INTEGER NOT NULL
      );

      CREATE TABLE sessions (
        id TEXT PRIMARY KEY,
        wodId TEXT NOT NULL,
        engineVersion INTEGER NOT NULL,
        judgedAthleteId TEXT NOT NULL,
        judgedAlias TEXT NOT NULL,
        judgeId TEXT,
        verification TEXT NOT NULL,
        startedAt INTEGER NOT NULL,
        endT INTEGER NOT NULL,
        events TEXT NOT NULL,
        createdAt INTEGER NOT NULL
      );

      CREATE TABLE session_adjustments (
        id TEXT PRIMARY KEY,
        sessionId TEXT NOT NULL REFERENCES sessions(id),
        seq INTEGER NOT NULL,
        changes TEXT NOT NULL,
        approvedBy TEXT NOT NULL,
        approvedAt INTEGER NOT NULL,
        UNIQUE(sessionId, seq)
      );
    `);
    version = 1;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 1) {
    const createdAt = Date.now();

    // foreign_keys can't be toggled mid-transaction, and rebuilding `sessions`
    // (SQLite has no ALTER TABLE ADD CONSTRAINT) needs it off meanwhile.
    await db.execAsync('PRAGMA foreign_keys = OFF;');
    await db.withTransactionAsync(async () => {
      for (const f of V2_FORMATS) {
        await db.runAsync(
          'INSERT INTO formats (id, version, definition, engineVersion, origin) VALUES (?, ?, ?, ?, ?)',
          [f.id, f.version, f.definition, f.engineVersion, f.origin],
        );
      }
      for (const e of V2_EXERCISES) {
        await db.runAsync(
          'INSERT INTO exercises (id, name, origin, createdAt) VALUES (?, ?, ?, ?)',
          [e.id, e.name, e.origin, createdAt],
        );
      }
      for (const w of V2_WORKOUTS) {
        await db.runAsync(
          'INSERT INTO workouts (id, name, blocks, scoringBlock, origin, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
          [w.id, w.name, w.blocks, w.scoringBlock, w.origin, createdAt],
        );
      }

      // Rebuild `sessions` to add the wodId -> workouts(id) FK, now that
      // workouts has rows; preserves any session saved under schema v1.
      await db.execAsync(`
        CREATE TABLE sessions_new (
          id TEXT PRIMARY KEY,
          wodId TEXT NOT NULL REFERENCES workouts(id),
          engineVersion INTEGER NOT NULL,
          judgedAthleteId TEXT NOT NULL,
          judgedAlias TEXT NOT NULL,
          judgeId TEXT,
          verification TEXT NOT NULL,
          startedAt INTEGER NOT NULL,
          endT INTEGER NOT NULL,
          events TEXT NOT NULL,
          createdAt INTEGER NOT NULL
        );
        INSERT INTO sessions_new SELECT * FROM sessions;
        DROP TABLE sessions;
        ALTER TABLE sessions_new RENAME TO sessions;
      `);
    });
    await db.execAsync('PRAGMA foreign_keys = ON;');

    version = 2;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 2) {
    await db.execAsync(`
      CREATE TABLE app_state (
        id INTEGER PRIMARY KEY,
        firstRunDone INTEGER NOT NULL
      );
    `);
    version = 3;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 3) {
    await db.execAsync('ALTER TABLE sessions ADD COLUMN judgeAlias TEXT;');
    version = 4;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 4) {
    const createdAt = Date.now();
    await db.withTransactionAsync(async () => {
      await db.execAsync('ALTER TABLE exercises ADD COLUMN category TEXT;');
      for (const e of V5_EXISTING_CATEGORIES) {
        await db.runAsync('UPDATE exercises SET category = ? WHERE id = ?', [e.category, e.id]);
      }
      for (const e of V5_NEW_EXERCISES) {
        await db.runAsync(
          'INSERT INTO exercises (id, name, origin, category, createdAt) VALUES (?, ?, ?, ?, ?)',
          [e.id, e.name, 'builtin', e.category, createdAt],
        );
      }
    });
    version = 5;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 5) {
    await db.execAsync('DELETE FROM session_adjustments;');
    version = 6;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 6) {
    await db.execAsync('PRAGMA foreign_keys = OFF;');
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE session_adjustments_new (
          id TEXT PRIMARY KEY,
          sessionId TEXT NOT NULL REFERENCES sessions(id),
          seq INTEGER NOT NULL,
          changes TEXT NOT NULL,
          approvedBy TEXT,
          approvedAt INTEGER NOT NULL,
          UNIQUE(sessionId, seq)
        );
        INSERT INTO session_adjustments_new SELECT * FROM session_adjustments;
        DROP TABLE session_adjustments;
        ALTER TABLE session_adjustments_new RENAME TO session_adjustments;
      `);
    });
    version = 7;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  if (version === 7) {
    await db.execAsync('ALTER TABLE workouts ADD COLUMN scoringBlocks TEXT;');
    version = 8;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }

  await db.execAsync('PRAGMA foreign_keys = ON;');
}
