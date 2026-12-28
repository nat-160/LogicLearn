// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): never {
  throw new TypeError('the canvas fell over');
}

describe('ErrorBoundary', () => {
  // React reports the error it caught on the console; that is expected here.
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it('shows the page while nothing is wrong', () => {
    render(
      <ErrorBoundary>
        <h1>Lessons</h1>
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: 'Lessons' })).toBeInTheDocument();
  });

  it('replaces a broken page with a message, ways on, and details for a report', () => {
    window.location.hash = '#/lesson/not-and/2';
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    const heading = screen.getByRole('heading', { name: 'Something went wrong on this page' });
    // Focus is on the message, so a screen reader reads it.
    expect(heading).toHaveFocus();
    expect(screen.getByText(/saved progress and circuits are still in this browser/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Reload this page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the lessons' })).toBeInTheDocument();

    const details = screen.getByTestId('page-error').querySelector('pre')?.textContent ?? '';
    expect(details).toMatch(/^LogicLearn \d+\.\d+\.\d+$/m);
    expect(details).toContain('Page: #/lesson/not-and/2');
    expect(details).toContain('Browser: ');
    expect(details).toContain('Problem: TypeError: the canvas fell over');
    // Students aren't asked to contact anyone.
    expect(screen.getByText(/show this page to your teacher/)).toBeInTheDocument();
  });
});
