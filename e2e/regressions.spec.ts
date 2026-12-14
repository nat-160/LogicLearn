/**
 * Regression tests for defects found by an independent review of the UI.
 */
import { expect, test } from '@playwright/test';
import { addPart, light, press, seedProgress, switchButton } from './helpers';

const nodes = (page: import('@playwright/test').Page) => page.locator('.react-flow__node');

test.describe('keyboard (mouse project only)', () => {
  test.skip(({ hasTouch }) => !!hasTouch, 'keyboard shortcuts are for keyboards');

  test('Ctrl+Z undoes a delete even though focus left the canvas', async ({ page }) => {
    await page.goto('#/sandbox');
    await page.getByTestId('part-and-1').click();
    await page.keyboard.press('Delete');
    await expect(nodes(page)).toHaveCount(3);
    await page.keyboard.press('ControlOrMeta+z');
    await expect(nodes(page)).toHaveCount(4);
  });

  test('Enter then Backspace in the label field edits text, not the circuit', async ({ page }) => {
    await page.goto('#/sandbox');
    await page.getByTestId('part-Y').click();
    const label = page.getByTestId('label-input');
    await label.fill('Q');
    await label.press('Enter');
    await page.keyboard.press('Backspace');
    await expect(nodes(page)).toHaveCount(4);
    await expect(label).toBeFocused();
  });

  test('a click with a tiny mouse movement still flips a switch', async ({ page }) => {
    await page.goto('#/sandbox');
    const box = (await switchButton(page, 'A').boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 22, box.y + 21);
    await page.mouse.up();
    await expect(switchButton(page, 'A')).toHaveAttribute('aria-pressed', 'true');
  });
});

test('changing the target clears the marked rows', async ({ page }, testInfo) => {
  await page.goto('#/sandbox');
  await page.getByTestId('target-select').selectOption('xor');
  await press(page.getByTestId('check-button'), testInfo);
  await expect(page.locator('tr.is-wrong')).toHaveCount(3);
  await page.getByTestId('target-select').selectOption('');
  await expect(page.locator('tr.is-wrong')).toHaveCount(0);
});

test('wrong rows are marked correctly when the circuit has an extra input', async ({
  page,
}, testInfo) => {
  await page.goto('#/sandbox');
  await addPart(page, testInfo, 'SWITCH'); // label C, not used by the target
  await page.getByTestId('target-select').selectOption('xor');
  await press(page.getByTestId('check-button'), testInfo);
  // AND vs XOR is wrong at A,B = 01, 10, 11, with C held at 0 → rows 010, 100, 110.
  for (const row of [2, 4, 6])
    await expect(page.getByTestId(`tt-row-${row}`)).toHaveClass(/is-wrong/);
  await expect(page.locator('tr.is-wrong')).toHaveCount(3);
});

test('an idle sandbox tab does not overwrite work saved in another tab', async ({
  context,
}, testInfo) => {
  const tab1 = await context.newPage();
  await tab1.goto('#/sandbox');
  await expect(nodes(tab1)).toHaveCount(4);

  const tab2 = await context.newPage();
  await tab2.goto('#/sandbox');
  await addPart(tab2, testInfo, 'XOR');
  await tab2.waitForTimeout(500); // autosave

  await tab1.goto('#/lessons'); // leaving the idle tab must not save its old circuit
  await tab1.goto('#/sandbox');
  await expect(nodes(tab1)).toHaveCount(5);
});

test('a lesson step open in two tabs stays in step, so neither saves over the other', async ({
  context,
}, testInfo) => {
  const a = await context.newPage();
  await seedProgress(a, ['not-and/what-is-a-gate']);
  await a.goto('#/lesson/not-and/2');
  const before = await nodes(a).count();
  const b = await context.newPage();
  await b.goto('#/lesson/not-and/2');

  await addPart(b, testInfo, 'NOT'); // newer work in tab B …
  await expect(nodes(a)).toHaveCount(before + 1); // … shows in tab A too
  await addPart(a, testInfo, 'NOT'); // and tab A carries on from it
  await expect(nodes(b)).toHaveCount(before + 2);
  await a.close(); // closing a tab saves what it has
  await b.reload();
  await expect(nodes(b)).toHaveCount(before + 2);
});

