import { CAR } from "../game/car.ts";
import type { Car, State } from "../game/state.ts";
import type { Renderer, RendererOptions } from "./renderer.ts";

/** How many meters fit across the shorter side of the screen. */
const VIEW_METERS = 36;
const GRID_METERS = 5;

const COLORS = {
  ground: "#2b2d36",
  grid: "#353845",
  gridMajor: "#41455a",
  car: "#4fb3ff",
  carOff: "#3a6f99",
  windshield: "#0e2333",
  text: "#ffffff",
  textShadow: "rgb(0 0 0 / 0.6)",
};

export function createCanvas2DRenderer(
  canvas: HTMLCanvasElement,
  options: RendererOptions,
): Renderer {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is not supported");
  const ctx = context;

  return {
    draw(state) {
      const dpr = resizeToDisplay(canvas);
      const { width, height } = canvas;
      const scale = Math.min(width, height) / VIEW_METERS; // device pixels per meter
      const camera = state.car.position;

      // World space: meters, centered on the car.
      ctx.setTransform(
        scale,
        0,
        0,
        scale,
        width / 2 - camera.x * scale,
        height / 2 - camera.y * scale,
      );
      const view = {
        left: camera.x - width / 2 / scale,
        right: camera.x + width / 2 / scale,
        top: camera.y - height / 2 / scale,
        bottom: camera.y + height / 2 / scale,
      };
      drawGround(ctx, view, scale);
      drawCar(ctx, state.car);

      // Screen space: CSS pixels, so text is the same size on every screen.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawHud(ctx, state, width / dpr, height / dpr, options.controls());
    },
  };
}

/** Matches the canvas resolution to its on-screen size in device pixels. Returns the pixel ratio. */
function resizeToDisplay(canvas: HTMLCanvasElement): number {
  const dpr = window.devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * dpr);
  const height = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return dpr;
}

type View = { left: number; right: number; top: number; bottom: number };

function drawGround(ctx: CanvasRenderingContext2D, view: View, scale: number) {
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);

  // A grid, so movement is visible until there are roads.
  ctx.lineWidth = 1 / scale; // one device pixel
  for (
    let x = Math.floor(view.left / GRID_METERS) * GRID_METERS;
    x <= view.right;
    x += GRID_METERS
  ) {
    ctx.strokeStyle = x % (GRID_METERS * 5) === 0 ? COLORS.gridMajor : COLORS.grid;
    ctx.beginPath();
    ctx.moveTo(x, view.top);
    ctx.lineTo(x, view.bottom);
    ctx.stroke();
  }
  for (
    let y = Math.floor(view.top / GRID_METERS) * GRID_METERS;
    y <= view.bottom;
    y += GRID_METERS
  ) {
    ctx.strokeStyle = y % (GRID_METERS * 5) === 0 ? COLORS.gridMajor : COLORS.grid;
    ctx.beginPath();
    ctx.moveTo(view.left, y);
    ctx.lineTo(view.right, y);
    ctx.stroke();
  }
}

function drawCar(ctx: CanvasRenderingContext2D, car: Car) {
  ctx.save();
  ctx.translate(car.position.x, car.position.y);
  ctx.rotate(car.heading);

  const halfWidth = CAR.width / 2;
  const halfLength = CAR.length / 2;
  ctx.fillStyle = car.engineOn ? COLORS.car : COLORS.carOff;
  ctx.beginPath();
  ctx.roundRect(-halfWidth, -halfLength, CAR.width, CAR.length, 0.4);
  ctx.fill();

  // Windshield marks the front.
  ctx.fillStyle = COLORS.windshield;
  ctx.fillRect(-halfWidth + 0.2, -halfLength + 1.1, CAR.width - 0.4, 0.8);

  ctx.restore();
}

function drawHud(
  ctx: CanvasRenderingContext2D,
  state: State,
  width: number,
  height: number,
  controls: "keyboard" | "touch",
) {
  ctx.fillStyle = COLORS.text;
  ctx.shadowColor = COLORS.textShadow;
  ctx.shadowBlur = 4;
  ctx.textBaseline = "top";

  ctx.textAlign = "left";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.fillText(`${Math.round(state.car.speed * 3.6)} km/h`, 16, 16);

  if (!state.car.engineOn) {
    ctx.textAlign = "center";
    ctx.font = "600 18px system-ui, sans-serif";
    const hint =
      controls === "touch" ? "Press Gas to start the engine" : "Press ↑ or W to start the engine";
    ctx.fillText(hint, width / 2, height * 0.25);
  }

  ctx.shadowBlur = 0;
}
