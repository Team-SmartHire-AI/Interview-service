import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DASHBOARD_OUTBOX_URL: z.url({ protocol: /^postgres(ql)?$/ }).optional(),
  RABBITMQ_URL: z.url({ protocol: /^amqps?$/ }).optional(),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }).optional(),
  DASHBOARD_PUBLIC_KEY: z.string().trim().min(1).optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(3004),

  SERVICE_NAME: z.string().default("interview-service"),

  LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"]).default("info")
});

export const env = envSchema.parse(process.env);
