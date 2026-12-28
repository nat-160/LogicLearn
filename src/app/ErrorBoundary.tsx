/**
 * What the student sees if a page of the app breaks. Without this, an unexpected error
 * anywhere on a page leaves a blank screen with no way back.
 *
 * It says what is still safe (saved work is not touched), offers a way on, and gives the
 * details a teacher can copy into a problem report. Nothing is sent anywhere: LogicLearn
 * makes no network calls (CLAUDE.md).
 *
 * App.tsx gives each page its own boundary, so going to another page clears the error.
 * main.tsx puts one around the whole app as well, for an error outside the pages.
 */
import { Component, createRef, type ErrorInfo, type ReactNode } from 'react';
import { announce } from '../a11y/announcer';
import { ProblemDetails } from './ProblemDetails';

const HEADING = 'Something went wrong on this page';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  private heading = createRef<HTMLHeadingElement>();

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    announce(`${HEADING}.`, 'assertive');
    // The broken page took keyboard focus with it: put it on the message.
    this.heading.current?.focus();
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="page narrow" data-testid="page-error">
        <h1 tabIndex={-1} ref={this.heading}>
          {HEADING}
        </h1>
        <p>
          LogicLearn ran into a problem it didn't expect. Your saved progress and circuits are still
          in this browser.
        </p>
        <p className="button-row">
          <button type="button" className="primary" onClick={() => window.location.reload()}>
            Reload this page
          </button>
          {/* A fresh start as well as a new page: whatever broke may have left the app in
              a state that would break the next page too. */}
          <a
            className="button"
            href="#/lessons"
            onClick={(e) => {
              e.preventDefault();
              window.location.hash = '#/lessons';
              window.location.reload();
            }}
          >
            Go to the lessons
          </a>
        </p>
        {/* Students aren't asked to contact anyone: their teacher can report it
            (the teachers' page says how). */}
        <p>If it keeps happening, show this page to your teacher.</p>
        <details>
          <summary>Details for a problem report</summary>
          <ProblemDetails problem={`${error.name}: ${error.message}`} />
        </details>
      </div>
    );
  }
}
