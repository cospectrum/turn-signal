// Fixed-timestep game loop.
//
// The screen refreshes at whatever rate the device has (60 Hz, 120 Hz, slower when busy),
// but the game must advance in equal ticks so it behaves the same everywhere.
// Each frame we add the real elapsed time to an "accumulator" and run as many
// whole ticks as fit into it. The remainder carries over to the next frame.
//
//   frame (16.7 ms) at 60 Hz  -> 1 tick
//   frame (8.3 ms)  at 120 Hz -> a tick every other frame
//   frame (40 ms)   when slow -> 2 ticks, 6.7 ms carried over

/** Longer frames are cut to this, e.g. after the tab was in the background. */
export const MAX_FRAME_MS = 250;

/** Given the leftover time and this frame's duration, how many ticks to run and what is left. */
export function ticksForFrame(
  accumulatorMs: number,
  frameMs: number,
  tickMs: number,
): { ticks: number; accumulatorMs: number } {
  // Without the cap, coming back to a tab after a minute would try to simulate
  // a minute of game in one frame and freeze the page.
  const total = accumulatorMs + Math.min(Math.max(frameMs, 0), MAX_FRAME_MS);
  const ticks = Math.floor(total / tickMs);
  return { ticks, accumulatorMs: total - ticks * tickMs };
}

/** Runs `tick` at a fixed rate and `draw` once per screen refresh. Returns a stop function. */
export function startLoop(tickMs: number, tick: () => void, draw: () => void): () => void {
  let accumulatorMs = 0;
  let last = performance.now();
  let frame = requestAnimationFrame(function onFrame(now) {
    const result = ticksForFrame(accumulatorMs, now - last, tickMs);
    accumulatorMs = result.accumulatorMs;
    last = now;
    for (let i = 0; i < result.ticks; i++) tick();
    draw();
    frame = requestAnimationFrame(onFrame);
  });
  return () => cancelAnimationFrame(frame);
}
