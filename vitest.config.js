import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Separate from vite.config.js on purpose: keeps test-only config (jsdom,
// setup files) out of the production build config entirely, so `npm run
// build` can never accidentally pick up test globals or environment.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: false,
    globals: false,
  },
});
