import { describe, expect, it } from 'vitest';
import { computeTruthTable, type CircuitDoc } from '../sim';
import { circuitToTableLesson } from './content/circuit-to-table';
import { testOut1Lesson } from './content/test-out-1';
import { nextVariant, nthPermutation, variantCircuit, variantPeriod } from './predictVariants';
import { isPredictStep, type StepDef } from './types';

const circuitsOf = (step: StepDef | undefined): CircuitDoc[] => {
  if (!step || !isPredictStep(step)) throw new Error('not a predict step');
  return step.circuits;
};
const lesson4 = circuitsOf(circuitToTableLesson.steps.find((s) => s.id === 'challenge'));
const testOut = circuitsOf(testOut1Lesson.steps.find((s) => s.id === 'predict-table'));

/** The answers a circuit's truth table shows, as text. */
function answers(circuit: CircuitDoc): string {
  const result = computeTruthTable(circuit, 6);
  if (!result.ok) throw new Error(`${circuit.name} can't be tested`);
  return result.table.rows.map((r) => r.outputs.join('')).join(' ');
}

describe('nthPermutation', () => {
  it('lists every ordering once, starting with the items as given', () => {
    const all = [0, 1, 2, 3, 4, 5].map((r) => nthPermutation(['A', 'B', 'C'], r).join(''));
    expect(all[0]).toBe('ABC');
    expect(new Set(all).size).toBe(6);
  });
});

describe('prediction challenge variants', () => {
  it('starts with the circuits as written', () => {
    lesson4.forEach((c, i) => expect(variantCircuit(lesson4, i)).toBe(c));
  });

  it('only changes switch labels: same parts, positions and wires', () => {
    const v = variantCircuit(lesson4, 4);
    expect(v.wires).toEqual(lesson4[1].wires);
    expect(v.components.map((c) => [c.id, c.type, c.position])).toEqual(
      lesson4[1].components.map((c) => [c.id, c.type, c.position]),
    );
    expect(v.components.map((c) => c.label)).not.toEqual(lesson4[1].components.map((c) => c.label));
  });

  it('every variant can be tested and repeats only after a full period', () => {
    const period = variantPeriod(lesson4);
    expect(period).toBe(3 * 6);
    for (let v = 0; v < period; v++)
      expect(() => answers(variantCircuit(lesson4, v))).not.toThrow();
    expect(answers(variantCircuit(lesson4, period + 2))).toBe(answers(variantCircuit(lesson4, 2)));
  });

  it('after each miss, offers a truth table that has not been shown yet', () => {
    // Follow "Try another circuit" the way a student would, miss after miss.
    const shown: string[] = [];
    let v = 0;
    for (let miss = 0; miss < 9; miss++) {
      const table = answers(variantCircuit(lesson4, v));
      expect(shown).not.toContain(table);
      shown.push(table);
      v = nextVariant(lesson4, v);
    }
  });

  it('keeps going (with a repeat) once every table has been shown', () => {
    const period = variantPeriod(lesson4);
    expect(nextVariant(lesson4, period - 1)).toBeGreaterThan(period - 1);
    expect(nextVariant(lesson4, 10_000)).toBeGreaterThan(10_000);
  });

  it('gives the Unit 1 test-out tables that Lesson 4 can never show, in any switch order', () => {
    const all = (circuits: CircuitDoc[]) =>
      Array.from({ length: variantPeriod(circuits) }, (_, v) =>
        answers(variantCircuit(circuits, v)),
      );
    const lesson4Tables = new Set(all(lesson4));
    for (const table of all(testOut)) expect(lesson4Tables.has(table)).toBe(false);
    // And the test-out still offers fresh tables after misses of its own.
    expect(new Set(all(testOut)).size).toBeGreaterThanOrEqual(6);
  });
});
