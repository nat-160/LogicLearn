// @vitest-environment jsdom
import { halfAdder } from '../sim/testCircuits';
import {
  decodeShareData,
  encodeShareData,
  loadSandbox,
  MAX_SHARE_LINK_LENGTH,
  saveSandbox,
  storageKey,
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
