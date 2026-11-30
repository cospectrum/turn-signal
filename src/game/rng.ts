// Seeded random numbers (mulberry32). The seed lives in the game state,
// so the same seed + same inputs always produce the same game.
// Never use Math.random() in game logic.

/** Returns a number in [0, 1) and the next seed. */
export function nextRandom(seed: number): [value: number, nextSeed: number] {
  const nextSeed = (seed + 0x6d2b79f5) | 0;
  let t = nextSeed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, nextSeed];
}
