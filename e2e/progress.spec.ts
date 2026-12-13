/**
 * Saving progress to a file and loading it back (for shared Chromebooks and Safari, which
 * can erase what a browser stores).
 */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { addPart, press } from './helpers';

test('progress and saved circuits survive being erased, via a progress file', async ({
  page,
}, testInfo) => {
  // Finish step 1, and start building on step 2.
  await page.goto('#/lesson/not-and/1');
  await press(page.getByTestId('continue'), testInfo);
  // Wait for step 2 before adding a part: addPart counts the parts first, and step 1's
  // example has one more than step 2's starter (this was a flaky test).
  await expect(page).toHaveURL(/#\/lesson\/not-and\/2$/);
  await expect(page.locator('.react-flow__node')).toHaveCount(2);
  await addPart(page, testInfo, 'NOT');
  await page.waitForTimeout(500); // autosave

  // A lesson opened with a teacher's unlock code (as if the code had been entered).
  await page.evaluate(() => localStorage.setItem('logiclearn:unlocked', '["nand-nor"]'));
  await page.goto('#/lessons');
  await page.reload();
  await expect(page.getByRole('link', { name: /NAND and NOR/ })).toBeVisible();

  // Save the progress file.
  const downloading = page.waitForEvent('download');
  await press(page.getByTestId('save-progress'), testInfo);
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^logiclearn-progress-\d{4}-\d\d-\d\d\.json$/);
  const file = readFileSync((await download.path())!, 'utf8');

  // The browser forgets everything.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('link', { name: /NOT and AND/ })).toHaveCount(0); // locked again
  await expect(page.getByRole('link', { name: /NAND and NOR/ })).toHaveCount(0);

  // Load the file.
  await page.getByTestId('progress-file-input').setInputFiles({
    name: 'progress.json',
    mimeType: 'application/json',
    buffer: Buffer.from(file),
  });
  await expect(page.getByTestId('progress-message')).toHaveText(
    /Progress loaded: \d+ steps? added.*1 saved circuit restored, 1 lesson opened with a teacher's code/,
  );
  await expect(page.getByRole('link', { name: /NOT and AND.*1 of 5 steps/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /NAND and NOR/ })).toBeVisible();

  // The circuit on step 2 is back.
  await page.goto('#/lesson/not-and/2');
  await expect(page.locator('.react-flow__node[data-id="not-1"]')).toBeVisible();
});

test('a file that is not a progress file is refused with a message', async ({ page }) => {
  await page.goto('#/lessons');
  await page.getByTestId('progress-file-input').setInputFiles({
    name: 'notes.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"hello": "world"}'),
  });
  await expect(page.getByTestId('progress-message')).toHaveText(
    /Couldn't load that file: That file isn't a LogicLearn progress file\./,
  );
});
