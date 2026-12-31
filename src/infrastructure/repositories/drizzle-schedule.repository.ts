import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { z } from "zod";
import type { ScheduleRepository } from "../../domain/repositories/schedule.repository";
import { UnavailableError } from "../../shared/errors/app.error";

const schedule = z.object({
  id: z.uuid(),
  interview_id: z.uuid(),
  interview_scheduled_at: z.union([z.string(), z.date()]).pipe(z.coerce.date()),
  status: z.string().trim().min(1),
  candidate_response: z.string().trim().min(1).nullable()
});

export class DrizzleScheduleRepository implements ScheduleRepository {
  constructor(private readonly db?: NodePgDatabase) {}

  async upcoming(candidateId: string) {
    if (!this.db) throw new UnavailableError();
    try {
      const result = await this.db
        .execute(sql`SELECT s.id, s.interview_id, s.interview_scheduled_at AT TIME ZONE 'UTC' AS interview_scheduled_at,
                s.status, s.candidate_response
           FROM interview_schedules AS s
           JOIN interviews AS i ON i.id = s.interview_id
          WHERE i.candidate_id = ${candidateId}
            AND i.cancelled_at IS NULL AND i.ended_at IS NULL
            AND s.interview_scheduled_at >= CURRENT_TIMESTAMP
            AND upper(s.status::text) NOT IN ('CANCELLED', 'CANCELED')
            AND upper(coalesce(s.candidate_response::text, '')) <> 'DECLINED'
          ORDER BY s.interview_scheduled_at, s.id`);
      return schedule.array().parse(result.rows);
    } catch {
      throw new UnavailableError();
    }
  }
}
