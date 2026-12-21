/**
 * The name of each page in the browser tab, in history and in bookmarks, and what a
 * screen reader says when a tab is opened. Every page used to be called "LogicLearn", so
 * two tabs, or two entries in the Back menu, couldn't be told apart.
 */
import { lessonName } from '../lessons/gating';
import type { Lesson } from '../lessons/types';
import type { Route } from './routes';
import { IS_TEST_VERSION } from './site';

/** The page's own name, before " – LogicLearn" is added. Empty for the home page. */
function pageName(route: Route, lessons: readonly Lesson[]): string {
  switch (route.page) {
    case 'home':
      return '';
    case 'sandbox':
      return 'Sandbox';
    case 'lessons':
      return 'Lessons';
    case 'share':
      return 'Shared circuit';
    case 'report':
      return 'My progress report';
    case 'teacher':
      // Before the code is entered the page is headed "For teachers"; one name for both.
      return route.guide ? 'Teacher guide' : 'For teachers';
    case 'about':
      return 'About';
    case 'privacy':
      return 'Privacy';
    case 'not-found':
      return 'Page not found';
    case 'lesson': {
      const lesson = lessons.find((l) => l.id === route.lessonId);
      if (!lesson) return 'Lesson not found';
      const name = lessonName(lesson);
      if (route.view === 'complete') return `${name} finished: ${lesson.title}`;
      if (route.view === 'walkthrough') return `${name} walkthrough: ${lesson.title}`;
      if (route.practice !== undefined) {
        const practice = lesson.practice.find((p) => p.practiceId === route.practice);
        return practice ? `${name}, practice: ${practice.title}` : 'Practice not found';
      }
      // The same step LessonPage shows: a number past the end means the last step.
      const index = Math.min(route.step, lesson.steps.length) - 1;
      return `${name}, step ${index + 1}: ${lesson.steps[index].title}`;
    }
  }
}

export function pageTitle(
  route: Route,
  lessons: readonly Lesson[],
  testVersion = IS_TEST_VERSION,
): string {
  const name = pageName(route, lessons);
  // The test version says so in the tab too, so it isn't mistaken for the live site.
  const site = testVersion ? 'LogicLearn (test version)' : 'LogicLearn';
  return name ? `${name} – ${site}` : site;
}
