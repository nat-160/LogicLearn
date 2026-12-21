/**
 * A predict step: the student fills in a circuit's whole truth table before the circuit
 * shows its values, then compares (predict → observe → explain).
 *
 *  - The circuit is read-only. Its switches still work and move the highlighted row, but
 *    lights and wires stay hidden ("blind") until the prediction is checked.
 *  - Guided level: any complete prediction finishes the step; the real values appear, the
 *    wrong rows are marked, and a prompt asks the student to explain the difference.
 *  - Challenge level: every row must be right. After a miss, the wrong rows are shown and
 *    the student moves on to a circuit whose truth table they haven't seen
 *    (predictVariants.ts), so answers can't be copied.
 *  - After a miss at either level, the lesson's walkthrough is offered, as on a build step
 *    after a failed check. It shows a circuit of its own, so it gives no answers away.
 *
 * A prediction in progress is saved in this browser (stepWork.ts saveStepState). If
 * another tab gets further (checks this circuit, or moves on), this tab follows it, so an
 * old tab can't be used to copy the values the other one shows.
 *
 * If the circuit was rewired after the prediction was made (a lesson update), the
 * prediction is kept and a "Circuit changed" note says so (predictState.ts).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { announce } from '../a11y/announcer';
import { pressAndKeepFocus } from '../a11y/keepFocus';
import { useEditor } from '../editor/editorContext';
import { LeadActions } from '../editor/LeadActions';
import { Editor } from '../editor/Editor';
import { PredictTable } from '../editor/PredictTable';
import { createEditorStore } from '../editor/store';
import { INTERFACE_LOCALE } from '../i18n/locales';
import { comparePredictions, rowNumber, type Bit, type TruthTable } from '../sim';
import { HintButton, HintLadder, StuckNote } from './HintLadder';
import { GateReminderPanel } from './LessonGateReference';
import { findSharedText } from './lessonText';
import { Markdown } from './Markdown';
import { NextStepButton, StepHeader, WalkthroughOffer, type PracticePlace } from './PracticeNav';
import {
  circuitChanged,
  currentWiring,
  freshState,
  parsePredictState,
  savedForm,
  tableOf,
  type PredictState,
} from './predictState';
import { isFurtherAlong, nextVariant, variantCircuit } from './predictVariants';
import { isStepDone, useProgress } from './progress';
import { stepSpeech, textLang } from './stepSpeech';
import { StepText } from './StepText';
import { loadStepState, saveStepState, stepStateKey } from './stepWork';
import type { Lesson, PredictStep } from './types';
import { useHintLadder } from './useHintLadder';
import { useOtherTabs } from './useOtherTabs';
import { useTell } from './useTell';

const STATE_KIND = 'predict';

/** The saved prediction, checked; null if there is none that fits this step. */
function loadState(lesson: Lesson, step: PredictStep): PredictState | null {
  return parsePredictState(loadStepState(STATE_KIND, lesson.id, step.id), step.circuits);
}

/** The saved prediction, if another tab took it further along than `than`. */
function savedAhead(lesson: Lesson, step: PredictStep, than: PredictState): PredictState | null {
  const saved = loadState(lesson, step);
  return saved && isFurtherAlong(saved, than) ? saved : null;
}

export function PredictStepView({
  lesson,
  step,
  index,
  practice,
}: {
  lesson: Lesson;
  step: PredictStep;
  index: number;
  /** Shown as a practice step (outside the numbered steps). */
  practice?: PracticePlace;
}) {
  const visit = useProgress((s) => s.visit);
  const [state, setState] = useState<PredictState>(
    () => loadState(lesson, step) ?? freshState(step.circuits),
  );
  // A prediction this tab didn't make (the one it opened with, or one taken from another
  // tab) isn't saved: by then another tab may have saved newer answers, which it would undo.
  const notMine = useRef(state);
  const circuit = useMemo(
    () => variantCircuit(step.circuits, state.variant),
    [step.circuits, state.variant],
  );
  const table = useMemo(() => tableOf(circuit), [circuit]);
  const store = useMemo(() => createEditorStore(circuit), [circuit]);

  // Take another tab's save unless this tab is further along: a save on the same circuit
  // has newer cells, and keeping the old ones here would save them over it later.
  useOtherTabs(stepStateKey(STATE_KIND, lesson.id, step.id), () =>
    setState((s) => {
      const saved = loadState(lesson, step);
      if (!saved || isFurtherAlong(s, saved)) return s;
      notMine.current = saved;
      return saved;
    }),
  );

  useEffect(() => visit(lesson.id, step.id), [visit, lesson.id, step.id]);
  useEffect(() => {
    // Never save over a prediction that another tab took further.
    if (state === notMine.current || savedAhead(lesson, step, state)) return;
    saveStepState(STATE_KIND, lesson.id, step.id, savedForm(step.circuits, state));
  }, [state, lesson, step]);

  return (
    <Editor
      key={state.variant}
      store={store}
      readOnly
      blind={!state.revealed}
      lead={<PredictPanel lesson={lesson} step={step} index={index} practice={practice} />}
      side={
        <>
          <PredictSide
            lesson={lesson}
            step={step}
            table={table}
            state={state}
            setState={setState}
            savedAhead={(than) => savedAhead(lesson, step, than)}
            returnIndex={practice?.returnIndex ?? index}
          />
          <GateReminderPanel lessonId={lesson.id} />
        </>
      }
    />
  );
}

