/**
 * The safety nets around every page: a warning when the browser won't save, and a name
 * for each page in the browser tab. (What a broken page shows is tested in
 * src/app/ErrorBoundary.test.tsx: there is no honest way to break a page from here.)
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { addPart } from './helpers';

/**
 * Make the browser refuse to save, as a school setting that blocks storage does, until
 * the page sets `window.savingWorks`.
 */
async function refuseToSave(page: Page) {
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function (...args) {
      if (!(window as { savingWorks?: boolean }).savingWorks) {
        throw new DOMException('refused', 'SecurityError');
      }
      return save.apply(this, args);
    };
  });
}

test.describe("when the browser won't save", () => {
  const warning = (page: Page) => page.getByTestId('save-warning');

  test('no warning while saving works', async ({ page }, testInfo) => {
    await page.goto('#/sandbox');
    await addPart(page, testInfo, 'AND');
    await expect(page.locator('.react-flow__node')).toHaveCount(5);
    await expect(warning(page)).toHaveCount(0);
  });

  test('every page warns, from the moment it opens, and offers a file', async ({ page }) => {
    await refuseToSave(page);
    await page.goto('#/');
    await expect(warning(page)).toContainText("LogicLearn can't save in this browser right now.");
    // It appeared by itself, so screen readers are told.
    await expect(page.locator('[aria-live="assertive"]')).toContainText(
      "can't save in this browser",
    );

    // It reads well in the page's theme.
    const scan = await new AxeBuilder({ page }).analyze();
    expect(
      scan.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    const download = page.waitForEvent('download');
    await warning(page).getByRole('button', { name: 'Save my progress to a file' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.json$/);

    await page.goto('#/lessons');
    await expect(warning(page)).toBeVisible();
  });

  test('the warning goes away once saving works again', async ({ page }, testInfo) => {
    await refuseToSave(page);
    await page.goto('#/sandbox');
    await expect(warning(page)).toBeVisible();

    await page.evaluate(() => ((window as { savingWorks?: boolean }).savingWorks = true));
    await addPart(page, testInfo, 'AND'); // the sandbox saves itself after a change
    await expect(warning(page)).toHaveCount(0);
  });
});

test('each page has its own name in the browser tab', async ({ page }) => {
  await page.goto('#/');
  await expect(page).toHaveTitle('LogicLearn');
  await page.getByRole('link', { name: 'Lessons', exact: true }).click();
  await expect(page).toHaveTitle('Lessons – LogicLearn');
  await page.goto('#/lesson/not-and/1');
  await expect(page).toHaveTitle('Lesson 2, step 1: What is a logic gate? – LogicLearn');
  await page.goto('#/sandbox');
  await expect(page).toHaveTitle('Sandbox – LogicLearn');
  await page.goto('#/nowhere');
  await expect(page).toHaveTitle('Page not found – LogicLearn');
});
