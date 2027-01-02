import { SignJWT } from "jose";
import { generateKeyPairSync, randomUUID } from "node:crypto";
import { once } from "node:events";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { createApp } from "../../src/app";
import { createContainer } from "../../src/composition/container";
import { DashboardIdentity } from "../../src/infrastructure/clients/dashboard-identity";
import { DrizzleScheduleRepository } from "../../src/infrastructure/repositories/drizzle-schedule.repository";
import { API_ROUTES } from "../../src/shared/constants/routes.constants";
import { HTTP_STATUS } from "../../src/shared/constants";

const candidateId = randomUUID();
const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const identity = new DashboardIdentity(
  publicKey.export({ format: "der", type: "spki" }).toString("base64"),
  30,
  3
);
async function bearer(
  id: string,
  role = "CANDIDATE",
  status = "ACTIVE",
  audience = "interview-service",
  ttl = "30s",
  age = 0
) {
  return (
    "Bearer " +
    (await new SignJWT({ role, status, scope: "dashboard:read" })
      .setIssuer("smarthire-dashboard-service")
      .setAudience(audience)
      .setSubject(id)
      .setJti(randomUUID())
      .setIssuedAt(Math.floor(Date.now() / 1000) - age)
      .setExpirationTime(ttl)
      .setProtectedHeader({ alg: "EdDSA", typ: "dashboard+jwt" })
      .sign(privateKey))
  );
}
const repository = new DrizzleScheduleRepository();
const upcoming = vi.spyOn(repository, "upcoming");
const server = createApp(createContainer(undefined, identity, repository)).listen(0, "127.0.0.1");
let url: string;

beforeAll(async () => {
  if (!server.listening) await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test port");
  url = "http://127.0.0.1:" + address.port + API_ROUTES.SCHEDULES;
});
afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test("rejects unauthorized and inactive callers before reading schedules", async () => {
  upcoming.mockClear();
  expect((await fetch(url)).status).toBe(HTTP_STATUS.UNAUTHORIZED);
  for (const [authorization, status] of [
    ["Bearer invalid", 401],
    [await bearer(candidateId, "ADMIN"), 403],
    [await bearer(candidateId, "RECRUITER"), 403],
    [await bearer(candidateId, undefined, "SUSPENDED"), 403],
    [await bearer(candidateId, undefined, undefined, "recruitment-service"), 401],
    [await bearer(candidateId, undefined, undefined, undefined, "-10s"), 401]
  ] as const) {
    expect((await fetch(url, { headers: { authorization } })).status).toBe(status);
  }
  expect(upcoming).not.toHaveBeenCalled();
});

test("scopes the gateway response to the authenticated account", async () => {
  const authorization = await bearer(candidateId);
  const schedule = {
    id: randomUUID(),
    interview_id: randomUUID(),
    interview_scheduled_at: new Date(Date.now() + 60000),
    status: "SCHEDULED",
    candidate_response: null
  };
  upcoming.mockResolvedValueOnce([schedule]);
  const response = await fetch(url + "?candidate_id=" + randomUUID(), {
    headers: { authorization }
  });
  expect(response.status).toBe(HTTP_STATUS.OK);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(upcoming).toHaveBeenLastCalledWith(candidateId);
  expect((await response.json()).data).toEqual({
    candidate_id: candidateId,
    interviews: [
      { ...schedule, interview_scheduled_at: schedule.interview_scheduled_at.toISOString() }
    ]
  });
});

test("distinguishes an empty schedule from an unavailable database", async () => {
  const authorization = await bearer(candidateId);
  upcoming.mockResolvedValueOnce([]);
  const empty = await fetch(url, { headers: { authorization } });
  expect((await empty.json()).data.interviews).toEqual([]);
  const failed = await fetch(url, { headers: { authorization } });
  expect(failed.status).toBe(HTTP_STATUS.SERVICE_UNAVAILABLE);
});

test("accepts delayed tokens and small clock skew but rejects excessive age or skew", async () => {
  const subject = randomUUID();
  const token = (age: number) => bearer(subject, undefined, undefined, undefined, "60s", age);
  for (const age of [10, -2])
    expect(await identity.requireActiveCandidate(await token(age))).toBe(subject);
  for (const age of [40, -15])
    await expect(identity.requireActiveCandidate(await token(age))).rejects.toThrow();
});
