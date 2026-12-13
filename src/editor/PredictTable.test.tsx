// @vitest-environment jsdom
/**
 * The prediction and rule table: the row the switches are set to is highlighted, and a
 * screen reader hears which row that is, since a highlight alone can't be heard.
 */
import { render, screen } from '@testing-library/react';
import { PredictTable } from './PredictTable';

const rows = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
] as const;

function table(currentRow?: number) {
  render(
    <PredictTable
      id="rule"
      caption="The rule"
      inputs={['A', 'B']}
      outputs={['Y']}
      rows={rows}
      cells={rows.map(() => [null])}
      given={[[0], [1], [1], [0]]}
      onChange={() => {}}
      currentRow={currentRow}
    />,
  );
  return rows.map((_, r) => screen.getByTestId(`rule-row-${r}`));
}

describe('PredictTable', () => {
  it('tells screen readers which row the switches are set to', () => {
    const trs = table(2);
    expect(trs[2]).toHaveAttribute('aria-current', 'true');
    expect(trs[2]).toHaveTextContent('(current row)');
    for (const r of [0, 1, 3]) {
      expect(trs[r]).not.toHaveAttribute('aria-current');
      expect(trs[r]).not.toHaveTextContent('current row');
    }
  });

  it('marks no row when the switches are not known', () => {
    for (const tr of table()) expect(tr).not.toHaveTextContent('current row');
  });
});
