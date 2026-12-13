import { check, rowsFrom } from './checker';
import { buildCircuit } from './circuit';
import {
  inputDependencies,
  MISCONCEPTION_IDS,
  rowsFromRules,
  type RulePart,
} from './misconceptions';
import type { Bit } from './values';

const b = (v: boolean | number): Bit => (v ? 1 : 0);

/** Switches (inputs), one gate per output, and lights: out[k] = type[k](in0, in1). */
function gates(inputs: string[], outputs: [string, string, [string, string]][]) {
  return buildCircuit({
    parts: [
      ...inputs.map((id) => ({ id, type: 'SWITCH' })),
      ...outputs.flatMap(([out, type]) => [
        { id: `g-${out}`, type },
        { id: out, type: 'LIGHT' },
      ]),
    ],
    wires: outputs.flatMap(([out, , [a, c]]) => [
      [a, `g-${out}.in0`] as [string, string],
      [c, `g-${out}.in1`] as [string, string],
      [`g-${out}`, out] as [string, string],
    ]),
  });
}

describe('misconceptions v2', () => {
  it('finds a swap in one output of several (a half adder with OR for the sum)', () => {
    const doc = gates(
      ['A', 'B'],
      [
        ['C', 'AND', ['A', 'B']],
        ['S', 'OR', ['A', 'B']],
      ],
    );
    const spec = {
      inputs: ['A', 'B'],
      outputs: ['C', 'S'],
      expected: rowsFrom(2, (a, c) => [b(a && c), b(a !== c)]),
    };
    const m = check(doc, spec).misconception;
    expect(m).toMatchObject({ id: 'xor-as-or', params: { output: 'S' } });
    expect(m?.summary).toMatch(/^Output S: /);
  });

  it('finds which rule of a word problem was swapped', () => {
    // Rules: "if A then B" and "not both B and C". The student read rule 1 as AND.
    const rules: RulePart[] = [
      { fn: 'IMPLY', inputs: ['A', 'B'] },
      { fn: 'NAND', inputs: ['B', 'C'] },
    ];
    const spec = {
      inputs: ['A', 'B', 'C'],
      outputs: ['Y'],
      expected: rowsFromRules(['A', 'B', 'C'], rules),
      rules,
    };
    // Built: (A AND B) AND NOT (B AND C)
    const doc = buildCircuit({
      parts: [
        { id: 'A', type: 'SWITCH' },
        { id: 'B', type: 'SWITCH' },
        { id: 'C', type: 'SWITCH' },
        { id: 'r1', type: 'AND' },
        { id: 'r2', type: 'NAND' },
        { id: 'all', type: 'AND' },
        { id: 'Y', type: 'LIGHT' },
      ],
      wires: [
        ['A', 'r1.in0'],
        ['B', 'r1.in1'],
        ['B', 'r2.in0'],
        ['C', 'r2.in1'],
        ['r1', 'all.in0'],
        ['r2', 'all.in1'],
        ['all', 'Y'],
      ],
    });
    expect(check(doc, spec).misconception).toMatchObject({
      id: 'if-then-as-and',
      params: { rule: 1 },
    });
  });

  it("doesn't name a rule when swaps in two rules give the same table", () => {
    // Lesson 6's three rules: "if A then C", "B and C match", "not both A and B".
    const rules: RulePart[] = [
      { fn: 'IMPLY', inputs: ['A', 'C'] },
      { fn: 'XNOR', inputs: ['B', 'C'] },
      { fn: 'NAND', inputs: ['A', 'B'] },
    ];
    const spec = {
      inputs: ['A', 'B', 'C'],
      outputs: ['Y'],
      expected: rowsFromRules(['A', 'B', 'C'], rules),
      rules,
    };
    // Each rule as its own gate (rule 1 as NOT A OR C), joined by two AND gates.
    const built = (rule2: string, rule3: string) =>
      buildCircuit({
        parts: [
          ...['A', 'B', 'C'].map((id) => ({ id, type: 'SWITCH' })),
          { id: 'not-1', type: 'NOT' },
          { id: 'or-1', type: 'OR' },
          { id: 'r2', type: rule2 },
          { id: 'r3', type: rule3 },
          { id: 'and-1', type: 'AND' },
          { id: 'and-2', type: 'AND' },
          { id: 'Y', type: 'LIGHT' },
        ],
        wires: [
          ['A', 'not-1'],
          ['not-1', 'or-1.in0'],
          ['C', 'or-1.in1'],
          ['B', 'r2.in0'],
          ['C', 'r2.in1'],
          ['A', 'r3.in0'],
          ['B', 'r3.in1'],
          ['or-1', 'and-1.in0'],
          ['r2', 'and-1.in1'],
          ['and-1', 'and-2.in0'],
          ['r3', 'and-2.in1'],
          ['and-2', 'Y'],
        ],
      });
    expect(check(built('XNOR', 'NAND'), spec).pass).toBe(true);
    // Rule 2 read as AND, or rule 3 read as XOR: both light Y only for 011, so the only
    // wrong row is all switches off, and that's what the student is told.
    for (const doc of [built('AND', 'NAND'), built('XNOR', 'XOR')]) {
      const m = check(doc, spec).misconception;
      expect(m?.id).toBe('missed-all-zeros');
      expect(m?.params?.rule).toBeUndefined();
    }
  });

  it('calls a forgotten row a forgotten row, not an ignored input', () => {
    // Lesson 7's "any table": Y on for 001, 011 and 110. Built: (NOT A) AND C, which gets
    // the first two and leaves 110 off. B no longer matters, but no NOT is missing.
    const doc = buildCircuit({
      parts: [
        ...['A', 'B', 'C'].map((id) => ({ id, type: 'SWITCH' })),
        { id: 'not-1', type: 'NOT' },
        { id: 'and-1', type: 'AND' },
        { id: 'Y', type: 'LIGHT' },
      ],
      wires: [
        ['A', 'not-1'],
        ['not-1', 'and-1.in0'],
        ['C', 'and-1.in1'],
        ['and-1', 'Y'],
      ],
    });
    const on = ['001', '011', '110'];
    const spec = {
      inputs: ['A', 'B', 'C'],
      outputs: ['Y'],
      expected: rowsFrom(3, (a, c, d) => b(on.includes(`${a}${c}${d}`))),
    };
    const result = check(doc, spec);
    expect(result.mismatches.map((m) => m.inputs)).toEqual([[1, 1, 0]]);
    expect(result.misconception).toBeUndefined();
    // A missing NOT still is one: "C by itself" built as C lights extra rows.
    const alone = gates(['A', 'B', 'C'], [['Y', 'AND', ['C', 'C']]]);
    const cAlone = { ...spec, expected: rowsFrom(3, (a, c, d) => b(!a && !c && d)) };
    expect(check(alone, cAlone).misconception).toMatchObject({ id: 'ignores-input' });
  });

  it('finds an output that is upside down in every row', () => {
    const doc = gates(['A', 'B'], [['Y', 'NAND', ['A', 'B']]]);
    const spec = { inputs: ['A', 'B'], outputs: ['Y'], expected: rowsFrom(2, (a, c) => b(a && c)) };
    expect(check(doc, spec).misconception).toMatchObject({
      id: 'inverted-output',
      params: { output: 'Y' },
      summary: 'Output Y is the opposite of what the rule wants, in every row.',
    });
  });

  it('finds an output that ignores an input it needs ("by itself")', () => {
    // Wanted: A AND NOT B AND C. Built: A AND C (B left out).
    const doc = gates(['A', 'B', 'C'], [['Y', 'AND', ['A', 'C']]]);
    const spec = {
      inputs: ['A', 'B', 'C'],
      outputs: ['Y'],
      expected: rowsFrom(3, (a, c, d) => b(a && !c && d)),
    };
    expect(check(doc, spec).misconception).toMatchObject({
      id: 'ignores-input',
      params: { output: 'Y', input: 'B' },
    });
  });

  it('lists every id, without duplicates', () => {
    expect(new Set(MISCONCEPTION_IDS).size).toBe(MISCONCEPTION_IDS.length);
    expect(MISCONCEPTION_IDS).toContain('ignores-input');
  });
});

describe('inputDependencies', () => {
  it('judges by behaviour: A AND NOT A depends on nothing', () => {
    const rows = rowsFrom(2, (a, c) => [b(a && !a), b(c)]).map((r) => ({
      inputs: r.inputs,
      outputs: r.outputs,
    }));
    expect(inputDependencies(rows)).toEqual([
      [false, false],
      [false, true],
    ]);
  });
});

describe('rowsFromRules', () => {
  it('gives 1 exactly when every rule holds', () => {
    const rows = rowsFromRules(['A', 'B'], [{ fn: 'IMPLY', inputs: ['A', 'B'] }]);
    expect(rows.map((r) => r.outputs[0])).toEqual([1, 1, 0, 1]);
  });
});
