# Agents

Follow [CONTRIBUTING.md](CONTRIBUTING.md).

- Run commands inside the dev shell: `nix develop -c <cmd>`.
- After changing code, run the autofix commands, then `nix run .#ci`.
  The task is not done until CI passes.
- Test game logic with Vitest in `tests/`. To check rendering or play in a real
  browser, run `pnpm dev` and drive it through `window.game`.
