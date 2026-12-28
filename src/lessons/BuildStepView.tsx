/**
 * A build step (guided or challenge): a starter circuit and a limited parts list.
 * "Check" runs the checker; hints are revealed one at a time; the next step unlocks when
 * the check passes.
 *
 * Predict-first steps (liveOutputs: false) hide wire and light values until the first
 * Check, so the student has to reason instead of flipping switches until it works.
 *
 * Work is saved in this browser (stepWork.ts), so a reload doesn't lose it. Work saved by
 * another open tab on the same step is shown here too, so this tab never saves an older
 * copy over it.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { announce } from '../a11y/announcer';
import { debounce } from '../app/debounce';
import { CheckResultView } from '../editor/CheckPanel';
import { summarizeCheck } from '../editor/checkSummary';
import { misconceptionText } from './misconceptionText';
import { nudgeTitle } from './sharedMessages';
import { rowsToTry } from './triedRows';
import { TriedRowsNudge } from './TriedRowsNudge';
import { useCheck } from '../editor/useCheck';
import { Editor } from '../editor/Editor';
import { useEditor, useEditorStore } from '../editor/editorContext';
import { useBringIntoView } from '../editor/bringIntoView';
import { Inspector } from '../editor/Inspector';
import { LeadActions } from '../editor/LeadActions';
import { createEditorStore } from '../editor/store';
import { TargetTable } from '../editor/TargetTable';
import { TruthTablePanel } from '../editor/TruthTablePanel';
import { INTERFACE_LOCALE } from '../i18n/locales';
import { findIO, serializeCircuit, type CircuitDoc, type Misconception } from '../sim';
import { lookHint, rowHint } from './circuitHints';
import { HintButton, HintLadder, StuckNote, type GeneratedHint } from './HintLadder';
import { GateReminderPanel } from './LessonGateReference';
import { findPractice } from './practice';
import {
  NextStepButton,
  PracticeOffer,
  StepHeader,
  WalkthroughOffer,
  type PracticePlace,
} from './PracticeNav';
import { isStepDone, stepKey, useProgress } from './progress';
import { stepSpeech } from './stepSpeech';
import { StepText } from './StepText';
import { loadStepState, loadWork, saveStepState, saveWork, workKey } from './stepWork';
import type { BuildStep, Lesson } from './types';
import { useHintLadder } from './useHintLadder';
import { useOtherTabs } from './useOtherTabs';
import { useTell } from './useTell';

/** Step state: Start over hid a predict-first step's values again (until the next Check). */
const HIDDEN = 'hidden';

/** Said after Start over, which changes the canvas without moving focus. */
export const START_OVER_MESSAGE = 'Back to the starting circuit. Undo brings your work back.';

