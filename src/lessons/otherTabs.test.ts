// @vitest-environment jsdom
/**
 * Settings that every open tab must agree on: lessons opened with a code, and teacher
 * view. Another tab's save arrives as a "storage" event (simulated here).
 */
import { storageKey } from '../storage/storage';
import { useUnlocked } from './gating';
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
