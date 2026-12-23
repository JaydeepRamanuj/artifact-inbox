import "server-only";
import postgres from "postgres";

const globalForDb = globalThis as unknown as {
  sql?: postgres.Sql;
  schemaReady?: Promise<void>;
};

function client() {
  if (!globalForDb.sql) {
    const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const local = /localhost|127\.0\.0\.1/.test(url);
    globalForDb.sql = postgres(url, {
      ssl: local ? false : "require",
      max: 5,
      idle_timeout: 20,
      prepare: false, // works with poolers such as Neon's pgbouncer
    });
  }
  return globalForDb.sql;
}

async function ensureSchema(sql: postgres.Sql) {
  // One round trip: a simple-protocol query may hold several statements.
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS reports (
      id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      task         text NOT NULL,
      title        text NOT NULL,
      summary      text NOT NULL DEFAULT '',
      tags         text[] NOT NULL DEFAULT '{}',
      artifact_url text,
      html         text NOT NULL,
      plain_text   text NOT NULL DEFAULT '',
      created_at   timestamptz NOT NULL DEFAULT now(),
      read_at      timestamptz,
      starred      boolean NOT NULL DEFAULT false
    );
    CREATE INDEX IF NOT EXISTS reports_created_idx ON reports (created_at DESC);
    CREATE INDEX IF NOT EXISTS reports_task_idx ON reports (task, created_at DESC);
    CREATE INDEX IF NOT EXISTS reports_artifact_url_idx ON reports (artifact_url);
  `);
}

/** Postgres client with the schema guaranteed to exist. */
export async function db() {
  const sql = client();
  globalForDb.schemaReady ??= ensureSchema(sql).catch((e) => {
    globalForDb.schemaReady = undefined;
    throw e;
  });
  await globalForDb.schemaReady;
  return sql;
}
