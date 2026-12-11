
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/' : './',
  server: {
    host: "::",
    port: 8080,
    allowedHosts: true, // Allow all hosts to access the development server
    proxy: process.env.SUPPLIER_DEV_API_ORIGIN ? {
      "/api/suppliers/search": {
        target: process.env.SUPPLIER_DEV_API_ORIGIN,
        headers: { Authorization: `Bearer ${process.env.SUPPLIER_API_TOKEN ?? ""}` },
      },
    } : undefined,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
