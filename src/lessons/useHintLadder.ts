/**
 * The state behind HintLadder: how many hints are revealed (restored from progress), what
 * happens when another is revealed, and whether to show the "Stuck? A hint is ready" note
 * (after two failed checks without a hint – announced once).
 */
import { useEffect, useRef, useState } from 'react';
import { inlineMarkdownToSpeech } from '../narration/plainText';
import { isStepDone, stepKey, useProgress } from './progress';
import { stuckText } from './sharedMessages';
import type { Lesson } from './types';
import { useTell } from './useTell';

/**
 * `step` can be a step, or a project brief with its own id ("build--door-alarm"), which
 * keeps its own revealed hints. `checkedAs` is the step whose checks count towards the
 * "stuck" note (a brief's checks are recorded on its project step).
 */
export function useHintLadder(
  lesson: Lesson,
  step: { id: string; hints: string[]; locale: string },
  checkedAs: string = step.id,
) {
  const key = stepKey(lesson.id, step.id);
  const revealHint = useProgress((s) => s.revealHint);
  const done = useProgress((s) => isStepDone(s.steps, lesson.id, checkedAs));
  const attempts = useProgress((s) => s.steps[stepKey(lesson.id, checkedAs)]?.attempts ?? 0);
  // How many were revealed. Capped when used, not when loaded: hints worked out from the
  // circuit aren't there in every moment (not before the first Check of a predict-first
  // step), and must come back revealed once they are.
  const [revealed, setRevealed] = useState(() => useProgress.getState().steps[key]?.hintsUsed ?? 0);
  const shown = Math.min(revealed, step.hints.length);
  const tell = useTell();

  const show = () => {
    const next = shown + 1;
    setRevealed(next);
    revealHint(lesson.id, step.id, next);
    tell('hint', `Hint ${next}: ${inlineMarkdownToSpeech(step.hints[next - 1])}`, step.locale);
  };

  const stuck = !done && attempts >= 2 && shown === 0 && step.hints.length > 0;
  const wasStuck = useRef(stuck);
  useEffect(() => {
    // After the check result that made it appear, not instead of it.
    if (stuck && !wasStuck.current)
      tell('stuck', stuckText(step.locale), step.locale, { after: true });
    wasStuck.current = stuck;
  }, [stuck, step.locale, tell]);

  return { shown, show, stuck };
}
