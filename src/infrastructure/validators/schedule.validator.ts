import { z } from "zod";
import type { Schedule } from "../../domain/repositories/schedule.repository";

const schedule = z.object({
  id: z.uuid(),
  interview_id: z.uuid(),
  interview_scheduled_at: z.union([z.string(), z.date()]).pipe(z.coerce.date()),
  status: z.string().trim().min(1),
  candidate_response: z.string().trim().min(1).nullable()
});

const scheduleList = schedule.array();

export function validateSchedules(rows: unknown): Schedule[] {
  return scheduleList.parse(rows);
}
