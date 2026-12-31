import { DashboardMessage } from "./shared/messages/dashboard.messages";
import { startPublisher } from "./infrastructure/messaging/publisher";
import { createApp } from "./app";
import { env } from "./infrastructure/config/env";
import { logger } from "./infrastructure/logging/logger";

const app = createApp();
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
function shutdown() {
  logger.info(DashboardMessage.SHUTDOWN);

  server.close(async () => {
    await stopPublisher?.();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
