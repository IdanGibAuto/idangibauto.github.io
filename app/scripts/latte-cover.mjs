// Made You a Latte's pictures: screenshots of its real page on the built site (npx vite preview):
// the link preview (public/og/made-you-a-latte.jpg, 1200 × 630), and covers and stills for
// its pages elsewhere. The page is opened calm (a still tulip under the ghost finger) on a
// day whose cup is the flat white, with the Sound pill hidden, and only the stage is kept.
//
//   node scripts/latte-cover.mjs <out.jpg> [WIDTHxHEIGHT of the picture, default 1200x630] [#code of a cup, to show it as a friend sees it] [dark] [plain: no heading]
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const out = process.argv[2] ?? 'public/og/made-you-a-latte.jpg';
const [w, h] = (process.argv[3] ?? '1200x630').split('x').map(Number);
const rest = process.argv.slice(4);
const hash = rest.find((a) => a.startsWith('#')) ?? '';
const dark = rest.includes('dark');
const plain = rest.includes('plain');
// The stage is 100svh − 12.5rem high below 720 px wide: lay the page out at half the picture's size.
const cssW = Math.min(700, w / 2);
const scale = w / cssW;
const cssH = Math.round(h / scale);

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: cssW, height: cssH + 200, deviceScaleFactor: scale });
await page.emulateMediaFeatures([
  { name: 'prefers-reduced-motion', value: 'reduce' },
  { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' },
]);
await page.setRequestInterception(true);
page.on('request', (req) => (req.url().startsWith('http://localhost') ? req.continue() : req.abort()));
await page.evaluateOnNewDocument(() => {
  // A Monday: the flat white.
  const monday = Date.UTC(2027, 0, 4, 12);
  Date.now = () => monday;
});
await page.goto(`http://localhost:4173/made-you-a-latte/${hash}`, { waitUntil: 'networkidle0' });
await page.addStyleTag({ content: `.myl-sound{display:none!important}.myl-stage::after{display:none!important}${plain ? '.myl-title,.myl-pill{display:none!important}' : ''}` });
await new Promise((r) => setTimeout(r, 900));
const stage = await page.$('.myl-stage');
await stage.screenshot({ path: out, type: 'jpeg', quality: 88 });
await browser.close();
console.log(`${out} ${Math.round(fs.statSync(out).size / 1000)} KB`);
