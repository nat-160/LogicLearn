/**
 * Regression tests for defects found by an independent review of the UI.
 */
import { expect, test, type Page } from '@playwright/test';
import { addPart, connect, light, press, seedProgress, switchButton } from './helpers';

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

  test('between 860px and 940px wide, a build step stacks instead of cutting off the table', async ({
    page,
  }) => {
    await seedProgress(page, ['not-and/what-is-a-gate', 'not-and/build-not', 'not-and/meet-and']);
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('#/lesson/not-and/4');
    const side = await page.locator('.editor-side').boundingBox();
    expect(side!.x + side!.width).toBeLessThanOrEqual(900);
    // From 940px there is room for everything side by side.
    await page.setViewportSize({ width: 940, height: 800 });
    const main = await page.locator('.editor-main').boundingBox();
    const wide = await page.locator('.editor-side').boundingBox();
    expect(wide!.x).toBeGreaterThanOrEqual(main!.x + main!.width - 1);
    expect(wide!.x + wide!.width).toBeLessThanOrEqual(940);
  });

  test('on a touch screen, a vertical swipe scrolls the parts list and a sideways drag adds a part', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(!test.info().project.use.hasTouch, 'touch only');
    test.skip(browserName !== 'chromium', 'swipes can only be sent through Chromium');
    await page.goto('#/sandbox');
    const palette = page.locator('.palette');
    const cdp = await context.newCDPSession(page);
    // Playwright's touchscreen only taps, so the swipes are sent through Chromium directly.
    const swipe = async (from: { x: number; y: number }, dx: number, dy: number) => {
      const at = (i: number) => [{ x: from.x + (dx * i) / 10, y: from.y + (dy * i) / 10 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
      for (let i = 1; i <= 10; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i) });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    const middle = async (type: string) => {
      const box = (await page.getByTestId(`palette-${type}`).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };

    await swipe(await middle('AND'), 0, -150);
    await expect.poll(() => palette.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
    await expect(nodes(page)).toHaveCount(4);

    await swipe(await middle('OR'), 400, 60);
    await expect(nodes(page)).toHaveCount(5);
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

test.describe('lesson view bug hunt (December 2026)', () => {
  const unit1 = ['not-and/challenge', 'or-xor/exactly-one', 'circuit-to-table/challenge'];
  const lesson4 = unit1
    .slice(0, 2)
    .concat([
      'circuit-to-table/count-the-rows',
      'circuit-to-table/predict-two',
      'circuit-to-table/find-the-row',
    ]);
  const predict = async (page: Page, id: string, bits: number[]) => {
    for (const [row, bit] of bits.entries()) {
      await page.getByTestId(`predict-${id}-r${row}-o0-${bit}`).check();
    }
  };

  test('a project\'s "rule isn\'t finished" note goes once the rule changes', async ({ page }) => {
    await seedProgress(page, [...unit1, 'unit-1-project/brief']);
    await page.goto('#/lesson/unit-1-project/2');
    await page.getByTestId('check-project').click();
    await expect(page.getByTestId('project-message')).toContainText("Your rule isn't finished");
    await page.getByTestId('rule-door-alarm-r2-o0-1').check();
    await expect(page.getByTestId('project-message')).toHaveCount(0);
  });

  test('Start over says what it did', async ({ page }, testInfo) => {
    await seedProgress(page, ['not-and/what-is-a-gate']);
    await page.goto('#/lesson/not-and/2');
    await press(page.getByRole('button', { name: 'Start over' }), testInfo);
    await expect(page.getByTestId('announcer')).toContainText('Back to the starting circuit.');
  });

  test.describe('keyboard (mouse project only)', () => {
    test.skip(({ hasTouch }) => !!hasTouch, 'keyboard focus');

    test('the last hint leaves focus on the hints, not the top of the page', async ({ page }) => {
      await seedProgress(page, ['not-and/what-is-a-gate']);
      await page.goto('#/lesson/not-and/2');
      const hintButton = page.getByTestId('hint-button');
      await expect(hintButton).toHaveText('Show a hint (1 of 5)');
      for (let i = 0; i < 5; i++) await hintButton.press('Enter');
      await expect(hintButton).toHaveCount(0);
      await expect(page.locator('.hints')).toBeFocused();
    });

    test('checking predictions, then another circuit, keeps focus in the panel', async ({
      page,
    }) => {
      await seedProgress(page, lesson4);
      await page.goto('#/lesson/circuit-to-table/4');
      await predict(page, 'challenge', [1, 0, 1, 0, 1, 0, 1, 0]); // the first row is wrong
      await page.getByTestId('check-predictions').press('Enter');
      await expect(page.getByTestId('predict-message')).toBeFocused();
      await expect(page.getByTestId('predict-message')).toContainText('7 of 8 rows right');

      await page.getByTestId('try-another').press('Enter');
      await expect(page.locator('#predict-title')).toBeFocused();
      await expect(page.getByTestId('announcer')).toContainText('Here is another circuit.');
    });

    test('"Check anyway" leaves focus on Check', async ({ page }, testInfo) => {
      await seedProgress(page, [
        'not-and/challenge',
        'or-xor/meet-or',
        'or-xor/build-or',
        'or-xor/exclusive-or',
      ]);
      await page.goto('#/lesson/or-xor/4');
      await addPart(page, testInfo, 'OR'); // or-1
      await connect(page, testInfo, ['A', 'out'], ['or-1', 'in0']);
      await connect(page, testInfo, ['B', 'out'], ['or-1', 'in1']);
      await connect(page, testInfo, ['or-1', 'out'], ['Y', 'in']);
      await page.getByTestId('check-button').press('Enter');
      await page.getByTestId('check-anyway').press('Enter');
      await expect(page.getByTestId('check-result')).toBeVisible();
      await expect(page.getByTestId('check-button')).toBeFocused();
    });

    test('the arrow keys move through the project briefs', async ({ page }) => {
      await seedProgress(page, [...unit1, 'unit-1-project/brief']);
      await page.goto('#/lesson/unit-1-project/2');
      await page.getByTestId('brief-door-alarm').focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByTestId('brief-voting')).toBeChecked();
      await expect(page.getByTestId('brief-voting')).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(page.getByTestId('brief-door-alarm')).toBeChecked();
      await expect(page.getByTestId('brief-door-alarm')).toBeFocused();
    });

    test('leaving the teacher view leaves focus on the page heading', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('logiclearn:teacher', '1'));
      await page.goto('#/teacher');
      await page.getByRole('button', { name: 'Leave teacher view' }).press('Enter');
      await expect(page.getByTestId('teacher-code')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1, name: 'For teachers' })).toBeFocused();
    });

    test('an unlock code leaves focus on the lesson it opened', async ({ context }) => {
      const teacher = await context.newPage();
      await teacher.addInitScript(() => localStorage.setItem('logiclearn:teacher', '1'));
      await teacher.goto('#/teacher');
      const code = (await teacher.getByTestId('unlock-code-for-nand-nor').textContent())!;
      await teacher.close();

      const page = await context.newPage();
      await page.goto('#/lessons');
      const card = page.locator('.lesson-card', { hasText: 'NAND and NOR' });
      await card.getByText('Have a code from your teacher?').click();
      await card.getByTestId('unlock-code-nand-nor').fill(code);
      await card.getByTestId('unlock-code-nand-nor').press('Enter');
      await expect(page.getByRole('link', { name: /NAND and NOR/ })).toBeFocused();
    });
  });
});
