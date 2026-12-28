/**
 * A warning across the top of every page while the browser won't save (storage blocked
 * by a school setting, or full). Without it the app looks as if it were saving, and the
 * student finds out when their work is gone. It goes away by itself once saving works.
 */
import { useEffect } from 'react';
import { announce } from '../a11y/announcer';
import { downloadProgressFile } from '../lessons/saveProgress';
import { useSaveProblem } from '../storage/storage';

const HEADLINE = "LogicLearn can't save in this browser right now.";
const ADVICE =
  'Anything you do from here on is lost when this tab closes or reloads. To keep it, ' +
  'save your progress to a file, or use Save file in the sandbox.';

export function SaveWarning() {
  const failing = useSaveProblem((s) => s.failed.length > 0);
  // The warning appears without the student doing anything, so it is announced too.
  useEffect(() => {
    if (failing) announce(`${HEADLINE} ${ADVICE}`, 'assertive');
  }, [failing]);
  if (!failing) return null;

  return (
    <aside className="save-warning" aria-label="Saving problem" data-testid="save-warning">
      <p>
        <strong>{HEADLINE}</strong> {ADVICE}
      </p>
      <button type="button" onClick={downloadProgressFile}>
        <span aria-hidden>⬇</span> Save my progress to a file
      </button>
    </aside>
  );
}
