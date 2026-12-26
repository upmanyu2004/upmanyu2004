import { defineConfig } from "vite";
export default defineConfig({
  build: {
    assetsInlineLimit: 1024 * 1024,
    modulePreload: false,
    chunkSizeWarningLimit: 1024,
  },
});
