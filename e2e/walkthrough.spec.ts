/**
 * Walkthroughs: a step-by-step explanation, paced by the student, offered after a failed
 * check or a missed prediction.
 */
import { expect, test } from '@playwright/test';
import { addPart, connect, light, press, seedProgress } from './helpers';

test('a failed check offers the walkthrough, which steps through the rows', async ({
  page,
}, testInfo) => {
  await seedProgress(page, [
    'not-and/challenge',
    'or-xor/meet-or',
    'or-xor/build-or',
    'or-xor/exclusive-or',
  ]);
  await page.goto('#/lesson/or-xor/4');
  await addPart(page, testInfo, 'OR'); // or-1, the wrong gate for XOR
  await connect(page, testInfo, ['A', 'out'], ['or-1', 'in0']);
  await connect(page, testInfo, ['B', 'out'], ['or-1', 'in1']);
  await connect(page, testInfo, ['or-1', 'out'], ['Y', 'in']);
  for (const row of [1, 2, 3]) await press(page.getByTestId(`tt-row-${row}`), testInfo);
  await press(page.getByTestId('check-button'), testInfo);
  await press(page.getByTestId('walkthrough-offer').getByRole('link'), testInfo);

  await expect(page).toHaveURL(/#\/lesson\/or-xor\/walkthrough\/4$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('OR or XOR?');
  await expect(page.getByTestId('frame-count')).toHaveText('Frame 1 of 5');
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /Light Y: off/);
  await press(page.getByTestId('frame-next'), testInfo); // only B on: XOR gives 1
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /Light Y: on/);

  // On to "both on": XOR gives 0 (where OR would give 1).
  for (let i = 0; i < 2; i++) await press(page.getByTestId('frame-next'), testInfo);
  await expect(page.getByTestId('frame-count')).toHaveText('Frame 4 of 5');
  await expect(page.getByTestId('frame-caption')).toContainText('Both on.');
  await expect(light(page, 'Y')).toHaveAttribute('aria-label', /Light Y: off/);
  await expect(page.getByTestId('announcer')).toContainText('Frame 4 of 5. Both on.');

  await press(page.getByRole('button', { name: '← Back' }), testInfo);
  await expect(page.getByTestId('frame-count')).toHaveText('Frame 3 of 5');

  for (let i = 0; i < 2; i++) await press(page.getByTestId('frame-next'), testInfo);
  await expect(page.getByTestId('walkthrough-done')).toHaveText('Back to step 4 →');
  // The last frame: Next stays in place (marked unavailable), so keyboard focus isn't lost.
  await expect(page.getByTestId('frame-next')).toHaveAttribute('aria-disabled', 'true');
  if (!testInfo.project.use.hasTouch) await expect(page.getByTestId('frame-next')).toBeFocused();
  await press(page.getByTestId('walkthrough-done'), testInfo);
  await expect(page).toHaveURL(/#\/lesson\/or-xor\/4$/);
});

test('explain steps offer the walkthrough too, from the step that teaches its idea', async ({
  page,
}) => {
  // Lesson 2's walkthrough explains AND, so the NOT steps before "meet-and" don't offer it.
  await seedProgress(page, ['not-and/what-is-a-gate', 'not-and/build-not']);
  await page.goto('#/lesson/not-and/1');
  await expect(page.getByTestId('continue')).toBeVisible();
  await expect(page.getByTestId('walkthrough-offer')).toHaveCount(0);
  await page.goto('#/lesson/not-and/3');
  await expect(page.getByTestId('walkthrough-offer')).toContainText(
    'Watch how it works – How AND decides',
  );
});

