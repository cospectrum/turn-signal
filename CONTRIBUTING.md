# Contributing

Read [VISION.md](VISION.md) first. Changes should move the game toward it.

## Quick start

Requires [Nix](https://nixos.org/download) with flakes enabled.

```sh
nix develop      # Node.js + pnpm
pnpm install
pnpm dev         # dev server with hot reload
pnpm test        # tests in watch mode
```

## Before pushing

Autofix:

```sh
pnpm install     # sync pnpm-lock.yaml with package.json
pnpm fmt         # format TS, CSS, JSON, Markdown, YAML
pnpm lint --fix  # fix lint problems where possible
nix fmt          # format Nix files
```

Then run CI:

```sh
nix run .#ci
```

## Architecture

The game logic is separate from rendering:

- `src/game/`: the whole game as plain data (`State`, in meters and seconds) and `step(state, input)`, which
  advances it by one fixed tick. No DOM, no clock, no `Math.random()` (use `rng.ts`
  with the seed in the state), so the same seed and inputs always give the same game.
- `src/render/`: draws a `State`, never changes it. Canvas 2D for now; faster
  renderers (WebGL) can be added in `renderer.ts` with Canvas 2D as fallback.
- `src/loop.ts`: runs `step` at a fixed rate and draws once per screen refresh.
- `src/input.ts`: keyboard and on-screen touch controls, merged into one `Input` per tick.
- `tests/`: Vitest tests, mirroring `src/`.

State is plain data: no classes or methods. Use tagged unions (a `kind` field) and
`switch` for variants, so TypeScript flags any unhandled case.

In dev builds, `window.game` lets you inspect and drive the game from the browser
console: `game.pause()`, `game.step(60, { accelerate: true })`, `game.state`, `game.reset(seed)`.
