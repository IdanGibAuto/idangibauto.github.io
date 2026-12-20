// Plays a whole day of Fuzz Cut on its lab page (fuzz-cut/lab.html, dev server only) with a
// scripted, slightly unsteady hand: for each of the five customers it goes once round the card's
// shape just outside it, presses "Done", and saves a picture of the mirror; then the day's row.
// Prints what each mirror said and the events a stand-in counter would have got.
//
//   cd app && npm install --no-save puppeteer-core
//   npx vite --port 5173 --strictPort        (in the background)
//   node scripts/fuzz-lab.mjs <out-prefix> [WIDTHxHEIGHT] [day seed] [wobble] [dark]
import puppeteer from 'puppeteer-core';

const out = process.argv[2] ?? '/tmp/lab';
const size = (process.argv[3] ?? '1100x700').split('x').map(Number);
const seed = Number(process.argv[4] ?? 20807);
const wobble = Number(process.argv[5] ?? 0.02);
const dark = process.argv[6] === 'dark';
// Where the chair sits in its canvas (view.ts: K, OX, OY).
const K = 0.84;
const OX = (1 - K) / 2;
const OY = 0.03;

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
if (dark) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.evaluateOnNewDocument(() => {
  window.__events = [];
  window.goatcounter = { count: (v) => window.__events.push(v.path) };
});
await page.goto(`http://localhost:5173/fuzz-cut/lab.html#${seed.toString(36)}`, { waitUntil: 'networkidle0' });
await page.waitForSelector('.fc-chair', { timeout: 20000 });
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: `${out}-seat.png` });

for (let n = 0; n < 5; n++) {
  // The outline of this customer's shape, ray by ray from the face, worked out in the page.
  const radii = await page.evaluate(async (n, seed) => {
    const chair = await import('/fuzz-cut/src/chair.ts');
    const c = chair.dayOf(seed)[n];
    const shape = chair.shapeOf(c.shape);
    const out = [];
    for (let s = 0; s < 120; s++) {
      const a = (s / 120) * Math.PI * 2;
      let d = 0.1;
      for (let t = 0.1; t < 0.48; t += 0.004) if (shape.inside(Math.cos(a) * t, -Math.sin(a) * t)) d = t;
      out.push(d + chair.CLIPPERS + 0.006);
    }
    return out;
  }, n, seed);
  const box = await (await page.$('.fc-chair')).boundingBox();
  const at = (a, d) => [box.x + box.width * (OX + K * (0.5 + Math.cos(a) * d)), box.y + box.height * (OY + K * (0.5 + Math.sin(a) * d))];
  let drift = 0;
  const steps = 120;
  let p = at(0, radii[0]);
  await page.mouse.move(p[0], p[1]);
  await page.mouse.down();
  for (let s = 1; s <= steps + 4; s++) {
    const i = s % steps;
    drift = drift * 0.85 + (Math.random() - 0.5) * wobble;
    p = at((i / steps) * Math.PI * 2, radii[i] + drift);
    await page.mouse.move(p[0], p[1], { steps: 2 });
    await new Promise((r) => setTimeout(r, 8));
  }
  await page.mouse.up();
  if (n === 0) await page.screenshot({ path: `${out}-cut.png` });
  await new Promise((r) => setTimeout(r, 500));
  const done = await page.$('.fc-side .btn-outline');
  if (done) await done.click();
  await new Promise((r) => setTimeout(r, 900));
  if (n === 0 || n === 4) await page.screenshot({ path: `${out}-mirror-${n}.png` });
  console.log(n, await page.$eval('.fc-who', (e) => e.textContent).catch(() => '?'), '|', await page.$eval('.fc-mirror', (e) => e.innerText.replace(/\s+/g, ' ')).catch(() => 'no mirror'));
  const next = await page.$('.fc-mirror .btn-primary');
  if (next) await next.click();
  await new Promise((r) => setTimeout(r, 700));
}
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: `${out}-day.png` });
await page.screenshot({ path: `${out}-day.jpg`, type: 'jpeg', quality: 90 });
console.log('day:', await page.$eval('.fc-side', (e) => e.innerText.replace(/\s+/g, ' ')).catch(() => '?'));
console.log('address:', page.url());
console.log('events:', (await page.evaluate(() => window.__events)).join(', '));
if (errors.length) console.log('errors:', errors.join(' | '));
await browser.close();
