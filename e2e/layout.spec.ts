/**
 * Where a lesson step's buttons are. Check, the hint button and Next step sit in a bar
 * pinned under the lesson text, so they are in view however long the text is: Check used
 * to come after the text, one to two screens down on a school laptop. On a narrow screen
 * (a tablet held upright) the bar is pinned to the bottom of the screen instead, with a
 * button to jump between the instructions and the circuit.
 */
import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { press, seedProgress } from './helpers';

const CONTENT = new URL('../src/lessons/content/', import.meta.url);

/**
 * Every lesson with its step ids, read from the lesson text folders (each step has a
 * `<step-id>.md`; the other files there do no harm as extra ids).
 */
const LESSONS = readdirSync(CONTENT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
  .map((entry) => ({
    id: entry.name,
    steps: readdirSync(new URL(`${entry.name}/en-US/`, CONTENT))
      .filter((file) => file.endsWith('.md'))
      .map((file) => `${entry.name}/${file.slice(0, -3)}`),
  }));

/** The school laptop this was measured on. */
const LAPTOP = { width: 1366, height: 768 };

/** How much of `locator` is outside the screen, in px (0 = all of it is in view). */
async function outOfView(page: Page, locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  const screen = page.viewportSize();
  if (!box || !screen) return Infinity;
  return Math.max(
    0,
    -box.y,
    -box.x,
    box.y + box.height - screen.height,
    box.x + box.width - screen.width,
  );
}

test.describe('on a school laptop', () => {
  test.use({ viewport: LAPTOP });

  for (const lesson of LESSONS) {
    test(`${lesson.id}: every step's check is in view without scrolling`, async ({ page }) => {
      // Every step done, so every step is open.
      await seedProgress(page, lesson.steps);
      await page.goto(`#/lesson/${lesson.id}/1`);
      const steps = await page.locator('.step-dots li').count();
      expect(steps).toBeGreaterThan(0);

      let checked = 0;
      for (let n = 1; n <= steps; n++) {
        await page.goto(`#/lesson/${lesson.id}/${n}`);
        await expect(page.locator('.step-dots [aria-current="step"]')).toHaveAccessibleName(
          new RegExp(`^Step ${n}:`),
        );
        // A build step, a project, or a prediction (whose check is beside its table).
        const check = page.getByTestId(/^check-(button|project|predictions)$/);
        // A finished step offers Next step in the same bar.
        const next = page.getByTestId('next-step');
        if ((await check.count()) === 0) continue; // an explanation: Continue ends its text
        checked++;
        expect(await outOfView(page, check), `step ${n}: Check`).toBe(0);
        if ((await next.count()) > 0) {
          expect(await outOfView(page, next), `step ${n}: Next step`).toBe(0);
        }
        const hint = page.getByTestId('hint-button');
        if ((await hint.count()) > 0) {
          expect(await outOfView(page, hint), `step ${n}: Show a hint`).toBe(0);
        }
      }
      // The tour and Lesson 1 have steps to do as well, so every lesson has one.
      expect(checked).toBeGreaterThan(0);
    });
  }

  test('a check result and a new hint are scrolled into view', async ({ page }, testInfo) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    const text = page.locator('.editor-lead');
    // The text is longer than the panel, and starts at its top.
    expect(await text.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

    await press(page.getByTestId('hint-button'), testInfo);
    await expect(page.locator('.hint').first()).toBeInViewport({ ratio: 1 });

    await text.evaluate((el) => el.scrollTo(0, 0));
    await press(page.getByTestId('check-button'), testInfo);
    await expect(page.locator('.step-feedback')).toContainText('Not yet');
    await expect(page.locator('.step-feedback')).toBeInViewport();
    // The bar hasn't moved.
    expect(await outOfView(page, page.getByTestId('check-button'))).toBe(0);
  });

  test('saved hints are there when a step opens, without scrolling the text away', async ({
    page,
  }, testInfo) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    await press(page.getByTestId('hint-button'), testInfo);
    await expect(page.getByTestId('hint-button')).toHaveText('Show a hint (2 of 5)');

    // Leave and come back (not a reload: Firefox puts a reloaded panel's scrolling back).
    await page.goto('#/lessons');
    await expect(page.getByRole('heading', { name: 'Lessons', level: 1 })).toBeVisible();
    await page.goto('#/lesson/not-and/2');
    await expect(page.locator('.hint')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Build it: NOT' })).toBeInViewport();
    expect(await page.locator('.editor-lead').evaluate((el) => el.scrollTop)).toBe(0);
  });

  test('Start over is with Undo, on the circuit toolbar', async ({ page }) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    await expect(
      page.locator('.toolbar').getByRole('button', { name: 'Start over' }),
    ).toBeVisible();
  });

  test('the gate reminder is with the truth table, beside the circuit', async ({ page }) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    const card = page.locator('.editor-side').getByTestId('gate-reference');
    await expect(card).toBeInViewport();
    await card.locator('summary').click();
    await expect(card.getByRole('heading', { name: 'NOT' })).toBeVisible();
  });
});

test.describe('on a tablet held upright', () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test('the bar stays at the bottom of the screen, and jumps to the circuit and back', async ({
    page,
  }, testInfo) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    const check = page.getByTestId('check-button');
    const canvas = page.getByTestId('canvas');
    const jump = page.getByTestId('jump-button');

    // At the instructions: Check is on screen though the circuit is further down.
    expect(await outOfView(page, check)).toBe(0);
    await expect(canvas).not.toBeInViewport({ ratio: 0.5 });
    await expect(jump).toHaveAccessibleName('Go to the circuit');

    await press(jump, testInfo);
    await expect(canvas).toBeInViewport({ ratio: 0.9 });
    await expect(canvas).toBeFocused();
    expect(await outOfView(page, check)).toBe(0);
    await expect(jump).toHaveAccessibleName('Go to the instructions');

    // Checking from the circuit brings up the result, which is in the instructions.
    await press(check, testInfo);
    await expect(page.locator('.step-feedback')).toContainText('Not yet');
    await expect(page.locator('.step-feedback')).toBeInViewport({ ratio: 1 });

    await press(jump, testInfo);
    await expect(page.getByRole('heading', { name: 'Build it: NOT' })).toBeInViewport();
    await expect(page.locator('.editor-lead')).toBeFocused();
  });

  test('nothing that is scrolled to ends up under the bar', async ({ page }, testInfo) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    await press(page.getByTestId('hint-button'), testInfo);
    const hint = await page.locator('.hint').first().boundingBox();
    const bar = await page.locator('.lead-actions').boundingBox();
    expect(hint!.y + hint!.height).toBeLessThanOrEqual(bar!.y);
  });

  test('the stacked layout with its bar passes the accessibility scan', async ({ page }) => {
    await seedProgress(page, ['not-and/what-is-a-gate', 'not-and/build-not']);
    await page.goto('#/lesson/not-and/2');
    await expect(page.getByTestId('next-step')).toBeVisible();
    const scan = await new AxeBuilder({ page }).analyze();
    expect(scan.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test('on a very short screen the bar is part of the page, not pinned over it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 400 });
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    await expect(page.getByTestId('check-button')).toBeAttached();
    await expect(page.locator('.lead-actions')).toHaveCSS('position', 'static');
  });
});

test('no jump button where the text and the circuit are side by side', async ({ page }) => {
  await seedProgress(page, ['not-and/what-is-a-gate']);
  await page.goto('#/lesson/not-and/2');
  await expect(page.getByTestId('check-button')).toBeVisible();
  await expect(page.getByTestId('jump-button')).toBeHidden();
});
