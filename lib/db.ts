import "server-only";
import { Pool, types } from "@neondatabase/serverless";

types.setTypeParser(1700, (val: string) => Number(val));


const databaseUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  (process.env.NODE_ENV === "test"
    ? "postgresql://postgres:postgres@localhost:5432/rill_test"
    : undefined);

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL or DATABASE_URL_POOLED environment variable is missing."
  );
}

declare global {
  var __db_pool__: Pool | undefined;
}

// Configure conservative connection limits suitable for serverless functions
const pool =
  globalThis.__db_pool__ ??
  new Pool({
    connectionString: databaseUrl,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__db_pool__ = pool;
}

export default pool;
