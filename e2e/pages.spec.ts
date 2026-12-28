/**
 * The pages around the course: the links at the foot of the site, About and Privacy, the
 * way in for teachers, and how a teacher reports a problem. (What the pages say is the
 * author's text, checked in review, so these tests don't quote it.)
 */
import { expect, test, type Page } from '@playwright/test';
import { press, seedProgress } from './helpers';

const footer = (page: Page) => page.getByRole('navigation', { name: 'About LogicLearn' });

test.describe('the links at the foot of the site', () => {
  for (const hash of ['#/', '#/lessons', '#/about', '#/privacy', '#/teacher', '#/nowhere']) {
    test(`are on ${hash}`, async ({ page }) => {
      await page.goto(hash);
      for (const name of ['About', 'Privacy', 'For teachers', 'Open-source licenses']) {
        await expect(footer(page).getByRole('link', { name, exact: true })).toBeVisible();
      }
      await expect(page.getByTestId('app-version')).toHaveText(/^Version \d+\.\d+\.\d+$/);
    });
  }

  test('are left off the pages that are an editor, and the printable ones', async ({ page }) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    for (const hash of ['#/sandbox', '#/lesson/not-and/2', '#/report']) {
      await page.goto(hash);
      await expect(page.locator('main h1, main h2').first()).toBeVisible();
      await expect(footer(page)).toHaveCount(0);
    }
  });

  test('sit at the bottom of the screen on a short page', async ({ page }) => {
    await page.goto('#/');
    const box = await page.locator('.site-footer').boundingBox();
    const screen = page.viewportSize()!;
    expect(Math.round(box!.y + box!.height)).toBe(screen.height);
  });
});

test('About and Privacy open from any page that has the links', async ({ page }, testInfo) => {
  await page.goto('#/');
  await press(footer(page).getByRole('link', { name: 'About', exact: true }), testInfo);
  await expect(page.getByRole('heading', { level: 1, name: 'About LogicLearn' })).toBeVisible();
  await expect(page).toHaveTitle('About – LogicLearn');
  await expect(page.getByRole('link', { name: 'Source code on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/nat-160/LogicLearn',
  );

  await press(footer(page).getByRole('link', { name: 'Privacy', exact: true }), testInfo);
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await expect(page).toHaveTitle('Privacy – LogicLearn');
});

test.describe('for teachers', () => {
  test('the link at the foot of the site leads to the code field', async ({ page }, testInfo) => {
    await page.goto('#/');
    await press(footer(page).getByRole('link', { name: 'For teachers' }), testInfo);
    await expect(page.getByRole('heading', { level: 1, name: 'For teachers' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Open the teacher view' })).toBeVisible();
    await expect(page.getByLabel('Teacher code')).toBeVisible();
    // No answers before the code.
    await expect(page.getByRole('heading', { name: 'Answer key' })).toHaveCount(0);
  });

  test('the code is typed as dots until Show code is pressed', async ({
    page,
    browserName,
  }, testInfo) => {
    await page.goto('#/teacher');
    const field = page.getByTestId('teacher-code');
    const show = page.getByTestId('show-teacher-code');
    // Not a password field, so no browser offers to save the code on a shared device.
    expect(await field.evaluate((el: HTMLInputElement) => el.type)).toBe('text');
    await expect(field).toHaveAttribute('autocomplete', 'off');
    await expect(field).toHaveClass(/masked/);
    await expect(show).toHaveAttribute('aria-pressed', 'false');
    if (browserName === 'chromium') {
      await expect(field).toHaveCSS('-webkit-text-security', 'disc');
    }

    await press(show, testInfo);
    await expect(show).toHaveAttribute('aria-pressed', 'true');
    await expect(field).not.toHaveClass(/masked/);
  });

  test('a problem report has the details to paste in, and goes to GitHub', async ({
    page,
  }, testInfo) => {
    await page.goto('#/teacher');
    await expect(page.getByRole('heading', { name: 'Report a problem' })).toBeVisible();
    const details = page.getByTestId('problem-details');
    await expect(details).toContainText(/LogicLearn \d+\.\d+\.\d+/);
    await expect(details).toContainText('Page: #/teacher');
    await expect(details).toContainText('Browser: ');

    // Copied, or (where the browser refuses) told to copy by hand: never nothing.
    await press(page.getByRole('button', { name: 'Copy details' }), testInfo);
    await expect(page.getByTestId('problem-details-message')).toHaveText(
      /Details copied\.|Couldn't copy/,
    );

    const link = page.getByRole('link', { name: /Report a problem on GitHub/ });
    await expect(link).toHaveAttribute('href', 'https://github.com/nat-160/LogicLearn/issues/new');
    await expect(link).toHaveAttribute('target', '_blank');
  });

  test('the teacher view has Report a problem too', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('logiclearn:teacher', '1'));
    await page.goto('#/teacher');
    await expect(page.getByRole('heading', { level: 1, name: 'Teacher view' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Report a problem' })).toBeVisible();
  });
});
