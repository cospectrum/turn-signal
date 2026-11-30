import type { Input } from "./game/state.ts";

type Action = keyof Input;

export type InputSource = { read(): Input };

const KEYS: Record<string, Action> = {
  ArrowUp: "accelerate",
  KeyW: "accelerate",
  ArrowDown: "brake",
  KeyS: "brake",
  Space: "brake",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};

function toInput(held: Set<Action>): Input {
  return {
    accelerate: held.has("accelerate"),
    brake: held.has("brake"),
    left: held.has("left"),
    right: held.has("right"),
  };
}

/** Tracks held keys. */
export function createKeyboardInput(target: Window): InputSource {
  const held = new Set<Action>();

  target.addEventListener("keydown", (event) => {
    const action = KEYS[event.code];
    if (!action) return;
    held.add(action);
    event.preventDefault(); // stop arrow keys and space from scrolling the page
  });
  target.addEventListener("keyup", (event) => {
    const action = KEYS[event.code];
    if (action) held.delete(action);
  });
  // Releasing a key while the window is unfocused never sends keyup.
  target.addEventListener("blur", () => held.clear());

  return { read: () => toInput(held) };
}

/**
 * On-screen controls for touch screens: every element with `data-action` inside `root`.
 * Supports multi-touch, so you can steer and press a pedal at the same time.
 */
export function createTouchInput(root: HTMLElement): InputSource {
  const pointers = new Map<number, Action>();

  root.addEventListener("pointerdown", (event) => {
    const button = (event.target as Element).closest<HTMLElement>("[data-action]");
    if (!button) return;
    event.preventDefault();
    pointers.set(event.pointerId, button.dataset.action as Action);
    button.classList.add("pressed");
  });
  const release = (event: PointerEvent) => {
    const action = pointers.get(event.pointerId);
    if (!action) return;
    pointers.delete(event.pointerId);
    if (![...pointers.values()].includes(action)) {
      root.querySelector(`[data-action="${action}"]`)?.classList.remove("pressed");
    }
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  // Long press would open a context menu on some phones.
  root.addEventListener("contextmenu", (event) => event.preventDefault());

  return { read: () => toInput(new Set(pointers.values())) };
}

/** Combines sources: an action is pressed if any source presses it. */
export function combineInputs(...sources: InputSource[]): InputSource {
  return {
    read() {
      const inputs = sources.map((source) => source.read());
      return {
        accelerate: inputs.some((input) => input.accelerate),
        brake: inputs.some((input) => input.brake),
        left: inputs.some((input) => input.left),
        right: inputs.some((input) => input.right),
      };
    },
  };
}
