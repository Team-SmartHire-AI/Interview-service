import { createDatabase } from "../infrastructure/config/database";
import type { CandidateIdentity } from "../application/interfaces/candidate-identity.interface";
import { GetSchedules } from "../application/use-cases/get-schedules.use-case";
import type { ScheduleRepository } from "../domain/repositories/schedule.repository";
import { DashboardIdentity } from "../infrastructure/clients/dashboard-identity";
import { env } from "../infrastructure/config/env";
import { DrizzleScheduleRepository } from "../infrastructure/repositories/drizzle-schedule.repository";
import { createHealthRouter } from "../presentation/routes/health.routes";
import { createSchedulesRouter } from "../presentation/routes/schedules.routes";

export function createContainer(
  serviceName = env.SERVICE_NAME,
  identity: CandidateIdentity = new DashboardIdentity(
    env.DASHBOARD_PUBLIC_KEY,
    env.DASHBOARD_TOKEN_TTL_SECONDS,
    env.DASHBOARD_CLOCK_TOLERANCE_SECONDS
  ),
  schedules?: ScheduleRepository
) {
  const database = schedules ? undefined : createDatabase(env.DATABASE_URL);
  const repository = schedules ?? new DrizzleScheduleRepository(database?.db);
  return {
    closeDatabase: database?.close,
    healthRouter: createHealthRouter(serviceName),
    schedulesRouter: createSchedulesRouter(new GetSchedules(identity, repository))
  };
}
