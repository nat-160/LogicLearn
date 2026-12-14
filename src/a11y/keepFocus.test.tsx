// @vitest-environment jsdom
/**
 * A button that removes itself when pressed (the last "Show a hint", "Check my
 * predictions") hands focus on, instead of dropping it to the top of the page.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { pressAndKeepFocus } from './keepFocus';

function LastHint({ hints }: { hints: number }) {
  const [shown, setShown] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  return (
    <div ref={list} tabIndex={-1} data-testid="hints">
      {shown < hints && (
        <button
          type="button"
          onClick={(e) =>
            pressAndKeepFocus(
              e.currentTarget,
              () => setShown(shown + 1),
              () => list.current,
            )
          }
        >
          Show a hint
        </button>
      )}
    </div>
  );
}

describe('pressAndKeepFocus', () => {
  it('leaves focus on the button while the button is still there', () => {
    render(<LastHint hints={2} />);
    const button = screen.getByRole('button');
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus();
  });

  it('moves focus on when the button it was on is gone', () => {
    render(<LastHint hints={1} />);
    screen.getByRole('button').focus();
    fireEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByTestId('hints')).toHaveFocus();
  });

  it("doesn't take focus when the button wasn't focused (a tap, or a pointer without focus)", () => {
    render(<LastHint hints={1} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByTestId('hints')).not.toHaveFocus();
  });
});