export function BuildStepView({
  lesson,
  step,
  index,
  practice,
}: {
  lesson: Lesson;
  step: BuildStep;
  index: number;
  /** Shown as a practice step (outside the numbered steps). */
  practice?: PracticePlace;
}) {
  const key = workKey(lesson.id, step.id);
  const visit = useProgress((s) => s.visit);
  const done = useProgress((s) => isStepDone(s.steps, lesson.id, step.id));
  // Checked already, in an earlier visit (so a reload doesn't hide the values again) –
  // unless Start over hid them again since (saved, so that a reload keeps them hidden).
  const [checked, setChecked] = useState(
    () =>
      (useProgress.getState().steps[stepKey(lesson.id, step.id)]?.attempts ?? 0) > 0 &&
      loadStepState(HIDDEN, lesson.id, step.id) !== true,
  );
  const hideAgain = (hidden: boolean) => {
    setChecked(!hidden);
    if (step.liveOutputs === false) saveStepState(HIDDEN, lesson.id, step.id, hidden);
  };
  // Predict-first: values stay hidden until the first Check (and Start over hides them
  // again); once the step is done, they always show.
  const blind = step.liveOutputs === false && !checked && !done;
  const showTable = !blind && (step.truthTable !== 'hidden' || checked);

  const autosave = useMemo(
    () => debounce((doc: CircuitDoc) => saveWork(key, step.starter, doc), 300),
    [key, step.starter],
  );
  const store = useMemo(
    () =>
      createEditorStore(loadWork(key, step.starter) ?? step.starter, {
        onDocChange: autosave,
      }),
    [key, step.starter, autosave],
  );
  // Another tab saved newer work on this step: show it here (undoable, and not saved
  // again – it is already saved).
  useOtherTabs(key, () => {
    const saved = loadWork(key, step.starter);
    if (!saved || serializeCircuit(saved) === serializeCircuit(store.getState().doc)) return;
    store.getState().loadDoc(saved, { keepHistory: true, quiet: true });
    announce('Your circuit was updated from another tab.');
  });
  useEffect(() => visit(lesson.id, step.id), [visit, lesson.id, step.id]);
  useEffect(() => {
    window.addEventListener('pagehide', autosave.flush);
    return () => {
      autosave.flush();
      window.removeEventListener('pagehide', autosave.flush);
    };
  }, [autosave]);

  return (
    <Editor
      store={store}
      palette={step.palette}
      blind={blind}
      lead={
        <BuildPanel
          lesson={lesson}
          step={step}
          index={index}
          practice={practice}
          blind={blind}
          onChecked={() => hideAgain(false)}
        />
      }
      // With Undo, which takes it back. The action bar under the text is too narrow for
      // a third button beside Check and the hint button.
      toolbarExtras={
        <button
          type="button"
          onClick={() => {
            store.getState().loadDoc(step.starter, { keepHistory: true });
            hideAgain(true);
            announce(START_OVER_MESSAGE);
          }}
          title="Go back to the starting circuit (you can undo this)"
        >
          Start over
        </button>
      }
      side={
        <>
          <Inspector />
          {showTable ? (
            <TruthTablePanel spec={step.spec} />
          ) : step.showTarget ? (
            <TargetTable spec={step.spec} />
          ) : (
            <section className="panel">
              <h2 className="panel-title">Truth table</h2>
              <p className="muted">
                Hidden for this challenge: predict each row, then press Check.
              </p>
            </section>
          )}
          <GateReminderPanel lessonId={lesson.id} />
        </>
      }
    />
  );
}

