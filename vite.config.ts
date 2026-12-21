/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { thirdPartyNotices } from './scripts/thirdPartyNotices.ts';

export default defineConfig({
  // Relative base + hash routing = the same build works on GitHub Pages
  // (https://nat-160.github.io/LogicLearn/), a custom domain, or any static host.
  base: './',
  // thirdPartyNotices: the licenses of everything in the site, as a file students,
  // teachers and schools can open (linked from the home page).
  plugins: [react(), thirdPartyNotices()],
  build: {
    // React + React Flow are most of the bundle (~160 kB gzipped); one file is fine for now.
    chunkSizeWarningLimit: 700,
  },
  test: {
    // Simulation tests run in plain Node; UI tests opt into jsdom with a
    // `// @vitest-environment jsdom` comment at the top of the file.
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
  },
});
