import type { State } from "../game/state.ts";
import { createCanvas2DRenderer } from "./canvas2d.ts";

/** Draws a game state. Never changes it. */
export type Renderer = {
  draw(state: State): void;
};

export type RendererOptions = {
  /** Which controls the player is using, so hints show the right keys or buttons. */
  controls: () => "keyboard" | "touch";
};

/**
 * Picks the best renderer the device supports.
 * Canvas 2D works everywhere, so it is the baseline. A WebGL or WebGPU renderer
 * can be added later and tried first here, falling back to Canvas 2D.
 */
export function createRenderer(canvas: HTMLCanvasElement, options: RendererOptions): Renderer {
  return createCanvas2DRenderer(canvas, options);
}
