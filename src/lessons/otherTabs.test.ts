// @vitest-environment jsdom
/**
 * Settings that every open tab must agree on: lessons opened with a code, and teacher
 * view. Another tab's save arrives as a "storage" event (simulated here).
 */
import { renderHook } from '@testing-library/react';
import { storageKey } from '../storage/storage';
import { useUnlocked } from './gating';
import { useProgress } from './progress';
import { useOtherTabs } from './useOtherTabs';
import { useTeacher } from './teacher';

const UNLOCKED = storageKey('unlocked');
const saved = () => JSON.parse(localStorage.getItem(UNLOCKED) ?? '[]') as string[];
/** Another tab saves `value` under `key`. */
function otherTabSaves(key: string, value: string) {
  localStorage.setItem(key, value);
  window.dispatchEvent(new StorageEvent('storage', { key }));
}

describe('lessons opened with a code', () => {
  beforeEach(() => localStorage.clear());

  it("keeps a code entered in another tab that this tab hasn't heard of", () => {
    useUnlocked.getState().unlock('or-xor');
    // Another tab adds a code, without this tab being told (e.g. it was asleep).
    localStorage.setItem(UNLOCKED, JSON.stringify(['or-xor', 'nand-nor']));
    useUnlocked.getState().unlock('adders');
    expect(saved().sort()).toEqual(['adders', 'nand-nor', 'or-xor']);
  });

  it('remembers every code entered, even when the browser blocks saving', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    try {
      useUnlocked.getState().unlock('nand-nor');
      useUnlocked.getState().unlock('xnor-if-then');
      expect([...useUnlocked.getState().unlocked]).toEqual(
        expect.arrayContaining(['nand-nor', 'xnor-if-then']),
      );
    } finally {
      get.mockRestore();
      set.mockRestore();
    }
  });

  it('catches up when the page comes back from the back-forward cache', () => {
    // Saved while this page was kept in the cache: no storage event reached it.
    localStorage.setItem(UNLOCKED, JSON.stringify(['adders']));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    expect(useUnlocked.getState().unlocked.has('adders')).toBe(true);
  });

  it('opens a lesson in this tab when a code is entered in another', () => {
    otherTabSaves(UNLOCKED, JSON.stringify(['xnor-if-then']));
    expect(useUnlocked.getState().unlocked.has('xnor-if-then')).toBe(true);
  });
});

describe('teacher view', () => {
  it('turns on and off in this tab when another tab turns it on or off', () => {
    otherTabSaves(storageKey('teacher'), '1');
    expect(useTeacher.getState().on).toBe(true);
    otherTabSaves(storageKey('teacher'), '0');
    expect(useTeacher.getState().on).toBe(false);
  });
});

describe('useOtherTabs', () => {
  it("runs for another tab's save of the key, and when the page returns from the cache", () => {
    const onChange = vi.fn();
    renderHook(() => useOtherTabs('logiclearn:work:not-and/build-not', onChange));
    otherTabSaves('logiclearn:work:not-and/build-and', '{}'); // another step: ignored
    expect(onChange).not.toHaveBeenCalled();
    otherTabSaves('logiclearn:work:not-and/build-not', '{}');
    expect(onChange).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false })); // first load
    expect(onChange).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

describe('lesson progress', () => {
  beforeEach(() => localStorage.clear());

  it('catches up when the page comes back from the back-forward cache', () => {
    const done = { done: true, attempts: 1, hintsUsed: 0, triedRows: [] };
    localStorage.setItem(
      storageKey('progress:v1'),
      JSON.stringify({ 'signals/on-and-off': { ...done, firstSeen: '', lastSeen: '' } }),
    );
    const restored = new Event('pageshow');
    Object.defineProperty(restored, 'persisted', { value: true });
    window.dispatchEvent(restored);
    expect(useProgress.getState().steps['signals/on-and-off']?.done).toBe(true);
  });
});
