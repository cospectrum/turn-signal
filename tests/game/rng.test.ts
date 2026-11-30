import { expect, test } from "vitest";
import { nextRandom } from "../../src/game/rng.ts";

test("same seed gives the same sequence", () => {
  expect(nextRandom(7)).toEqual(nextRandom(7));
});

test("values are in [0, 1) and spread out", () => {
  let seed = 1;
  const values: number[] = [];
  for (let i = 0; i < 10_000; i++) {
    const [value, next] = nextRandom(seed);
    values.push(value);
    seed = next;
  }
  expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...values)).toBeLessThan(1);
  const mean = values.reduce((a, b) => a + b) / values.length;
  expect(mean).toBeCloseTo(0.5, 1);
});
