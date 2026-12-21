/**
 * An open project: the student chooses a brief, writes the brief's rule (the truth table
 * the circuit must follow – some rows given, the rest their own choice), builds the
 * circuit, and presses "Check my project" for a checklist from the grader
 * (src/sim/grader.ts): what is done, and what is not yet.
 *
 * Each brief keeps its own circuit and rule, saved together in this browser (and in
 * progress files). The step is done when every criterion of the chosen brief passes.
 * Changes saved by another open tab (the circuit, the rule, the chosen brief) are shown
 * here too, so this tab never saves an older copy over them.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { announce } from '../a11y/announcer';
import { debounce } from '../app/debounce';
import { SetRowButton } from '../editor/CheckPanel';
import { exampleText } from '../editor/checkSummary';
import { useEditor, useEditorStore } from '../editor/editorContext';
import { Editor } from '../editor/Editor';
import { useBringIntoView } from '../editor/bringIntoView';
import { Inspector } from '../editor/Inspector';
import { LeadActions } from '../editor/LeadActions';
import { PredictTable } from '../editor/PredictTable';
import { createEditorStore } from '../editor/store';
import { TruthTablePanel } from '../editor/TruthTablePanel';
import { useCheck } from '../editor/useCheck';
import { INTERFACE_LOCALE } from '../i18n/locales';
import {
  allInputRows,
  grade,
  gradeRule,
  rowNumber,
  serializeCircuit,
  type Bit,
  type CheckRow,
  type CheckSpec,
  type CircuitDoc,
  type CriterionResult,
  type GradeSpec,
  type Prediction,
} from '../sim';
import { START_OVER_MESSAGE } from './BuildStepView';
import { criterionText } from './criterionText';
import { HintButton, HintLadder, StuckNote } from './HintLadder';
import { GateReminderPanel } from './LessonGateReference';
import { Markdown } from './Markdown';
import { goNext } from './navigation';
import { isStepDone, useProgress } from './progress';
import { stepSpeech, textLang } from './stepSpeech';
import { StepNav } from './StepNav';
import { StepText } from './StepText';
import {
  loadProjectWork,
  loadStepState,
  saveProjectWork,
  saveStepState,
  stepStateKey,
  workKey,
} from './stepWork';
import type { SavedWork } from './progressFile';
import type { Lesson, ProjectBrief, ProjectStep } from './types';
import { useHintLadder } from './useHintLadder';
import { useOtherTabs } from './useOtherTabs';
import { useTell } from './useTell';

export function ProjectStepView({
  lesson,
  step,
  index,
}: {
  lesson: Lesson;
  step: ProjectStep;
  index: number;
}) {
  const visit = useProgress((s) => s.visit);
  const savedBrief = () => {
    const saved = loadStepState('brief', lesson.id, step.id);
    return step.briefs.some((b) => b.id === saved) ? (saved as string) : step.briefs[0].id;
  };
  const [briefId, setBriefId] = useState(savedBrief);
  // Choosing a brief opens it afresh (a new editor, new radio buttons). Focus goes back to
  // the chosen radio, so the arrow keys keep moving through the choices; a brief chosen
  // in another tab doesn't take focus.
  const choseHere = useRef(false);
  const chooseBrief = useCallback((id: string) => {
    choseHere.current = true;
    setBriefId(id);
  }, []);
  const takeFocus = useCallback(() => {
    const take = choseHere.current;
    choseHere.current = false;
    return take;
  }, []);
  // A brief chosen in another tab is chosen here too.
  useOtherTabs(stepStateKey('brief', lesson.id, step.id), () => setBriefId(savedBrief()));
  const brief = step.briefs.find((b) => b.id === briefId) ?? step.briefs[0];
  useEffect(() => visit(lesson.id, step.id), [visit, lesson.id, step.id]);
  useEffect(
    () => saveStepState('brief', lesson.id, step.id, brief.id),
    [lesson.id, step.id, brief.id],
  );

  return (
    <BriefView
      key={brief.id}
      lesson={lesson}
      step={step}
      index={index}
      brief={brief}
      onChooseBrief={chooseBrief}
      takeFocus={takeFocus}
    />
  );
}

/** The rule's cells fixed by the brief, [row][output] (null = the student's to choose). */
function givenCells(brief: ProjectBrief): Prediction[][] {
  const rows = brief.rule.kind === 'student' ? brief.rule.given : brief.rule.rows;
  const byRow = new Map(rows.map((r) => [rowNumber(r.inputs), r.outputs]));
  return allInputRows(brief.inputs.length).map((bits) => {
    const outputs = byRow.get(rowNumber(bits));
    return brief.outputs.map((_, o) => outputs?.[o] ?? null);
  });
}

