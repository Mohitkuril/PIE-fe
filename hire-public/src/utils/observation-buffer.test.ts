import { expect, it, vi } from "vitest";
import { ObservationBuffer } from "./observation-buffer";

it("shares a delayed flush between the interval and submission and preserves the tail", async () => {
  const queue = new ObservationBuffer<{ event_key: string }>();
  for (let i = 0; i < 26; i++) queue.push({ event_key: String(i) });
  let release!: () => void;
  const sent: string[] = [];
  const send = vi.fn(async (batch: { event_key: string }[]) => {
    if (!sent.length) await new Promise<void>(resolve => { release = resolve; });
    sent.push(...batch.map(event => event.event_key));
  });
  const timer = queue.drain(send);
  const finish = queue.drain(send);
  queue.push({ event_key: "26" });
  release();
  await Promise.all([timer, finish]);
  expect(send).toHaveBeenCalledTimes(2);
  expect(sent).toEqual(Array.from({ length: 27 }, (_, i) => String(i)));
});

it("keeps unacknowledged observations after a failed upload", async () => {
  const queue = new ObservationBuffer();
  queue.push({ event_key: "retry" });
  await expect(queue.drain(async () => { throw new Error("offline"); })).rejects.toThrow("offline");
  const resend = vi.fn(async () => undefined);
  await queue.drain(resend);
  expect(resend).toHaveBeenCalledWith([{ event_key: "retry" }]);
});
