import { DashboardEvent } from "../../shared/constants/events.constants";
import { DashboardMessage } from "../../shared/messages/dashboard.messages";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { and, asc, eq } from "drizzle-orm";
import { dashboardOutbox as outbox } from "../database/dashboard.tables";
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
  let stopping = false;
  const stop = relay(url, DashboardEvent.EXCHANGE, async (publish) => {
    const pending = await db
      .select({ candidateId: outbox.candidateId, eventId: outbox.eventId, version: outbox.version })
      .from(outbox)
      .where(eq(outbox.pending, true))
      .orderBy(asc(outbox.candidateId))
      .limit(100);
    for (const row of pending) {
      if (stopping) break;
      await publish(DashboardEvent.INTERVIEW_CHANGED, {
        eventId: row.eventId,
        version: row.version,
        data: { candidateId: row.candidateId }
      });
      // A newer event for this candidate must stay pending.
      await db
        .update(outbox)
        .set({ pending: false })
        .where(and(eq(outbox.candidateId, row.candidateId), eq(outbox.eventId, row.eventId)));
    }
  });
  return async () => {
    stopping = true;
    await stop();
    await pool.end();
  };
}
