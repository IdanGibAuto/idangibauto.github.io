// Plays Fuzz Cut's lab page (fuzz-cut/lab.html, dev server only) with a scripted, slightly
// unsteady hand that cuts a five-pointed star, and saves four pictures: before, halfway,
// just after the cut, and settled. Prints what the mirror said.
//
//   cd app && npm install --no-save puppeteer-core
//   npx vite --port 5173 --strictPort        (in the background)
//   node scripts/fuzz-lab.mjs /tmp/lab [customer 0-4] [WIDTHxHEIGHT] [day seed]
import puppeteer from 'puppeteer-core';

const out = process.argv[2] ?? '/tmp/lab';
const n = process.argv[3] ?? '4';
const size = (process.argv[4] ?? '1100x700').split('x').map(Number);
const day = process.argv[5] ?? '7';

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:5173/fuzz-cut/lab.html?day=${day}&n=${n}`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 600));
await page.screenshot({ path: `${out}-0.png` });
const box = await (await page.$('#chair')).boundingBox();
const at = (a, d) => [box.x + box.width * (0.5 + Math.cos(a) * d), box.y + box.height * (0.5 + Math.sin(a) * d)];
// A freehand star: out to 0.41 at the points, in to 0.24 between them, with a little wobble.
const radius = (a) => {
  const k = ((a + Math.PI / 2) / (2 * Math.PI)) * 5;
  const t = Math.abs((((k % 1) + 1) % 1) - 0.5) * 2;
  return 0.24 + t * 0.17 + Math.sin(a * 7) * 0.012;
};
const steps = 150;
const start = -Math.PI / 2 + 0.3;
let p = at(start, radius(start));
await page.mouse.move(p[0], p[1]);
await page.mouse.down();
for (let s = 1; s <= steps; s++) {
  const a = start + (s / steps) * Math.PI * 2;
  p = at(a, radius(a));
  await page.mouse.move(p[0], p[1]);
  if (s === Math.round(steps * 0.55)) await page.screenshot({ path: `${out}-1.png` });
  await new Promise((r) => setTimeout(r, 12));
}
await new Promise((r) => setTimeout(r, 250));
await page.screenshot({ path: `${out}-2.png` });
await page.mouse.up();
await new Promise((r) => setTimeout(r, 1500));
await page.screenshot({ path: `${out}-3.png` });
console.log(await page.$eval('#percent', (e) => e.textContent), '|', await page.$eval('#words', (e) => e.textContent), errors.length ? '| errors: ' + errors.join(' | ') : '');
await browser.close();
