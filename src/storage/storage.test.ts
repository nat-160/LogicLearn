// @vitest-environment jsdom
import { halfAdder } from '../sim/testCircuits';
import {
  decodeShareData,
  encodeShareData,
  loadSandbox,
  MAX_SHARE_LINK_LENGTH,
  saveSandbox,
  storageKey,
  checkStorage,
  useSaveProblem,
  writeLocal,
} from './storage';

describe('storageKey', () => {
  it('uses the live site prefix from .env (the test version uses .env.dev-branch)', () => {
    expect(storageKey('progress:v1')).toBe('logiclearn:progress:v1');
  });
});

describe('share links', () => {
  it('round-trip a circuit', () => {
    const doc = halfAdder();
    expect(decodeShareData(encodeShareData(doc))).toEqual({ ok: true, doc });
  });

  it('give a friendly error for a broken link instead of crashing', () => {
    const result = decodeShareData('not-really-a-circuit');
    expect(result.ok).toBe(false);
  });

  it('refuse link data longer than any link the app makes, without unpacking it', () => {
    const data = encodeShareData(halfAdder());
    expect(decodeShareData(data + 'A'.repeat(MAX_SHARE_LINK_LENGTH)).ok).toBe(false);
  });
});

describe('sandbox autosave', () => {
  beforeEach(() => localStorage.clear());

  it('saves and restores the sandbox', () => {
    saveSandbox(halfAdder());
    expect(loadSandbox()).toEqual(halfAdder());
  });

  it('says when the browser would not save', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(saveSandbox(halfAdder())).toBe(false);
    setItem.mockRestore();
    expect(saveSandbox(halfAdder())).toBe(true);
  });

  it('ignores a corrupted save', () => {
    localStorage.setItem('logiclearn:sandbox:v1', '{oops');
    expect(loadSandbox()).toBeNull();
  });
});

describe('when the browser refuses to save', () => {
  const failed = () => useSaveProblem.getState().failed;
  /** Make every save fail, or only saves of one name (as when storage is full). */
  const refuse = (only?: string) =>
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key) {
      if (only === undefined || key === only)
        throw new DOMException('refused', 'QuotaExceededError');
    });

  beforeEach(() => {
    localStorage.clear();
    useSaveProblem.setState({ failed: [] });
  });
  afterEach(() => vi.restoreAllMocks());

  it('remembers which saves failed, and forgets them when they work again', () => {
    expect(writeLocal('a', '1')).toBe(true);
    expect(failed()).toEqual([]);

    const refusing = refuse();
    expect(writeLocal('a', '2')).toBe(false);
    expect(writeLocal('a', '3')).toBe(false);
    expect(failed()).toEqual(['a']);

    refusing.mockRestore();
    writeLocal('a', '4');
    expect(failed()).toEqual([]);
  });

  it('keeps the warning while one save still fails, even if another works', () => {
    refuse('big');
    writeLocal('big', 'x');
    writeLocal('small', 'x');
    expect(failed()).toEqual(['big']);
  });

  it('checks at start-up, without leaving anything behind', () => {
    checkStorage();
    expect(failed()).toEqual([]);
    expect(localStorage.length).toBe(0);

    const refusing = refuse();
    checkStorage();
    expect(failed()).toHaveLength(1);

    // Any save that works shows the check's result is out of date.
    refusing.mockRestore();
    writeLocal('a', '1');
    expect(failed()).toEqual([]);
  });
});