/** Instructions, hints, results and the action bar of a build step. Lives inside the editor. */
function BuildPanel({
  lesson,
  step,
  index,
  practice,
  blind,
  onChecked,
}: {
  lesson: Lesson;
  step: BuildStep;
  index: number;
  practice?: PracticePlace;
  blind: boolean;
  onChecked: () => void;
}) {
  const { result, run } = useCheck();
  const store = useEditorStore();
  const triedRows = useEditor((s) => s.triedRows);
  const designVersion = useEditor((s) => s.designVersion);
  const doc = useEditor((s) => s.doc);
  const values = useEditor((s) => s.values);
  const untried = useMemo(
    () => rowsToTry(doc, values, triedRows, step.spec, blind),
    [doc, values, triedRows, step.spec, blind],
  );
  // The "try every row" nudge is shown once per version of the design. "Check anyway"
  // puts it away for that version, so the next Check just checks.
  const [nudge, setNudge] = useState<{ version: number; dismissed: boolean } | null>(null);
  const showNudge = nudge?.version === designVersion && !nudge.dismissed && untried.length > 0;
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const done = useProgress((s) => isStepDone(s.steps, lesson.id, step.id));
  // A test-out is a test: no hints worked out from the circuit, and no offers of help.
  const testOut = lesson.kind === 'test-out';
  // After the written hints come two worked out from the circuit as it is now – except in
  // a predict-first challenge before its first Check, where they would reveal values.
  const generated = useMemo<GeneratedHint[]>(
    () =>
      blind || testOut
        ? []
        : [
            { title: 'Look at your circuit', hint: lookHint(doc, step.spec) },
            { title: 'Try one row', hint: rowHint(doc, step.spec) },
          ],
    [blind, testOut, doc, step.spec],
  );
  // Written and generated hints together, for revealing, announcing and reading aloud.
  const allHints = [...step.hints, ...generated.map((g) => `${g.title}: ${g.hint.text}`)];
  const hints = useHintLadder(lesson, { ...step, hints: allHints });
  const attempts = useProgress((s) => s.steps[stepKey(lesson.id, step.id)]?.attempts ?? 0);
  // After a failed check: a practice step on the recognized mistake (or after a few tries).
  const offer =
    result && !result.pass && !practice && !testOut
      ? findPractice(lesson, step.id, result.misconception?.id, attempts)
      : undefined;
  const tell = useTell();
  const checkButton = useRef<HTMLButtonElement>(null);
  // What Check brings up (the "try every row" note, the result) appears in the text
  // above the bar, which may be scrolled elsewhere.
  const feedback = useRef<HTMLDivElement>(null);
  useBringIntoView(feedback, result ?? (showNudge && 'nudge'));
  // In a test-out the recognized mistake is named, but without its hint (it's a test).
  const words = (m: Misconception) => {
    const text = misconceptionText(m, step.locale);
    return testOut ? { ...text, hint: '' } : text;
  };

  const onCheck = () => {
    if (untried.length > 0 && nudge?.version !== designVersion) {
      // Not every row tried yet: suggest trying them first (once per version).
      setNudge({ version: designVersion, dismissed: false });
      const total = step.spec.expected.length;
      tell('nudge', nudgeTitle(step.locale, total - untried.length, total), step.locale);
      return;
    }
    runCheck();
  };

  const runCheck = () => {
    const r = run(step.spec);
    recordAttempt(lesson.id, step.id, {
      pass: r.pass,
      triedRows,
      misconception: r.misconception?.id,
    });
    onChecked();
    const practiceOffered =
      !r.pass &&
      !practice &&
      !testOut &&
      findPractice(lesson, step.id, r.misconception?.id, attempts + 1);
    tell(
      'result',
      summarizeCheck(r, words) + (practiceOffered ? ' A short practice is offered below.' : ''),
      INTERFACE_LOCALE,
    );
  };

  return (
    <div className="lesson-panel">
      <StepHeader lesson={lesson} index={index} practice={practice} />
      <StepText
        step={step}
        tag={practice ? 'Practice' : step.kind === 'challenge' ? 'Challenge' : undefined}
        speech={() => stepSpeech({ ...step, hints: allHints }, hints.shown, result, words)}
      />

      <HintLadder step={step} generated={generated} shown={hints.shown} />
      <div className="step-feedback" ref={feedback}>
        {showNudge && (
          <TriedRowsNudge
            inputs={step.spec.inputs}
            untried={untried}
            total={step.spec.expected.length}
            locale={step.locale}
            onTryRow={(bits) => {
              const { inputs } = findIO(store.getState().doc);
              store.getState().setInputs(Object.fromEntries(inputs.map((p, i) => [p.id, bits[i]])));
            }}
            onCheckAnyway={() => {
              setNudge({ version: designVersion, dismissed: true });
              runCheck();
            }}
            focusAfter={() => checkButton.current}
          />
        )}
        {result && <CheckResultView result={result} words={words} />}
        {offer && <PracticeOffer lesson={lesson} practice={offer} from={index + 1} />}
        {result && !result.pass && !testOut && (
          // From a practice step, back to the lesson step the practice was offered on.
          <WalkthroughOffer
            lesson={lesson}
            returnIndex={practice?.returnIndex ?? index}
            step={step}
          />
        )}
      </div>

      {/* Pinned under the text (LeadActions.tsx), so Check is always in view. */}
      <LeadActions>
        <StuckNote step={step} stuck={hints.stuck} />
        {done && <NextStepButton lesson={lesson} index={index} practice={practice} />}
        <button
          type="button"
          className={done ? undefined : 'primary'}
          onClick={onCheck}
          ref={checkButton}
          data-testid="check-button"
        >
          Check
        </button>
        <HintButton step={step} generated={generated} shown={hints.shown} onShow={hints.show} />
      </LeadActions>
    </div>
  );
}
