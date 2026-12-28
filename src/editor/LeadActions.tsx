/**
 * The action bar of a lesson step: Check, the hint button, and Next step once the step
 * is passed. It is pinned under the lesson text, so it is always in view. It used to come after the
 * text, hints and gate reminder, which put Check one to two screens down the panel on a
 * school laptop.
 *
 * A step's panel renders <LeadActions> wherever its buttons' state lives; the buttons
 * are drawn in the bar the editor provides (Editor.tsx). On a narrow screen, where the
 * text, the circuit and the truth table are stacked, the bar is pinned to the bottom of
 * the screen and has one more button, to jump between the instructions and the circuit.
 */
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { scrollBehavior } from './bringIntoView';
import { LeadActionsContext } from './editorContext';

export function LeadActions({ children }: { children: ReactNode }) {
  const bar = useContext(LeadActionsContext);
  // No editor around it (a component test): draw the buttons in place.
  if (bar === undefined) return <div className="lead-actions">{children}</div>;
  if (!bar) return null; // the editor's bar isn't on the page yet
  return createPortal(
    <>
      {children}
      <JumpButton bar={bar} />
    </>,
    bar,
  );
}

/**
 * "Circuit" / "Instructions": on a narrow screen the lesson text can be a screen or more
 * above the circuit, and Check's result appears up in the text. Hidden on wide screens
 * (app.css), where both are side by side.
 */
function JumpButton({ bar }: { bar: HTMLElement }) {
  const editor = bar.closest('.editor');
  const [atCircuit, setAtCircuit] = useState(false);
  useEffect(() => {
    const circuit = editor?.querySelector('.editor-main');
    if (!circuit || typeof IntersectionObserver === 'undefined') return;
    // "At the circuit" once half of it is on screen.
    const observer = new IntersectionObserver(
      ([entry]) => setAtCircuit(entry.intersectionRatio >= 0.5),
      { threshold: [0.5] },
    );
    observer.observe(circuit);
    return () => observer.disconnect();
  }, [editor]);

  const go = () => {
    const target = editor?.querySelector<HTMLElement>(
      atCircuit ? '.editor-lead' : '.editor-main .canvas',
    );
    if (!target) return;
    // Focus goes along (both are focusable regions with a name), so a keyboard or
    // screen reader user arrives there too.
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: atCircuit ? 'start' : 'center', behavior: scrollBehavior() });
  };

  return (
    <button
      type="button"
      className="jump-button"
      onClick={go}
      aria-label={atCircuit ? 'Go to the instructions' : 'Go to the circuit'}
      data-testid="jump-button"
    >
      <span aria-hidden="true">{atCircuit ? '↑' : '↓'}</span>
      {atCircuit ? 'Instructions' : 'Circuit'}
    </button>
  );
}
