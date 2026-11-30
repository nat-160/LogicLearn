/**
 * Follow a saved value that another open tab of LogicLearn changes.
 *
 * When one tab saves to localStorage, the browser sends a "storage" event to every other
 * tab of the site (never to the tab that saved). Steps use it so that a tab left open
 * catches up with work done in a newer tab, instead of later saving its old copy over it.
 * A page kept in the browser's back-forward cache isn't told about saves, so the check
 * also runs when such a page is shown again. The callback must do nothing if nothing
 * changed.
 */
import { useEffect, useRef } from 'react';

/** Calls `onChange` when another tab may have saved `key` (a full storageKey() name). */
export function useOtherTabs(key: string, onChange: () => void): void {
  // Always call the newest onChange without re-adding the listener on every render.
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => {
    const listener = (e: StorageEvent) => {
      if (e.key === key) latest.current();
    };
    const shown = (e: PageTransitionEvent) => {
      if (e.persisted) latest.current();
    };
    window.addEventListener('storage', listener);
    window.addEventListener('pageshow', shown);
    return () => {
      window.removeEventListener('storage', listener);
      window.removeEventListener('pageshow', shown);
    };
  }, [key]);
}
