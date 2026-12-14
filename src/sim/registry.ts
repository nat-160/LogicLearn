/**
 * The component registry: one entry per kind of part (AND gate, switch, light, …).
 *
 * A ComponentDef describes a part's *behavior* only – its pins and how it turns input
 * values into output values. How it *looks* lives in the editor (src/editor/nodes).
 * New parts (push buttons, seven-segment displays, later flip-flops) are added by
 * registering new definitions; the simulator and checker don't change, because they
 * only ever talk to parts through this interface. (An input or output part may have
 * several pins – a display's seven segments – and each pin is then its own column in
 * the truth table.)
 */
import type { Value } from './values';

export type Props = Record<string, unknown>;

export interface PinDef {
  /** Stable id used in wires, e.g. "in0", "out". */
  id: string;
  /** How to say the pin's name, e.g. "segment a" (default: input 1, output, …). */
  label?: string;
}

export interface PinLayout {
  inputs: PinDef[];
  outputs: PinDef[];
}

export interface EvaluateResult {
  outputs: Value[];
  /** New internal state, for parts that remember something (switches, later flip-flops). */
  state?: unknown;
}

export interface ComponentDef {
  /** Unique type name stored in saved circuits, e.g. "AND". */
  type: string;
  /** Human-readable name, e.g. "AND gate". */
  name: string;
  category: 'io' | 'gate' | 'display' | 'sequential';
  /**
   * Marks the parts that the truth table and checker treat as the circuit's inputs and
   * outputs. They find I/O through this role, never through type names, so new I/O parts
   * (push buttons, displays) work without changes elsewhere.
   */
  io?: 'input' | 'output';
  /** One-line explanation shown in the palette and the gate reference card. */
  description: string;
  defaultProps: Props;
  pins(props: Props): PinLayout;
  /** Starting internal state, for parts that have one. */
  initialState?(props: Props): unknown;
  /**
   * Props cleaned up to values the part understands (e.g. a light's color from a fixed
   * list). Called whenever props come from outside: a loaded file, a share link, an edit.
   */
  normalizeProps?(props: Props): Props;
  /**
   * Compute output values from input values. Must be a pure function of its arguments:
   * the simulator may call it any number of times.
   */
  evaluate(inputs: readonly Value[], props: Props, state: unknown): EvaluateResult;
}

const registry = new Map<string, ComponentDef>();

/** Add (or, during development hot-reload, replace) a part definition. */
export function registerComponent(def: ComponentDef): void {
  registry.set(def.type, def);
}

/** Look up a part definition, or `undefined` if the type is unknown. */
export function findComponentDef(type: string): ComponentDef | undefined {
  return registry.get(type);
}

/** Look up a part definition, throwing if the type is unknown. */
export function getComponentDef(type: string): ComponentDef {
  const def = registry.get(type);
  if (!def) throw new Error(`Unknown component type "${type}"`);
  return def;
}

export function allComponentDefs(): ComponentDef[] {
  return [...registry.values()];
}

/**
 * A part's props cleaned up: only the props the part has (those in its defaultProps, with
 * a value of the same kind) are kept, then the part's own rule runs. Props can come from a
 * file or a link, so anything else is dropped: unknown keys mean nothing to the part, and a
 * deeply nested value could even stop the circuit from being saved again.
 */
export function normalizeProps(type: string, props: Props): Props {
  const def = getComponentDef(type);
  const known: Props = {};
  for (const [key, value] of Object.entries(def.defaultProps)) {
    if (Object.prototype.hasOwnProperty.call(props, key) && typeof props[key] === typeof value) {
      known[key] = props[key];
    }
  }
  return def.normalizeProps ? def.normalizeProps(known) : known;
}

/** The pin layout of a part with the given props (merged over its defaults). */
export function pinsOf(type: string, props: Props = {}): PinLayout {
  const def = getComponentDef(type);
  return def.pins({ ...def.defaultProps, ...props });
}