/** Instructions, hints and Next step. */
function PredictPanel({
  lesson,
  step,
  index,
  practice,
}: {
  lesson: Lesson;
  step: PredictStep;
  index: number;
  practice?: PracticePlace;
}) {
  const done = useProgress((s) => isStepDone(s.steps, lesson.id, step.id));
  const hints = useHintLadder(lesson, step);
  return (
    <div className="lesson-panel">
      <StepHeader lesson={lesson} index={index} practice={practice} />
      <StepText
        step={step}
        tag={practice ? 'Practice' : step.level === 'challenge' ? 'Challenge' : undefined}
        speech={() => stepSpeech(step, hints.shown, null)}
      />
      <HintLadder step={step} shown={hints.shown} />
      {/* Pinned under the text (LeadActions.tsx). "Check my predictions" stays with the
          prediction table, in the right-hand panel. */}
      <LeadActions>
        <StuckNote step={step} stuck={hints.stuck} />
        {done && <NextStepButton lesson={lesson} index={index} practice={practice} />}
        <HintButton step={step} shown={hints.shown} onShow={hints.show} />
      </LeadActions>
    </div>
  );
}

/** The prediction table, Check my predictions, and what happened. Lives inside the editor. */
function PredictSide({
  lesson,
  step,
  table,
  state,
  setState,
  savedAhead,
  returnIndex,
}: {
  lesson: Lesson;
  step: PredictStep;
  table: TruthTable;
  state: PredictState;
  setState: (change: (s: PredictState) => PredictState) => void;
  /** What another tab saved, if it is further along. */
  savedAhead: (than: PredictState) => PredictState | null;
  /** The lesson step the walkthrough comes back to (from a practice step, its lesson step). */
  returnIndex: number;
}) {
  const inputs = useEditor((s) => s.inputs);
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const tell = useTell();
  const [message, setMessage] = useState<string | null>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const tableId = `predict-${step.id}`;
  // Where focus goes when the pressed button is gone: the result, or else the panel's
  // heading (another circuit rebuilds the editor, this panel with it).
  const afterPress = () => messageRef.current ?? document.getElementById('predict-title');

  const currentRow = rowNumber(table.inputs.map((p) => inputs[p.id] ?? 0));
  const result = state.revealed ? comparePredictions(table, state.cells) : null;
  const allRight = !!result && result.rowsRight === result.rows;
  const reveal = findSharedText('predict-reveal', step.locale);

  const say = (text: string) => {
    setMessage(text);
    tell('result', text, INTERFACE_LOCALE);
  };

  const onChange = (row: number, output: number, bit: Bit) => {
    setMessage(null);
    setState((s) => ({
      ...s,
      cells: s.cells.map((cells, r) =>
        r === row ? cells.map((c, o) => (o === output ? bit : c)) : cells,
      ),
    }));
  };

  const onCheck = () => {
    // Another tab already checked this circuit (and shows its values), or moved on: catch
    // up with it instead of grading a prediction that could be copied from there.
    const elsewhere = savedAhead(state);
    if (elsewhere) {
      setState(() => elsewhere);
      say('This circuit was already checked in another tab, so this tab has caught up with it.');
      return;
    }
    const check = comparePredictions(table, state.cells);
    if (!check.complete) {
      const left = check.rows - state.cells.filter((row) => row.every((c) => c !== null)).length;
      say(`${left} ${left === 1 ? 'row still needs' : 'rows still need'} a prediction.`);
      const r = state.cells.findIndex((row) => row.some((c) => c === null));
      const o = state.cells[r].findIndex((c) => c === null);
      document.querySelector<HTMLInputElement>(`input[name="${tableId}-r${r}-o${o}"]`)?.focus();
      return;
    }
    const pass = step.level === 'guided' || check.rowsRight === check.rows;
    recordAttempt(lesson.id, step.id, {
      pass,
      predicted: { right: check.rowsRight, rows: check.rows },
    });
    // Checked against the circuit as it is now, so a "Circuit changed" note is done with.
    setState((s) => ({ ...s, revealed: true, wiring: currentWiring(step.circuits, s.variant) }));
    if (check.rowsRight === check.rows) say(`All ${check.rows} rows right!`);
    else if (step.level === 'guided')
      say(`${check.rowsRight} of ${check.rows} rows right. The wrong rows are marked.`);
    else
      say(
        `${check.rowsRight} of ${check.rows} rows right. The wrong rows are marked. Try another circuit to show you've got it.`,
      );
  };

  const onTryAnother = () => {
    setMessage(null);
    setState(() => freshState(step.circuits, nextVariant(step.circuits, state.variant)));
    announce('Here is another circuit. Its outputs stay hidden until you check your predictions.');
  };

  return (
    <section className="panel" aria-labelledby="predict-title">
      <h2 id="predict-title" className="panel-title" tabIndex={-1}>
        Your predictions
      </h2>
      {circuitChanged(step.circuits, state) && <CircuitChangedNote checked={state.revealed} />}
      <PredictTable
        id={tableId}
        caption={`Predict the truth table. Inputs: ${table.inputs.map((p) => p.label).join(', ')}. Outputs: ${table.outputs.map((p) => p.label).join(', ')}.`}
        inputs={table.inputs.map((p) => p.label)}
        outputs={table.outputs.map((p) => p.label)}
        rows={table.rows.map((r) => r.inputs)}
        cells={state.cells}
        onChange={onChange}
        currentRow={currentRow}
        disabled={state.revealed}
        result={
          result && {
            actual: table.rows.map((r) => r.outputs),
            right: result.right,
          }
        }
      />
      {!state.revealed && (
        <button
          type="button"
          className="primary"
          onClick={(e) => pressAndKeepFocus(e.currentTarget, onCheck, afterPress)}
          data-testid="check-predictions"
        >
          Check my predictions
        </button>
      )}
      {message && (
        <p className="predict-message" data-testid="predict-message" ref={messageRef} tabIndex={-1}>
          {message}
        </p>
      )}
      {state.revealed && !allRight && step.level === 'guided' && reveal && (
        <div className="predict-reveal" lang={textLang(reveal)}>
          <h3>{reveal.title}</h3>
          <Markdown source={reveal.prose} />
        </div>
      )}
      {state.revealed && !allRight && step.level === 'challenge' && (
        <button
          type="button"
          className="primary"
          onClick={(e) => pressAndKeepFocus(e.currentTarget, onTryAnother, afterPress)}
          data-testid="try-another"
        >
          Try another circuit
        </button>
      )}
      {state.revealed && !allRight && lesson.kind !== 'test-out' && (
        <WalkthroughOffer lesson={lesson} returnIndex={returnIndex} step={step} />
      )}
    </section>
  );
}

/**
 * Shown when the circuit was rewired after the student made this prediction (a lesson
 * update). The prediction is kept; this says why it may no longer fit. A closed
 * <details>, so it opens with a tap, a click or the keyboard (no hover tooltip, which
 * tablets can't show), and a ⚠ sign beside the words, so it never relies on color.
 */
function CircuitChangedNote({ checked }: { checked: boolean }) {
  return (
    <details className="prediction-changed" data-testid="prediction-changed">
      <summary>
        <span aria-hidden="true">⚠</span> Circuit changed
      </summary>
      <p>
        {checked
          ? 'This circuit was updated after you checked these predictions, so the marks compare your answers with the new circuit and may differ from what you saw before.'
          : 'This circuit was updated after you started these predictions. Your answers are kept, but some may not fit the new circuit, so look over each row before you check.'}
      </p>
    </details>
  );
}