/** The rule's cells: the brief's given cells, and the student's saved choices for the rest. */
function ruleCells(given: Prediction[][], rule: SavedWork['rule']): Prediction[][] {
  const fits =
    rule?.length === given.length && rule.every((row, r) => row.length === given[r].length);
  // Given cells always come from the brief, even if an old save says otherwise.
  return fits ? given.map((row, r) => row.map((c, o) => c ?? rule[r][o])) : given;
}

/** The rule as checker rows, or null while some cells are still empty. */
function ruleRows(brief: ProjectBrief, cells: Prediction[][]): CheckRow[] | null {
  if (cells.some((row) => row.some((c) => c === null))) return null;
  return allInputRows(brief.inputs.length).map((inputs, r) => ({
    inputs,
    outputs: cells[r] as Bit[],
  }));
}

function BriefView({
  lesson,
  step,
  index,
  brief,
  onChooseBrief,
  takeFocus,
}: {
  lesson: Lesson;
  step: ProjectStep;
  index: number;
  brief: ProjectBrief;
  onChooseBrief: (id: string) => void;
  /** True once, when this brief was just chosen here: focus its radio button. */
  takeFocus: () => boolean;
}) {
  const key = workKey(lesson.id, `${step.id}--${brief.id}`);
  const given = useMemo(() => givenCells(brief), [brief]);
  const saved = useMemo(() => loadProjectWork(key, brief.starter), [key, brief.starter]);
  const [cells, setCells] = useState<Prediction[][]>(() => ruleCells(given, saved?.rule));
  // The circuit is saved as it changes; the rule already saved with it is kept.
  const autosave = useMemo(
    () =>
      debounce(
        (doc: CircuitDoc) =>
          saveProjectWork(key, brief.starter, doc, loadProjectWork(key, brief.starter)?.rule),
        300,
      ),
    [key, brief.starter],
  );
  const store = useMemo(
    () => createEditorStore(saved?.doc ?? brief.starter, { onDocChange: autosave }),
    [saved, brief.starter, autosave],
  );
  useEffect(() => {
    window.addEventListener('pagehide', autosave.flush);
    return () => {
      autosave.flush();
      window.removeEventListener('pagehide', autosave.flush);
    };
  }, [autosave]);
  // Another tab saved a newer circuit or rule for this brief: show it here (the circuit
  // as an undoable change that isn't saved again – it is already saved).
  useOtherTabs(key, () => {
    const newer = loadProjectWork(key, brief.starter);
    if (!newer) return;
    const nextCells = ruleCells(given, newer.rule);
    const ruleChanged = JSON.stringify(nextCells) !== JSON.stringify(cells);
    const docChanged = serializeCircuit(newer.doc) !== serializeCircuit(store.getState().doc);
    if (ruleChanged) {
      setCells(nextCells);
      store.getState().setHighlight({}); // marks from the last check describe the old rule
    }
    if (docChanged) store.getState().loadDoc(newer.doc, { keepHistory: true, quiet: true });
    if (ruleChanged || docChanged) announce('Your project was updated from another tab.');
  });

  const onChangeRule = (row: number, output: number, bit: Bit) => {
    const next = cells.map((r, i) => (i === row ? r.map((c, o) => (o === output ? bit : c)) : r));
    setCells(next);
    // Marks from the last check describe the old rule.
    store.getState().setHighlight({});
    saveProjectWork(key, brief.starter, store.getState().doc, next);
  };

  const rule = ruleRows(brief, cells);
  const gradeSpec: GradeSpec | null = rule && {
    inputs: brief.inputs,
    outputs: brief.outputs,
    rule,
    criteria: brief.criteria,
    ...(brief.constraints && { constraints: brief.constraints }),
  };
  const checkSpec: CheckSpec | undefined = rule
    ? { inputs: brief.inputs, outputs: brief.outputs, expected: rule }
    : undefined;

  return (
    <Editor
      store={store}
      palette={brief.palette}
      // Back to the brief's own parts, beside Undo, which takes it back. The rule stays:
      // it's saved with the circuit and only the circuit is replaced.
      toolbarExtras={
        <button
          type="button"
          onClick={() => {
            store.getState().loadDoc(brief.starter, { keepHistory: true });
            announce(START_OVER_MESSAGE);
          }}
          title={
            brief.rule.kind === 'fixed'
              ? "Go back to the brief's starting circuit (you can undo this)"
              : "Go back to the brief's starting circuit, keeping your rule (you can undo this)"
          }
        >
          Start over
        </button>
      }
      lead={
        <ProjectPanel
          lesson={lesson}
          step={step}
          index={index}
          brief={brief}
          onChooseBrief={onChooseBrief}
          takeFocus={takeFocus}
          gradeSpec={gradeSpec}
          checkSpec={checkSpec}
          emptyCells={cells.flat().filter((c) => c === null).length}
          ruleVersion={cells}
        />
      }
      side={
        <>
          <Inspector />
          <RulePanel
            brief={brief}
            cells={cells}
            given={given}
            onChange={onChangeRule}
            gradeSpec={gradeSpec}
          />
          <TruthTablePanel spec={checkSpec} />
          <GateReminderPanel lessonId={lesson.id} />
        </>
      }
    />
  );
}

