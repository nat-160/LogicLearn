/**
 * Gate symbols, drawn by hand as SVG in the standard US (ANSI/IEEE) "distinctive shape"
 * style used by IB and most US textbooks. A small circle (a "bubble") on the output means
 * NOT: NAND is an AND with a bubble, NOR is an OR with a bubble, and so on.
 *
 * Drawing coordinates match the part sizes in geometry.ts: a gate is 80 wide and 40 tall
 * per input, with inputs at y = 20, 60, 100… and the output halfway down. A 2-input gate
 * is 80×80. A gate with 3 or 4 inputs keeps the same symbol in the middle and, as the
 * IEEE standard does, extends its input edge with a straight line so every input pin
 * still touches the gate. Students see the shape they learned, just with more inputs.
 */
import type { ReactElement } from 'react';

const AND_BODY = 'M12,10 H35 A30,30 0 0 1 35,70 H12 Z';
const OR_BODY = 'M12,10 Q38,10 66,40 Q38,70 12,70 Q26,40 12,10 Z';
const XOR_EXTRA = 'M5,10 Q19,40 5,70';

/** The 2-input symbol is 80 tall; the input edge runs from y = 10 to y = 70 inside it. */
const BODY_HEIGHT = 80;
const EDGE_TOP = 10;
const EDGE_LENGTH = 60;

/**
 * Where an input stub at height `y` meets the input edge. `back` is the edge's x at its
 * ends; a curved edge (OR, XOR) bulges 7px to the right in the middle. Pins above or below
 * the symbol meet the straight extension at `back`. Rounded down, so a 2-input gate's
 * stubs end exactly where they always have (x = 15 for OR, 8 for XOR).
 */
function edgeX(y: number, offset: number, back: number, curved: boolean): number {
  const t = (y - offset - EDGE_TOP) / EDGE_LENGTH;
  if (!curved || t <= 0 || t >= 1) return back;
  return Math.floor(back + 28 * t * (1 - t));
}

/**
 * The parts shared by every gate with inputs: a stub from each input pin to the input
 * edge, and – with more than 2 inputs – the extension lines ("wings") from the first and
 * last pins to the symbol.
 */
function inputSide(inputs: number, offset: number, back: number, curved: boolean): ReactElement {
  const ys = Array.from({ length: inputs }, (_, i) => 20 + 40 * i);
  const top = offset + EDGE_TOP;
  const bottom = offset + EDGE_TOP + EDGE_LENGTH;
  return (
    <>
      <g className="pin-stubs">
        {ys.map((y) => (
          <line key={y} x1={0} y1={y} x2={edgeX(y, offset, back, curved)} y2={y} />
        ))}
      </g>
      {inputs > 2 && (
        <path
          className="gate-line gate-wings"
          d={`M${back},${ys[0]} V${top} M${back},${bottom} V${ys[ys.length - 1]}`}
        />
      )}
    </>
  );
}

function bubble(cx: number, cy: number): ReactElement {
  return <circle className="bubble" cx={cx} cy={cy} r={4.5} />;
}

/**
 * A gate symbol. `inputs` (2 to 4) sets its height; the palette and the gate reminder
 * show the usual 2-input symbol.
 */
export function GateShape({ type, inputs = 2 }: { type: string; inputs?: number }) {
  const n = Math.min(4, Math.max(2, Math.round(inputs)));
  const height = 40 * n;
  // How far the 2-input symbol moves down so it sits in the middle of a taller gate.
  const offset = (height - BODY_HEIGHT) / 2;
  const middle = offset + BODY_HEIGHT / 2;
  switch (type) {
    case 'AND':
    case 'NAND': {
      const negated = type === 'NAND';
      return (
        <svg
          className="gate-svg"
          viewBox={`0 0 80 ${height}`}
          width={80}
          height={height}
          aria-hidden
        >
          {inputSide(n, offset, 12, false)}
          <line className="pin-stub" x1={negated ? 74 : 65} y1={middle} x2={80} y2={middle} />
          <path className="gate-body" d={AND_BODY} transform={`translate(0 ${offset})`} />
          {negated && bubble(69.5, middle)}
        </svg>
      );
    }
    case 'OR':
    case 'NOR':
    case 'XOR':
    case 'XNOR': {
      const negated = type === 'NOR' || type === 'XNOR';
      const exclusive = type === 'XOR' || type === 'XNOR';
      return (
        <svg
          className="gate-svg"
          viewBox={`0 0 80 ${height}`}
          width={80}
          height={height}
          aria-hidden
        >
          {/* Inputs meet the extra curve of XOR/XNOR, or the back of the OR shape. */}
          {inputSide(n, offset, exclusive ? 5 : 12, true)}
          <line className="pin-stub" x1={negated ? 75 : 66} y1={middle} x2={80} y2={middle} />
          <g transform={`translate(0 ${offset})`}>
            {exclusive && <path className="gate-line" d={XOR_EXTRA} />}
            <path className="gate-body" d={OR_BODY} />
          </g>
          {negated && bubble(70.5, middle)}
        </svg>
      );
    }
    case 'NOT':
      return (
        <svg className="gate-svg" viewBox="0 0 60 40" width={60} height={40} aria-hidden>
          <line className="pin-stub" x1={0} y1={20} x2={12} y2={20} />
          <line className="pin-stub" x1={53} y1={20} x2={60} y2={20} />
          <path className="gate-body" d="M12,4 L44,20 L12,36 Z" />
          {bubble(48.5, 20)}
        </svg>
      );
    default:
      return null;
  }
}

/** A small preview of a part for the palette. */
export function PartIcon({ type }: { type: string }) {
  if (type === 'SWITCH') {
    return (
      <svg viewBox="0 0 60 40" width={42} height={28} aria-hidden>
        <rect className="icon-switch" x={6} y={10} width={40} height={20} rx={10} />
        <circle className="icon-knob" cx={16} cy={20} r={7} />
        <line className="pin-stub" x1={46} y1={20} x2={60} y2={20} />
      </svg>
    );
  }
  if (type === 'PUSH_BUTTON') {
    return (
      <svg viewBox="0 0 60 40" width={42} height={28} aria-hidden>
        <rect className="icon-switch" x={8} y={6} width={30} height={28} rx={6} />
        <circle className="icon-knob" cx={23} cy={20} r={8} />
        <line className="pin-stub" x1={38} y1={20} x2={60} y2={20} />
      </svg>
    );
  }
  if (type === 'SEVEN_SEG') {
    // A small "8": the seven segments.
    return (
      <svg viewBox="0 0 40 40" width={28} height={28} aria-hidden>
        <rect className="icon-switch" x={6} y={2} width={28} height={36} rx={4} />
        {[
          [13, 6, 14, 3],
          [27, 9, 3, 10],
          [27, 21, 3, 10],
          [13, 31, 14, 3],
          [10, 21, 3, 10],
          [10, 9, 3, 10],
          [13, 18.5, 14, 3],
        ].map(([x, y, w, h], i) => (
          <rect key={i} className="icon-segment" x={x} y={y} width={w} height={h} rx={1} />
        ))}
      </svg>
    );
  }
  if (type === 'LIGHT') {
    return (
      <svg viewBox="0 0 40 40" width={28} height={28} aria-hidden>
        <line className="pin-stub" x1={0} y1={20} x2={8} y2={20} />
        <circle className="icon-light" cx={22} cy={20} r={13} />
      </svg>
    );
  }
  return (
    <span className="palette-gate-icon">
      <GateShape type={type} />
    </span>
  );
}
