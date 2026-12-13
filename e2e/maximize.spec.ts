/**
 * "Maximize text": the lesson text panel can take most of the screen, for students who
 * need bigger text or longer lines. The choice is saved, so it stays on from step to step
 * and after a reload, until "Normal size" turns it off. The circuit and truth table stay
 * on screen next to it.
 */
import { expect, test, type Locator } from '@playwright/test';
import { press, seedProgress } from './helpers';

async function width(locator: Locator): Promise<number> {
  return (await locator.boundingBox())?.width ?? 0;
}

test('Maximize text gives the lesson text most of the screen until Normal size', async ({
  page,
}, testInfo) => {
  // Step 1 is done, so step 2 is open too.
  await seedProgress(page, ['not-and/what-is-a-gate']);
  await page.goto('#/lesson/not-and/1');
  const maximize = page.getByRole('button', { name: 'Maximize text' });
  await expect(maximize).toBeVisible();
  const lead = page.locator('.editor-lead');
  const screenWidth = page.viewportSize()?.width ?? 0;
  const normal = await width(lead);
  expect(normal).toBeGreaterThan(0);
  expect(normal).toBeLessThan(screenWidth / 2);

  await press(maximize, testInfo);
  await expect(page.getByRole('button', { name: 'Normal size' })).toBeVisible();
  await expect.poll(() => width(lead)).toBeGreaterThan(screenWidth / 2);
  // The circuit and the truth table are still there, next to the text.
  await expect(page.locator('.canvas')).toBeVisible();
  expect(await width(page.locator('.canvas'))).toBeGreaterThanOrEqual(300);
  await expect(page.getByRole('table', { name: 'Truth table' })).toBeVisible();

  // It's a saved choice: the next step and a reload keep it.
  await page.goto('#/lesson/not-and/2');
  await expect(page.getByRole('button', { name: 'Normal size' })).toBeVisible();
  await expect.poll(() => width(lead)).toBeGreaterThan(screenWidth / 2);
  await page.reload();
  await expect.poll(() => width(lead)).toBeGreaterThan(screenWidth / 2);

  await press(page.getByRole('button', { name: 'Normal size' }), testInfo);
  await expect(maximize).toBeVisible();
  await expect.poll(() => width(lead)).toBe(normal);
});

test('narrow screens, where the text already spans the screen, have no Maximize text', async ({
  page,
}) => {
  await page.setViewportSize({ width: 820, height: 1100 });
  await page.goto('#/lesson/not-and/1');
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Maximize text' })).toBeHidden();
});
