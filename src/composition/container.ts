import { env } from "../infrastructure/config/env";
import { createHealthRouter } from "../presentation/routes/health.routes";

export function createContainer(serviceName = env.SERVICE_NAME) {
  return { healthRouter: createHealthRouter(serviceName) };
}
