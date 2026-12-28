// Draws the two pictures other sites and devices show for LogicLearn, from the logo in
// public/favicon.svg:
//
//   public/apple-touch-icon.png   the icon an iPad uses for "Add to Home Screen"
//   public/social-card.png        the preview shown when someone shares the link
//
// They are ordinary files in the repository; run this again only when the logo or the
// wording changes. It draws them with the browser the end-to-end tests already use.
//
//   node scripts/site-images.mjs
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const logo = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
// The logo's own colours, so the card matches it.
const SLATE = '#1e293b';
const YELLOW = '#facc15';

const page = (body, style) => `<!doctype html><html><head><style>
  html, body { margin: 0; height: 100%; }
  body { background: ${SLATE}; color: white; font-family: system-ui, sans-serif; ${style} }
</style></head><body>${body}</body></html>`;

const images = [
  {
    file: 'apple-touch-icon.png',
    size: { width: 180, height: 180 },
    // iPads round the corners themselves, so the icon fills the square.
    html: page(
      logo.replace('<svg ', '<svg width="180" height="180" ').replace('rx="14"', 'rx="0"'),
      '',
    ),
  },
  {
    file: 'social-card.png',
    size: { width: 1200, height: 630 },
    html: page(
      `${logo.replace('<svg ', '<svg width="220" height="220" ')}
       <div>
         <div style="font-size: 96px; font-weight: 700; letter-spacing: -2px">LogicLearn</div>
         <div style="font-size: 44px; margin-top: 12px; color: ${YELLOW}">
           Build the logic inside computers.
         </div>
         <div style="font-size: 30px; margin-top: 28px; opacity: 0.85">
           Free lessons on logic gates, in your browser.
         </div>
       </div>`,
      'display: flex; align-items: center; gap: 56px; padding: 0 80px; box-sizing: border-box;',
    ),
  },
];

const browser = await chromium.launch();
for (const { file, size, html } of images) {
  const tab = await browser.newPage({ viewport: size });
  await tab.setContent(html);
  await tab.screenshot({ path: new URL(`../public/${file}`, import.meta.url).pathname });
  console.log(`Wrote public/${file} (${size.width}×${size.height})`);
}
await browser.close();
