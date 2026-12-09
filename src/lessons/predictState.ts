/**
 * A prediction in progress, as saved in this browser and in progress files: which of the
 * step's circuits (its variant, predictVariants.ts), the cells filled in, whether the
 * real values were shown, and how the circuit was wired when the prediction was made.
 * Saved data is untrusted, so it is rebuilt field by field.
 *
 * If a lesson update changes a circuit's parts (ids, types or labels), the saved
 * prediction no longer fits its table and is dropped. If only the wiring changes, the
 * prediction is kept – the student's work isn't thrown away – and the step shows that the
 * circuit changed since (circuitChanged).
 */
import { computeTruthTable, type CircuitDoc, type Prediction, type TruthTable } from '../sim';
import { nextVariant, variantCircuit } from './predictVariants';

export interface PredictState {
  /** Which of the step's circuits is being predicted (predictVariants.ts). */
  variant: number;
  /** [row][output] */
  cells: Prediction[][];
  /** Whether the prediction was checked and the real values are shown. */
  revealed: boolean;
  /** The circuit's wiringFingerprint when this prediction was started or last checked. */
  wiring: string;
}

/**
 * How variants are numbered in a save. Missing (saved before variants were relabelled):
 * variant n and up meant the written circuits again. 2: as in predictVariants.ts.
 */
export const NUMBERING = 2;

/**
 * Larger variant numbers are refused. No student gets near it (one per missed
 * challenge), and an edited file with a huge one would make the search for the next
 * unseen circuit run for ever.
 */
export const MAX_VARIANT = 10_000;

export const isVariant = (v: unknown): v is number =>
  Number.isSafeInteger(v) && (v as number) >= 0 && (v as number) <= MAX_VARIANT;

/** A saved `wiring` longer than this is ignored (a real one is a few hundred characters). */
const MAX_WIRING = 10_000;

/** Identifies the step's circuits, so a saved prediction is dropped if they change. */
export function fingerprint(circuits: readonly CircuitDoc[]): string {
  // A label is only added when it differs from the part's id, so fingerprints saved before
  // labels counted still match.
  const part = (p: CircuitDoc['components'][number]) =>
    `${p.id}:${p.type}${p.label && p.label !== p.id ? `=${p.label}` : ''}`;
  return circuits.map((c) => c.components.map(part).join(',')).join('|');
}

/**
 * How a circuit is wired: each part's settings (such as a gate's number of inputs) and
 * which pin each wire joins. Positions, wire ids and labels are left out: moving a part
 * changes nothing a student predicts, and labels are covered by `fingerprint` (they also
 * change from one variant to the next).
 */
export function wiringFingerprint(circuit: CircuitDoc): string {
  const settings = (props: Record<string, unknown>) =>
    Object.keys(props)
      .sort()
      .map((key) => `${key}=${JSON.stringify(props[key])}`)
      .join(';');
  const parts = [...circuit.components]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((c) => `${c.id}{${settings(c.props)}}`);
  const wires = circuit.wires
    .map((w) => `${w.from.component}.${w.from.pin}>${w.to.component}.${w.to.pin}`)
    .sort();
  return `${parts.join(',')}|${wires.join(',')}`;
}

/** The wiring of the circuit a prediction is about, as it is now. */
export function currentWiring(circuits: readonly CircuitDoc[], variant: number): string {
  return wiringFingerprint(variantCircuit(circuits, variant));
}

/**
 * True when the circuit was rewired after the prediction was started (or last checked),
 * e.g. by a lesson update. The prediction is kept; the step points out the change.
 */
export function circuitChanged(circuits: readonly CircuitDoc[], state: PredictState): boolean {
  return state.wiring !== currentWiring(circuits, state.variant);
}

export function tableOf(circuit: CircuitDoc): TruthTable {
  const result = computeTruthTable(circuit, 6);
  // Content tests guarantee predict circuits have at most 6 inputs.
  if (!result.ok) throw new Error('A predict circuit has too many inputs');
  return result.table;
}

/** A blank prediction for variant `variant` of the circuits. */
export function freshState(circuits: readonly CircuitDoc[], variant = 0): PredictState {
  const circuit = variantCircuit(circuits, variant);
  const table = tableOf(circuit);
  return {
    variant,
    cells: table.rows.map(() => table.outputs.map(() => null)),
    revealed: false,
    wiring: wiringFingerprint(circuit),
  };
}

/** What is saved for a prediction. */
export function savedForm(circuits: readonly CircuitDoc[], state: PredictState) {
  return { fingerprint: fingerprint(circuits), numbering: NUMBERING, ...state };
}

/** A saved prediction, checked field by field; null if it doesn't fit these circuits. */
export function parsePredictState(
  raw: unknown,
  circuits: readonly CircuitDoc[],
): PredictState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const saved = raw as Record<string, unknown>;
  if (saved.fingerprint !== fingerprint(circuits) || !isVariant(saved.variant)) return null;
  const variant = saved.variant;
  if (saved.numbering !== NUMBERING && variant >= circuits.length) {
    // Saved under the old numbering, on one of the written circuits again – one whose
    // values the student had already seen. Start on a circuit they haven't seen.
    return freshState(circuits, nextVariant(circuits, circuits.length - 1));
  }
  const table = tableOf(variantCircuit(circuits, variant));
  const cells = saved.cells;
  const ok =
    Array.isArray(cells) &&
    cells.length === table.rows.length &&
    cells.every(
      (row) =>
        Array.isArray(row) &&
        row.length === table.outputs.length &&
        row.every((c) => c === 0 || c === 1 || c === null),
    );
  if (!ok || typeof saved.revealed !== 'boolean') return null;
  // Saved before the wiring was kept: there is no telling, so take the circuit as it is.
  const wiring =
    typeof saved.wiring === 'string' && saved.wiring.length <= MAX_WIRING
      ? saved.wiring
      : currentWiring(circuits, variant);
  return { variant, cells: cells as Prediction[][], revealed: saved.revealed, wiring };
}
