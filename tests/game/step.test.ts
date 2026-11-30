import { expect, test } from "vitest";
import { initialState, NO_INPUT, type Input } from "../../src/game/state.ts";
import { step } from "../../src/game/step.ts";

test("is deterministic: same seed and inputs give the same game", () => {
  const inputs = Array.from({ length: 600 }, (_, i): Input => ({
    accelerate: i % 90 < 60,
    brake: i % 200 > 180,
    left: i % 70 < 20,
    right: i % 110 > 80,
  }));
  const play = () => inputs.reduce(step, initialState(42));
  expect(play()).toEqual(play());
});

test("does not mutate the previous state", () => {
  const start = initialState(1);
  const snapshot = structuredClone(start);
  step(start, { accelerate: true, brake: false, left: true, right: false });
  expect(start).toEqual(snapshot);
});

test("counts ticks", () => {
  expect(step(step(initialState(1), NO_INPUT), NO_INPUT).tick).toBe(2);
});
