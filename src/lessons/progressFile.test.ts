import { buildCircuit } from '../sim';
import {
  buildProgressFile,
  describeImport,
  parseProgressFile,
  planImport,
  progressFileName,
  type SavedWork,
} from './progressFile';
import { circuitToTableLesson } from './content/circuit-to-table';
import { freshState, savedForm } from './predictState';
import { nextVariant } from './predictVariants';
import type { StepProgress } from './progress';

const step = (over: Partial<StepProgress> = {}): StepProgress => ({
  done: false,
  attempts: 0,
  hintsUsed: 0,
  triedRows: [],
  firstSeen: '',
  lastSeen: '',
  ...over,
});

const circuit = buildCircuit({
  name: 'Build NOT',
  parts: [
    { id: 'A', type: 'SWITCH', locked: true },
    { id: 'n', type: 'NOT' },
    { id: 'Y', type: 'LIGHT', locked: true },
  ],
  wires: [
    ['A', 'n'],
    ['n', 'Y'],
  ],
});
const work: SavedWork = { starter: 'A:SWITCH:|Y:LIGHT:', doc: circuit };

describe('progress files', () => {
  it('round-trip: what is saved can be loaded again', () => {
    const steps = { 'not-and/build-not': step({ done: true, attempts: 2, triedRows: [0, 1] }) };
    const file = buildProgressFile(steps, { 'not-and/build-not': work }, 'live');
    const parsed = parseProgressFile(JSON.stringify(file));
    expect(parsed).toEqual({
      ok: true,
      steps,
      work: { 'not-and/build-not': work },
      unlocked: [],
      state: {},
    });
  });

  it('refuses files that are not progress files, or come from a newer version', () => {
    expect(parseProgressFile('not json')).toMatchObject({ ok: false });
    expect(parseProgressFile(JSON.stringify(circuit))).toMatchObject({ ok: false });
    const newer = { ...buildProgressFile({}, {}, 'live'), version: 2 };
    expect(parseProgressFile(JSON.stringify(newer))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/newer version/),
    });
  });

  it("keeps a project's rule with its circuit, and drops a damaged rule's work", () => {
    const project: SavedWork = { ...work, rule: [[0], [1], [null], [1]] };
    const file = buildProgressFile({}, { 'unit-1-project/build--voting': project }, 'live');
    const parsed = parseProgressFile(JSON.stringify(file));
    expect(parsed.ok && parsed.work).toEqual({ 'unit-1-project/build--voting': project });
    const raw = JSON.parse(JSON.stringify(file));
    raw.work['unit-1-project/build--voting'].rule = [[2]];
    const damaged = parseProgressFile(JSON.stringify(raw));
    expect(damaged.ok && damaged.work).toEqual({});
  });

  it('skips damaged steps and circuits but keeps the rest', () => {
    const file = {
      ...buildProgressFile({ 'not-and/a': step({ done: true }) }, { 'not-and/a': work }, 'dev'),
    };
    const raw = JSON.parse(JSON.stringify(file));
    raw.steps['not-and/b'] = { done: 'maybe' };
    raw.work['not-and/b'] = { starter: 'x', doc: { components: 'nope' } };
    raw.work['../../evil'] = work;
    const parsed = parseProgressFile(JSON.stringify(raw));
    expect(parsed.ok && Object.keys(parsed.steps)).toEqual(['not-and/a']);
    expect(parsed.ok && Object.keys(parsed.work)).toEqual(['not-and/a']);
  });

  it('names the file by date, and marks files from the test version', () => {
    const day = new Date('2026-11-04T12:00:00Z');
    expect(progressFileName('live', day)).toBe('logiclearn-progress-2026-11-04.json');
    expect(progressFileName('dev', day)).toBe('logiclearn-progress-test-version-2026-11-04.json');
  });
});

describe('loading a progress file', () => {
  const local = {
    'not-and/what-is-a-gate': step({ done: true }),
    'not-and/build-not': step({ attempts: 1 }),
  };
  const incoming = {
    steps: {
      'not-and/build-not': step({ done: true, attempts: 3 }),
      'not-and/meet-and': step({ done: true }),
    },
    work: { 'not-and/build-not': work, 'not-and/build-and': work },
  };

  it('never undoes progress, and never overwrites a circuit this browser already has', () => {
    const plan = planImport(local, incoming, (key) => key === 'not-and/build-not');
    expect(plan.steps['not-and/what-is-a-gate'].done).toBe(true);
    expect(plan.steps['not-and/build-not']).toMatchObject({ done: true, attempts: 3 });
    expect(Object.keys(plan.restore)).toEqual(['not-and/build-and']);
    expect(plan.report).toEqual({
      added: 1,
      updated: 1,
      restored: 1,
      kept: 1,
      opened: 0,
      states: 0,
    });
  });

  it('says what happened in a sentence', () => {
    const report = { added: 1, updated: 1, restored: 1, kept: 1, opened: 0, states: 0 };
    expect(describeImport(report)).toBe(
      'Progress loaded: 1 step added, 1 updated, 1 saved circuit restored, 1 saved circuit not replaced (this browser already had work there).',
    );
    expect(describeImport({ ...report, kept: 0, opened: 2, states: 1 })).toBe(
      "Progress loaded: 1 step added, 1 updated, 1 saved circuit restored, 2 lessons opened with a teacher's code, 1 prediction or project choice restored.",
    );
  });
});

