import { TICK_SECONDS, type Car, type GameEvent, type Input } from "./state.ts";

/** Roughly a normal family car. */
export const CAR = {
  length: 4.5,
  width: 1.8,
  /** Distance between front and rear axles; sets how tight the car turns. */
  wheelbase: 2.7,
  /** Front wheel angle at full steering lock (~35°). */
  maxSteerAngle: 0.6,
  /** How fast the steering wheel turns: full lock in 1 / steerRate seconds. */
  steerRate: 2.5,
  acceleration: 3, // m/s², calm acceleration
  braking: 8, // m/s², firm braking on dry road
  coasting: 0.5, // m/s², slowing down when neither pedal is pressed
  maxSpeed: 50, // m/s = 180 km/h
} as const;

/** Advances the player's car by one tick. */
export function stepCar(car: Car, input: Input): { car: Car; events: GameEvent[] } {
  const events: GameEvent[] = [];

  let engineOn = car.engineOn;
  if (!engineOn && input.accelerate) {
    engineOn = true;
    events.push({ kind: "engine-started" });
  }

  const speed = clamp(
    car.speed + acceleration(car.speed, input, engineOn) * TICK_SECONDS,
    0,
    CAR.maxSpeed,
  );

  // The steering wheel moves toward where the player holds it, and recenters when released.
  const target = Number(input.right) - Number(input.left);
  const maxChange = CAR.steerRate * TICK_SECONDS;
  const steer = car.steer + clamp(target - car.steer, -maxChange, maxChange);

  // Bicycle model: the car turns around a point beside the rear axle, so a parked car
  // can't turn, and the faster it goes, the faster the heading changes for the same wheel angle.
  const turnRate = (speed / CAR.wheelbase) * Math.tan(steer * CAR.maxSteerAngle);
  const heading = car.heading + turnRate * TICK_SECONDS;

  const distance = speed * TICK_SECONDS;
  const position = {
    x: car.position.x + Math.sin(heading) * distance,
    y: car.position.y - Math.cos(heading) * distance,
  };

  return { car: { position, heading, speed, steer, engineOn }, events };
}

function acceleration(speed: number, input: Input, engineOn: boolean): number {
  if (input.brake) return -CAR.braking;
  if (input.accelerate && engineOn) return CAR.acceleration;
  return speed > 0 ? -CAR.coasting : 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
