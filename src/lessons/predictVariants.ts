/**
 * The circuits a prediction challenge offers, one after another.
 *
 * After a missed challenge the real values are shown, so the next try needs a circuit
 * whose truth table the student hasn't seen – otherwise they could copy it. A step lists
 * a few circuits; once those are used up, the same circuits come back with their switch
 * labels in another order (A and C swapped, and so on). The wiring and the picture stay
 * the same, but the truth table changes, so the student has to read the circuit again.
 *
 * Variant v is the step's circuit v % n (n = how many it lists) with the labels in the
 * (v / n)-th order; variants 0 … n-1 are the circuits as written. Which tables were shown
 * follows from the variant number alone (a student only moves on after the values were
 * shown), so nothing extra is saved.
 */
import { computeTruthTable, findIO, type CircuitDoc } from '../sim';

/** Where a saved prediction is: which variant, and whether its values were shown. */
export interface PredictionPlace {
  variant: number;
  revealed: boolean;
}

/**
 * Whether prediction `a` is further along than `b`: on a later circuit, or on the same
 * circuit with its values already shown. A copy that is further along wins (another
 * tab's, or a progress file's), so a student never gets back a circuit whose values
 * they have seen.
 */
export function isFurtherAlong(a: PredictionPlace, b: PredictionPlace): boolean {
  return a.variant > b.variant || (a.variant === b.variant && a.revealed && !b.revealed);
}

/** The r-th ordering of `items` (r from 0 to items.length! - 1; 0 = as given). */
export function nthPermutation<T>(items: readonly T[], r: number): T[] {
  const left = [...items];
  const out: T[] = [];
  let rest = r;
  for (let k = left.length; k > 0; k--) {
    const block = factorial(k - 1);
    out.push(left.splice(Math.floor(rest / block) % k, 1)[0]);
    rest %= block;
  }
  return out;
}

function factorial(k: number): number {
  let f = 1;
  for (let i = 2; i <= k; i++) f *= i;
  return f;
}

/** How many variants there are before they repeat exactly. */
export function variantPeriod(circuits: readonly CircuitDoc[]): number {
  const most = Math.max(...circuits.map((c) => findIO(c).inputs.length));
  return circuits.length * factorial(most);
}

/** Variant v of a step's circuits (see the header). */
export function variantCircuit(circuits: readonly CircuitDoc[], v: number): CircuitDoc {
  const n = circuits.length;
  const base = circuits[v % n];
  const inputs = findIO(base).inputs;
  const round = Math.floor(v / n) % factorial(inputs.length);
  if (round === 0) return base;
  const order = nthPermutation(
    inputs.map((p) => p.label),
    round,
  );
  const newLabel = new Map(inputs.map((p, i) => [p.id, order[i]]));
  return {
    ...base,
    components: base.components.map((c) =>
      newLabel.has(c.id) ? { ...c, label: newLabel.get(c.id) } : c,
    ),
  };
}

/**
 * The circuits with their switch labels in the last order: for a step that reuses another
 * step's circuits (a test-out), so its truth tables differ from the ones the original
 * step shows first.
 */
export function relabelled(circuits: readonly CircuitDoc[]): CircuitDoc[] {
  const last = variantPeriod(circuits) - circuits.length;
  return circuits.map((_, i) => variantCircuit(circuits, last + i));
}

/** A truth table as text, to tell whether two variants have the same answers. */
function tableKey(circuit: CircuitDoc): string {
  const result = computeTruthTable(circuit, 6);
  if (!result.ok) return `not testable: ${circuit.name}`;
  const { inputs, outputs, rows } = result.table;
  return [
    inputs.map((p) => p.label).join(','),
    outputs.map((p) => p.label).join(','),
    rows.map((r) => r.outputs.join('')).join(' '),
  ].join('|');
}

/**
 * The variant to offer after variant `v` was shown: the next one whose truth table the
 * student hasn't seen yet. If every table has been seen (after many misses), the next
 * variant anyway.
 */
export function nextVariant(circuits: readonly CircuitDoc[], v: number): number {
  const period = variantPeriod(circuits);
  const seen = new Set<string>();
  // Variants repeat after one period, so the first period holds every table seen so far.
  for (let s = 0; s <= Math.min(v, period - 1); s++) {
    seen.add(tableKey(variantCircuit(circuits, s)));
  }
  for (let next = v + 1; next <= v + period; next++) {
    if (!seen.has(tableKey(variantCircuit(circuits, next)))) return next;
  }
  return v + 1;
}
