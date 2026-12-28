/**
 * Hash-based routes. GitHub Pages only serves files, so the page address after "#" picks
 * the screen:
 *
 *   #/                       home
 *   #/sandbox                free building
 *   #/lessons                lesson list
 *   #/lesson/<id>/<step>     a lesson step (step numbers start at 1)
 *   #/lesson/<id>/practice/<practice id>   a practice step, outside the numbering;
 *                               …/practice/<practice id>/<step> when offered by that step
 *   #/lesson/<id>/complete   the celebration when a lesson is finished
 *   #/lesson/<id>/walkthrough   the lesson's walkthrough (a step-by-step explanation);
 *                               …/walkthrough/<step> when opened from that step
 *   #/share/<data>           a circuit someone shared
 *   #/report                 the student's printable progress report
 *   #/teacher                for teachers: how to get in, then the teacher view
 *                            (#/teacher/guide: the printable guide)
 *   #/about, #/privacy       what LogicLearn is, and what it keeps and where
 */
import { useEffect, useState } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'sandbox' }
  | { page: 'lessons' }
  | {
      page: 'lesson';
      lessonId: string;
      step: number;
      practice?: string;
      /** A page about the whole lesson rather than one step. */
      view?: LessonView;
      /** The step a walkthrough or practice was opened from ("Back to step" goes there). */
      from?: number;
    }
  | { page: 'share'; data: string }
  | { page: 'report' }
  | { page: 'teacher'; guide: boolean }
  | { page: 'about' }
  | { page: 'privacy' }
  | { page: 'not-found'; path: string };

export type LessonView = 'complete' | 'walkthrough';
const LESSON_VIEWS: readonly string[] = ['complete', 'walkthrough'];

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return { page: 'home' };
  if (parts[0] === 'sandbox' && parts.length === 1) return { page: 'sandbox' };
  if (parts[0] === 'lessons' && parts.length === 1) return { page: 'lessons' };
  if (parts[0] === 'report' && parts.length === 1) return { page: 'report' };
  if (parts[0] === 'about' && parts.length === 1) return { page: 'about' };
  if (parts[0] === 'privacy' && parts.length === 1) return { page: 'privacy' };
  if (parts[0] === 'teacher' && parts.length <= 2 && (parts[1] ?? 'guide') === 'guide') {
    return { page: 'teacher', guide: parts[1] === 'guide' };
  }
  if (parts[0] === 'lesson' && parts[1] && LESSON_VIEWS.includes(parts[2])) {
    const from = Number(parts[3]);
    return {
      page: 'lesson',
      lessonId: parts[1],
      step: 1,
      view: parts[2] as LessonView,
      ...(Number.isInteger(from) && from >= 1 && { from }),
    };
  }
  if (parts[0] === 'lesson' && parts[1] && parts[2] === 'practice' && parts[3]) {
    const from = Number(parts[4]);
    return {
      page: 'lesson',
      lessonId: parts[1],
      step: 1,
      practice: parts[3],
      ...(Number.isInteger(from) && from >= 1 && { from }),
    };
  }
  if (parts[0] === 'lesson' && parts[1]) {
    const step = Number(parts[2] ?? '1');
    return {
      page: 'lesson',
      lessonId: parts[1],
      step: Number.isInteger(step) && step >= 1 ? step : 1,
    };
  }
  if (parts[0] === 'share' && parts[1]) return { page: 'share', data: parts.slice(1).join('/') };
  return { page: 'not-found', path };
}

export function lessonHref(lessonId: string, step = 1): string {
  return `#/lesson/${lessonId}/${step}`;
}

/** `from`: the step number the page is opened from (for a walkthrough's "Back to step"). */
export function lessonViewHref(lessonId: string, view: LessonView, from?: number): string {
  return `#/lesson/${lessonId}/${view}${from ? `/${from}` : ''}`;
}

/** `from`: the step number that offers the practice (its "Back to step" goes there). */
export function practiceHref(lessonId: string, practiceId: string, from?: number): string {
  return `#/lesson/${lessonId}/practice/${practiceId}${from ? `/${from}` : ''}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(href: string): void {
  window.location.hash = href.replace(/^#/, '');
}
