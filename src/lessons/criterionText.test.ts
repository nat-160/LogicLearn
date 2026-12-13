import { buildCircuit, grade, type GradeSpec } from '../sim';
import { criterionText } from './criterionText';

const spec: GradeSpec = {
  inputs: ['A', 'B'],
  outputs: ['Y'],
  rule: [
    { inputs: [0, 0], outputs: [0] },
    { inputs: [0, 1], outputs: [0] },
    { inputs: [1, 0], outputs: [0] },
    { inputs: [1, 1], outputs: [1] },
  ],
  criteria: [{ kind: 'matches-rule' }, { kind: 'outputs-use-every-input' }],
};

describe('criterionText', () => {
  it('never shows a missing detail when the circuit cannot be tested', () => {
    // Two switches labelled A: the check is blocked, so no rows are tested.
    const blocked = buildCircuit({
      parts: [
        { id: 'A', type: 'SWITCH' },
        { id: 'A2', type: 'SWITCH', label: 'A' },
        { id: 'B', type: 'SWITCH' },
        { id: 'Y', type: 'LIGHT' },
      ],
    });
    const lines = grade(blocked, spec).criteria.map((c) => criterionText(c));
    expect(lines).toEqual([
      'Your circuit isn’t finished yet. See the messages below.',
      'Every output should depend on every input. This is checked once your circuit can be tested.',
    ]);
    for (const line of lines) expect(line).not.toMatch(/undefined/);
  });

  it('calls a rule the brief gives "the rule", and the student\'s own rule "your rule"', () => {
    const empty = buildCircuit({
      parts: [
        { id: 'A', type: 'SWITCH' },
        { id: 'B', type: 'SWITCH' },
        { id: 'Y', type: 'LIGHT' },
      ],
      wires: [['A', 'Y']],
    });
    const [rule] = grade(empty, spec).criteria;
    expect(criterionText(rule)).toBe(
      'Your circuit doesn’t follow your rule in 1 of 4 rows (marked in the truth table).',
    );
    expect(criterionText(rule, { fixedRule: true })).toBe(
      'Your circuit doesn’t follow the rule in 1 of 4 rows (marked in the truth table).',
    );
  });
});
