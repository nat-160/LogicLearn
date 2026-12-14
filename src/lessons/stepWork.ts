/**
 * A student's saved work on a lesson step (the circuit they are building), kept in this
 * browser so a reload doesn't lose it.
 *
 * Saved work is stored with a fingerprint of the step's starter parts. If the lesson is
 * updated later (its locked parts change), old work no longer fits the task and is
 * ignored, so the student starts from the new starter instead of getting stuck.
 */
import { loadCircuit, type CircuitDoc } from '../sim';
import { listLocalKeys, readLocal, storageKey, writeLocal } from '../storage/storage';
import { parseSavedWork, type SavedWork } from './progressFile';
import { stepKey } from './progress';

/** Where a step's work is saved: "logiclearn:work:<lesson>/<step>". */
export function workKey(lessonId: string, stepId: string): string {
  return storageKey(`work:${stepKey(lessonId, stepId)}`);
}

const WORK_PREFIX = 'work:';

/** Every saved circuit in this browser, by "lesson/step" (for the progress file). */
export function readAllWork(): Record<string, SavedWork> {
  const out: Record<string, SavedWork> = {};
  for (const name of listLocalKeys(WORK_PREFIX)) {
    try {
      const saved = parseSavedWork(JSON.parse(readLocal(storageKey(name)) ?? 'null'));
      if (saved) out[name.slice(WORK_PREFIX.length)] = saved;
    } catch {
      // A damaged save is left out of the file.
    }
  }
  return out;
}

/** Whether this browser has a saved circuit for "lesson/step". */
export function hasWork(key: string): boolean {
  return readLocal(storageKey(`${WORK_PREFIX}${key}`)) !== null;
}

/** Save a circuit for "lesson/step" (when loading a progress file). */
export function writeWork(key: string, saved: SavedWork): void {
  writeLocal(storageKey(`${WORK_PREFIX}${key}`), JSON.stringify(saved));
}

export function starterFingerprint(starter: CircuitDoc): string {
  return starter.components
    .filter((c) => c.locked)
    .map((c) => `${c.id}:${c.type}:${c.label ?? ''}`)
    .join('|');
}

/**
 * A saved circuit with its step's truth-table column order: the lesson decides the order
 * (the 2-bit adder reads A1 A0), whatever the saved copy says, and work saved before the
 * step had an order gets it too.
 */
export function withStarterColumns(doc: CircuitDoc, starter: CircuitDoc): CircuitDoc {
  const rest = { ...doc };
  delete rest.columns;
  return starter.columns ? { ...rest, columns: starter.columns } : rest;
}

/**
 * A saved circuit with the step's own rules about its starter parts: the lesson decides
 * which of them are locked or kept (can't be deleted), whatever the saved copy says, so
 * work saved before a part was kept can't delete it either. Parts the student added are
 * left as they are.
 */
export function withStarterFlags(doc: CircuitDoc, starter: CircuitDoc): CircuitDoc {
  const fromStarter = new Map(starter.components.map((c) => [c.id, c]));
  return {
    ...doc,
    components: doc.components.map((c) => {
      const own = fromStarter.get(c.id);
      if (!own || own.type !== c.type) return c;
      const copy = { ...c };
      delete copy.locked;
      delete copy.keep;
      return { ...copy, ...(own.locked && { locked: true }), ...(own.keep && { keep: true }) };
    }),
  };
}

/** A saved circuit made to fit its step again: the step's column order and part rules. */
function fitToStarter(doc: CircuitDoc, starter: CircuitDoc): CircuitDoc {
  return withStarterFlags(withStarterColumns(doc, starter), starter);
}

export function saveWork(key: string, starter: CircuitDoc, doc: CircuitDoc): void {
  writeLocal(key, JSON.stringify({ starter: starterFingerprint(starter), doc }));
}

/** A project's saved circuit and rule (the rule is saved with the circuit). */
export function loadProjectWork(key: string, starter: CircuitDoc): SavedWork | null {
  try {
    const saved = parseSavedWork(JSON.parse(readLocal(key) ?? 'null'));
    return saved && saved.starter === starterFingerprint(starter)
      ? { ...saved, doc: fitToStarter(saved.doc, starter) }
      : null;
  } catch {
    return null;
  }
}

export function saveProjectWork(
  key: string,
  starter: CircuitDoc,
  doc: CircuitDoc,
  rule: SavedWork['rule'],
): void {
  const saved: SavedWork = { starter: starterFingerprint(starter), doc, ...(rule && { rule }) };
  writeLocal(key, JSON.stringify(saved));
}

export function loadWork(key: string, starter: CircuitDoc): CircuitDoc | null {
  try {
    const saved: unknown = JSON.parse(readLocal(key) ?? 'null');
    if (!saved || typeof saved !== 'object') return null;
    const { starter: fingerprint, doc } = saved as { starter?: unknown; doc?: unknown };
    if (fingerprint !== starterFingerprint(starter)) return null;
    const result = loadCircuit(doc);
    return result.ok ? fitToStarter(result.doc, starter) : null;
  } catch {
    return null;
  }
}

/**
 * Other per-step state kept in this browser (a prediction in progress, a project's rule):
 * saved as JSON under "logiclearn:<kind>:<lesson>/<step>". What comes back is untrusted
 * and must be checked by the caller.
 */
export function stepStateKey(kind: string, lessonId: string, stepId: string): string {
  return storageKey(`${kind}:${stepKey(lessonId, stepId)}`);
}

export function saveStepState(
  kind: string,
  lessonId: string,
  stepId: string,
  value: unknown,
): void {
  writeLocal(stepStateKey(kind, lessonId, stepId), JSON.stringify(value));
}

/** Kinds of step state that a progress file carries. */
export const FILE_STATE_KINDS = ['brief', 'predict'] as const;

/** Every saved brief choice and prediction, by "<kind>:<lesson>/<step>" (for the file). */
export function readAllStepState(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const kind of FILE_STATE_KINDS) {
    for (const name of listLocalKeys(`${kind}:`)) {
      const value = readStepState(name);
      if (value !== null) out[name] = value;
    }
  }
  return out;
}

/** The step state saved under "<kind>:<lesson>/<step>", or null. Untrusted. */
export function readStepState(name: string): unknown {
  try {
    return JSON.parse(readLocal(storageKey(name)) ?? 'null');
  } catch {
    return null;
  }
}

/** Save step state under "<kind>:<lesson>/<step>" (when loading a progress file). */
export function writeStepState(name: string, value: unknown): void {
  writeLocal(storageKey(name), JSON.stringify(value));
}

export function loadStepState(kind: string, lessonId: string, stepId: string): unknown {
  try {
    return JSON.parse(readLocal(stepStateKey(kind, lessonId, stepId)) ?? 'null');
  } catch {
    return null;
  }
}
