import { expect, test, vi } from "vitest";
import { relay } from "../../src/infrastructure/messaging/relay";

test("shutdown waits for the running outbox cycle and prevents another poll", async () => {
  vi.useFakeTimers();
  try {
    let finish!: () => void;
    const work = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const drain = vi.fn(() => work);
    const stop = relay("unused", "unused", drain);
    const closed = vi.fn();
    const done = stop().then(closed);
    await vi.advanceTimersByTimeAsync(1);
    expect(closed).not.toHaveBeenCalled();
    finish();
    await done;
    await vi.advanceTimersByTimeAsync(60000);
    expect(drain).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
  }
});
