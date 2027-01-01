import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { validateSchedules } from "../../src/infrastructure/validators/schedule.validator";

test("preserves a pending response and converts the scheduled time to a UTC instant", () => {
  const row = {
    id: randomUUID(),
    interview_id: randomUUID(),
    interview_scheduled_at: "2027-01-05T15:30:00+05:30",
    status: " SCHEDULED ",
    candidate_response: null
  };
  expect(validateSchedules([row])).toEqual([
    { ...row, status: "SCHEDULED", interview_scheduled_at: new Date("2027-01-05T10:00:00Z") }
  ]);
});

test("rejects an invalid schedule instead of returning a misleading empty list", () => {
  expect(validateSchedules([])).toEqual([]);
  expect(() =>
    validateSchedules([
      {
        id: randomUUID(),
        interview_id: randomUUID(),
        interview_scheduled_at: "invalid",
        status: "SCHEDULED",
        candidate_response: null
      }
    ])
  ).toThrow();
});
