// All distances are in meters, speeds in m/s, angles in radians.

/** Ticks per second. step() always advances exactly 1 / TICK_RATE seconds. */
export const TICK_RATE = 60;
export const TICK_SECONDS = 1 / TICK_RATE;

export type Vec = { x: number; y: number };

export type Car = {
  /** Center of the car. +x is east (right), +y is south (down), like the screen. */
  position: Vec;
  /** Direction the car faces. 0 = north (up), positive = clockwise. */
  heading: number;
  /** Forward speed in m/s. Never negative (no reverse yet). */
  speed: number;
  /** Steering wheel position: -1 = full left, 0 = straight, 1 = full right. */
  steer: number;
  engineOn: boolean;
};

/** The whole game. Plain data only, so it can be copied, compared and saved as JSON. */
export type State = {
  tick: number;
  /** Seed for rng.ts. Unused for now; will drive NPCs and the world. */
  seed: number;
  car: Car;
  /** One-off things that happened this tick (for sound, effects, feedback). Cleared every step. */
  events: GameEvent[];
};

export type GameEvent = { kind: "engine-started" };

/** What the player is pressing during one tick. */
export type Input = {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
};

export const NO_INPUT: Input = { accelerate: false, brake: false, left: false, right: false };

export function initialState(seed: number): State {
  return {
    tick: 0,
    seed,
    car: { position: { x: 0, y: 0 }, heading: 0, speed: 0, steer: 0, engineOn: false },
    events: [],
  };
}
