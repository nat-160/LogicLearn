/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { thirdPartyNotices } from './scripts/thirdPartyNotices.ts';

const { version, homepage } = JSON.parse(readFileSync('./package.json', 'utf8')) as {
  version: string;
  homepage: string;
};

export default defineConfig({
  // The version and the project's address in package.json, for the app (src/app/site.ts).
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __SOURCE_URL__: JSON.stringify(homepage),
  },
  // Relative base + hash routing = the same build works on GitHub Pages
  // (https://nat-160.github.io/LogicLearn/), a custom domain, or any static host.
  base: './',
  // thirdPartyNotices: the licenses of everything in the site, as a file students,
  // teachers and schools can open (linked from the home page).
  plugins: [react(), thirdPartyNotices()],
  build: {
    // The app is one script on purpose. Every lesson needs React and React Flow (about
    // half of it), so splitting would save little. It would also add a way to fail:
    // a deploy removes the old files, so a tab opened before it could no longer fetch
    // the pieces it hadn't loaded yet. `npm run size` (scripts/bundle-size.mjs) keeps an
    // eye on the download size instead; this limit only quiets Vite's own warning.
    chunkSizeWarningLimit: 900,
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
