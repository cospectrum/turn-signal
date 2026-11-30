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
nix fmt          # format Nix files
```

Then run CI:

```sh
nix run .#ci
```
