import "./style.css";
import { initialState, NO_INPUT, TICK_RATE, type Input, type State } from "./game/state.ts";
import { step } from "./game/step.ts";
import { combineInputs, createKeyboardInput, createTouchInput } from "./input.ts";
import { startLoop } from "./loop.ts";
import { createRenderer } from "./render/renderer.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#screen")!;
const touchControls = document.querySelector<HTMLElement>("#touch-controls")!;

// Show on-screen controls on touch devices, and switch to whatever the player last used.
let controls: "keyboard" | "touch" = matchMedia("(pointer: coarse)").matches ? "touch" : "keyboard";
const setControls = (next: typeof controls) => {
  controls = next;
  touchControls.hidden = next !== "touch";
};
setControls(controls);
window.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") setControls("touch");
});
window.addEventListener("keydown", () => setControls("keyboard"));

const renderer = createRenderer(canvas, { controls: () => controls });
const input = combineInputs(createKeyboardInput(window), createTouchInput(touchControls));

let state: State = initialState(Date.now());
let paused = false;
/** When set, used instead of the player's input (for scripted play in dev). */
let inputOverride: Input | null = null;

startLoop(
  1000 / TICK_RATE,
  () => {
    if (paused) return;
    state = step(state, inputOverride ?? input.read());
  },
  () => renderer.draw(state),
);

// Dev-only handle for tests and agents: inspect and drive the game from the
// browser console or Playwright. Stripped from production builds.
if (import.meta.env.DEV) {
  const game = {
    get state() {
      return state;
    },
    set state(next: State) {
      state = next;
    },
    /** Stop the real-time loop, e.g. before stepping manually. */
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    /** Hold these inputs instead of the player's. Pass null to give control back. */
    setInput(input: Partial<Input> | null) {
      inputOverride = input && { ...NO_INPUT, ...input };
    },
    /** Advance exactly `ticks` ticks with the given input, regardless of the loop. */
    step(ticks = 1, input: Partial<Input> = {}) {
      for (let i = 0; i < ticks; i++) state = step(state, { ...NO_INPUT, ...input });
      renderer.draw(state);
      return state;
    },
    reset(seed = 1) {
      state = initialState(seed);
    },
  };
  Object.assign(window, { game });
}
