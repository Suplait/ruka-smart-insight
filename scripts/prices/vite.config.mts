import path from "node:path";
import { defineConfig } from "vite";

/** The browser side of /precios-mayoristas: one small script and one stylesheet, next to the assets of the site. */
export default defineConfig({
  base: "/",
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "../../src") } },
  build: {
    outDir: "dist",
    emptyOutDir: false,
    copyPublicDir: false,
    manifest: ".vite/precios.json",
    rollupOptions: {
      input: "src/prices/main.ts",
      // utils/v3Onboarding.ts also exports a React hook: with this the hook and React stay out of the bundle.
      treeshake: { moduleSideEffects: (id) => !id.includes("/node_modules/") || id.endsWith(".css") },
      output: {
        entryFileNames: "assets/precios-[hash].js",
        chunkFileNames: "assets/precios-[name]-[hash].js",
        assetFileNames: (asset) => (asset.names?.some((name) => name.endsWith(".css")) ? "assets/precios-[hash][extname]" : "assets/[name]-[hash][extname]"),
      },
    },
  },
});
