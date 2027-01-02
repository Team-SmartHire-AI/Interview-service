export enum DashboardMessage {
  BROKER_TIMEOUT = "Broker timeout",
  NOT_CONFIRMED = "Publish not confirmed",
  RETRY = "Dashboard relay unavailable. Pending changes will be retried.",
  STARTED = "Server started",
  SHUTDOWN_FAILED = "Failed to close interview service resources",
  SHUTDOWN = "Server shutting down",
  OUTBOX_DISCONNECTED = "Outbox database disconnected",
  DB_DISCONNECTED = "Interview database connection lost"
}
