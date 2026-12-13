/**
 * What a lesson is made of.
 *
 * A lesson is a list of steps, following the course structure: direct instruction
 * ("explain"), then guided construction ("guided": build with a starter circuit and a
 * limited set of parts), then a mastery check ("challenge": less help, sometimes in
 * predict-first mode). "predict" steps ask for a circuit's whole truth table before the
 * circuit shows its values.
 *
 * A lesson comes in two halves:
 *  - its DEFINITION (`LessonDef`, in content/<lesson>/index.ts): ids, circuits, checks,
 *    parts lists – everything that is the same in every language, and that the tests check;
 *  - its TEXT, one folder per language (content/<lesson>/<locale>/*.md): titles, the step
 *    text and hints, written in Markdown so they can be edited without touching code.
 * `localizeLesson()` (lessonText.ts) joins the two into a `Lesson` for the chosen language.
 */
import type { Bit, CheckRow, CheckSpec, CircuitDoc, Criterion } from '../sim';

interface BaseStepDef {
  /** Stable id, used to save progress and to name the step's text file. Don't rename. */
  id: string;
}

export interface ExplainStepDef extends BaseStepDef {
  kind: 'explain';
  /** An example circuit to explore. Students can flip its switches but not edit it. */
  example?: CircuitDoc;
}

export interface BuildStepDef extends BaseStepDef {
  kind: 'guided' | 'challenge';
  /** What the student starts with. Lesson-provided parts are usually `locked`. */
  starter: CircuitDoc;
  /** A correct answer. The tests check that it passes `spec` (and that the starter fails). */
  solution: CircuitDoc;
  spec: CheckSpec;
  /** Part types the student may add. */
  palette: string[];
  /**
   * false = "predict first": lights and wires don't show their values until the student
   * presses Check, so the task can't be solved by flipping switches until it looks right.
   */
  liveOutputs?: boolean;
  /** Whether the truth table is shown while building. */
  truthTable?: 'live' | 'hidden';
  /**
   * The task is a truth table ("build a circuit for this table"): while the circuit's
   * own table is hidden, the target table is shown instead. (A live truth table already
   * shows the target in its "wanted" column.)
   */
  showTarget?: boolean;
}

/**
 * Predict the truth table of a given circuit, then see the real one (predict → observe →
 * explain). The circuit is read-only and its values stay hidden until the student
 * submits a prediction for every row.
 *  - level 'guided': any complete prediction finishes the step; the answers are shown.
 *  - level 'challenge': every row must be right. After a miss the wrong rows are shown and
 *    the student tries the next circuit in `circuits`, so the answer can't be copied.
 */
export interface PredictStepDef extends BaseStepDef {
  kind: 'predict';
  level: 'guided' | 'challenge';
  /** Every part locked. A challenge needs at least two circuits with different tables. */
  circuits: CircuitDoc[];
}

/**
 * One choice in an open project ("door alarm", "voting machine"). Its "rule" is the truth
 * table the circuit must follow:
 *  - 'student': the brief fixes some rows and the student decides the rest – their own
 *    rule, which is then graded like any other;
 *  - 'fixed': the brief gives the whole table.
 * The grader (src/sim/grader.ts) checks the circuit against the rule and `criteria`.
 * Its words are in <locale>/<brief id>.md.
 */
export interface ProjectBriefDef {
  /** Stable id: names the text file and the saved work. Don't rename. */
  id: string;
  starter: CircuitDoc;
  palette: string[];
  /** Input and output labels, in truth-table (label) order. */
  inputs: string[];
  outputs: string[];
  rule: { kind: 'student'; given: CheckRow[] } | { kind: 'fixed'; rows: CheckRow[] };
  criteria: Criterion[];
  constraints?: CheckSpec['constraints'];
  /** A complete rule and a circuit that passes it (tests; the teacher answer key later). */
  example: { rule: CheckRow[]; solution: CircuitDoc };
}

/** An open project: choose a brief, write (or read) its rule, build, and get a checklist. */
export interface ProjectStepDef extends BaseStepDef {
  kind: 'project';
  briefs: ProjectBriefDef[];
}

export type StepDef = ExplainStepDef | BuildStepDef | PredictStepDef | ProjectStepDef;

/**
 * A short practice step on one idea, offered after a mistake – not one of the lesson's
 * numbered steps, so adding one never shifts the numbering, and it never counts towards
 * finishing the lesson. Its text is in <locale>/practice-<id>.md.
 */
export type PracticeDef = (BuildStepDef | PredictStepDef) & {
  /** Misconception ids (src/sim/misconceptions.ts) this practice helps with. */
  for: string[];
  /** The lesson steps that offer it: on a matching mistake, or after 3 failed checks. */
  from: string[];
  /**
   * false: a mistake here doesn't offer the lesson's walkthrough, because the walkthrough
   * explains another idea (Lesson 6's walkthrough is about "if … then", not XNOR).
   */
  offersWalkthrough?: false;
};

