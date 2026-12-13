/**
 * "Maximize text": a button at the top of a lesson's text panel that widens the panel to
 * most of the screen, for students who find the narrow column hard to read, or a class
 * reading a step together on a projector. The choice is a saved display preference, so it
 * stays on from step to step until the student presses "Normal size".
 *
 * Wider text leaves less room for the canvas, so the circuit is fitted to its new space
 * each time the panel changes size.
 */
import { useReactFlow } from '@xyflow/react';
import { useEffect, useRef } from 'react';
import { announce } from '../a11y/announcer';
import { usePreferences } from '../settings/preferences';

export function LeadWidthToggle() {
  const wide = usePreferences((s) => s.wideText);
  const update = usePreferences((s) => s.update);
  useRefitWhenChanged(wide);

  return (
    <div className="lead-bar">
      <button
        type="button"
        className="small"
        data-testid="wide-text"
        onClick={() => {
          update({ wideText: !wide });
          announce(wide ? 'Lesson text back to normal size.' : 'Lesson text maximized.');
        }}
      >
        <span aria-hidden="true">{wide ? '⤡' : '⤢'}</span>
        {wide ? 'Normal size' : 'Maximize text'}
      </button>
    </div>
  );
}

/** Fit the circuit to the canvas again after the text panel changes width. */
function useRefitWhenChanged(wide: boolean) {
  const { fitView } = useReactFlow();
  const opened = useRef(false);
  useEffect(() => {
    // On the first render the canvas fits itself (React Flow's fitView option).
    if (!opened.current) {
      opened.current = true;
      return;
    }
    // Two frames: the first lays out the new widths and lets React Flow measure them.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        void fitView({ padding: 0.25, maxZoom: 1.2, duration: 200 });
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [wide, fitView]);
}
