/**
 * Saving in the browser (localStorage), files and share links. Nothing ever leaves the
 * device unless the student downloads a file or copies a link themselves.
 *
 * localStorage can be unavailable (private windows, blocked storage) or wiped (Safari
 * removes a site's storage after 7 days without a visit), so every access is wrapped and
 * the app still works without it. Students can always export a file as a backup.
 */
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { create } from 'zustand';
import {
  parseCircuit,
  serializeCircuit,
  unlockAll,
  type CircuitDoc,
  type LoadResult,
} from '../sim';

/**
 * The name something is saved under in the browser, e.g. "logiclearn:progress:v1". The
 * test version (built from the dev branch) uses "logiclearn-dev:progress:v1" instead:
 * both copies of the site are on the same web address, so they share one localStorage,
 * and testing must not change a student's real progress. (.env and .env.dev-branch)
 */
export function storageKey(name: string): string {
  return `${import.meta.env.VITE_STORAGE_PREFIX}${name}`;
}

export function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * The names of everything saved under storageKey(prefix), with the site's own prefix
 * removed: listLocalKeys('work:') → ['work:not-and/build-not', …].
 */
export function listLocalKeys(prefix: string): string[] {
  const start = storageKey(prefix);
  const own = storageKey('');
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(start)) keys.push(key.slice(own.length));
    }
    return keys;
  } catch {
    return [];
  }
}

/**
 * The names whose latest save the browser refused (storage blocked by a school setting,
 * or full). While there are any, the app shows a warning (SaveWarning.tsx): otherwise a
 * student would work on, sure it was all being kept.
 */
export const useSaveProblem = create<{ failed: readonly string[] }>(() => ({ failed: [] }));

const STORAGE_CHECK_KEY = storageKey('storage-check');

function noteSave(key: string, saved: boolean): void {
  const { failed } = useSaveProblem.getState();
  // A save that works also shows the start-up check's result is out of date.
  const others = failed.filter((k) => k !== key && (!saved || k !== STORAGE_CHECK_KEY));
  const next = saved ? others : [...others, key];
  if (next.length !== failed.length) useSaveProblem.setState({ failed: next });
}

export function writeLocal(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    noteSave(key, true);
    return true;
  } catch {
    noteSave(key, false);
    return false;
  }
}

/**
 * Try saving once when the app starts, so a browser that won't save is noticed before
 * the student has done any work (the home page saves nothing by itself).
 */
export function checkStorage(): void {
  if (!writeLocal(STORAGE_CHECK_KEY, '1')) return;
  try {
    window.localStorage.removeItem(STORAGE_CHECK_KEY);
  } catch {
    // It was only a test value.
  }
}

/**
 * Call `reload` when another tab of the site saves `key`, so every open tab agrees (the
 * browser tells every other tab about a save, never the tab that saved). Also when the
 * page comes back from the browser's back-forward cache: while a page is kept there, it
 * isn't told about saves. For stores that live as long as the page.
 */
export function followOtherTabs(key: string, reload: () => void): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('storage', (e) => {
    if (e.key === key) reload();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) reload();
  });
}

/** Ask the browser not to clear our storage when space runs low (best effort). */
export function requestPersistentStorage(): void {
  try {
    void navigator.storage?.persist?.().catch(() => undefined);
  } catch {
    // Not supported: nothing to do.
  }
}

// --- The sandbox's autosave -------------------------------------------------

const SANDBOX_KEY = storageKey('sandbox:v1');
const UNREADABLE_KEY = storageKey('sandbox:unreadable');

/**
 * The saved sandbox circuit, or null. A save that can't be read (e.g. made by a newer
 * version of the app) is copied aside first, so the next autosave can't destroy it.
 * Sandbox parts are never locked, even if the saved circuit came from a shared link.
 */
export function loadSandbox(): CircuitDoc | null {
  const text = readLocal(SANDBOX_KEY);
  if (!text) return null;
  const result = parseCircuit(text);
  if (result.ok) return unlockAll(result.doc);
  writeLocal(UNREADABLE_KEY, text);
  return null;
}

/** Save the sandbox circuit. False when the browser wouldn't save it (blocked or full). */
export function saveSandbox(doc: CircuitDoc): boolean {
  return writeLocal(SANDBOX_KEY, serializeCircuit(doc));
}

// --- Files --------------------------------------------------------------------

export const FILE_EXTENSION = '.circuit.json';

/** Files bigger than this are refused before they are read. */
export const MAX_FILE_BYTES = 2_000_000;

/** Download a value as a JSON file (nothing is uploaded: the browser saves it). */
export function downloadJson(fileName: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Download the circuit as a file the student can keep or send to a teacher. */
export function downloadCircuit(doc: CircuitDoc): void {
  downloadJson(`${safeFileName(doc.name)}${FILE_EXTENSION}`, doc);
}

export async function readCircuitFile(file: File): Promise<LoadResult> {
  if (file.size > MAX_FILE_BYTES)
    return { ok: false, errors: ['That file is too big to be a circuit.'] };
  return parseCircuit(await file.text());
}

/** A name that is safe to use in a file name: letters, digits, dashes. */
export function safeFileName(name: string): string {
  return (
    name
      .replace(/[^a-z0-9-_ ]/gi, '')
      .trim()
      .replace(/\s+/g, '-') || 'circuit'
  );
}

// --- Share links ------------------------------------------------------------------
//
// The whole circuit is compressed into the link itself (#/share/<data>), so sharing needs
// no server. Very large circuits make links too long to paste comfortably; then we
// suggest downloading a file instead.

export const MAX_SHARE_LINK_LENGTH = 8000;

export function encodeShareData(doc: CircuitDoc): string {
  return compressToEncodedURIComponent(serializeCircuit(doc));
}

export function decodeShareData(data: string): LoadResult {
  let text: string | null;
  try {
    // Some apps percent-encode characters in links they pass on (e.g. "$" → "%24").
    const raw = data.includes('%') ? decodeURIComponent(data) : data;
    // No link the app makes is longer, and unpacking a much longer one could take so much
    // memory that the tab crashes.
    text = raw.length > MAX_SHARE_LINK_LENGTH ? null : decompressFromEncodedURIComponent(raw);
  } catch {
    text = null;
  }
  if (!text) return { ok: false, errors: ['This share link is broken or incomplete.'] };
  return parseCircuit(text);
}

export function shareUrl(doc: CircuitDoc): string | null {
  const base = window.location.href.split('#')[0];
  const url = `${base}#/share/${encodeShareData(doc)}`;
  return url.length <= MAX_SHARE_LINK_LENGTH ? url : null;
}
