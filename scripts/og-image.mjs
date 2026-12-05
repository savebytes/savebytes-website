/**
 * Draws the share card (public/og.png, 1200x630) and the home-screen icon (public/apple-touch-icon.png, 180x180)
 * with the site's own font and mark. Run after changing the wording or the mark: npm run og
 */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = (f) => path.join(root, 'public', f);
const mark = readFileSync(pub('favicon.svg'), 'utf8').replace(/<metadata>[\s\S]*?<\/metadata>/, '').replace(/ xmlns:c2pa="[^"]*"/, '');
// Inlined: a page set from a string cannot load file:// fonts.
const font = 'data:font/woff2;base64,' + readFileSync(pub('fonts/AtkinsonHyperlegibleNext-latin.woff2')).toString('base64');

const page = (body, w, h) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: A; src: url("${font}") format("woff2"); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
html, body { width: ${w}px; height: ${h}px; overflow: hidden; }
body { font-family: A, sans-serif; color: #111315; background: #fff; -webkit-font-smoothing: antialiased; }
${body.css}</style></head><body>${body.html}</body></html>`;

const card = {
  css: `
  .top { height: 470px; padding: 64px 72px 0; display: flex; flex-direction: column; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 40px; font-weight: 650; letter-spacing: -0.02em; }
  .brand svg { width: 60px; height: 60px; }
  h1 { font-size: 92px; line-height: 1.0; letter-spacing: -0.035em; font-weight: 650; max-width: 13ch; padding-bottom: 44px; }
  .band { height: 160px; background: #111315; color: #b9bfc8; display: flex; align-items: center; justify-content: space-between; padding: 0 72px; font-size: 30px; }
  .band b { color: #fff; font-weight: 600; }`,
  html: `<div class="top"><div class="brand">${mark}SaveBytes</div><h1>We find the slow part of the day.</h1></div>
  <div class="band"><span><b>SaveBytes Health</b> · clinic software from Navi Mumbai</span><span>savebytes.in</span></div>`,
};
const icon = { css: `svg { width: 180px; height: 180px; display: block; }`, html: mark };

const browser = await chromium.launch();
for (const [body, w, h, out] of [[card, 1200, 630, 'og.png'], [icon, 180, 180, 'apple-touch-icon.png']]) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.setContent(page(body, w, h), { waitUntil: 'load' });
  await p.evaluate(async () => { await document.fonts.load('650 40px A'); await document.fonts.ready; });
  await p.screenshot({ path: pub(out) });
  console.log('wrote public/' + out);
}
await browser.close();
