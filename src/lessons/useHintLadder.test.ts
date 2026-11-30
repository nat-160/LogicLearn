// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { useProgress } from './progress';
import type { Lesson } from './types';
import { useHintLadder } from './useHintLadder';

const lesson = { id: 'not-and' } as Lesson;
const hints = (n: number) => Array.from({ length: n }, (_, i) => `hint ${i + 1}`);

it('keeps hints revealed while some are missing for a moment, and shows them again', () => {
  // Four hints were revealed before: two written, two worked out from the circuit.
  useProgress.getState().revealHint('not-and', 'challenge', 4);
  // Before the first Check of a predict-first step, only the two written hints exist …
  const { result, rerender } = renderHook(
    ({ n }) => useHintLadder(lesson, { id: 'challenge', hints: hints(n), locale: 'en-US' }),
    { initialProps: { n: 2 } },
  );
  expect(result.current.shown).toBe(2);
  // … and once the circuit's hints are back, all four are shown again.
  rerender({ n: 4 });
  expect(result.current.shown).toBe(4);
});
