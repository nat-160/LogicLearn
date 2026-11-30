/**
 * Property tests on random circuits (QA pass 1): parts of LogicLearn that work the same
 * thing out in different ways must agree, and nothing may throw on a student's circuit.
 */
import { exampleText } from '../editor/checkSummary';
import { lookHint, rowHint } from '../lessons/circuitHints';
import {
  allInputRows,
  check,
  compile,
  computeTruthTable,
  findIO,
  findLoops,
  grade,
  parseCircuit,
  serializeCircuit,
  traceRow,
  type Bit,
  type CheckRow,
} from '../sim';
import { pick, randomCircuit, seeded } from './random';

const CIRCUITS = 300;

describe.each([1, 2, 3])('random circuits (seed %i)', (seed) => {
  const rng = seeded(seed);
  const circuits = Array.from({ length: CIRCUITS }, () => randomCircuit(rng));

  it('trace a row to the same outputs as the truth table', () => {
    for (const doc of circuits) {
      const table = computeTruthTable(doc);
      if (!table.ok) continue;
      const labels = table.table.inputs.map((p) => p.label);
      for (const row of table.table.rows) {
        const trace = traceRow(doc, Object.fromEntries(labels.map((l, i) => [l, row.inputs[i]])));
        expect(trace.outputs.map((o) => o.value)).toEqual(row.outputs);
      }
    }
  });

  it('pass a check against their own table, and give a true example row when one row changes', () => {
    for (const doc of circuits) {
      const table = computeTruthTable(doc);
      if (!table.ok) continue;
      const { inputs, outputs } = table.table;
      const clear = table.table.rows.every((r) => r.settled && r.outputs.every((v) => v !== 'X'));
      if (!clear || outputs.length === 0) continue;
      const spec = {
        inputs: inputs.map((p) => p.label),
        outputs: outputs.map((p) => p.label),
        expected: table.table.rows.map((r) => ({ inputs: r.inputs, outputs: r.outputs as Bit[] })),
      };
      // A circuit with a loop is refused on purpose (memory comes later in the course).
      if (findLoops(compile(doc)).size > 0) {
        expect(check(doc, spec).diagnostics.map((d) => d.code)).toContain('HAS_CYCLE');
        continue;
      }
      expect(check(doc, spec).pass).toBe(true);
      // Flip one output in one row: the check fails, and its example is that row.
      const r = Math.floor(rng() * spec.expected.length);
      const flipped = spec.expected.map((row, i) =>
        i === r
          ? { ...row, outputs: row.outputs.map((b, o) => (o === 0 ? ((1 - b) as Bit) : b)) }
          : row,
      );
      const result = check(doc, { ...spec, expected: flipped });
      expect(result.pass).toBe(false);
      expect(result.example?.inputs).toEqual(spec.expected[r].inputs);
      expect(exampleText(result)).toContain('your circuit gives');
    }
  });

  it('never throw while working out hints or grading, whatever the task', () => {
    for (const doc of circuits) {
      const { inputs, outputs } = findIO(doc);
      if (inputs.length === 0 || outputs.length === 0) continue;
      const labels = inputs.map((p) => p.label);
      const rule: CheckRow[] = allInputRows(labels.length).map((bits) => ({
        inputs: bits,
        outputs: outputs.map(() => pick(rng, [0, 1] as Bit[])),
      }));
      const spec = { inputs: labels, outputs: outputs.map((p) => p.label), expected: rule };
      const look = lookHint(doc, spec);
      const row = rowHint(doc, spec);
      expect(look.text.length).toBeGreaterThan(10);
      expect(row.text.length).toBeGreaterThan(10);
      expect(look.text + row.text).not.toMatch(/undefined|NaN|\[object/);
      const graded = grade(doc, {
        inputs: spec.inputs,
        outputs: spec.outputs,
        rule,
        criteria: [
          { kind: 'matches-rule' },
          { kind: 'outputs-use-every-input' },
          { kind: 'rule-uses-every-input' },
          { kind: 'min-gates', count: 2 },
        ],
      });
      expect(graded.criteria).toHaveLength(4);
    }
  });

  it('survive saving and loading unchanged', () => {
    for (const doc of circuits) {
      const loaded = parseCircuit(serializeCircuit(doc));
      expect(loaded.ok).toBe(true);
      if (!loaded.ok) continue;
      expect(computeTruthTable(loaded.doc)).toEqual(computeTruthTable(doc));
    }
  });
});
