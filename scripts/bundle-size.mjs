/**
 * Checks how much a student's browser has to download before LogicLearn starts:
 * `npm run size`, after `npm run build`. CI runs it on every push.
 *
 * The whole app is one script (see vite.config.ts for why it isn't split up). That is
 * fine at its present size, but it grows a little with every feature and lesson, and
 * nobody notices a slow start on a fast computer. So there is a budget: when the script
 * outgrows it, CI fails, and the choice is made on purpose: trim something, split the
 * script, or raise the number here.
 *
 * Sizes are gzipped, which is how GitHub Pages sends the files.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { gzipSync } from 'node:zlib';

/** The most each kind of file may weigh in total, gzipped, in kB (1 kB = 1000 bytes). */
const BUDGET_KB = {
  // 240 kB in December 2026: React and React Flow are about half, the lesson text a sixth.
  '.js': 270,
  // 10.4 kB in December 2026.
  '.css': 14,
};

const dir = join(process.cwd(), 'dist', 'assets');
let files;
try {
  files = readdirSync(dir);
} catch {
  console.error('No dist/assets folder: run "npm run build" first.');
  process.exit(1);
}

const kB = (bytes) => (bytes / 1000).toFixed(1);
let over = false;

for (const [extension, budget] of Object.entries(BUDGET_KB)) {
  // The dyslexia-friendly font's stylesheet is only downloaded when that setting is on.
  const started = files.filter((f) => f.endsWith(extension) && !f.startsWith('dyslexia-font'));
  const bytes = started.reduce((sum, f) => sum + gzipSync(readFileSync(join(dir, f))).length, 0);
  const tooBig = bytes > budget * 1000;
  over ||= tooBig;
  console.log(
    `${tooBig ? '✘' : '✔'} ${extension.padEnd(4)} ${kB(bytes).padStart(6)} kB gzipped ` +
      `(budget ${budget} kB, ${started.length} file${started.length === 1 ? '' : 's'})`,
  );
}

if (over) {
  console.error(
    '\nThe site is over its download budget. Trim it, split the script, or raise the ' +
      'budget in scripts/bundle-size.mjs if the growth is worth it.',
  );
  process.exit(1);
}
