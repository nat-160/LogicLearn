/** Prediction mode (Lesson 4): fill in the truth table before the circuit shows it. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { light, press, seedProgress } from './helpers';

const lesson4 = ['count-the-rows', 'predict-two', 'find-the-row'];

async function openLesson4(page: Page, step: number, done: string[] = []) {
  await seedProgress(page, [
    'not-and/challenge',
    'or-xor/exactly-one',
    ...done.map((s) => `circuit-to-table/${s}`),
  ]);
  await page.goto(`#/lesson/circuit-to-table/${step}`);
}

/** Choose 0 or 1 for each row of a one-output table. */
async function predict(page: Page, id: string, bits: number[]) {
  for (const [row, bit] of bits.entries()) {
    await page.getByTestId(`predict-${id}-r${row}-o0-${bit}`).check();
  }
}

test('a guided prediction: blanks are pointed out, then the answers appear', async ({ page }) => {
  await openLesson4(page, 2, ['count-the-rows']);
  // The light is hidden until the prediction is checked.
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /hidden until you check/);
  await page.getByTestId('predict-predict-two-r0-o0-0').check();
  await page.getByTestId('check-predictions').click();
  await expect(page.getByTestId('predict-message')).toHaveText('3 rows still need a prediction.');
  await expect(page.getByTestId('predict-predict-two-r1-o0-0')).toBeFocused();

  // Y = (NOT A) AND B is 0, 1, 0, 0. Get one row wrong on purpose.
  await predict(page, 'predict-two', [0, 1, 1, 0]);
  await page.getByTestId('check-predictions').click();
  await expect(page.getByTestId('predict-message')).toHaveText(
    '3 of 4 rows right. The wrong rows are marked.',
  );
  await expect(page.getByTestId('predict-predict-two-row-2')).toContainText('✗ wrong');
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /Light Y: (on|off)/);
  await expect(page.getByTestId('next-step')).toBeVisible(); // a guided step is done
});

test('a prediction challenge needs every row right; after a miss, a new circuit', async ({
  page,
}) => {
  await openLesson4(page, 4, lesson4);
  // Circuit 1: (A OR B) AND NOT C = 0,0,1,0,1,0,1,0. Miss the first row.
  await predict(page, 'challenge', [1, 0, 1, 0, 1, 0, 1, 0]);
  await page.getByTestId('check-predictions').click();
  await expect(page.getByTestId('predict-message')).toContainText('7 of 8 rows right');
  await expect(page.getByTestId('next-step')).toHaveCount(0);

  await page.getByTestId('try-another').click();
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /hidden until you check/);
  // Circuit 2: (A AND B) OR NOT C = 1,0,1,0,1,0,1,1.
  await predict(page, 'challenge', [1, 0, 1, 0, 1, 0, 1, 1]);
  await page.getByTestId('check-predictions').click();
  await expect(page.getByTestId('predict-message')).toHaveText('All 8 rows right!');
  await expect(page.getByTestId('next-step')).toHaveText('Finish lesson ✔');
});

test('a tab left open follows a challenge checked in another tab (no copying answers)', async ({
  page,
  context,
}) => {
  await openLesson4(page, 4, lesson4);
  await predict(page, 'challenge', [0, 0]); // a prediction started in the old tab
  const other = await context.newPage();
  await other.goto('#/lesson/circuit-to-table/4');

  // The newer tab misses the challenge, so it shows the real values …
  await predict(other, 'challenge', [1, 0, 1, 0, 1, 0, 1, 0]);
  await other.getByTestId('check-predictions').click();
  await expect(other.getByTestId('try-another')).toBeVisible();
  // … and the old tab catches up: no "Check my predictions" for the circuit just shown.
  await expect(page.getByTestId('check-predictions')).toHaveCount(0);
  await expect(page.getByTestId('try-another')).toBeVisible();

  // Moving on in one tab moves the other tab on too, to the same new circuit.
  await other.getByTestId('try-another').click();
  await expect(page.getByTestId('check-predictions')).toBeVisible();
  await expect(page.getByTestId('predict-challenge-count')).toHaveText(/0 of 8 rows filled in/);
  // Typing in the old tab doesn't undo the newer tab's progress.
  await predict(page, 'challenge', [1]);
  await other.reload();
  await expect(other.getByTestId('check-predictions')).toBeVisible();
});

