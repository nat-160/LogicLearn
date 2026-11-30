/**
 * Follow a saved value that another open tab of LogicLearn changes.
 *
 * When one tab saves to localStorage, the browser sends a "storage" event to every other
 * tab of the site (never to the tab that saved). Steps use it so that a tab left open
 * catches up with work done in a newer tab, instead of later saving its old copy over it.
 */
import { useEffect, useRef } from 'react';

/** Calls `onChange` when another tab saves `key` (a full storageKey() name). */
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
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }, [key]);
}
