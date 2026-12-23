/**
 * "Save my progress to a file": everything the lessons keep in this browser, downloaded
 * as one file (progressFile.ts). Used by the lesson list, and by the warning shown when
 * the browser won't save (SaveWarning.tsx).
 */
import { IS_TEST_VERSION } from '../app/site';
import { downloadJson } from '../storage/storage';
import { useUnlocked } from './gating';
import { useProgress } from './progress';
import { buildProgressFile, progressFileName } from './progressFile';
import { readAllStepState, readAllWork } from './stepWork';

/** Which copy of the site a progress file comes from. */
export const SITE = IS_TEST_VERSION ? 'dev' : 'live';

export function downloadProgressFile(): void {
  const { steps } = useProgress.getState();
  const file = buildProgressFile(steps, readAllWork(), SITE, new Date(), {
    unlocked: useUnlocked.getState().unlocked,
    state: readAllStepState(),
  });
  downloadJson(progressFileName(SITE), file);
}
