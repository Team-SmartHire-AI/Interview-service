import { bigint, boolean, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

// Only the columns used by the dashboard. The existing tables are managed separately.
export const interviews = pgTable("interviews", {
  id: uuid("id").notNull(),
  candidateId: uuid("candidate_id").notNull(),
  cancelledAt: timestamp("cancelled_at"),
  endedAt: timestamp("ended_at")
});

export const schedules = pgTable("interview_schedules", {
  id: uuid("id").notNull(),
  interviewId: uuid("interview_id").notNull(),
  scheduledAt: timestamp("interview_scheduled_at"),
  status: varchar("status").notNull(),
  candidateResponse: varchar("candidate_response")
});

export const dashboardOutbox = pgTable("dashboard_outbox", {
  candidateId: uuid("candidate_id").notNull(),
  eventId: uuid("event_id").notNull(),
  version: bigint("version", { mode: "number" }).notNull(),
  pending: boolean("pending").notNull()
});
