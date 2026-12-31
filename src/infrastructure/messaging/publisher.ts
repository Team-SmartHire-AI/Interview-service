import { DashboardEvent } from "../../shared/constants/events.constants";
import { DashboardMessage } from "../../shared/messages/dashboard.messages";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { relay } from "./relay";

export function startPublisher(connectionString: string, url: string) {
  const pool = new Pool({
    connectionString,
    max: 2,
    connectionTimeoutMillis: 1500,
    statement_timeout: 2500
  });
  pool.on("error", () => console.warn(DashboardMessage.OUTBOX_DISCONNECTED));
  const db = drizzle(pool);
  const stop = relay(url, DashboardEvent.EXCHANGE, async (publish) => {
    const pending = await db.execute<{ candidate_id: string; event_id: string; version: string }>(
      sql`SELECT candidate_id,event_id,version FROM dashboard_outbox WHERE pending ORDER BY candidate_id LIMIT 100`
    );
    for (const row of pending.rows) {
      await publish(DashboardEvent.INTERVIEW_CHANGED, {
        eventId: row.event_id,
        version: Number(row.version),
        data: { candidateId: row.candidate_id }
      });
      await db.execute(
        sql`UPDATE dashboard_outbox SET pending=false WHERE candidate_id=${row.candidate_id} AND event_id=${row.event_id}`
      );
    }
  });
  return async () => {
    await stop();
    await pool.end();
  };
}
