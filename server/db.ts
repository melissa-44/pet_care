import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

export const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      max: 5,
      ssl: databaseUrl.includes("supabase.com")
        ? {
            rejectUnauthorized: false
          }
        : undefined
    })
  : null;

export function requirePool() {
  if (!pool) {
    throw new Error("DATABASE_URL is not configured");
  }

  return pool;
}
