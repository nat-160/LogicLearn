// @vitest-environment jsdom
/**
 * Saved step work: a saved circuit comes back with its step's truth-table column order,
 * so work saved before a step had one (the 2-bit adder) reads its numbers the new way too.
 * The step's own parts also come back as the step marks them (locked or kept), so work
 * saved before a part was kept can't have that part deleted either.
 */
import { addComponent, buildCircuit, canDelete, findIO, setLabel } from '../sim';
import { addersLesson } from './content/adders';
import { signalsLesson } from './content/signals';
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

  it("marks the step's own parts as the step does, and leaves the student's parts alone", () => {
    const step = signalsLesson.steps.find((s) => s.id === 'label-and-wire');
    if (!step || !('starter' in step)) throw new Error('Label and wire step missing');
    // Work saved before the lights were kept: relabelled, with an extra part added.
    const old = {
      ...step.starter,
      components: step.starter.components.map((c) => {
        const copy = { ...c };
        delete copy.keep;
        return copy;
      }),
    };
    const relabelled = setLabel(old, 'light-1', 'Y');
    const added = addComponent(relabelled, 'NOT', { x: 200, y: 200 });
    saveWork('work-4', step.starter, added.doc);
    const loaded = loadWork('work-4', step.starter);
    const part = (id: string) => loaded?.components.find((c) => c.id === id);
    expect(part('light-1')?.keep).toBe(true);
    expect(part('light-1')?.label).toBe('Y');
    expect(part('light-2')?.keep).toBe(true);
    const not = part(added.id);
    expect(not && canDelete(not)).toBe(true);
  });
});
