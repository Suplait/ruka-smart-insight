import { defineConfig, mergeConfig } from "vite";
import siteConfig from "../../../vite.config";

export default defineConfig((environment) => mergeConfig(siteConfig(environment), {
  publicDir: false,
  ssr: { noExternal: true },
  build: { outDir: ".supplier-poc", emptyOutDir: true },
}));
