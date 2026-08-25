import type { DatabaseSync } from "node:sqlite";
import { getRuntimeConfiguration } from "../config/runtime.ts";

export type DatabaseOverride = DatabaseSync;

type QueryResult<T> = {
  rows: T[];
};

type PgPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    values?: unknown[],
  ): Promise<QueryResult<T>>;
};

type PgModule = {
  Pool: new (config: {
    connectionString: string;
    max?: number;
    ssl?: { rejectUnauthorized: boolean };
  }) => PgPool;
};

let pool: PgPool | null = null;

export function shouldUsePostgres(database?: DatabaseOverride) {
  return (
    !database &&
    getRuntimeConfiguration().databaseProvider === "supabase-postgres"
  );
}

export async function getPostgresPool() {
  if (pool) {
    return pool;
  }

  const config = getRuntimeConfiguration();

  if (!config.supabaseDatabaseUrl) {
    throw new Error(
      "SUPABASE_DATABASE_URL is required for production storage.",
    );
  }

  const pg = (await import("pg")) as PgModule;
  pool = new pg.Pool({
    connectionString: config.supabaseDatabaseUrl,
    max: 8,
    ssl: { rejectUnauthorized: true },
  });

  return pool;
}

export async function queryPostgres<
  T extends Record<string, unknown> = Record<string, unknown>,
>(text: string, values: unknown[] = []) {
  const postgres = await getPostgresPool();
  const result = await postgres.query<T>(text, values);

  return result.rows;
}

export function asIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
}