test('a code entered in one tab opens the lesson in another', async ({ context }, testInfo) => {
  const teacher = await context.newPage();
  await teacher.addInitScript(() => localStorage.setItem('logiclearn:teacher', '1'));
  await teacher.goto('#/teacher');
  const code = (await teacher.getByTestId('unlock-code-for-nand-nor').textContent())!;

  const lessons = await context.newPage();
  await lessons.goto('#/lessons');
  await expect(lessons.getByRole('link', { name: /NAND and NOR/ })).toHaveCount(0);
  const student = await context.newPage();
  await student.goto('#/lessons');
  const card = student.locator('.lesson-card', { hasText: 'NAND and NOR' });
  await press(card.getByText('Have a code from your teacher?'), testInfo);
  await card.getByTestId('unlock-code-nand-nor').fill(code);
  await press(card.getByRole('button', { name: 'Open Lesson 5' }), testInfo);
  await expect(lessons.getByRole('link', { name: /NAND and NOR/ })).toBeVisible();
});

test('lesson progress from another tab is kept', async ({ context }, testInfo) => {
  const tab1 = await context.newPage();
  await tab1.goto('#/lessons');

  const tab2 = await context.newPage();
  await tab2.goto('#/lesson/not-and/1');
  await press(tab2.getByTestId('continue'), testInfo); // step 1 done in tab 2

  await tab1.goto('#/lesson/not-and/1'); // tab 1 visits the lesson afterwards
  await expect(tab1.getByRole('link', { name: /Step 1: .*\(done\)/ })).toBeVisible();
  await tab1.reload();
  await expect(tab1.getByRole('link', { name: /Step 1: .*\(done\)/ })).toBeVisible();
});

test('a light in a predict-first step cannot be read through the truth table', async ({ page }) => {
  // Covered by the challenge test; here: Start over hides values again.
  await seedProgress(
    page,
    ['what-is-a-gate', 'build-not', 'meet-and', 'build-and'].map((s) => `not-and/${s}`),
  );
  await page.goto('#/lesson/not-and/5');
  await page.getByTestId('check-button').click();
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /Light Y: (on|off|unknown)/);
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /hidden until you check/);
  await expect(page.getByTestId('truth-table')).toHaveCount(0);
  // Still hidden after a reload (a Check was made before, but Start over came after it).
  await page.reload();
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /hidden until you check/);
  await page.getByTestId('check-button').click();
  await page.reload(); // checked again: values show, and stay shown
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /Light Y: (on|off|unknown)/);
});

test.describe('editor bug hunt (December 2026)', () => {
  test('on a narrow screen, a step with no parts list still gets a full-width canvas', async ({
    page,
  }) => {
    await seedProgress(page, ['signals/on-and-off', 'signals/unknown-x']);
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('#/lesson/signals/3');
    const width = await page.locator('.editor-main').evaluate((e) => e.clientWidth);
    expect(width).toBeGreaterThan(600);
  });

  test('a gate says its output value to screen readers', async ({ page }) => {
    await page.goto('#/sandbox');
    await expect(page.getByTestId('part-and-1')).toContainText(/output is (0|1|unknown)/);
  });

  test.describe('keyboard (mouse project only)', () => {
    test.skip(({ hasTouch }) => !!hasTouch, 'keyboard focus');

    test('Delete in the toolbar leaves focus on the canvas, not the page', async ({ page }) => {
      await page.goto('#/sandbox');
      await page.getByTestId('part-and-1').click();
      await page.getByTestId('delete-selected').press('Enter');
      await expect(nodes(page)).toHaveCount(3);
      await expect(page.getByTestId('canvas')).toBeFocused();
    });

    test('the share link box closes with Escape and gives focus back to Share', async ({
      page,
    }) => {
      await page.goto('#/sandbox');
      await page.getByTestId('share-button').press('Enter');
      await expect(page.getByTestId('share-link')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('share-link')).toHaveCount(0);
      await expect(page.getByTestId('share-button')).toBeFocused();
    });
  });
});
