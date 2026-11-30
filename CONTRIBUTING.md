# Contributing

## Quick start

Requires [Nix](https://nixos.org/download) with flakes enabled.

```sh
nix develop      # Node.js + pnpm
pnpm install
pnpm dev         # dev server with hot reload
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
