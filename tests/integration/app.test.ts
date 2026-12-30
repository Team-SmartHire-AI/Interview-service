import { once } from "node:events";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createApp } from "../../src/app";
import { env } from "../../src/infrastructure/config/env";
import { ERROR_CODE, HTTP_STATUS } from "../../src/shared/constants";

const server = createApp().listen(0, "127.0.0.1");
let origin: string;

beforeAll(async () => {
  if (!server.listening) await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test port");
  origin = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test("health reports the configured service", async () => {
  const response = await fetch(origin + "/health");
  expect(response.status).toBe(HTTP_STATUS.OK);
  expect(await response.json()).toMatchObject({
    success: true,
    data: { status: "UP", service: env.SERVICE_NAME, uptime: expect.any(Number) }
  });
});

test("unknown routes return a structured error", async () => {
  const response = await fetch(origin + "/unknown");
  expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
  expect(await response.json()).toMatchObject({
    success: false,
    error: { code: ERROR_CODE.ROUTE_NOT_FOUND }
  });
});