test('the walkthrough goes back to the step it was opened from, even a finished one', async ({
  page,
}, testInfo) => {
  await seedProgress(page, [
    'not-and/challenge',
    'or-xor/meet-or',
    'or-xor/build-or',
    'or-xor/exclusive-or',
    'or-xor/build-xor',
  ]);
  await page.goto('#/lesson/or-xor/4'); // back on a finished step, trying something else
  for (const row of [1, 2, 3]) await press(page.getByTestId(`tt-row-${row}`), testInfo);
  await press(page.getByTestId('check-button'), testInfo); // nothing built: a failed check
  await press(page.getByTestId('walkthrough-offer').getByRole('link'), testInfo);
  await expect(page.getByTestId('walkthrough-back')).toHaveText('← Back to step 4');
  await press(page.getByTestId('walkthrough-back'), testInfo);
  await expect(page).toHaveURL(/#\/lesson\/or-xor\/4$/);
});

test('a missed prediction offers the walkthrough; a right one does not', async ({
  page,
}, testInfo) => {
  await seedProgress(page, [
    'not-and/challenge',
    'or-xor/exactly-one',
    'circuit-to-table/count-the-rows',
    'circuit-to-table/predict-two',
    'circuit-to-table/find-the-row',
  ]);
  const predict = async (step: string, bits: number[]) => {
    for (const [row, bit] of bits.entries()) {
      await press(page.getByTestId(`predict-${step}-r${row}-o0-${bit}`), testInfo);
    }
    await press(page.getByTestId('check-predictions'), testInfo);
  };

  // A guided step: Y = (NOT A) AND B is 0, 1, 0, 0. Get one row wrong.
  await page.goto('#/lesson/circuit-to-table/2');
  await expect(page.getByTestId('walkthrough-offer')).toHaveCount(0);
  await predict('predict-two', [0, 1, 1, 0]);
  await expect(page.getByTestId('walkthrough-offer')).toContainText(
    'Watch how it works – Working out a truth table',
  );
  await press(page.getByTestId('walkthrough-offer').getByRole('link'), testInfo);
  await expect(page.getByTestId('walkthrough-back')).toHaveText('← Back to step 2');

  // The challenge: a miss offers it beside "Try another circuit" …
  await page.goto('#/lesson/circuit-to-table/4');
  await predict('challenge', [1, 0, 1, 0, 1, 0, 1, 0]); // (A OR B) AND NOT C: row 0 wrong
  await expect(page.getByTestId('try-another')).toBeVisible();
  await expect(page.getByTestId('walkthrough-offer')).toBeVisible();
  // … and the next circuit, all right, needs no explaining.
  await press(page.getByTestId('try-another'), testInfo);
  await predict('challenge', [1, 0, 1, 0, 1, 0, 1, 1]); // (A AND B) OR NOT C
  await expect(page.getByTestId('predict-message')).toHaveText('All 8 rows right!');
  await expect(page.getByTestId('walkthrough-offer')).toHaveCount(0);
});

test("a practice step about another idea doesn't offer the walkthrough", async ({
  page,
}, testInfo) => {
  // Units 1 and Lesson 5 done, so Lesson 6 (and its practice steps) are open.
  await seedProgress(page, [
    'not-and/challenge',
    'or-xor/exactly-one',
    'circuit-to-table/challenge',
    ...['not-both', 'build-not-both', 'nand-not', 'nand-and-or', 'neither'].map(
      (s) => `nand-nor/${s}`,
    ),
  ]);
  const predict = async (step: string, x: number[], y: number[]) => {
    for (const [o, bits] of [x, y].entries()) {
      for (const [row, bit] of bits.entries()) {
        await press(page.getByTestId(`predict-${step}-r${row}-o${o}-${bit}`), testInfo);
      }
    }
    await press(page.getByTestId('check-predictions'), testInfo);
  };

  // "AND or XNOR?": Lesson 6's walkthrough is about "if … then", so a miss doesn't offer it.
  await page.goto('#/lesson/xnor-if-then/practice/both-off');
  await predict('practice-both-off', [0, 0, 0, 1], [0, 0, 0, 1]); // Y wrong with both off
  await expect(page.getByTestId('predict-message')).toBeVisible();
  await expect(page.getByTestId('walkthrough-offer')).toHaveCount(0);

  // 'AND or "if A then B"?' is about the walkthrough's idea, so a miss offers it.
  await page.goto('#/lesson/xnor-if-then/practice/false-if');
  await predict('practice-false-if', [0, 0, 0, 1], [0, 0, 0, 1]); // Y wrong with A off
  await expect(page.getByTestId('walkthrough-offer')).toContainText(
    'When is "if A then B" broken?',
  );
});
