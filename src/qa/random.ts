/**
 * Seeded random helpers for the property tests in this folder: the same seed always
 * gives the same "random" circuits and data, so any failure can be replayed exactly.
 */
import { addComponent, buildCircuit, connect, emptyCircuit, pinsOf, type CircuitDoc } from '../sim';

/** mulberry32: a small, fast, seeded random number generator (0 ≤ n < 1). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T>(rng: () => number, items: readonly T[]): T =>
  items[Math.floor(rng() * items.length)];

const GATES = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];

/**
 * A random circuit: 1–3 switches (A, B, C), up to 6 gates, 1–2 lights (Y, Z). Each input
 * pin is wired to a random output (switch or gate) most of the time – so loops, loose
 * inputs and unused parts all turn up.
 */
export function randomCircuit(rng: () => number): CircuitDoc {
  let doc = emptyCircuit('Random');
  const switches = ['A', 'B', 'C'].slice(0, 1 + Math.floor(rng() * 3));
  const lights = ['Y', 'Z'].slice(0, 1 + Math.floor(rng() * 2));
  for (const [i, id] of switches.entries()) {
    doc = addComponent(doc, 'SWITCH', { x: 0, y: i * 80 }, { id, label: id }).doc;
  }
  const gateCount = Math.floor(rng() * 7);
  for (let i = 0; i < gateCount; i++) {
    doc = addComponent(doc, pick(rng, GATES), { x: 120 + i * 100, y: 0 }, { id: `g${i}` }).doc;
  }
  for (const [i, id] of lights.entries()) {
    doc = addComponent(doc, 'LIGHT', { x: 900, y: i * 80 }, { id, label: id }).doc;
  }
  const outputs = doc.components.flatMap((c) =>
    pinsOf(c.type, c.props).outputs.map((p) => ({ component: c.id, pin: p.id })),
  );
  for (const c of doc.components) {
    for (const pin of pinsOf(c.type, c.props).inputs) {
      if (rng() < 0.15) continue; // leave some inputs loose
      const from = pick(rng, outputs);
      const result = connect(doc, from, { component: c.id, pin: pin.id });
      if (result.ok) doc = result.doc;
    }
  }
  return doc;
}

/** Random JSON-like junk, with the keys and values our parsers look for mixed in. */
export function junk(rng: () => number, depth = 0): unknown {
  const keys = [
    'done',
    'attempts',
    'hintsUsed',
    'triedRows',
    'firstSeen',
    'lastSeen',
    'predicted',
    'misconceptions',
    'format',
    'version',
    'steps',
    'work',
    'doc',
    'starter',
    'rule',
    '__proto__',
    'constructor',
    'not-and/build-not',
    'a/b',
    'x',
  ];
  const leaves: unknown[] = [
    null,
    undefined,
    true,
    false,
    0,
    -1,
    1,
    2.5,
    1e9,
    NaN,
    '',
    'logiclearn-progress',
    '2026-11-30T00:00:00.000Z',
    'x'.repeat(300),
    [],
    {},
    [0, 1, 1024],
  ];
  if (depth > 3 || rng() < 0.4) return pick(rng, leaves);
  if (rng() < 0.3) return Array.from({ length: Math.floor(rng() * 5) }, () => junk(rng, depth + 1));
  const out: Record<string, unknown> = {};
  for (let i = Math.floor(rng() * 6); i > 0; i--) {
    // An own property, as JSON.parse makes – even for "__proto__" (plain assignment would
    // change the object's prototype instead).
    Object.defineProperty(out, pick(rng, keys), {
      value: junk(rng, depth + 1),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

export { buildCircuit };
