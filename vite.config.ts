import { defineConfig } from 'vite';

// No React plugin needed: Vite's built-in esbuild handles TSX (jsx: react-jsx in tsconfig).
// base './' lets the same build run from any static host path and inside Capacitor.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2020',
    sourcemap: false,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 400,
  },
  server: { host: true },
});
