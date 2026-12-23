/**
 * Things about the site as a whole, rather than one screen: the files that ship next to
 * the app, and what a student sees when the app can't start.
 */
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test('the home page links to the licenses of everything the site ships', async ({
  page,
  request,
}) => {
  await page.goto('./');
  const link = page.getByRole('link', { name: 'Open-source licenses' });
  await expect(link).toBeVisible();
  const response = await request.get((await link.getAttribute('href')) ?? '');
  expect(response.ok()).toBe(true);
  const text = await response.text();

  // LogicLearn's own license, and the font's.
  expect(text).toContain('Copyright (c) 2026 nat-160');
  expect(text).toContain('SIL OPEN FONT LICENSE');
  // Every package the site is built from is named, with its version.
  const { dependencies, version } = JSON.parse(readFileSync('package.json', 'utf8')) as {
    dependencies: Record<string, string>;
    version: string;
  };
  for (const [name, packageVersion] of Object.entries(dependencies)) {
    expect(text).toContain(`\n${name} ${packageVersion} (`);
  }
  // The file and the foot of the home page both say which version of LogicLearn this is.
  expect(text).toContain(`LogicLearn ${version}\n`);
  await expect(page.getByTestId('app-version')).toHaveText(`Version ${version}`);
});

test.describe("when the app can't start", () => {
  const APP_SCRIPT = '**/assets/index-*.js';
  const message = (page: Page) => page.locator('#boot-message');

  test('a normal start never shows the message', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Build the logic/);
    await expect(message(page)).toHaveCount(0);
  });

  test('a blocked script gives a message with a way to try again', async ({ page }) => {
    // What a school web filter that blocks the script looks like to the page.
    await page.route(APP_SCRIPT, (route) => route.abort());
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("LogicLearn couldn't start");
    await expect(message(page)).toBeFocused(); // so a screen reader reads it
    await expect(message(page)).toContainText('from 2023 or later');

    // It is a readable page in its own right, in the student's theme.
    const scan = await new AxeBuilder({ page }).analyze();
    expect(
      scan.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    await page.unroute(APP_SCRIPT);
    await page.getByRole('button', { name: 'Reload this page' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Build the logic/);
    await expect(message(page)).toHaveCount(0);
  });

  test("a browser that can't run the script gets the message too", async ({ page }) => {
    // A browser that is too old stops with an error somewhere in the app's script.
    await page.route(APP_SCRIPT, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: 'new.target.tooNew ??= 1;' }),
    );
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("LogicLearn couldn't start");
  });

  test('a slow start says so after a while, then gives way to the app', async ({ page }) => {
    await page.clock.install();
    let letThrough = () => {};
    const held = new Promise<void>((resolve) => (letThrough = resolve));
    await page.route(APP_SCRIPT, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('./', { waitUntil: 'commit' });
    await expect(message(page)).toBeHidden();

    await page.clock.fastForward(8000);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'LogicLearn is taking a while to start',
    );

    letThrough();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Build the logic/);
    await expect(message(page)).toHaveCount(0);
  });
});

test.describe('an address without the "#"', () => {
  // GitHub Pages answers any address that isn't a file with 404.html. This stands in for
  // GitHub Pages: the two sites answer at their own addresses, 404.html everywhere else.
  const SITE = 'https://nat-160.github.io';
  const notFound = readFileSync('public/404.html', 'utf8');

  async function fakeGitHubPages(page: Page) {
    await page.route(`${SITE}/**`, (route) => {
      const { pathname } = new URL(route.request().url());
      const isSite = pathname === '/LogicLearn/' || pathname === '/LogicLearn/dev/';
      return route.fulfill(
        isSite
          ? { contentType: 'text/html', body: '<h1>the app</h1>' }
          : { status: 404, contentType: 'text/html', body: notFound },
      );
    });
  }

  for (const [typed, meant] of [
    ['/LogicLearn/teacher', '/LogicLearn/#/teacher'],
    ['/LogicLearn/lesson/not-and/2', '/LogicLearn/#/lesson/not-and/2'],
    ['/LogicLearn/dev/lessons', '/LogicLearn/dev/#/lessons'],
  ]) {
    test(`${typed} opens ${meant}`, async ({ page }) => {
      await fakeGitHubPages(page);
      await page.goto(SITE + typed);
      await expect(page).toHaveURL(SITE + meant);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('the app');
    });
  }

  test('an address outside the site stays on "Page not found", with a link', async ({ page }) => {
    await fakeGitHubPages(page);
    // Nothing is published at this address, so there is no app to hand over to.
    await page.goto(`${SITE}/OtherProject/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.getByRole('link', { name: 'Go to LogicLearn' })).toHaveAttribute(
      'href',
      '/OtherProject/',
    );
  });
});

test('the live site may be listed by search engines, and has a link preview', async ({ page }) => {
  await page.goto('./');
  // The test version says "noindex" instead (.env.dev-branch).
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toMatch(/^https:\/\/.+\/social-card\.png$/);
  // The picture itself is in the site.
  const response = await page.request.get('social-card.png');
  expect(response.headers()['content-type']).toBe('image/png');
});
