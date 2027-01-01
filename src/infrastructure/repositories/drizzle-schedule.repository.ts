import { EXCLUDED_INTERVIEW_STATES } from "../../domain/constants/interview.constants";
import { and, asc, eq, gte, isNull, notIlike, or } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { ScheduleRepository } from "../../domain/repositories/schedule.repository";
import { UnavailableError } from "../../shared/errors/app.error";
import { interviews, schedules } from "../database/dashboard.tables";
import { validateSchedules } from "../validators/schedule.validator";

export class DrizzleScheduleRepository implements ScheduleRepository {
  constructor(private readonly db?: NodePgDatabase) {}

  async upcoming(candidateId: string) {
    if (!this.db) throw new UnavailableError();
    try {
      const rows = await this.db
        .select({
          id: schedules.id,
          interview_id: schedules.interviewId,
          interview_scheduled_at: schedules.scheduledAt,
          status: schedules.status,
          candidate_response: schedules.candidateResponse
        })
        .from(schedules)
        .innerJoin(interviews, eq(interviews.id, schedules.interviewId))
        .where(
          and(
            eq(interviews.candidateId, candidateId),
            isNull(interviews.cancelledAt),
            isNull(interviews.endedAt),
            gte(schedules.scheduledAt, new Date()),
            ...EXCLUDED_INTERVIEW_STATES.map((state) => notIlike(schedules.status, state)),
            or(
              isNull(schedules.candidateResponse),
              and(
                ...EXCLUDED_INTERVIEW_STATES.map((state) =>
                  notIlike(schedules.candidateResponse, state)
                )
              )
            )
          )
        )
        .orderBy(asc(schedules.scheduledAt), asc(schedules.id));
      return validateSchedules(rows);
    } catch {
      throw new UnavailableError();
    }
  }
}
