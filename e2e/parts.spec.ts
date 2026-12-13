/**
 * Parts in the sandbox: the push button (1 only while held), the seven-segment display,
 * and gates with 3 or 4 inputs. The push button tests start from an empty sandbox with a
 * push button wired to a light.
 */
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { addPart, connect, light, press, seedProgress } from './helpers';

const button = (page: Page) => page.getByRole('button', { name: /^Push button A: (up|held down)/ });

async function buttonAndLight(page: Page, testInfo: TestInfo) {
  await page.goto('#/sandbox');
  await press(page.getByRole('button', { name: /New/ }), testInfo);
  await addPart(page, testInfo, 'PUSH_BUTTON'); // push_button-1, labelled A
  await addPart(page, testInfo, 'LIGHT'); // light-1, labelled Y
  await connect(page, testInfo, ['push_button-1', 'out'], ['light-1', 'in']);
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /off/);
}

test('a push button is 1 only while held down (mouse or touch)', async ({ page }, testInfo) => {
  await buttonAndLight(page, testInfo);
  const box = (await button(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (testInfo.project.use.hasTouch) {
    // Playwright's touchscreen can only tap, so hold with touch-type pointer events.
    const target = button(page);
    await target.dispatchEvent('pointerdown', { button: 0, pointerType: 'touch', pointerId: 7 });
    await expect(light(page, 'Y')).toHaveAttribute('aria-label', /on/);
    await target.dispatchEvent('pointerup', { button: 0, pointerType: 'touch', pointerId: 7 });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await expect(light(page, 'Y')).toHaveAttribute('aria-label', /on/);
    await expect(button(page)).toHaveAccessibleName(/held down 1/);
    await page.mouse.up();
  }
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /off/);
});

test('a push button is held with Space and let go when the key comes up', async ({
  page,
}, testInfo) => {
  test.skip(!!testInfo.project.use.hasTouch, 'keyboard');
  await buttonAndLight(page, testInfo);
  await button(page).focus();
  await page.keyboard.down('Space');
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /on/);
  await page.keyboard.up('Space');
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /off/);
  // Holding Space must not pan the canvas or leave the button down.
  await expect(button(page)).toHaveAccessibleName(/up 0/);
});

test('a screen reader click latches the button down, and the next one lets go', async ({
  page,
}, testInfo) => {
  await buttonAndLight(page, testInfo);
  await button(page).dispatchEvent('click', { detail: 0 });
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /on/);
  await expect(page.getByTestId('announcer')).toHaveText(/held down\. Activate it again to let go/);
  await button(page).dispatchEvent('click', { detail: 0 });
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /off/);
});

test('a seven-segment display says which digit it shows', async ({ page }, testInfo) => {
  await page.goto('#/sandbox');
  await press(page.getByRole('button', { name: /New/ }), testInfo);
  await addPart(page, testInfo, 'SWITCH'); // switch-1, A
  await addPart(page, testInfo, 'SEVEN_SEG'); // seven_seg-1
  for (const segment of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
    await connect(page, testInfo, ['switch-1', 'out'], ['seven_seg-1', segment]);
  }
  const display = page.getByRole('img', { name: /^Seven-segment display / });
  await expect(display).toHaveAttribute('aria-label', /blank$/);
  await press(page.getByRole('button', { name: /^Switch A: / }), testInfo);
  await expect(display).toHaveAttribute('aria-label', /shows 8$/);
  await expect(page.getByTestId('announcer')).toContainText('now shows 8');
});

test('a sandbox gate can have 3 or 4 inputs, drawn to match', async ({ page }, testInfo) => {
  await page.goto('#/sandbox');
  await press(page.getByRole('button', { name: /New/ }), testInfo);
  await addPart(page, testInfo, 'AND'); // and-1
  await addPart(page, testInfo, 'SWITCH'); // switch-1, A
  const gate = page.getByTestId('part-and-1');
  await expect(gate).toHaveCSS('height', '80px');

  await press(gate, testInfo);
  const count = page.getByTestId('gate-inputs');
  await count.selectOption('3');
  await expect(gate).toHaveCSS('height', '120px');
  await expect(gate.locator('svg.gate-svg')).toHaveAttribute('height', '120');
  await connect(page, testInfo, ['switch-1', 'out'], ['and-1', 'in2']);
  await expect(page.locator('.react-flow__edge')).toHaveCount(1);

  // Back to 2 inputs: the third pin goes, and so does its wire (and the student is told).
  await press(gate, testInfo);
  await count.selectOption('2');
  await expect(page.getByTestId('pin-and-1-in2')).toHaveCount(0);
  await expect(page.locator('.react-flow__edge')).toHaveCount(0);
  await expect(page.getByTestId('announcer')).toContainText(
    'AND gate now has 2 inputs. 1 wire was taken off',
  );

  // Undo brings both back.
  await press(page.getByRole('button', { name: /Undo/ }), testInfo);
  await expect(gate).toHaveCSS('height', '120px');
  await expect(page.locator('.react-flow__edge')).toHaveCount(1);
});

test('lesson steps keep 2-input gates', async ({ page }, testInfo) => {
  await seedProgress(page, ['not-and/what-is-a-gate', 'not-and/build-not', 'not-and/meet-and']);
  await page.goto('#/lesson/not-and/4'); // Build it: AND
  await addPart(page, testInfo, 'AND'); // and-1
  await press(page.getByTestId('part-and-1'), testInfo);
  await expect(page.getByTestId('label-input')).toBeVisible();
  await expect(page.getByTestId('gate-inputs')).toHaveCount(0);
});
