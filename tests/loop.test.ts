import { expect, test } from "vitest";
import { MAX_FRAME_MS, ticksForFrame } from "../src/loop.ts";

const TICK_MS = 1000 / 60;

test("one 60 Hz frame runs one tick", () => {
  expect(ticksForFrame(0, TICK_MS, TICK_MS)).toEqual({ ticks: 1, accumulatorMs: 0 });
});

test("120 Hz frames run a tick every other frame", () => {
  const first = ticksForFrame(0, TICK_MS / 2, TICK_MS);
  expect(first.ticks).toBe(0);
  const second = ticksForFrame(first.accumulatorMs, TICK_MS / 2, TICK_MS);
  expect(second.ticks).toBe(1);
});

test("a slow frame catches up and carries the remainder", () => {
  const result = ticksForFrame(0, 40, TICK_MS);
  expect(result.ticks).toBe(2);
  expect(result.accumulatorMs).toBeCloseTo(40 - 2 * TICK_MS);
});

test("very long frames are capped", () => {
  const result = ticksForFrame(0, 60_000, TICK_MS);
  expect(result.ticks).toBe(Math.floor(MAX_FRAME_MS / TICK_MS));
});

test("game time matches real time over many uneven frames", () => {
  let accumulatorMs = 0;
  let ticks = 0;
  const frames = [16.7, 8.3, 33.4, 16.6, 12, 21, 16.7];
  for (let i = 0; i < 1000; i++) {
    const result = ticksForFrame(accumulatorMs, frames[i % frames.length], TICK_MS);
    accumulatorMs = result.accumulatorMs;
    ticks += result.ticks;
  }
  const realMs = (frames.reduce((a, b) => a + b) * 1000) / frames.length;
  expect(Math.abs(ticks * TICK_MS - realMs)).toBeLessThan(TICK_MS);
});
