/**
 * Things about the site as a whole, rather than one screen: the files that ship next to
 * the app.
 */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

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
  const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as {
    dependencies: Record<string, string>;
  };
  for (const [name, version] of Object.entries(dependencies)) {
    expect(text).toContain(`\n${name} ${version} (`);
  }
});
