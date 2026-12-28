/**
 * The gate reminder card for a lesson: the gates taught up to and including this one.
 * It sits in the right-hand panel with the truth table, so it can be open beside the
 * circuit while the student builds, instead of scrolling away with the lesson text.
 */
import { useLocale } from '../settings/display';
import { getLessons, introducedGates } from './catalog';
import { GateReference } from './GateReference';

export function LessonGateReference({ lessonId }: { lessonId: string }) {
  const lessons = getLessons(useLocale());
  const index = lessons.findIndex((l) => l.id === lessonId);
  return <GateReference gates={index < 0 ? [] : introducedGates(lessons, index)} />;
}

/** The card as a section of the editor's right-hand panel. Nothing before the first gate. */
export function GateReminderPanel({ lessonId }: { lessonId: string }) {
  const lessons = getLessons(useLocale());
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index < 0 || introducedGates(lessons, index).length === 0) return null;
  return (
    <section className="panel">
      <LessonGateReference lessonId={lessonId} />
    </section>
  );
}
