// @vitest-environment jsdom
/**
 * Gate symbols with 2, 3 and 4 inputs: the drawing must line up with the pins in
 * geometry.ts, or wires would end in mid-air.
 */
import { render } from '@testing-library/react';
import { partGeometry } from '../geometry';
import { GateShape } from './shapes';

const MULTI_INPUT = ['AND', 'NAND', 'OR', 'NOR', 'XOR', 'XNOR'];

function draw(type: string, inputs: number) {
  const { container } = render(<GateShape type={type} inputs={inputs} />);
  const svg = container.querySelector('svg')!;
  const stubs = [...svg.querySelectorAll('.pin-stubs line')].map((l) => ({
    y: Number(l.getAttribute('y1')),
    endX: Number(l.getAttribute('x2')),
  }));
  // The output stub is the one line outside the input group.
  const output = svg.querySelector(':scope > line.pin-stub')!;
  return { svg, stubs, outputY: Number(output.getAttribute('y1')) };
}

describe.each(MULTI_INPUT)('%s', (type) => {
  it.each([2, 3, 4])('with %i inputs, matches the pins in geometry.ts', (inputs) => {
    const geometry = partGeometry(type, { inputs });
    const { svg, stubs, outputY } = draw(type, inputs);
    expect(Number(svg.getAttribute('height'))).toBe(geometry.height);
    expect(svg.getAttribute('viewBox')).toBe(`0 0 80 ${geometry.height}`);
    // One stub per input pin, at the pin's height.
    const inputPins = Object.entries(geometry.pins).filter(([, p]) => p.side === 'left');
    expect(stubs.map((s) => s.y)).toEqual(inputPins.map(([, p]) => p.y));
    expect(outputY).toBe(geometry.pins.out.y);
  });

  it('draws extension lines only when there are more than 2 inputs', () => {
    expect(draw(type, 2).svg.querySelector('.gate-wings')).toBeNull();
    const wings = draw(type, 4).svg.querySelector('.gate-wings')!;
    // From the first pin (y = 20) to the symbol, and from the symbol to the last (y = 140).
    expect(wings.getAttribute('d')).toMatch(/^M\d+,20 V50 M\d+,110 V140$/);
  });
});

it('keeps the 2-input drawing as it always was', () => {
  // Where the input stubs meet the symbol, for each family of shapes.
  expect(draw('AND', 2).stubs.map((s) => s.endX)).toEqual([12, 12]);
  expect(draw('OR', 2).stubs.map((s) => s.endX)).toEqual([15, 15]);
  expect(draw('XOR', 2).stubs.map((s) => s.endX)).toEqual([8, 8]);
  expect(draw('AND', 2).outputY).toBe(40);
  // No inputs given (the palette, the gate reminder) means the 2-input symbol.
  const { container } = render(<GateShape type="OR" />);
  expect(container.querySelector('svg')!.getAttribute('height')).toBe('80');
});

it('meets the curved input edge of OR and XOR in the middle of a 3-input gate', () => {
  // The middle pin (y = 60) is where the curve bulges most: 7px to the right.
  expect(draw('OR', 3).stubs.map((s) => s.endX)).toEqual([12, 19, 12]);
  expect(draw('XNOR', 3).stubs.map((s) => s.endX)).toEqual([5, 12, 5]);
});

it('draws NOT the same whatever it is given', () => {
  const { container } = render(<GateShape type="NOT" inputs={3} />);
  expect(container.querySelector('svg')!.getAttribute('height')).toBe('40');
});