/** "Your rule": the brief's truth table, with the open rows for the student to fill in. */
function RulePanel({
  brief,
  cells,
  given,
  onChange,
  gradeSpec,
}: {
  brief: ProjectBrief;
  cells: Prediction[][];
  given: Prediction[][];
  onChange: (row: number, output: number, bit: Bit) => void;
  gradeSpec: GradeSpec | null;
}) {
  const inputs = useEditor((s) => s.inputs);
  const doc = useEditor((s) => s.doc);
  const fixed = brief.rule.kind === 'fixed';
  // The highlighted row follows the switches, when they carry the brief's labels.
  const ids = brief.inputs.map((label) => doc.components.find((c) => c.label === label)?.id);
  const currentRow = ids.every(Boolean) ? rowNumber(ids.map((id) => inputs[id!] ?? 0)) : undefined;
  const ruleChecks = gradeSpec ? gradeRule(gradeSpec) : [];
  return (
    <section className="panel" aria-labelledby="rule-title">
      <h2 id="rule-title" className="panel-title">
        {fixed ? 'The rule' : 'Your rule'}
      </h2>
      {!fixed && (
        <p className="small muted">
          The brief fills in some rows. You decide the rest: choose 0 or 1 for each.
        </p>
      )}
      <PredictTable
        id={`rule-${brief.id}`}
        caption={`${brief.title}: ${fixed ? 'the rule' : 'your rule'}. Inputs: ${brief.inputs.join(', ')}. Outputs: ${brief.outputs.join(', ')}.`}
        inputs={brief.inputs}
        outputs={brief.outputs}
        rows={allInputRows(brief.inputs.length)}
        cells={cells}
        given={given}
        onChange={onChange}
        currentRow={currentRow}
        showCount={!fixed}
      />
      {ruleChecks.length > 0 && <CriteriaList results={ruleChecks} />}
    </section>
  );
}

function CriteriaList({
  results,
  fixedRule = false,
}: {
  results: CriterionResult[];
  /** The brief gives the whole rule, so the lines say "the rule", not "your rule". */
  fixedRule?: boolean;
}) {
  return (
    <ul className="criteria" data-testid="criteria">
      {results.map((r, i) => (
        <li key={i} className={r.pass ? 'criterion-done' : 'criterion-todo'}>
          <span aria-hidden>{r.pass ? '✓ ' : '✗ '}</span>
          <strong>{r.pass ? 'Done:' : 'Not yet:'}</strong> {criterionText(r, { fixedRule })}
        </li>
      ))}
    </ul>
  );
}

