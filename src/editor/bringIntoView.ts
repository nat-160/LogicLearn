/**
 * Scrolling something into view when it appears. A lesson step's buttons are in a bar
 * that is always in view (LeadActions.tsx), so they can be pressed while their result
 * (a check result, the next hint) is scrolled out of view.
 */
import { useEffect, useRef, type RefObject } from 'react';

/** Scroll smoothly, unless the student (or their device) asked for less motion. */
export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/**
 * Bring `target` into view when `version` changes to something (a new check result, the
 * next hint), because the bar's buttons can be pressed while their result is scrolled
 * out of view. Not when the step opens: saved hints shouldn't scroll the text away.
 */
export function useBringIntoView(target: RefObject<HTMLElement | null>, version: unknown): void {
  const seen = useRef(version);
  useEffect(() => {
    if (version === seen.current) return;
    seen.current = version;
    if (version === null || version === undefined || version === false) return;
    target.current?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, [target, version]);
}
