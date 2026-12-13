import { computeTruthTable, type CircuitDoc } from '../sim';
import { circuitToTableLesson } from './content/circuit-to-table';
import { parseProgressFile } from './progressFile';
import {
  circuitChanged,
  currentWiring,
  freshState,
  MAX_VARIANT,
  parsePredictState,
  savedForm,
  wiringFingerprint,
  type PredictState,
} from './predictState';
import { nextVariant, variantCircuit } from './predictVariants';
import { isPredictStep } from './types';

const step = circuitToTableLesson.steps.find((s) => s.id === 'challenge');
if (!step || !isPredictStep(step)) throw new Error('Lesson 4 has no prediction challenge');
const circuits = step.circuits;
/** A save as it was before variants were relabelled: no `numbering`. */
const oldSave = (state: PredictState) => {
  const saved: Partial<ReturnType<typeof savedForm>> = savedForm(circuits, state);
  delete saved.numbering;
  return saved;
};
const answers = (c: CircuitDoc) => {
  const r = computeTruthTable(c, 6);
  return r.ok ? r.table.rows.map((row) => row.outputs.join('')).join(' ') : '';
};

describe('saved predictions', () => {
  const state: PredictState = { ...freshState(circuits, 4), revealed: true };

  it('load back as saved', () => {
    const saved = JSON.parse(JSON.stringify(savedForm(circuits, state)));
    expect(parsePredictState(saved, circuits)).toEqual(state);
  });

  it('are dropped when the circuits changed, or a field is damaged', () => {
    const saved = savedForm(circuits, state);
    expect(parsePredictState({ ...saved, fingerprint: 'old' }, circuits)).toBeNull();
    expect(parsePredictState({ ...saved, cells: [[2]] }, circuits)).toBeNull();
    expect(parsePredictState({ ...saved, revealed: 'yes' }, circuits)).toBeNull();
  });

  it('refuse variant numbers no student could reach (an edited file could hang the tab)', () => {
    const saved = savedForm(circuits, state);
    for (const variant of [2 ** 53, 1e9, MAX_VARIANT + 1, -1, 1.5, '3']) {
      expect(parsePredictState({ ...saved, variant }, circuits)).toBeNull();
    }
    // The largest allowed one still finds its next circuit at once.
    expect(nextVariant(circuits, MAX_VARIANT)).toBeGreaterThan(MAX_VARIANT);
  });

  it('saved before relabelled variants: past the written circuits, start on an unseen one', () => {
    const old = oldSave({ ...freshState(circuits, 3), revealed: true });
    const loaded = parsePredictState(old, circuits);
    expect(loaded).toMatchObject({ revealed: false });
    const seen = circuits.map(answers);
    expect(seen).not.toContain(answers(variantCircuit(circuits, loaded!.variant)));

    // On one of the written circuits, an old save means the same thing: kept.
    const early = oldSave(freshState(circuits, 1));
    expect(parsePredictState(early, circuits)).toEqual(freshState(circuits, 1));
  });
});

describe('a circuit rewired after the prediction was made', () => {
  // The first circuit with the two inputs of one gate swapped – what a lesson update
  // might do. Its parts (ids, types, labels) are the same.
  const [first, ...rest] = circuits;
  const gate = first.wires.find((w) => w.to.pin === 'in0')!.to.component;
  const swap: Record<string, string> = { in0: 'in1', in1: 'in0' };
  const rewiredFirst: CircuitDoc = {
    ...first,
    wires: first.wires.map((w) =>
      w.to.component === gate && w.to.pin in swap
        ? { ...w, to: { ...w.to, pin: swap[w.to.pin] } }
        : w,
    ),
  };
  const rewired = [rewiredFirst, ...rest];
  const partly: PredictState = {
    ...freshState(circuits, 0),
    cells: freshState(circuits, 0).cells.map((row, r) => row.map(() => (r % 2 === 0 ? 1 : 0))),
  };

  it('keeps the prediction, and says the circuit changed', () => {
    expect(wiringFingerprint(rewiredFirst)).not.toBe(wiringFingerprint(first));
    const loaded = parsePredictState(savedForm(circuits, partly), rewired);
    expect(loaded?.cells).toEqual(partly.cells);
    expect(circuitChanged(rewired, loaded!)).toBe(true);
    // The unchanged circuits: nothing to point out.
    expect(
      circuitChanged(circuits, parsePredictState(savedForm(circuits, partly), circuits)!),
    ).toBe(false);
  });

  it('keeps saying so after it is saved and loaded again', () => {
    const loaded = parsePredictState(savedForm(circuits, partly), rewired)!;
    const again = parsePredictState(
      JSON.parse(JSON.stringify(savedForm(rewired, loaded))),
      rewired,
    );
    expect(circuitChanged(rewired, again!)).toBe(true);
  });

  it('stops once the prediction is checked against the new circuit', () => {
    const loaded = parsePredictState(savedForm(circuits, partly), rewired)!;
    const checked = { ...loaded, revealed: true, wiring: currentWiring(rewired, loaded.variant) };
    expect(circuitChanged(rewired, checked)).toBe(false);
  });

  it('is not claimed for a save from before the wiring was kept', () => {
    const old: Partial<ReturnType<typeof savedForm>> = savedForm(circuits, partly);
    delete old.wiring;
    expect(circuitChanged(rewired, parsePredictState(old, rewired)!)).toBe(false);
    // A damaged or oversized wiring is treated the same way.
    const huge = { ...savedForm(circuits, partly), wiring: 'x'.repeat(20_000) };
    expect(circuitChanged(rewired, parsePredictState(huge, rewired)!)).toBe(false);
  });

  it('ignores moved parts and relabelled variants', () => {
    const shifted = {
      ...first,
      components: first.components.map((c) => ({
        ...c,
        position: { x: c.position.x + 40, y: c.position.y },
      })),
    };
    expect(wiringFingerprint(shifted)).toBe(wiringFingerprint(first));
    // Variant n is the first circuit with its switch labels in another order.
    expect(currentWiring(circuits, circuits.length)).toBe(currentWiring(circuits, 0));
  });

  it('travels in a progress file', () => {
    const loaded = parsePredictState(savedForm(circuits, partly), rewired)!;
    const key = 'predict:circuit-to-table/challenge';
    const text = JSON.stringify({
      format: 'logiclearn-progress',
      version: 1,
      steps: {},
      work: {},
      state: { [key]: savedForm(rewired, loaded) },
    });
    const parsed = parseProgressFile(text);
    if (!parsed.ok) throw new Error(parsed.error);
    const restored = parsePredictState(parsed.state[key], rewired);
    expect(circuitChanged(rewired, restored!)).toBe(true);
  });
});