/**
 * A walkthrough: a short, step-by-step explanation of the lesson's idea on a circuit,
 * paced by the student (Back / Next), offered after a failed check. Each frame sets the
 * switches and can point at parts; its caption (in <locale>/walkthrough.md, one bullet
 * per frame) explains why the circuit does what it does.
 */
export interface WalkthroughDef {
  /** The circuit to explain. Every part locked. */
  circuit: CircuitDoc;
  /**
   * The first step that offers the walkthrough: the step that teaches its idea (a step
   * id). Earlier steps don't offer it, so it never explains a gate the lesson hasn't
   * taught yet. Without it, every step offers it.
   */
  offerFrom?: string;
  frames: {
    /** Switch settings, by label; switches not listed are off. */
    inputs: Record<string, Bit>;
    /** Parts to point at in this frame. */
    highlight?: string[];
  }[];
}

/** A walkthrough with its words in one language. */
export interface Walkthrough extends WalkthroughDef {
  title: string;
  /** Text shown above the frames. */
  intro: string;
  /** One per frame. */
  captions: string[];
  draft: boolean;
  locale: string;
}

export interface LessonDef {
  id: string;
  number: number;
  /** The unit the lesson belongs to (docs/curriculum-outline.md). */
  unit: number;
  /**
   * 'lesson' (the default), 'project' (a unit's open project: opens when the unit's
   * lessons are done, never blocks the next unit) or 'test-out' (an optional quiz that
   * lets a student skip the unit; no hints).
   */
  kind?: 'lesson' | 'project' | 'test-out';
  /** An optional lesson (the editor tour): always open, and never required. */
  optional?: boolean;
  /** Gate types this lesson teaches, for the gate reminder card. */
  introduces?: string[];
  /** Practice steps, offered from the lesson's steps (never required). */
  practice?: PracticeDef[];
  /** A step-by-step explanation of the lesson's idea, offered after a failed check. */
  walkthrough?: WalkthroughDef;
  /** Curriculum standards covered, e.g. "IB A1.2.3". */
  standards: string[];
  steps: StepDef[];
}

/** A step's text in one language, read from its Markdown file. */
export interface StepText {
  title: string;
  /** Markdown shown in the lesson panel. */
  prose: string;
  /** Revealed one at a time when the student asks (Markdown, one line each). */
  hints: string[];
  /** Still placeholder text (the file starts with the draft marker). */
  draft: boolean;
  /** The language this text is actually in (it may have fallen back to en-US). */
  locale: string;
}

export type ExplainStep = ExplainStepDef & StepText;
export type BuildStep = BuildStepDef & StepText;
export type PredictStep = PredictStepDef & StepText;
export type ProjectBrief = ProjectBriefDef & StepText;
export type ProjectStep = Omit<ProjectStepDef, 'briefs'> & StepText & { briefs: ProjectBrief[] };
export type Step = ExplainStep | BuildStep | PredictStep | ProjectStep;

/**
 * A practice step with its text. Its `id` is "practice-<practice id>" (its progress and
 * saved work are kept under that id); `practiceId` is the id in the route.
 */
export type Practice = (BuildStep | PredictStep) & {
  practiceId: string;
  for: string[];
  from: string[];
  offersWalkthrough?: false;
};

/** A lesson with its text in one language: what the lesson screens use. */
export interface Lesson extends Omit<LessonDef, 'steps' | 'practice' | 'walkthrough'> {
  title: string;
  /** One sentence for the lesson list. */
  summary: string;
  locale: string;
  steps: Step[];
  practice: Practice[];
  walkthrough?: Walkthrough;
}

export function isBuildStep<T extends StepDef>(step: T): step is T & BuildStepDef {
  return step.kind === 'guided' || step.kind === 'challenge';
}

export function isPredictStep<T extends StepDef>(step: T): step is T & PredictStepDef {
  return step.kind === 'predict';
}

/** Works for a step definition (ProjectStepDef) and a localized step (ProjectStep). */
export function isProjectStep<T extends StepDef | Step>(
  step: T,
): step is Extract<T, { kind: 'project' }> {
  return step.kind === 'project';
}

/**
 * The two markers in lesson text files (written `<!-- draft -->` and `<!-- hints -->`),
 * forgiving small slips such as "<!--hints-->" or "<!-- Hints -->".
 *  - A file whose first line is the draft marker still has placeholder text.
 *  - In a step file, the list after the hints marker is the step's hints.
 */
export const DRAFT_PATTERN = /^<!--\s*draft\s*-->/i;
/** In a walkthrough file, the list after this marker has one caption per frame. */
export const FRAMES_PATTERN = /<!--\s*frames\s*-->/i;
export const HINTS_PATTERN = /<!--\s*hints\s*-->/i;
