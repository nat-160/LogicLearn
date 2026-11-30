import { computeTruthTable, type CircuitDoc } from '../sim';
import { circuitToTableLesson } from './content/circuit-to-table';
import {
  freshState,
  MAX_VARIANT,
  parsePredictState,
  savedForm,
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
