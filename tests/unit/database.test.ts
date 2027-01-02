import { Pool } from "pg";
import { expect, test, vi } from "vitest";
import { createDatabase } from "../../src/infrastructure/config/database";

test("closes the read pool even without a query and skips unconfigured storage", async () => {
  expect(createDatabase()).toBeUndefined();
  const end = vi.spyOn(Pool.prototype, "end");
  try {
    const database = createDatabase("postgresql://localhost/unused");
    expect(database).toBeDefined();
    await database?.close();
    expect(end).toHaveBeenCalledTimes(1);
  } finally {
    end.mockRestore();
  }
});
