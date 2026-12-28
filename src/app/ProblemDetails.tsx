/**
 * The details that make a problem report useful: which version, which page, which
 * browser. They are shown as text with a Copy button, for the person to send themselves.
 * LogicLearn sends nothing (CLAUDE.md: nothing leaves the device).
 *
 * Used by the message a broken page shows (ErrorBoundary.tsx) and by "Report a problem"
 * on the teachers' page.
 */
import { useState } from 'react';
import { announce } from '../a11y/announcer';
import { APP_VERSION, IS_TEST_VERSION } from './site';

/** The page's address after the "#", without a shared circuit's data (long, and not ours to pass on). */
function pageName(hash: string): string {
  const page = hash || '#/';
  return page.startsWith('#/share/') ? '#/share/…' : page;
}

/** The details as text. `problem`: what went wrong, when the app knows. */
function problemDetails(problem?: string): string {
  return [
    `LogicLearn ${APP_VERSION}${IS_TEST_VERSION ? ' (test version)' : ''}`,
    `Page: ${pageName(window.location.hash)}`,
    `Browser: ${navigator.userAgent}`,
    `Window: ${window.innerWidth} × ${window.innerHeight}`,
    ...(problem ? [`Problem: ${problem}`] : []),
  ].join('\n');
}

export function ProblemDetails({ problem }: { problem?: string }) {
  const details = problemDetails(problem);
  const [message, setMessage] = useState<string | null>(null);

  const copy = async () => {
    let text = 'Details copied.';
    try {
      await navigator.clipboard.writeText(details);
    } catch {
      // Clipboard blocked (a school setting, or an http page): the text is right there.
      text = "Couldn't copy. Select the details and copy them by hand.";
    }
    setMessage(text);
    announce(text);
  };

  return (
    <div className="problem-details">
      <pre className="error-details" data-testid="problem-details">
        {details}
      </pre>
      <p className="button-row">
        <button type="button" onClick={() => void copy()}>
          Copy details
        </button>
        {message && <span data-testid="problem-details-message">{message}</span>}
      </p>
    </div>
  );
}
