import { stepCar } from "./car.ts";
import type { Input, State } from "./state.ts";

/**
 * Advances the game by exactly one tick (1 / TICK_RATE seconds).
 * Pure: no DOM, no clock, no Math.random(). Returns a new state.
 */
export function step(state: State, input: Input): State {
  const { car, events } = stepCar(state.car, input);
  return { ...state, tick: state.tick + 1, car, events };
}
