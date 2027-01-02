import { DashboardMessage } from "./shared/messages/dashboard.messages";
import { startPublisher } from "./infrastructure/messaging/publisher";
import { createApp } from "./app";
import { env } from "./infrastructure/config/env";
import { logger } from "./infrastructure/logging/logger";

import { createContainer } from "./composition/container";

const container = createContainer();
const app = createApp(container);
const stopPublisher =
  env.DASHBOARD_OUTBOX_URL && env.RABBITMQ_URL
    ? startPublisher(env.DASHBOARD_OUTBOX_URL, env.RABBITMQ_URL)
    : undefined;

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, DashboardMessage.STARTED);
});

/**
 * Stops accepting connections on SIGTERM or SIGINT and exits once
 * the HTTP server finishes closing.
 */
let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(DashboardMessage.SHUTDOWN);

  server.close(async (error) => {
    const results = await Promise.allSettled([stopPublisher?.(), container.closeDatabase?.()]);
    if (error || results.some((result) => result.status === "rejected")) {
      logger.error(DashboardMessage.SHUTDOWN_FAILED);
      process.exitCode = 1;
    }
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