test('predictions typed in one tab show in another, so neither saves over them', async ({
  page,
  context,
}) => {
  await openLesson4(page, 2, ['count-the-rows']);
  const other = await context.newPage();
  await other.goto('#/lesson/circuit-to-table/2');
  await predict(page, 'predict-two', [0, 1, 0]); // three rows in the first tab …
  await expect(other.getByTestId('predict-predict-two-r2-o0-0')).toBeChecked(); // … show here
  await other.getByTestId('predict-predict-two-r3-o0-1').check(); // and this tab adds one
  await page.reload();
  await expect(page.getByTestId('predict-predict-two-count')).toHaveText('4 of 4 rows filled in');
});

test('a prediction in progress survives a reload', async ({ page }) => {
  await openLesson4(page, 2, ['count-the-rows']);
  await predict(page, 'predict-two', [0, 1]);
  await page.reload();
  await expect(page.getByTestId('predict-predict-two-r1-o0-1')).toBeChecked();
  await expect(page.getByTestId('predict-predict-two-count')).toHaveText('2 of 4 rows filled in');
});

test('predictions can be made with the keyboard', async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, 'keyboard flow');
  await openLesson4(page, 2, ['count-the-rows']);
  const first = page.getByTestId('predict-predict-two-r0-o0-0');
  await first.focus();
  await page.keyboard.press('Space'); // choose 0
  await expect(first).toBeChecked();
  await page.keyboard.press('ArrowRight'); // move to 1 in the same cell
  await expect(page.getByTestId('predict-predict-two-r0-o0-1')).toBeChecked();
});

test('a prediction can be tapped (or clicked) in', async ({ page }, testInfo) => {
  await openLesson4(page, 2, ['count-the-rows']);
  // Tap the "1" choice in row 0 (the visible label, as a finger would).
  await press(
    page.getByTestId('predict-predict-two-row-0').locator('.predict-choice', { hasText: '1' }),
    testInfo,
  );
  await expect(page.getByTestId('predict-predict-two-r0-o0-1')).toBeChecked();
  await expect(page.getByTestId('predict-predict-two-count')).toHaveText(/1 of 4 rows filled in/);
});

test.describe('a prediction made before the circuit was rewired', () => {
  const key = 'logiclearn:predict:circuit-to-table/predict-two';

  /** Start a prediction, then pretend a lesson update rewired the circuit since. */
  async function startThenRewire(page: Page) {
    await openLesson4(page, 2, ['count-the-rows']);
    await page.getByTestId('predict-predict-two-r0-o0-0').check();
    await expect
      .poll(() => page.evaluate((k) => localStorage.getItem(k), key))
      .toContain('"cells":[[0]');
    await page.evaluate((k) => {
      const saved = JSON.parse(localStorage.getItem(k)!);
      localStorage.setItem(k, JSON.stringify({ ...saved, wiring: 'an older circuit' }));
    }, key);
    await page.reload();
  }

  test('is kept, with a note that opens by tap or click', async ({ page }, testInfo) => {
    await startThenRewire(page);
    const note = page.getByTestId('prediction-changed');
    await expect(note.locator('summary')).toHaveText('⚠ Circuit changed');
    await expect(page.getByTestId('predict-predict-two-r0-o0-0')).toBeChecked();
    await expect(note.getByText(/Your answers are kept/)).toBeHidden();
    await press(note.locator('summary'), testInfo);
    await expect(note.getByText(/Your answers are kept/)).toBeVisible();

    // Checking compares with the circuit as it is now, so the note is done with.
    await predict(page, 'predict-two', [0, 1, 0, 0]);
    await page.getByTestId('check-predictions').click();
    await expect(page.getByTestId('predict-message')).toHaveText('All 4 rows right!');
    await expect(note).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId('predict-predict-two-row-1')).toContainText('✓');
    await expect(note).toHaveCount(0);
  });

  test('the note has no serious accessibility problems in any theme', async ({ page }) => {
    test.skip(!!test.info().project.use.hasTouch, 'one run is enough');
    await startThenRewire(page);
    for (const prefs of [
      { contrast: 'standard', colorScheme: 'light' },
      { contrast: 'standard', colorScheme: 'dark' },
      { contrast: 'high', colorScheme: 'light' },
      { contrast: 'high', colorScheme: 'dark' },
    ]) {
      await page.evaluate(
        (p) => localStorage.setItem('logiclearn:prefs:v1', JSON.stringify(p)),
        prefs,
      );
      await page.reload();
      await page.getByTestId('prediction-changed').locator('summary').click();
      const results = await new AxeBuilder({ page })
        .include('[data-testid="prediction-changed"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const serious = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(serious.map((v) => `${prefs.colorScheme}/${prefs.contrast}: ${v.id}`)).toEqual([]);
    }
  });
});
