import { Pool } from "@neondatabase/serverless";

declare global {
  var __db_pool__: Pool | undefined;
}

const pool =
  globalThis.__db_pool__ ??
  new Pool({ connectionString: process.env.DATABASE_URL });

if (process.env.NODE_ENV !== "production") {
  globalThis.__db_pool__ = pool;
}

export default pool;
