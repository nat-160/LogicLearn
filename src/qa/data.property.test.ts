/**
 * Property tests on untrusted data (QA pass 1): saved progress, progress files, codes,
 * preferences, routes, circuit files and lesson text. Whatever arrives – damaged,
 * edited, or hostile – parsing must never throw and must only return valid values.
 */
import { parseRoute } from '../app/routes';
import { completionCode, readCompletionCode } from '../lessons/codes';
import { parseStepText, parseWalkthroughText } from '../lessons/lessonText';
import { mergeProgress, parseProgress, type ProgressMap } from '../lessons/progress';
import { buildProgressFile, parseProgressFile } from '../lessons/progressFile';
import { sanitizePreferences } from '../settings/preferences';
import { loadCircuit, parseCircuit } from '../sim';
import { junk, seeded } from './random';

const N = 500;

/** Every record looks the way the rest of the app expects. */
function expectValidProgress(map: ProgressMap) {
  expect(Object.getPrototypeOf(map)).toBe(Object.prototype);
  for (const [key, step] of Object.entries(map)) {
    expect(key).toMatch(/^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/);
    expect(typeof step.done).toBe('boolean');
    for (const n of [step.attempts, step.hintsUsed]) {
      expect(Number.isInteger(n) && n >= 0).toBe(true);
    }
    expect(step.triedRows).toEqual([...new Set(step.triedRows)].sort((a, b) => a - b));
    for (const r of step.triedRows) expect(Number.isInteger(r) && r >= 0 && r <= 1023).toBe(true);
    expect(typeof step.firstSeen).toBe('string');
    expect(typeof step.lastSeen).toBe('string');
  }
}

describe('untrusted data', () => {
  const rng = seeded(42);

  it('saved progress: junk is rebuilt into valid records', () => {
    for (let i = 0; i < N; i++) expectValidProgress(parseProgress(junk(rng)));
  });

  it('merging progress never undoes progress', () => {
    for (let i = 0; i < N; i++) {
      const a = parseProgress(junk(rng));
      const b = parseProgress(junk(rng));
      const merged = mergeProgress(a, b);
      expectValidProgress(merged);
      for (const side of [a, b]) {
        for (const [key, step] of Object.entries(side)) {
          expect(merged[key].done || !step.done).toBe(true);
          expect(merged[key].attempts).toBeGreaterThanOrEqual(step.attempts);
        }
      }
    }
  });

  it('progress files: junk, cut-off and edited files are refused or cleaned, never thrown', () => {
    const good = JSON.stringify(buildProgressFile({}, {}, 'live'));
    for (let i = 0; i < N; i++) {
      const cut = good.slice(0, Math.floor(rng() * good.length));
      const edited = JSON.stringify({
        ...JSON.parse(good),
        steps: junk(rng),
        work: junk(rng),
        unlocked: junk(rng),
        state: junk(rng),
      });
      for (const text of [cut, edited, JSON.stringify(junk(rng))]) {
        const parsed = parseProgressFile(text);
        if (parsed.ok) {
          expectValidProgress(parsed.steps);
          // Only lesson ids, and only brief choices and predictions of the right shape.
          for (const id of parsed.unlocked) expect(id).toMatch(/^[a-z0-9-]{1,64}$/);
          for (const [key, value] of Object.entries(parsed.state)) {
            expect(key).toMatch(/^(brief|predict):/);
            if (key.startsWith('brief:')) expect(typeof value).toBe('string');
            else expect(value).toMatchObject({ variant: expect.any(Number) });
          }
        } else expect(parsed.error.length).toBeGreaterThan(5);
      }
    }
  });

  it('circuits from files and links: junk is refused with a message, never thrown', () => {
    for (let i = 0; i < N; i++) {
      const raw = junk(rng);
      const result = loadCircuit(raw);
      if (!result.ok) expect(result.errors.length).toBeGreaterThan(0);
      expect(parseCircuit(JSON.stringify(raw ?? null)).ok).toBe(result.ok);
    }
  });

  it('preferences: junk falls back to valid settings', () => {
    for (let i = 0; i < N; i++) {
      const p = sanitizePreferences(junk(rng));
      expect(['standard', 'high', null]).toContain(p.contrast);
      expect(p.speechRate).toBeGreaterThanOrEqual(0.5);
      expect(p.speechRate).toBeLessThanOrEqual(2);
      expect(typeof p.sounds).toBe('boolean');
    }
  });

  it('routes: any address gives a known page', () => {
    const parts = [
      'lesson',
      'practice',
      'complete',
      'walkthrough',
      'teacher',
      'guide',
      'share',
      'report',
      'lessons',
      'not-and',
      '3',
      '-1',
      '%2F',
      '__proto__',
      '',
      '..',
    ];
    for (let i = 0; i < N; i++) {
      const hash =
        '#/' +
        Array.from(
          { length: Math.floor(rng() * 5) },
          () => parts[Math.floor(rng() * parts.length)],
        ).join('/');
      const route = parseRoute(hash);
      expect([
        'home',
        'sandbox',
        'lessons',
        'lesson',
        'share',
        'report',
        'teacher',
        'not-found',
      ]).toContain(route.page);
      if (route.page === 'lesson') expect(route.step).toBeGreaterThanOrEqual(1);
    }
  });

  it('lesson text: any Markdown parses into a title, text and lists', () => {
    const bits = [
      '# Title',
      '<!-- draft -->',
      '<!-- hints -->',
      '<!-- frames -->',
      '- item',
      '1. one',
      'text',
      '',
      '  continued',
      '#no-space',
      '<!--hints-->',
    ];
    for (let i = 0; i < N; i++) {
      const md = Array.from(
        { length: Math.floor(rng() * 12) },
        () => bits[Math.floor(rng() * bits.length)],
      ).join('\n');
      const step = parseStepText(md);
      expect(Array.isArray(step.hints)).toBe(true);
      const walk = parseWalkthroughText(md);
      expect(Array.isArray(walk.captions)).toBe(true);
    }
  });

  it('completion codes: random sets of lessons and days round-trip; junk is refused', async () => {
    for (let i = 0; i < 200; i++) {
      const finished = [
        ...new Set(Array.from({ length: Math.floor(rng() * 10) }, () => Math.floor(rng() * 16))),
      ].sort((a, b) => a - b);
      const day = Math.floor(rng() * 4096);
      expect(await readCompletionCode(await completionCode({ finished, day }))).toEqual({
        finished,
        day,
      });
      expect(await readCompletionCode(JSON.stringify(junk(rng)) ?? '')).toBeNull();
    }
  });
});
