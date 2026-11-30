import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the build works under any URL path,
  // e.g. GitHub Pages serves it at /turn-signal/, not at the domain root.
  base: "./",
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
});
