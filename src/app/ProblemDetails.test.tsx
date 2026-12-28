// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { ProblemDetails } from './ProblemDetails';

describe('ProblemDetails', () => {
  afterEach(() => vi.restoreAllMocks());

  it('says which version, page and browser, and what went wrong when that is known', () => {
    window.location.hash = '#/lessons';
    const { rerender } = render(<ProblemDetails />);
    const details = () => screen.getByTestId('problem-details').textContent ?? '';
    expect(details()).toMatch(/^LogicLearn \d+\.\d+\.\d+$/m);
    expect(details()).toContain('Page: #/lessons');
    expect(details()).toContain(`Browser: ${navigator.userAgent}`);
    expect(details()).not.toContain('Problem:');

    rerender(<ProblemDetails problem="TypeError: oops" />);
    expect(details()).toContain('Problem: TypeError: oops');
  });

  it("leaves a shared circuit out of the page's address", () => {
    window.location.hash = '#/share/N4IgdghgtgpiBcIDKB';
    render(<ProblemDetails />);
    const details = screen.getByTestId('problem-details').textContent ?? '';
    expect(details).toContain('Page: #/share/…');
    expect(details).not.toContain('N4Igdgh');
  });

  it('copies the details, or says so when the browser refuses', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ProblemDetails />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy details' }));
    expect(await screen.findByText('Details copied.')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(screen.getByTestId('problem-details').textContent);

    writeText.mockRejectedValue(new Error('blocked'));
    fireEvent.click(screen.getByRole('button', { name: 'Copy details' }));
    expect(await screen.findByText(/Couldn't copy/)).toBeInTheDocument();
  });
});
