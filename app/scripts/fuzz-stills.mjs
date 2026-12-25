// Fuzz Cut's screenshots for a portal: real play, no menus, at the exact sizes Y8 takes
// (760×570 and 1280×720; docs.y8.com, "Media", read 2026-12-25). With the portal's build served
// (npx vite preview --outDir node_modules/.portal-zip --port 4174):
//
//   node scripts/fuzz-stills.mjs <out-dir>
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { dayOf, shapeOf, targetOf } from '../fuzz-cut/src/chair.ts';
import { along, onPage, outline, press } from './acts/fuzz-cat-clip.mjs';

const out = process.argv[2];
if (!out) throw new Error('Usage: node scripts/fuzz-stills.mjs <out-dir>');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] });

// Each size plays a day of its own: a picture in the middle of a cut, one in the mirror, one of the whole row.
async function play(width, height, day) {
  const page = await (await browser.createBrowserContext()).newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', (r) => (/goatcounter|gc\.zgo\.at/.test(r.url()) ? r.abort() : r.continue()));
  await page.goto(`http://localhost:4174/#${day.toString(36)}`, { waitUntil: 'networkidle0' });
  await sleep(500);
  const save = (what) => page.screenshot({ path: path.join(out, `shot-${what}-${width}x${height}.jpg`), type: 'jpeg', quality: 92 });
  const customers = dayOf(day);
  for (let n = 0; n < 5; n++) {
    const at = await onPage(page);
    const hand = along(outline(targetOf(shapeOf(customers[n].shape))));
    await page.mouse.move(...at(hand(0)));
    await page.mouse.down();
    for (let i = 1; i <= 120; i++) {
      await page.mouse.move(...at(hand(i / 120)));
      if (n === 4 && i === 78) await save('cutting');
      if (i % 3 === 0) await sleep(16);
    }
    await page.mouse.up();
    await sleep(900);
    await press(page, 'Done');
    await sleep(n === 3 ? 620 : 250);
    if (n === 3) await save('mirror');
    await press(page, n < 4 ? 'Next customer' : 'See your day');
    await sleep(250);
  }
  await sleep(900);
  await save('day');
  await page.close();
}

await Promise.all([play(760, 570, 1), play(1280, 720, 12 * 5 + 4)]);
await browser.close();
