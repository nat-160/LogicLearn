/**
 * The Unit 1 test-out: an optional quiz for students who already know gates and truth
 * tables. Passing it counts Unit 1's lessons as done (gating.ts), so the student can go
 * straight on to Unit 2 and the Unit 1 project.
 *
 * It reuses the unit's build challenges under new step ids, so a test-out never marks the
 * lessons' own steps as done. The prediction challenge has circuits of its own: Lesson 4
 * shows the values of its circuits after each miss (in every switch order, see
 * predictVariants.ts), so a test-out on the same circuits could be passed by copying.
 * A test checks that no table here is one Lesson 4 can show. No hints, practice or
 * walkthroughs: it's a test.
 */
import { buildCircuit, type CircuitDoc } from '../../../sim';
import type { LessonDef } from '../../types';
import { reuseStep } from '../helpers';
import { notAndLesson } from '../not-and';
import { orXorLesson } from '../or-xor';

type Part = { id: string; type: string; at: [number, number] };

/** Switches A, B, C on the left, the given gates, and light Y; every part locked. */
function fixed(name: string, gates: Part[], wires: [string, string][]): CircuitDoc {
  const parts: Part[] = [
    ...['A', 'B', 'C'].map((id, i): Part => ({ id, type: 'SWITCH', at: [0, i * 4] })),
    ...gates,
    { id: 'Y', type: 'LIGHT', at: [gates.length > 2 ? 26 : 20, 2] },
  ];
  return buildCircuit({ name, parts: parts.map((p) => ({ ...p, locked: true })), wires });
}

export const testOut1Lesson: LessonDef = {
  id: 'test-out-1',
  number: 0.5, // before Lesson 1 in the list; shown as "Unit 1 test-out"
  unit: 1,
  kind: 'test-out',
  standards: ['IB A1.2.3', 'IB A1.2.4', 'IB A1.2.5'],
  steps: [
    reuseStep(notAndLesson, 'challenge', 'and-not'),
    reuseStep(orXorLesson, 'exactly-one', 'exactly-one'),
    {
      id: 'predict-table',
      kind: 'predict',
      level: 'challenge',
      circuits: [
        fixed(
          '(A XOR B) AND C',
          [
            { id: 'xor-1', type: 'XOR', at: [6, 0] },
            { id: 'and-1', type: 'AND', at: [13, 1] },
          ],
          [
            ['A', 'xor-1.in0'],
            ['B', 'xor-1.in1'],
            ['xor-1', 'and-1.in0'],
            ['C', 'and-1.in1'],
            ['and-1', 'Y'],
          ],
        ),
        fixed(
          'NOT (A AND B) AND C',
          [
            { id: 'and-1', type: 'AND', at: [6, 0] },
            { id: 'not-1', type: 'NOT', at: [12, 1] },
            { id: 'and-2', type: 'AND', at: [19, 1] },
          ],
          [
            ['A', 'and-1.in0'],
            ['B', 'and-1.in1'],
            ['and-1', 'not-1'],
            ['not-1', 'and-2.in0'],
            ['C', 'and-2.in1'],
            ['and-2', 'Y'],
          ],
        ),
        fixed(
          '(A AND B) XOR C',
          [
            { id: 'and-1', type: 'AND', at: [6, 0] },
            { id: 'xor-1', type: 'XOR', at: [13, 1] },
          ],
          [
            ['A', 'and-1.in0'],
            ['B', 'and-1.in1'],
            ['and-1', 'xor-1.in0'],
            ['C', 'xor-1.in1'],
            ['xor-1', 'Y'],
          ],
        ),
      ],
    },
  ],
};
