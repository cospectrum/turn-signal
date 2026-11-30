import { describe, expect, test } from "vitest";
import { CAR } from "../../src/game/car.ts";
import { initialState, NO_INPUT, TICK_RATE, type Input, type State } from "../../src/game/state.ts";
import { step } from "../../src/game/step.ts";

const GAS: Input = { ...NO_INPUT, accelerate: true };
const BRAKE: Input = { ...NO_INPUT, brake: true };

function run(state: State, input: Input, seconds: number): State {
  for (let i = 0; i < seconds * TICK_RATE; i++) state = step(state, input);
  return state;
}

/** A running car moving north at `speed` m/s. */
function moving(speed: number): State {
  const state = initialState(1);
  return { ...state, car: { ...state.car, engineOn: true, speed } };
}

describe("starting the engine", () => {
  test("the player spawns in a parked car with the engine off", () => {
    const { car } = initialState(1);
    expect(car.engineOn).toBe(false);
    expect(car.speed).toBe(0);
  });

  test("the car stays put until the player presses gas", () => {
    const state = run(initialState(1), { ...NO_INPUT, left: true, brake: true }, 2);
    expect(state.car.position).toEqual({ x: 0, y: 0 });
    expect(state.car.engineOn).toBe(false);
  });

  test("pressing gas starts the engine once and drives off", () => {
    const first = step(initialState(1), GAS);
    expect(first.car.engineOn).toBe(true);
    expect(first.events).toEqual([{ kind: "engine-started" }]);

    const second = step(first, GAS);
    expect(second.events).toEqual([]);
    expect(second.car.speed).toBeGreaterThan(first.car.speed);
  });
});

describe("driving", () => {
  test("gas accelerates at CAR.acceleration", () => {
    const state = run(initialState(1), GAS, 2);
    expect(state.car.speed).toBeCloseTo(2 * CAR.acceleration);
  });

  test("the car drives forward, which is north at spawn", () => {
    const state = run(initialState(1), GAS, 2);
    expect(state.car.position.y).toBeLessThan(0);
    expect(state.car.position.x).toBeCloseTo(0);
  });

  test("speed is capped at CAR.maxSpeed", () => {
    expect(run(initialState(1), GAS, 60).car.speed).toBe(CAR.maxSpeed);
  });

  test("coasting slows down gradually", () => {
    const state = run(moving(10), NO_INPUT, 2);
    expect(state.car.speed).toBeCloseTo(10 - 2 * CAR.coasting);
  });

  test("braking from 50 km/h stops in a realistic distance and never reverses", () => {
    const speed = 50 / 3.6;
    const state = run(moving(speed), BRAKE, 5);
    expect(state.car.speed).toBe(0);
    // Physics: v² / 2a ≈ 12 m at 8 m/s². Real cars need 12–15 m plus reaction time.
    expect(-state.car.position.y).toBeCloseTo(speed ** 2 / (2 * CAR.braking), 0);
  });
});

describe("steering", () => {
  test("a stopped car can't turn", () => {
    const state = run(moving(0), { ...NO_INPUT, right: true }, 2);
    expect(state.car.heading).toBe(0);
    expect(state.car.steer).toBe(1);
  });

  test("steering right turns clockwise, left counterclockwise", () => {
    expect(run(moving(10), { ...NO_INPUT, right: true }, 1).car.heading).toBeGreaterThan(0);
    expect(run(moving(10), { ...NO_INPUT, left: true }, 1).car.heading).toBeLessThan(0);
  });

  test("the steering wheel turns gradually and recenters when released", () => {
    const turning = step(moving(10), { ...NO_INPUT, right: true });
    expect(turning.car.steer).toBeCloseTo(CAR.steerRate / TICK_RATE);

    const released = run(run(moving(10), { ...NO_INPUT, right: true }, 1), NO_INPUT, 1);
    expect(released.car.steer).toBe(0);
  });

  test("full lock drives a circle of the expected size", () => {
    // Turning radius = wheelbase / tan(max wheel angle) ≈ 4 m, about a real car's.
    const radius = CAR.wheelbase / Math.tan(CAR.maxSteerAngle);
    const speed = 5;
    const lapSeconds = (2 * Math.PI * radius) / speed;
    const start = run(moving(speed), { ...NO_INPUT, right: true, accelerate: false }, 1);
    // Hold speed constant by restoring it every tick, to isolate steering.
    let state = start;
    for (let i = 0; i < Math.round(lapSeconds * TICK_RATE); i++) {
      state = step({ ...state, car: { ...state.car, speed } }, { ...NO_INPUT, right: true });
    }
    expect(state.car.position.x).toBeCloseTo(start.car.position.x, 0);
    expect(state.car.position.y).toBeCloseTo(start.car.position.y, 0);
  });
});
