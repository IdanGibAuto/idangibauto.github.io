// Made You a Latte: the screens no act stops on, as pictures to look at, on the built site
// (npx vite preview): the note's screen, the same with the field in use (the cup becomes a
// medallion, as when a phone's keyboard is open), a friend's sip in the dark theme, the calm
// start (reduced motion), and whether the demo waits while the player looks away.
//
//   node scripts/latte-looks.mjs <out-dir>
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { cupOf, hold, pourAndPull, seen } from './acts/made-you-a-latte.mjs';

const out = process.argv[2] ?? '/tmp/latte-looks';
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const base = 'http://localhost:4173/made-you-a-latte/';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars', '--disable-gpu'] });
const errors = [];

async function open(w, h, { dark = false, calm = false, hash = '' } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' },
    { name: 'prefers-reduced-motion', value: calm ? 'reduce' : 'no-preference' },
  ]);
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setRequestInterception(true);
  page.on('request', (req) => (req.url().startsWith('http://localhost') ? req.continue() : req.abort()));
  await page.goto(base + hash, { waitUntil: 'networkidle0' });
  await sleep(600);
  return page;
}
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 85 });
const report = {};

// 1. The note's screen, and the same with the field in use.
{
  const page = await open(390, 664);
  await pourAndPull({ frame: page.mainFrame(), page, sleep });
  await shot(page, '1-poured');
  await page.evaluate(() => document.querySelector('.myl-serve').click());
  await sleep(900);
  await shot(page, '2-note');
  await page.focus('#myl-note');
  await sleep(500);
  report['typing: field, Send on the screen'] = [await seen(page.mainFrame(), '#myl-note'), await seen(page.mainFrame(), '.myl-send')];
  await shot(page, '3-typing');
  await page.close();
}
// 2. A friend's sip, dark, on a small phone.
{
  const code = fs.existsSync('/tmp/latte-cup.txt') ? fs.readFileSync('/tmp/latte-cup.txt', 'utf8') : '';
  const page = await open(360, 640, { dark: true, hash: `#${code}` });
  await sleep(3400);
  await shot(page, '4-friend-dark');
  const at = await cupOf(page.mainFrame());
  await page.mouse.move(...at(0.1, 0.1));
  await page.mouse.down();
  await sleep(700);
  await shot(page, '5-sip-dark');
  await page.mouse.up();
  await sleep(300);
  await hold(page, at(0.1, 0.1), 2600, sleep);
  await sleep(2600);
  await shot(page, '6-note-dark');
  await page.close();
}
// 3. The calm start, and the dark start.
{
  const page = await open(390, 664, { calm: true });
  await shot(page, '7-calm');
  await page.close();
  const dark = await open(390, 664, { dark: true });
  await sleep(4300);
  await shot(dark, '8-dark');
  // 4. Looking away: the demo waits, and comes back.
  const sum = () => dark.evaluate(() => {
    const c = document.querySelector('.myl-canvas');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 997) s += d[i];
    return s;
  });
  await dark.evaluate(() => window.dispatchEvent(new Event('blur')));
  await sleep(150);
  const a = await sum();
  await sleep(1500);
  const b = await sum();
  await dark.evaluate(() => window.dispatchEvent(new Event('focus')));
  await sleep(1500);
  const c = await sum();
  report['away: the picture stands still'] = a === b;
  report['back: the picture moves again'] = b !== c;
  await dark.close();
}
report.errors = errors;
console.log(JSON.stringify(report, null, 1));
await browser.close();