/** Instructions, the brief, hints, and "Check my project". Lives inside the editor. */
function ProjectPanel({
  lesson,
  step,
  index,
  brief,
  onChooseBrief,
  takeFocus,
  gradeSpec,
  checkSpec,
  emptyCells,
  ruleVersion,
}: {
  lesson: Lesson;
  step: ProjectStep;
  index: number;
  brief: ProjectBrief;
  onChooseBrief: (id: string) => void;
  takeFocus: () => boolean;
  gradeSpec: GradeSpec | null;
  checkSpec: CheckSpec | undefined;
  emptyCells: number;
  ruleVersion: unknown;
}) {
  const { run } = useCheck();
  const designVersion = useEditor((s) => s.designVersion);
  const store = useEditorStore();
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const done = useProgress((s) => isStepDone(s.steps, lesson.id, step.id));
  // Each brief keeps its own revealed hints; checks count on the project step.
  const hints = useHintLadder(lesson, { ...brief, id: `${step.id}--${brief.id}` }, step.id);
  const tell = useTell();
  const chosenRadio = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (takeFocus()) chosenRadio.current?.focus();
  }, [takeFocus]);
  const [outcome, setOutcome] = useState<{
    version: number;
    rule: unknown;
    results: CriterionResult[];
    errors: string[];
    /** One wrong row in words, with the switch settings to try it. */
    example?: { text: string; labels: string[]; bits: Bit[] };
  } | null>(null);
  // "Your rule isn't finished", for the rule as it was then: editing the rule hides it.
  const [unfinished, setUnfinished] = useState<{ text: string; rule: unknown } | null>(null);
  const message = unfinished && unfinished.rule === ruleVersion ? unfinished.text : null;
  const isLast = index === lesson.steps.length - 1;
  const fixedRule = brief.rule.kind === 'fixed';
  // Results describe one version of the circuit and rule; any change hides them.
  const shown =
    outcome && outcome.version === designVersion && outcome.rule === ruleVersion ? outcome : null;
  // The checklist appears in the text above the bar, which may be scrolled elsewhere.
  const feedback = useRef<HTMLDivElement>(null);
  useBringIntoView(feedback, shown ?? message);

  const onCheck = () => {
    if (!gradeSpec || !checkSpec) {
      const text = `Your rule isn't finished: ${emptyCells} ${emptyCells === 1 ? 'row still needs' : 'rows still need'} a 0 or 1 (in "Your rule").`;
      setUnfinished({ text, rule: ruleVersion });
      tell('result', text, INTERFACE_LOCALE);
      return;
    }
    setUnfinished(null);
    run(checkSpec); // marks wrong rows and parts
    const result = grade(store.getState().doc, gradeSpec);
    setOutcome({
      version: designVersion,
      rule: ruleVersion,
      results: result.criteria,
      errors: result.check.diagnostics.filter((d) => d.severity === 'error').map((d) => d.message),
      ...(exampleText(result.check) &&
        result.check.example && {
          example: {
            text: exampleText(result.check)!,
            labels: result.check.labels.inputs,
            bits: result.check.example.inputs,
          },
        }),
    });
    recordAttempt(lesson.id, step.id, { pass: result.pass });
    const doneCount = result.criteria.filter((c) => c.pass).length;
    const firstTodo = result.criteria.find((c) => !c.pass);
    tell(
      'result',
      result.pass
        ? 'Project complete! Every item on the checklist is done.'
        : `${doneCount} of ${result.criteria.length} done. Not yet: ${criterionText(firstTodo!, { fixedRule })} ${exampleText(result.check) ?? ''}`.trim(),
      INTERFACE_LOCALE,
    );
  };

  return (
    <div className="lesson-panel">
      <StepNav lesson={lesson} index={index} />
      <StepText
        step={step}
        tag="Project"
        speech={() => `${stepSpeech(step, 0, null)} ${stepSpeech(brief, hints.shown, null)}`}
      />
      {step.briefs.length > 1 && (
        <fieldset className="brief-choice">
          <legend>Choose your project</legend>
          {step.briefs.map((b) => (
            <label key={b.id} className="brief-option">
              <input
                type="radio"
                name="brief"
                checked={b.id === brief.id}
                ref={b.id === brief.id ? chosenRadio : undefined}
                onChange={() => onChooseBrief(b.id)}
                data-testid={`brief-${b.id}`}
              />
              <span lang={textLang(b)}>{b.title}</span>
            </label>
          ))}
        </fieldset>
      )}
      <section className="brief" aria-labelledby="brief-title" lang={textLang(brief)}>
        <h2 id="brief-title">{brief.title}</h2>
        <Markdown source={brief.prose} draft={brief.draft} />
      </section>
      <HintLadder step={brief} shown={hints.shown} />
      <div className="step-feedback" ref={feedback}>
        {message && (
          <p className="predict-message" data-testid="project-message">
            {message}
          </p>
        )}
        {shown && (
          <div className="project-result" data-testid="project-result">
            <CriteriaList results={shown.results} fixedRule={fixedRule} />
            {shown.example && (
              <p className="check-example" data-testid="check-example">
                {shown.example.text}{' '}
                <SetRowButton labels={shown.example.labels} bits={shown.example.bits} />
              </p>
            )}
            {shown.errors.length > 0 && (
              <ul className="diagnostics">
                {shown.errors.map((e, i) => (
                  <li key={i} className="diag-error">
                    {e}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Pinned under the text (LeadActions.tsx), so the check is always in view. */}
      <LeadActions>
        <StuckNote step={brief} stuck={hints.stuck} />
        {done && (
          <button
            type="button"
            className="primary next"
            onClick={() => goNext(lesson, index)}
            data-testid="next-step"
          >
            {isLast ? 'Finish project ✔' : 'Next step →'}
          </button>
        )}
        <button
          type="button"
          className={done ? undefined : 'primary'}
          onClick={onCheck}
          data-testid="check-project"
        >
          Check my project
        </button>
        <HintButton step={brief} shown={hints.shown} onShow={hints.show} />
      </LeadActions>
    </div>
  );
}
