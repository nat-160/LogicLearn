import { getLessons } from '../lessons/catalog';
import { pageTitle } from './pageTitle';
import { parseRoute } from './routes';

const lessons = getLessons('en-US');
const title = (hash: string) => pageTitle(parseRoute(hash), lessons, false);

describe('pageTitle', () => {
  it('names each page', () => {
    expect(title('#/')).toBe('LogicLearn');
    expect(title('#/lessons')).toBe('Lessons – LogicLearn');
    expect(title('#/sandbox')).toBe('Sandbox – LogicLearn');
    expect(title('#/share/abc')).toBe('Shared circuit – LogicLearn');
    expect(title('#/report')).toBe('My progress report – LogicLearn');
    expect(title('#/teacher')).toBe('For teachers – LogicLearn');
    expect(title('#/about')).toBe('About – LogicLearn');
    expect(title('#/privacy')).toBe('Privacy – LogicLearn');
    expect(title('#/teacher/guide')).toBe('Teacher guide – LogicLearn');
    expect(title('#/nowhere')).toBe('Page not found – LogicLearn');
  });

  it('names the lesson and the step', () => {
    expect(title('#/lesson/not-and/2')).toBe('Lesson 2, step 2: Build it: NOT – LogicLearn');
    expect(title('#/lesson/unit-1-project')).toMatch(/^Unit 1 project, step 1: .+ – LogicLearn$/);
    expect(title('#/lesson/not-and/complete')).toBe('Lesson 2 finished: NOT and AND – LogicLearn');
    expect(title('#/lesson/not-and/walkthrough/3')).toBe(
      'Lesson 2 walkthrough: NOT and AND – LogicLearn',
    );
    expect(title('#/lesson/nowhere/1')).toBe('Lesson not found – LogicLearn');
  });

  it('names the step the page shows when the number is past the end', () => {
    expect(title('#/lesson/not-and/99')).toBe(title('#/lesson/not-and/5'));
  });

  it('names a practice step', () => {
    const lesson = lessons.find((l) => l.practice.length > 0)!;
    const practice = lesson.practice[0];
    expect(title(`#/lesson/${lesson.id}/practice/${practice.practiceId}`)).toContain(
      `, practice: ${practice.title} – LogicLearn`,
    );
    expect(title(`#/lesson/${lesson.id}/practice/nope`)).toBe('Practice not found – LogicLearn');
  });

  it('marks the test version', () => {
    expect(pageTitle(parseRoute('#/'), lessons, true)).toBe('LogicLearn (test version)');
    expect(pageTitle(parseRoute('#/lessons'), lessons, true)).toBe(
      'Lessons – LogicLearn (test version)',
    );
  });
});
