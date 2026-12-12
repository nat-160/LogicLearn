/**
 * Small helpers for writing lesson content (the index.ts file of each lesson).
 */
import { buildCircuit, type Bit } from '../../sim';
import type { LessonDef, StepDef } from '../types';

/** true/false (or 1/0) as a bit, for writing expected truth tables with rowsFrom(). */
export const b = (v: boolean | number): Bit => (v ? 1 : 0);

/**
 * Locked switches (left) and lights (right) that a build step starts with, placed so
 * their pins line up with a 2-input gate's pins (inputs 40px apart, output in between).
 * Positions are in grid cells (20px).
 *  - `colors`: a light color per output label, e.g. { S: 'green' };
 *  - `outputX`: how far right the lights sit (more room for bigger circuits).
 */
export const io = (
  inputs: string[],
  outputs: string[],
  { colors = {}, outputX = 20 }: { colors?: Record<string, string>; outputX?: number } = {},
) => [
  ...inputs.map((id, i) => ({
    id,
    type: 'SWITCH',
    at: [0, i * 4] as [number, number],
    locked: true,
  })),
  ...outputs.map((id, i) => ({
    id,
    type: 'LIGHT',
    at: [outputX, (inputs.length === 1 ? 0 : 1) + i * 4] as [number, number],
    locked: true,
    ...(colors[id] && { props: { color: colors[id] } }),
  })),
];

/**
 * A gate's id in a lesson's own circuits: "nand-1" for the first NAND gate. Circuit as
 * text names a gate by the number at the end of its id ("NAND gate 1"), the same way it
 * names the gates a student adds, so screen readers never hear an id like "g".
 */
export const gateId = (type: string, n = 1) => `${type.toLowerCase()}-${n}`;

/**
 * Two gates side by side on the same switches A and B: X = A <typeX> B, Y = A <typeY> B.
 * For practice steps that compare two gates row by row. Every part is locked.
 */
export const twoGates = (name: string, typeX: string, typeY: string) => {
  const gx = gateId(typeX);
  const gy = gateId(typeY, typeX === typeY ? 2 : 1);
  return buildCircuit({
    name,
    parts: [
      { id: 'A', type: 'SWITCH', at: [0, 0], locked: true },
      { id: 'B', type: 'SWITCH', at: [0, 4], locked: true },
      { id: gx, type: typeX, at: [8, -3], locked: true },
      { id: gy, type: typeY, at: [8, 4], locked: true },
      { id: 'X', type: 'LIGHT', at: [16, -2], locked: true },
      { id: 'Y', type: 'LIGHT', at: [16, 5], locked: true },
    ],
    wires: [
      ['A', `${gx}.in0`],
      ['B', `${gx}.in1`],
      ['A', `${gy}.in0`],
      ['B', `${gy}.in1`],
      [gx, 'X'],
      [gy, 'Y'],
    ],
  });
};

/**
 * Walkthrough frames from rows written as bit strings: frames(['A', 'B'], ['00', '11'],
 * ['and-1']) sets A and B for each row and points at part and-1 in every frame.
 */
export const frames = (labels: string[], rows: string[], highlight: string[] = []) =>
  rows.map((row) => ({
    inputs: Object.fromEntries(labels.map((l, i) => [l, row[i] === '1' ? 1 : 0])) as Record<
      string,
      Bit
    >,
    ...(highlight.length > 0 && { highlight }),
  }));

/**
 * An explain-step example: one 2-input gate between locked switches A, B and light Y.
 * The gate's id is gateId(type), e.g. "and-1", for walkthrough frames that point at it.
 */
export const gateExample = (name: string, type: string) => {
  const g = gateId(type);
  return buildCircuit({
    name,
    parts: [
      { id: 'A', type: 'SWITCH', at: [0, 0], locked: true },
      { id: 'B', type: 'SWITCH', at: [0, 4], locked: true },
      { id: g, type, at: [7, 0], locked: true },
      { id: 'Y', type: 'LIGHT', at: [14, 1], locked: true },
    ],
    wires: [
      ['A', `${g}.in0`],
      ['B', `${g}.in1`],
      [g, 'Y'],
    ],
  });
};

/** A step from another lesson under a new id (test-outs reuse the units' challenges). */
export function reuseStep(lesson: LessonDef, stepId: string, newId: string): StepDef {
  const step = lesson.steps.find((s) => s.id === stepId);
  if (!step) throw new Error(`${lesson.id} has no step "${stepId}"`);
  return { ...step, id: newId };
}
