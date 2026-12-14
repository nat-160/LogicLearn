/**
 * "Save my progress to a file" and "Load progress from a file".
 *
 * Progress lives only in this browser, and browsers can erase it: Safari after 7 days
 * without a visit, shared or guest-mode Chromebooks when the session ends. A progress file
 * lets a student keep it, or move it to another computer. The file holds:
 *
 *   - steps:    the same records as the progress store (no personal information);
 *   - work:     the circuits saved on lesson steps, so unfinished work moves too;
 *   - unlocked: lessons opened with a teacher's unlock code;
 *   - state:    each project's chosen brief, and where each prediction challenge is.
 *
 * Loading a file never undoes progress (mergeProgress) and never overwrites a circuit or
 * a brief choice this browser already has. A prediction is taken from the file only if it
 * is further along, so a student never gets back a circuit whose values they have seen.
 * Older files have no `unlocked` or `state`; older versions of the app ignore them.
 * Files are untrusted: every part is checked as it is loaded.
 * The site's storage prefix is never written, so files from the live site and the test
 * version can be loaded into either.
 */
import { loadCircuit, type CircuitDoc, type Prediction } from '../sim';
import { isVariant, parsePredictState } from './predictState';
import { isFurtherAlong, type PredictionPlace } from './predictVariants';
import { isStepKey, mergeProgress, parseProgress, type ProgressMap } from './progress';

export const PROGRESS_FORMAT = 'logiclearn-progress';
export const PROGRESS_FILE_VERSION = 1;

/** A step's saved circuit, as stored by stepWork.ts. */
export interface SavedWork {
  /** Fingerprint of the step's starter parts (stepWork.ts starterFingerprint). */
  starter: string;
  doc: CircuitDoc;
  /** A project's rule as the student wrote it, [row][output] (0, 1 or not yet chosen). */
  rule?: Prediction[][];
}

/** A saved project rule, checked: rows of 0, 1 or null, of sensible size. */
function parseRule(raw: unknown): Prediction[][] | undefined {
  const ok =
    Array.isArray(raw) &&
    raw.length <= 1024 &&
    raw.every(
      (row) =>
        Array.isArray(row) &&
        row.length <= 16 &&
        row.every((c) => c === 0 || c === 1 || c === null),
    );
  return ok ? (raw as Prediction[][]) : undefined;
}

export interface ProgressFile {
  format: typeof PROGRESS_FORMAT;
  version: typeof PROGRESS_FILE_VERSION;
  exportedAt: string;
  site: 'live' | 'dev';
  steps: ProgressMap;
  /** Saved circuits by "lesson/step". */
  work: Record<string, SavedWork>;
  /** Lessons opened with a teacher's unlock code. */
  unlocked?: string[];
  /** Brief choices and predictions, by "brief:lesson/step" or "predict:lesson/step". */
  state?: Record<string, unknown>;
}

export function buildProgressFile(
  steps: ProgressMap,
  work: Record<string, SavedWork>,
  site: 'live' | 'dev',
  now = new Date(),
  extras: { unlocked?: Iterable<string>; state?: Record<string, unknown> } = {},
): ProgressFile {
  return {
    format: PROGRESS_FORMAT,
    version: PROGRESS_FILE_VERSION,
    exportedAt: now.toISOString(),
    site,
    steps,
    work,
    unlocked: [...(extras.unlocked ?? [])],
    state: extras.state ?? {},
  };
}

/** The file name offered when saving, e.g. "logiclearn-progress-2026-11-04.json". */
export function progressFileName(site: 'live' | 'dev', now = new Date()): string {
  const date = now.toISOString().slice(0, 10);
  return `logiclearn-progress${site === 'dev' ? '-test-version' : ''}-${date}.json`;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** A saved circuit from untrusted data, or undefined if it isn't valid. */
export function parseSavedWork(raw: unknown): SavedWork | undefined {
  if (!isRecord(raw) || typeof raw.starter !== 'string' || raw.starter.length > 5000) {
    return undefined;
  }
  const result = loadCircuit(raw.doc);
  if (!result.ok) return undefined;
  if (raw.rule === undefined) return { starter: raw.starter, doc: result.doc };
  const rule = parseRule(raw.rule);
  return rule ? { starter: raw.starter, doc: result.doc, rule } : undefined;
}

/** What a progress file holds, checked. */
export interface ProgressFileContents {
  steps: ProgressMap;
  work: Record<string, SavedWork>;
  unlocked: string[];
  state: Record<string, unknown>;
}

export type ParsedProgressFile =
  ({ ok: true } & ProgressFileContents) | { ok: false; error: string };

const isLessonId = (v: unknown): v is string =>
  typeof v === 'string' && /^[a-z0-9-]{1,64}$/.test(v);

/** A saved prediction's place, checked enough to compare (all of it is checked on use). */
function predictionPlace(v: unknown): PredictionPlace | undefined {
  return isRecord(v) && isVariant(v.variant) && typeof v.revealed === 'boolean'
    ? (v as unknown as PredictionPlace)
    : undefined;
}

/**
 * One entry of a file's `state`, or undefined if it isn't valid. The step views check
 * the rest when they use it (a brief that exists, a prediction that fits the step).
 */
function parseStateEntry(key: string, value: unknown): unknown {
  const match = /^(brief|predict):(.+)$/.exec(key);
  if (!match || !isStepKey(match[2])) return undefined;
  if (match[1] === 'brief') return isLessonId(value) ? value : undefined;
  const small = JSON.stringify(value).length <= 20_000;
  return small && predictionPlace(value) ? value : undefined;
}

/** Read a progress file's text. Damaged steps and circuits are skipped, not fatal. */
export function parseProgressFile(text: string): ParsedProgressFile {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "That file isn't a LogicLearn progress file." };
  }
  if (!isRecord(raw) || raw.format !== PROGRESS_FORMAT) {
    return { ok: false, error: "That file isn't a LogicLearn progress file." };
  }
  if (typeof raw.version !== 'number' || raw.version > PROGRESS_FILE_VERSION) {
    return {
      ok: false,
      error: 'That file was made by a newer version of LogicLearn. Reload the page and try again.',
    };
  }
  const work: Record<string, SavedWork> = {};
  if (isRecord(raw.work)) {
    for (const [key, value] of Object.entries(raw.work).slice(0, 1000)) {
      const saved = isStepKey(key) ? parseSavedWork(value) : undefined;
      if (saved) work[key] = saved;
    }
  }
  const unlocked = Array.isArray(raw.unlocked) ? raw.unlocked.slice(0, 200).filter(isLessonId) : [];
  const state: Record<string, unknown> = {};
  if (isRecord(raw.state)) {
    for (const [key, value] of Object.entries(raw.state).slice(0, 1000)) {
      const entry = parseStateEntry(key, value);
      if (entry !== undefined) state[key] = entry;
    }
  }
  return { ok: true, steps: parseProgress(raw.steps), work, unlocked, state };
}

