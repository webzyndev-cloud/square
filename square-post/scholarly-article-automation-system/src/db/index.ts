import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

let cachedDb: NodePgDatabase | undefined;

/**
 * Lazily create the Drizzle client on first use.
 *
 * Previously this module threw at import time when DATABASE_URL was missing,
 * which crashed `next build` during "Collecting page data" (Next.js imports
 * route modules to inspect them). Deferring the check means the build passes
 * without the env var (preview builds, CI, fresh projects) and the error only
 * surfaces at runtime when a query is actually attempted.
 */
function getDb(): NodePgDatabase {
  if (cachedDb) return cachedDb;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const pool =
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
  }

  cachedDb = drizzle(pool);
  return cachedDb;
}

/**
 * Proxy that forwards every access to the lazily-created client, so existing
 * `import { db } from "../src/db"` call sites keep working unchanged while
 * module import itself never touches the database.
 */
export const db = new Proxy({} as NodePgDatabase, {
  get(_target, prop) {
    const instance = getDb();
    const value = (instance as unknown as Record<string | symbol, unknown>)[
      prop
    ];
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(instance)
      : value;
  },
});
