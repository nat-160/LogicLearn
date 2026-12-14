/**
 * The pieces that differ between a numbered lesson step and a practice step:
 *  - the header (step dots, or "Practice" with a link back);
 *  - the button at the end ("Next step", or "Back to the step");
 *  - the offers after a failed check: a practice step, and the lesson's walkthrough.
 */
import { lessonHref, lessonViewHref, practiceHref } from '../app/routes';
import { lessonName } from './gating';
import { goNext } from './navigation';
import { StepNav } from './StepNav';
import type { Lesson, Practice, Step } from './types';

/** Set when a build or predict step is shown as practice: the step to return to. */
export interface PracticePlace {
  returnIndex: number;
}

export function StepHeader({
  lesson,
  index,
  practice,
}: {
  lesson: Lesson;
  index: number;
  practice?: PracticePlace;
}) {
  if (!practice) return <StepNav lesson={lesson} index={index} />;
  const back = lesson.steps[practice.returnIndex];
  return (
    <header className="lesson-header">
      <p className="lesson-kicker">
        {lessonName(lesson)}: {lesson.title} – practice
      </p>
      <a href={lessonHref(lesson.id, practice.returnIndex + 1)} data-testid="practice-back">
        ← Back to step {practice.returnIndex + 1}: {back?.title}
      </a>
    </header>
  );
}

export function NextStepButton({
  lesson,
  index,
  practice,
}: {
  lesson: Lesson;
  index: number;
  practice?: PracticePlace;
}) {
  if (practice) {
    return (
      <a
        className="button primary next"
        href={lessonHref(lesson.id, practice.returnIndex + 1)}
        data-testid="next-step"
      >
        Back to step {practice.returnIndex + 1} →
      </a>
    );
  }
  const isLast = index === lesson.steps.length - 1;
  return (
    <button
      type="button"
      className="primary next"
      onClick={() => goNext(lesson, index)}
      data-testid="next-step"
    >
      {isLast
        ? lesson.kind === 'test-out'
          ? 'Finish test-out ✔'
          : 'Finish lesson ✔'
        : 'Next step →'}
    </button>
  );
}

/** "Practice this idea first" – a link, never required. */
export function PracticeOffer({
  lesson,
  practice,
  from,
}: {
  lesson: Lesson;
  practice: Practice;
  /** The step number offering it, so "Back to step" returns there. */
  from: number;
}) {
  return (
    <p className="practice-offer" data-testid="practice-offer">
      Want a short practice on this first?{' '}
      <a href={practiceHref(lesson.id, practice.practiceId, from)}>Practice: {practice.title}</a>
    </p>
  );
}

/**
 * "Watch how it works": the lesson's walkthrough, offered after a failed check.
 * `returnIndex`: the step to come back to after the walkthrough. `step`: the step it is
 * offered on, which may be a practice step that says the walkthrough is about another idea.
 */
export function WalkthroughOffer({
  lesson,
  returnIndex,
  step,
}: {
  lesson: Lesson;
  returnIndex: number;
  step?: Step;
}) {
  const { walkthrough } = lesson;
  if (!walkthrough) return null;
  if (step && 'offersWalkthrough' in step && step.offersWalkthrough === false) return null;
  // Not before the step that teaches the walkthrough's idea (Lesson 2's AND walkthrough
  // isn't offered on the NOT steps).
  const first = walkthrough.offerFrom
    ? lesson.steps.findIndex((s) => s.id === walkthrough.offerFrom)
    : 0;
  if (returnIndex < first) return null;
  return (
    <p className="practice-offer" data-testid="walkthrough-offer">
      See the idea explained step by step:{' '}
      <a href={lessonViewHref(lesson.id, 'walkthrough', returnIndex + 1)}>
        Watch how it works – {walkthrough.title}
      </a>
    </p>
  );
}
