import { DashboardMessage } from "../../shared/messages/dashboard.messages";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { logger } from "../logging/logger";

export function createDatabase(connectionString?: string) {
  if (!connectionString) return undefined;
  const pool = new Pool({
    connectionString,
    connectionTimeoutMillis: 700,
    statement_timeout: 1200,
    query_timeout: 1500,
    options: "-c timezone=UTC -c default_transaction_read_only=on",
    allowExitOnIdle: true
  });
  pool.on("error", () => logger.error(DashboardMessage.DB_DISCONNECTED));
  return { db: drizzle(pool), close: () => pool.end() };
}