describe('unlock codes, brief choices and predictions in a progress file', () => {
  const prediction = (variant: number, revealed: boolean) => ({
    fingerprint: 'A:SWITCH',
    variant,
    revealed,
    cells: [[null]],
  });
  const file = buildProgressFile({}, {}, 'live', new Date(), {
    unlocked: new Set(['nand-nor', 'adders']),
    state: {
      'brief:unit-1-project/build': 'voting',
      'predict:circuit-to-table/challenge': prediction(2, true),
      'predict:circuit-to-table/predict-two': prediction(0, false),
    },
  });

  it('are saved and loaded back', () => {
    const parsed = parseProgressFile(JSON.stringify(file));
    expect(parsed).toMatchObject({ ok: true, unlocked: ['nand-nor', 'adders'] });
    expect(parsed.ok && parsed.state).toEqual(file.state);
  });

  it('are checked: damaged entries are skipped', () => {
    const raw = {
      ...file,
      unlocked: ['nand-nor', 'NOT AN ID', 7, '../x'],
      state: {
        'brief:unit-1-project/build': { not: 'a brief id' },
        'predict:circuit-to-table/challenge': { variant: 'two', revealed: true },
        'predict:not a step key': prediction(1, false),
        'predict:circuit-to-table/find-the-row': prediction(2 ** 53, false), // would hang
        'work:not-and/build-not': 'other kinds are not in the file',
        'predict:circuit-to-table/predict-two': prediction(0, false),
      },
    };
    const parsed = parseProgressFile(JSON.stringify(raw));
    expect(parsed).toMatchObject({ ok: true, unlocked: ['nand-nor'] });
    expect(parsed.ok && Object.keys(parsed.state)).toEqual([
      'predict:circuit-to-table/predict-two',
    ]);
  });

  it('files from before they were saved still load', () => {
    const older: Partial<typeof file> = { ...file };
    delete older.unlocked;
    delete older.state;
    expect(parseProgressFile(JSON.stringify(older))).toMatchObject({
      ok: true,
      unlocked: [],
      state: {},
    });
  });

  it('opens new lessons, fills gaps, and only takes a prediction that is further along', () => {
    const parsed = parseProgressFile(JSON.stringify(file));
    if (!parsed.ok) throw new Error('not loaded');
    const mine: Record<string, unknown> = {
      'brief:unit-1-project/build': 'door-alarm', // chosen here: kept
      'predict:circuit-to-table/challenge': prediction(1, true), // behind the file's: replaced
      'predict:circuit-to-table/predict-two': prediction(0, true), // ahead of the file's: kept
    };
    const plan = planImport({}, parsed, () => false, {
      unlocked: new Set(['adders']),
      state: (key) => mine[key] ?? null,
    });
    expect(plan.unlock).toEqual(['nand-nor']);
    expect(plan.restoreState).toEqual({
      'predict:circuit-to-table/challenge': prediction(2, true),
    });
    expect(plan.report).toMatchObject({ opened: 1, states: 1 });

    // In a browser without any of it, everything is copied in.
    const fresh = planImport({}, parsed, () => false);
    expect(Object.keys(fresh.restoreState)).toHaveLength(3);
  });

  it('compares a prediction saved before the renumbering as the step reads it', () => {
    const challenge = circuitToTableLesson.steps.find((s) => s.id === 'challenge');
    if (challenge?.kind !== 'predict') throw new Error('challenge step missing');
    const circuits = challenge.circuits;
    const key = 'predict:circuit-to-table/challenge';
    // The file: the first reordered circuit, already checked (its values seen).
    const next = nextVariant(circuits, circuits.length - 1);
    const theirs = savedForm(circuits, { ...freshState(circuits, next), revealed: true });
    // This browser: an old save past the written circuits, which now reads as that same
    // circuit, not yet checked. Its bigger number must not make it look further along.
    const old: Record<string, unknown> = {
      ...savedForm(circuits, freshState(circuits)),
      variant: circuits.length + 2,
    };
    delete old.numbering;
    const file = buildProgressFile({}, {}, 'live', new Date(), {
      unlocked: new Set(),
      state: { [key]: theirs },
    });
    const parsed = parseProgressFile(JSON.stringify(file));
    if (!parsed.ok) throw new Error('not loaded');
    const plan = planImport({}, parsed, () => false, {
      unlocked: new Set(),
      state: (k) => (k === key ? old : null),
      predictCircuits: () => circuits,
    });
    expect(plan.restoreState).toEqual({ [key]: theirs });
  });
});
