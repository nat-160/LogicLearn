import { lessonViewHref, parseRoute, practiceHref } from './routes';

describe('parseRoute', () => {
  it('reads each kind of page', () => {
    expect(parseRoute('')).toEqual({ page: 'home' });
    expect(parseRoute('#/')).toEqual({ page: 'home' });
    expect(parseRoute('#/sandbox')).toEqual({ page: 'sandbox' });
    expect(parseRoute('#/lessons')).toEqual({ page: 'lessons' });
    expect(parseRoute('#/lesson/not-and/3')).toEqual({
      page: 'lesson',
      lessonId: 'not-and',
      step: 3,
    });
    expect(parseRoute('#/share/abc-123')).toEqual({ page: 'share', data: 'abc-123' });
    expect(parseRoute('#/report')).toEqual({ page: 'report' });
    expect(parseRoute('#/teacher')).toEqual({ page: 'teacher', guide: false });
    expect(parseRoute('#/teacher/guide')).toEqual({ page: 'teacher', guide: true });
    expect(parseRoute('#/teacher/other').page).toBe('not-found');
    expect(parseRoute('#/about')).toEqual({ page: 'about' });
    expect(parseRoute('#/privacy')).toEqual({ page: 'privacy' });
    expect(parseRoute('#/about/more').page).toBe('not-found');
    expect(parseRoute('#/lesson/or-xor/complete')).toEqual({
      page: 'lesson',
      lessonId: 'or-xor',
      step: 1,
      view: 'complete',
    });
    expect(parseRoute('#/lesson/or-xor/walkthrough')).toEqual({
      page: 'lesson',
      lessonId: 'or-xor',
      step: 1,
      view: 'walkthrough',
    });
    // Opened from step 4: its "Back to step" goes there. Anything else is ignored.
    expect(parseRoute('#/lesson/or-xor/walkthrough/4')).toMatchObject({ from: 4 });
    for (const bad of ['0', '-1', '2.5', 'x']) {
      expect(parseRoute(`#/lesson/or-xor/walkthrough/${bad}`)).not.toHaveProperty('from');
    }
    expect(lessonViewHref('or-xor', 'walkthrough', 4)).toBe('#/lesson/or-xor/walkthrough/4');
    expect(parseRoute('#/lesson/or-xor/practice/both-on')).toEqual({
      page: 'lesson',
      lessonId: 'or-xor',
      step: 1,
      practice: 'both-on',
    });
    // A practice remembers the step that offered it.
    expect(practiceHref('or-xor', 'both-on', 6)).toBe('#/lesson/or-xor/practice/both-on/6');
    expect(parseRoute('#/lesson/or-xor/practice/both-on/6')).toMatchObject({
      practice: 'both-on',
      from: 6,
    });
    expect(parseRoute('#/lesson/or-xor/practice/both-on/x')).not.toHaveProperty('from');
  });

  it('defaults to step 1 for a missing or bad step number', () => {
    expect(parseRoute('#/lesson/not-and')).toEqual({
      page: 'lesson',
      lessonId: 'not-and',
      step: 1,
    });
    expect(parseRoute('#/lesson/not-and/zero')).toEqual({
      page: 'lesson',
      lessonId: 'not-and',
      step: 1,
    });
  });

  it('reports unknown pages', () => {
    expect(parseRoute('#/nope')).toEqual({ page: 'not-found', path: '/nope' });
  });
});
