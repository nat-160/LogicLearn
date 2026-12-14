/**
 * A step's own parts stay: their Delete buttons (toolbar and part details) are greyed out
 * and the Delete key leaves them alone. Parts the student adds can still be deleted.
 */
import { expect, test, type Page } from '@playwright/test';
import { addPart, light, press, seedProgress } from './helpers';

const nodes = (page: Page) => page.locator('.react-flow__node');

test('Lesson 1 lights can be renamed but not deleted', async ({ page }, testInfo) => {
  await seedProgress(page, ['signals/on-and-off', 'signals/unknown-x']);
  await page.goto('#/lesson/signals/3');
  await expect(page.getByRole('heading', { level: 1, name: /Label and wire/ })).toBeVisible();
  const count = await nodes(page).count();

  await press(page.getByTestId('part-light-1'), testInfo);
  await expect(page.getByTestId('delete-selected')).toBeDisabled();
  await expect(page.getByTestId('delete-part')).toBeDisabled();
  await expect(
    page.getByText("This part belongs to the task, so it can't be deleted."),
  ).toBeVisible();

  if (!testInfo.project.use.hasTouch) {
    await page.getByTestId('part-light-1').click();
    await page.keyboard.press('Delete');
    await expect(nodes(page)).toHaveCount(count);
  }

  // Renaming still works.
  const input = page.getByTestId('label-input');
  await input.fill('Y');
  await input.press('Enter');
  await expect(light(page, 'Y')).toBeVisible();
  await expect(nodes(page)).toHaveCount(count);
});

test("a build step's parts can't be deleted, but added parts can", async ({ page }, testInfo) => {
  await seedProgress(page, ['not-and/what-is-a-gate']);
  await page.goto('#/lesson/not-and/2');
  await expect(page.getByRole('heading', { level: 1, name: 'Build it: NOT' })).toBeVisible();

  await press(page.getByTestId('part-Y'), testInfo);
  await expect(page.getByTestId('delete-selected')).toBeDisabled();
  await expect(page.getByTestId('delete-part')).toBeDisabled();
  await expect(
    page.getByText("This part belongs to the task, so it can't be changed."),
  ).toBeVisible();

  await addPart(page, testInfo, 'NOT');
  const count = await nodes(page).count();
  await press(page.getByTestId('part-not-1'), testInfo);
  await expect(page.getByTestId('delete-selected')).toBeEnabled();
  await press(page.getByTestId('delete-part'), testInfo);
  await expect(nodes(page)).toHaveCount(count - 1);
});
