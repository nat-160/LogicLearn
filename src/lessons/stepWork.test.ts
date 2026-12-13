// @vitest-environment jsdom
/**
 * Saved step work: a saved circuit comes back with its step's truth-table column order,
 * so work saved before a step had one (the 2-bit adder) reads its numbers the new way too.
 */
import { buildCircuit, findIO } from '../sim';
import { addersLesson } from './content/adders';
import { loadProjectWork, loadWork, saveProjectWork, saveWork } from './stepWork';

const twoBit = addersLesson.steps.find((s) => s.id === 'two-bit-adder');
if (!twoBit || !('starter' in twoBit)) throw new Error('2-bit adder step missing');
const starter = twoBit.starter;

const labels = (doc: Parameters<typeof findIO>[0]) => {
  const io = findIO(doc);
  return [...io.inputs, ...io.outputs].map((p) => p.label);
};

afterEach(() => localStorage.clear());

describe('saved step work', () => {
  it("gets the step's column order, even if it was saved without one", () => {
    const old = { ...starter };
    delete old.columns;
    saveWork('work-1', starter, old);
    const loaded = loadWork('work-1', starter);
    expect(loaded && labels(loaded)).toEqual(['A1', 'A0', 'B1', 'B0', 'S2', 'S1', 'S0']);
  });

  it("uses the step's order, not one saved with the work", () => {
    saveWork('work-2', starter, { ...starter, columns: ['A0', 'A1'] });
    expect(loadWork('work-2', starter)?.columns).toEqual(starter.columns);
    // A step without an order drops one a saved copy brings along.
    const plain = buildCircuit({ parts: [{ id: 'A', type: 'SWITCH', locked: true }] });
    saveProjectWork('work-3', plain, { ...plain, columns: ['A'] }, undefined);
    expect(loadProjectWork('work-3', plain)?.doc.columns).toBeUndefined();
  });
});
