
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/' : './',
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.includes('commonjsHelpers.js')) return 'react';
          if (!id.includes('/node_modules/')) return;
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (id.includes('/framer-motion/dist/es/render/components/motion/')) return 'motion-full';
          if (id.includes('/node_modules/three/')) return 'three';
          const radix = id.match(/\/node_modules\/@radix-ui\/([^/]+)\//);
          if (radix) {
            if (radix[1] === 'react-toast') return 'radix-toast';
            if (['react-tooltip', 'react-popper'].includes(radix[1])) return 'radix-tooltip';
            return 'radix';
          }
          if (id.includes('/node_modules/recharts/')) return 'charts';
          if (id.includes('/node_modules/lucide-react/')) return 'icons';
        },
      },
    },
  },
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
