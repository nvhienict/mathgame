import { Pool, type PoolClient, type QueryResultRow } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __mathGamePool?: Pool;
  __mathGameSchemaReady?: Promise<void>;
};

function getPool() {
  if (globalForDb.__mathGamePool) {
    return globalForDb.__mathGamePool;
  }

  const connectionString = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Missing POSTGRES_URL or DATABASE_URL environment variable.");
  }

  globalForDb.__mathGamePool = new Pool({
    connectionString
  });

  return globalForDb.__mathGamePool;
}

async function ensureSchema() {
  const pool = getPool();
  await pool.query(`
    create table if not exists game_sessions (
      pin text primary key,
      state jsonb not null,
      updated_at timestamptz not null default now()
    );
  `);
}

export async function ensureDatabaseReady() {
  if (!globalForDb.__mathGameSchemaReady) {
    globalForDb.__mathGameSchemaReady = ensureSchema();
  }

  await globalForDb.__mathGameSchemaReady;
}

export async function query<T extends QueryResultRow>(text: string, values?: unknown[]) {
  await ensureDatabaseReady();
  return getPool().query<T>(text, values);
}

export async function withDbClient<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
  await ensureDatabaseReady();
  const client = await getPool().connect();

  try {
    return await callback(client);
  } finally {
    client.release();
  }
}
