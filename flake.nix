{
  description = "turn-signal: browser game dev environment (Node + pnpm + Vite)";

  inputs = {
    nixpkgs.url = "https://channels.nixos.org/nixpkgs-unstable/nixexprs.tar.zst";
  };

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-darwin"
        "x86_64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
      devTools = pkgs: [
        pkgs.nodejs_26
        pkgs.pnpm
      ];
    in
    {
      # Standalone tools for GitHub Actions, e.g. `nix run .#actionlint`.
      packages = forAllSystems (pkgs: {
        inherit (pkgs) actionlint zizmor;
      });

      # `nix run .#ci` mirrors the workflows in .github/workflows.
      apps = forAllSystems (pkgs: {
        ci = {
          type = "app";
          program = nixpkgs.lib.getExe (
            pkgs.writeShellApplication {
              name = "ci";
              runtimeInputs = devTools pkgs ++ [
                pkgs.actionlint
                pkgs.zizmor
              ];
              text = ''
                echo ":: Install dependencies"
                pnpm install --frozen-lockfile

                echo ":: Type check and build"
                pnpm build

                echo ":: Test"
                pnpm test --run

                echo ":: TS format check"
                pnpm fmt --check

                echo ":: Lint"
                pnpm lint --deny-warnings

                echo ":: Nix format check"
                nix fmt -- --ci

                echo ":: Check GitHub Actions workflows"
                actionlint

                echo ":: Audit GitHub Actions workflows"
                zizmor --offline --persona=regular --collect=workflows .
              '';
            }
          );
        };
      });

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShellNoCC {
          packages = devTools pkgs;

          shellHook = ''
            echo "node $(node --version)"
            echo "pnpm $(pnpm --version)"
          '';
        };
      });

      formatter = forAllSystems (pkgs: pkgs.nixfmt-tree);
    };
}
