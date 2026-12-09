// Checks the lesson-writer agent's proposed lesson text before the author proofreads it,
// and puts an approved proposal in place. Only the structure is checked here (the markers,
// the title, hints, walkthrough frames, {placeholders}, picture descriptions); the words
// are for the author to judge. See docs/lesson-writing.md and /write-lesson-text.
//
// Proposals live in .lesson-review/<lesson>/<locale>/<file>.md (not committed), next to
// the file each one would replace: src/lessons/content/<lesson>/<locale>/<file>.md.
//
//   npm run lessons:review                      check every proposal
//   npm run lessons:review -- not-and           check one lesson's proposals
//   npm run lessons:review -- approve not-and/en-US/challenge.md
//                                               put an approved proposal in place
//
// "approve" checks the proposal, copies it over the draft, formats it with Prettier and
// runs the lesson tests. If anything fails, the draft is put back and the proposal kept.
//
// The patterns match src/lessons/types.ts and scripts/lesson-drafts.mjs.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DRAFT = /<!--\s*draft\s*-->/i;
const HINTS = /<!--\s*hints\s*-->/i;
const FRAMES = /<!--\s*frames\s*-->/i;
const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/;
const PLACEHOLDER = /\{([a-z]+)\}/g;
const EMPTY_ALT = /!\[\s*\]\(/;

const repo = new URL('../', import.meta.url).pathname;
const reviewRoot = join(repo, '.lesson-review');
const contentRoot = join(repo, 'src/lessons/content');
const dirs = (path) =>
  existsSync(path)
    ? readdirSync(path).filter((name) => statSync(join(path, name)).isDirectory())
    : [];

/** List items after a marker, up to the end of the file. */
function itemsAfter(marker, text) {
  const found = marker.exec(text);
  if (!found) return null;
  return text
    .slice(found.index)
    .split('\n')
    .filter((line) => LIST_ITEM.test(line)).length;
}

const placeholders = (text) =>
  [...new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1]))].sort();

/** Problems (which block approval) and notes (for the author) for one proposal. */
function checkProposal(lesson, locale, file) {
  const problems = [];
  const notes = [];
  const proposal = readFileSync(join(reviewRoot, lesson, locale, file), 'utf8');
  const targetPath = join(contentRoot, lesson, locale, file);
  if (!existsSync(targetPath)) {
    return { problems: [`no lesson file ${relative(repo, targetPath)} to replace`], notes };
  }
  const current = readFileSync(targetPath, 'utf8');

  if (DRAFT.test(proposal)) problems.push('still has the <!-- draft --> marker');
  const lines = proposal.trim().split('\n');
  const title = /^#\s+(.+)/.exec(lines[0] ?? '');
  if (!title) problems.push('the first line must be the title: "# Title"');
  const body = proposal
    .trim()
    .split('\n')
    .slice(1)
    .join('\n')
    .split(HINTS)[0]
    .split(FRAMES)[0]
    .trim();
  if (file === 'lesson.md') {
    if (!body) problems.push('lesson.md needs a one-sentence summary after the title');
  } else if (lesson !== '_shared' && body.length <= 20) {
    problems.push('the text after the title is too short (more than 20 characters needed)');
  }

  const hintsBefore = itemsAfter(HINTS, current);
  const hintsAfter = itemsAfter(HINTS, proposal);
  if (hintsBefore === null && hintsAfter !== null) {
    problems.push(
      'has a <!-- hints --> section, but this file has none (test-outs and explain steps have no hints)',
    );
  } else if (hintsBefore !== null && hintsAfter === null) {
    problems.push('the <!-- hints --> section is missing');
  } else if (hintsBefore !== null) {
    if (hintsAfter < 1) problems.push('the <!-- hints --> section has no hints');
    else if (hintsAfter !== hintsBefore) notes.push(`hints: ${hintsBefore} → ${hintsAfter}`);
    const hintLines = proposal.slice(HINTS.exec(proposal).index).split('\n');
    if (hintLines.some((line) => LIST_ITEM.test(line) && /^\s*\S+\s+show me how/i.test(line))) {
      problems.push('a hint starts with "Show me how" (hints never give the whole answer)');
    }
  }

  const framesBefore = itemsAfter(FRAMES, current);
  const framesAfter = itemsAfter(FRAMES, proposal);
  if (framesBefore !== framesAfter) {
    problems.push(
      `walkthrough frames: the walkthrough has ${framesBefore ?? 0}, the proposal has ${framesAfter ?? 0} (one caption per frame)`,
    );
  }

  const wanted = placeholders(current).join(', ');
  const used = placeholders(proposal).join(', ');
  if (wanted !== used) {
    problems.push(`placeholders must stay exactly the same: {${wanted}} → {${used}}`);
  }
  if (EMPTY_ALT.test(proposal)) problems.push('a picture has no description (alt text)');

  return { problems, notes };
}

