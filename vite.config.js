import { defineConfig } from 'vite';

// base './' so the built game works from file:// and from Capacitor's local server.
export default defineConfig({
  base: './',
  build: { target: 'es2019', cssTarget: 'chrome80', outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 800 }
});