export interface ImportReport {
  /** Steps this browser had no record of. */
  added: number;
  /** Steps whose record changed (e.g. a step became done). */
  updated: number;
  /** Saved circuits copied in, because this browser had none for that step. */
  restored: number;
  /** Saved circuits skipped, because this browser already has work on that step. */
  kept: number;
  /** Lessons opened with a code that this browser hadn't opened yet. */
  opened: number;
  /** Brief choices and predictions copied in. */
  states: number;
}

/** What this browser already has, besides progress and circuits. */
export interface LocalExtras {
  unlocked: ReadonlySet<string>;
  /** The step state saved under "<kind>:lesson/step", or null. */
  state(key: string): unknown;
  /** The circuits of the prediction step saved under "predict:lesson/step". */
  predictCircuits?(key: string): readonly CircuitDoc[] | undefined;
}

const NO_EXTRAS: LocalExtras = { unlocked: new Set(), state: () => null };

/**
 * What loading a file would do: the merged progress, the circuits, unlocked lessons and
 * step state to copy in, and a report for the student. `hasLocalWork(key)` says whether
 * this browser already has a circuit saved for a step.
 */
export function planImport(
  local: ProgressMap,
  incoming: Pick<ProgressFileContents, 'steps' | 'work'> & Partial<ProgressFileContents>,
  hasLocalWork: (stepKey: string) => boolean,
  localExtras: LocalExtras = NO_EXTRAS,
): {
  steps: ProgressMap;
  restore: Record<string, SavedWork>;
  unlock: string[];
  restoreState: Record<string, unknown>;
  report: ImportReport;
} {
  const steps = mergeProgress(local, incoming.steps);
  const report: ImportReport = { added: 0, updated: 0, restored: 0, kept: 0, opened: 0, states: 0 };
  for (const key of Object.keys(incoming.steps)) {
    if (!local[key]) report.added++;
    else if (JSON.stringify(local[key]) !== JSON.stringify(steps[key])) report.updated++;
  }
  const restore: Record<string, SavedWork> = {};
  for (const [key, saved] of Object.entries(incoming.work)) {
    if (hasLocalWork(key)) report.kept++;
    else {
      restore[key] = saved;
      report.restored++;
    }
  }
  const unlock = (incoming.unlocked ?? []).filter((id) => !localExtras.unlocked.has(id));
  report.opened = unlock.length;
  const restoreState: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(incoming.state ?? {})) {
    const mine = localExtras.state(key);
    // Compared as the step reads them: a save from before the circuits were renumbered
    // (no "numbering") means another circuit than its number says now.
    const circuits = key.startsWith('predict:') ? localExtras.predictCircuits?.(key) : undefined;
    const placeOf = (v: unknown) =>
      circuits ? (parsePredictState(v, circuits) ?? undefined) : predictionPlace(v);
    const mineAt = placeOf(mine);
    const theirsAt = placeOf(value);
    // A brief choice only fills a gap; a prediction also replaces one that is behind (on
    // the same circuits: the fingerprint says the lesson hasn't changed in between).
    const sameCircuits =
      isRecord(mine) && isRecord(value) && mine.fingerprint === value.fingerprint;
    const take =
      mine === null ||
      (key.startsWith('predict:') &&
        sameCircuits &&
        mineAt &&
        theirsAt &&
        isFurtherAlong(theirsAt, mineAt));
    if (take) restoreState[key] = value;
  }
  report.states = Object.keys(restoreState).length;
  return { steps, restore, unlock, restoreState, report };
}

/** The report in a sentence, e.g. "Loaded: 3 steps added, 1 updated, 2 circuits restored." */
export function describeImport(report: ImportReport): string {
  const parts = [`${report.added} ${report.added === 1 ? 'step' : 'steps'} added`];
  parts.push(`${report.updated} updated`);
  if (report.restored)
    parts.push(
      `${report.restored} saved ${report.restored === 1 ? 'circuit' : 'circuits'} restored`,
    );
  if (report.kept) {
    const what = report.kept === 1 ? 'saved circuit' : 'saved circuits';
    parts.push(`${report.kept} ${what} not replaced (this browser already had work there)`);
  }
  if (report.opened) {
    parts.push(
      `${report.opened} ${report.opened === 1 ? 'lesson' : 'lessons'} opened with a teacher's code`,
    );
  }
  if (report.states) {
    parts.push(
      `${report.states} ${report.states === 1 ? 'prediction or project choice' : 'predictions and project choices'} restored`,
    );
  }
  return `Progress loaded: ${parts.join(', ')}.`;
}
