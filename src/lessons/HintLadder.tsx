/**
 * Hints, revealed one at a time, from general to specific:
 *  1. the step's written hints – the gate's rule or the idea behind the step;
 *  2. "Look at your circuit" – the part to look at (worked out from the circuit);
 *  3. "Try one row" – one wrong row, walked through gate by gate.
 * None of them gives the whole answer, so a student who opens them all still has
 * something to work out (full answers are only in the teacher's answer key). Steps
 * without a circuit to build (predictions, projects) have written hints only.
 *
 * The highest hint revealed is saved with the step's progress, so hints stay shown after a
 * reload. After two failed checks without a hint, a short note points to the hints.
 *
 * Three pieces: the revealed hints (<HintLadder>, in the lesson text), and the button and
 * the note (<HintButton>, <StuckNote>), which go in the step's action bar.
 */
import { useRef } from 'react';
import { announce } from '../a11y/announcer';
import { pressAndKeepFocus } from '../a11y/keepFocus';
import { SetRowButton } from '../editor/CheckPanel';
import { useBringIntoView } from '../editor/bringIntoView';
import { useEditorStore } from '../editor/editorContext';
import type { CircuitHint } from './circuitHints';
import { MarkdownInline } from './Markdown';
import { stuckText } from './sharedMessages';
import { textLang } from './stepSpeech';

/** What the ladder needs from a step (or a project brief). */
interface HintSource {
  hints: string[];
  locale: string;
}

/** A hint worked out from the student's circuit, shown after the written ones. */
export interface GeneratedHint {
  title: string;
  hint: CircuitHint;
}

/** What the two halves of the ladder share: the hints, and how many are revealed. */
export interface HintLadderProps {
  step: HintSource;
  generated?: GeneratedHint[];
  /** How many hints are revealed (written ones first, then generated ones). */
  shown: number;
}

const HINTS_ID = 'step-hints';

/**
 * The revealed hints, in the lesson text. The button that reveals the next one is
 * <HintButton>, in the step's action bar, so it is in view however long the text is.
 */
export function HintLadder({ step, generated = [], shown }: HintLadderProps) {
  const hints = useRef<HTMLDivElement>(null);
  // A hint just revealed from the bar may be scrolled out of view.
  useBringIntoView(hints, shown);
  const written = step.hints.length;
  if (written + generated.length === 0) return null;
  return (
    // Focusable so the last "Show a hint", which disappears once pressed, can leave focus
    // on the hints it opened rather than at the top of the page.
    <div className="hints" id={HINTS_ID} ref={hints} tabIndex={-1}>
      {step.hints.slice(0, shown).map((hint, i) => (
        <p key={i} className="hint">
          <span aria-hidden>💡 </span>
          <span className="sr-only">Hint {i + 1}: </span>
          <MarkdownInline source={hint} lang={textLang(step)} />
        </p>
      ))}
      {generated.slice(0, Math.max(0, shown - written)).map((g, i) => (
        <CircuitHintView key={g.title} number={written + i + 1} {...g} />
      ))}
    </div>
  );
}

/** "Show a hint (2 of 4)", for the step's action bar. Gone once every hint is shown. */
export function HintButton({
  step,
  generated = [],
  shown,
  onShow,
}: HintLadderProps & { onShow: () => void }) {
  const total = step.hints.length + generated.length;
  if (shown >= total) return null;
  return (
    <button
      type="button"
      onClick={(e) =>
        pressAndKeepFocus(e.currentTarget, onShow, () => document.getElementById(HINTS_ID))
      }
      data-testid="hint-button"
    >
      Show a hint ({shown + 1} of {total})
    </button>
  );
}

/** "Stuck? A hint is ready", above the bar's buttons after two failed checks without one. */
export function StuckNote({ step, stuck }: { step: HintSource; stuck: boolean }) {
  if (!stuck) return null;
  return (
    <p className="stuck-note" data-testid="stuck-note">
      {stuckText(step.locale)}
    </p>
  );
}

/** A hint about the student's own circuit, with buttons to point at it or try its row. */
function CircuitHintView({ number, title, hint }: GeneratedHint & { number: number }) {
  const store = useEditorStore();
  const partIds = hint.partIds ?? [];
  return (
    <div className="hint hint-circuit" data-testid={`circuit-hint-${number}`}>
      <p>
        <span aria-hidden>🔎 </span>
        <span className="sr-only">Hint {number}: </span>
        <strong>{title}:</strong> {hint.text}
      </p>
      {(partIds.length > 0 || hint.row) && (
        <p className="hint-actions">
          {partIds.length > 0 && (
            <button
              type="button"
              className="link-button"
              onClick={() => {
                // Keep the check's wrong-row marks in the truth table.
                const { rows } = store.getState().highlight;
                store.getState().setHighlight({ componentIds: partIds, rows, tone: 'pointer' });
                announce(
                  `Marked on the canvas: ${partIds.length === 1 ? 'one part' : `${partIds.length} parts`}.`,
                );
              }}
              data-testid="show-on-canvas"
            >
              Show it on the canvas
            </button>
          )}
          {hint.row && <SetRowButton labels={hint.row.labels} bits={hint.row.bits} />}
        </p>
      )}
    </div>
  );
}
