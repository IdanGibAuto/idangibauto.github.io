// Pictures of looks.html, the design run's drawing board (2026-12-29).
//   node briefs/made-you-a-latte/looks-shots.mjs <out-dir> <name>=<WxH>?<query> ...
// for example  node briefs/made-you-a-latte/looks-shots.mjs /tmp/looks start=390x664?look=a&screen=start
// Add "@1" after the size for a picture at the page's own pixels (thumbnails), default is 2x.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../app/package.json'));
const puppeteer = require('puppeteer-core');
const [out, ...jobs] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
for (const job of jobs) {
  const m = /^([\w-]+)=(\d+)x(\d+)(?:@(\d))?\?(.*)$/.exec(job);
  if (!m) { console.error('skipped: ' + job); continue; }
  const [, name, w, h, scale, query] = m;
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(name + ': ' + e));
  await page.setViewport({ width: +w, height: +h, deviceScaleFactor: +(scale || 2), hasTouch: +w < 700, isMobile: +w < 700 });
  await page.goto(pathToFileURL(path.join(here, 'looks.html')).href + '?' + query);
  await page.waitForFunction('document.title === "ready"', { timeout: 60000 });
  const quality = +(new URLSearchParams(query).get('q') || 80);
  await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality });
  const count = new URLSearchParams(query).get('count');
  if (count) console.log(name, JSON.stringify(await page.evaluate((k, s) => window.__count(k, s), new URLSearchParams(query).get('cup'), +(new URLSearchParams(query).get('seed') || 1))));
  await page.close();
  console.log(name + '.jpg ' + Math.round(fs.statSync(path.join(out, name + '.jpg')).size / 1000) + ' KB');
}
await browser.close();