function proposalsOf(lesson) {
  const out = [];
  for (const locale of dirs(join(reviewRoot, lesson))) {
    for (const file of readdirSync(join(reviewRoot, lesson, locale)).filter((f) =>
      f.endsWith('.md'),
    )) {
      out.push({ lesson, locale, file });
    }
  }
  return out;
}

function check(lessons) {
  let failed = 0;
  let count = 0;
  for (const lesson of lessons) {
    for (const p of proposalsOf(lesson)) {
      count++;
      const { problems, notes } = checkProposal(p.lesson, p.locale, p.file);
      const name = `${p.lesson}/${p.locale}/${p.file}`;
      if (problems.length) failed++;
      console.log(
        `${problems.length ? 'PROBLEM' : 'ok     '} ${name}${notes.length ? `  (${notes.join('; ')})` : ''}`,
      );
      for (const problem of problems) console.log(`          - ${problem}`);
    }
  }
  console.log(`\n${count} proposal(s) checked, ${failed} with problems.`);
  if (count === 0) console.log('No proposals found in .lesson-review/.');
  return failed === 0;
}

function approve(path) {
  const match = /^([\w-]+)\/([\w-]+)\/([\w-]+\.md)$/.exec(path ?? '');
  if (!match) {
    console.error('Usage: npm run lessons:review -- approve <lesson>/<locale>/<file>.md');
    return false;
  }
  const [, lesson, locale, file] = match;
  const from = join(reviewRoot, lesson, locale, file);
  if (!existsSync(from)) {
    console.error(`No proposal at ${relative(repo, from)}.`);
    return false;
  }
  const { problems } = checkProposal(lesson, locale, file);
  if (problems.length) {
    console.error(`Not approved: ${problems.join('; ')}`);
    return false;
  }
  const to = join(contentRoot, lesson, locale, file);
  const draft = readFileSync(to, 'utf8');
  writeFileSync(to, readFileSync(from, 'utf8'));
  const run = (args) => spawnSync('npx', args, { cwd: repo, encoding: 'utf8' });
  for (const [what, args] of [
    ['Prettier', ['prettier', '--write', to]],
    ['The lesson tests', ['vitest', 'run', 'src/lessons']],
  ]) {
    const result = run(args);
    if (result.status !== 0) {
      writeFileSync(to, draft);
      const output = `${result.stdout}${result.stderr}`.trim().split('\n').slice(-40).join('\n');
      console.error(
        `${output}\n\nNot approved: ${what} failed with this text. The draft is back in place and the proposal is kept.`,
      );
      return false;
    }
  }
  rmSync(from);
  console.log(`Approved: ${relative(repo, to)} is in place, formatted, and the lesson tests pass.`);
  return true;
}

const [command, ...rest] = process.argv.slice(2);
const ok = command === 'approve' ? approve(rest[0]) : check(command ? [command] : dirs(reviewRoot));
process.exit(ok ? 0 : 1);
