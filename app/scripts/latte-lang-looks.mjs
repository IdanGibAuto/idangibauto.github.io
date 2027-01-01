// Made You a Latte in another language, as pictures to look at, on the built site (npx vite
// preview): the first screen, the note's screen with a typed note, the link it makes (it must stay
// on the language's page), and a friend who opens it on a phone and sips down to the words.
//
//   node scripts/latte-lang-looks.mjs <out-dir> <lang> "<a note to type>" [WxH]
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { cupOf, hold, pourAndPull, seen } from './acts/made-you-a-latte.mjs';

const [out = '/tmp/latte-lang', lang = 'ja', note = 'おつかれさま', size = '390x664'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://localhost:4173/made-you-a-latte/${lang === 'en' ? '' : `${lang}/`}`;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars', '--disable-gpu'] });
const errors = [];
const report = {};

async function open(url) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setRequestInterception(true);
  page.on('request', (req) => (req.url().startsWith('http://localhost') ? req.continue() : req.abort()));
  await page.goto(url, { waitUntil: 'networkidle0' });
  await sleep(700);
  return page;
}
const shot = (page, name) => page.screenshot({ path: `${out}/${lang}-${name}.jpg`, type: 'jpeg', quality: 88 });
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

// The maker, on the language's page.
const maker = await open(base);
report.lang = await maker.evaluate(() => document.documentElement.lang);
report.heading = await maker.evaluate(() => document.querySelector('h1')?.textContent);
report['first screen wider than the phone'] = await wide(maker);
await shot(maker, '1-start');
await pourAndPull({ frame: maker.mainFrame(), page: maker, sleep });
report['serve on the screen'] = await seen(maker.mainFrame(), '.myl-serve');
await shot(maker, '2-poured');
await maker.evaluate(() => document.querySelector('.myl-serve').click());
await sleep(900);
await maker.type('#myl-note', note);
await sleep(300);
report['typing: field, send on the screen'] = [await seen(maker.mainFrame(), '#myl-note'), await seen(maker.mainFrame(), '.myl-send')];
report['note screen wider than the phone'] = await wide(maker);
await shot(maker, '3-note');
await maker.evaluate(() => document.querySelector('.myl-copy')?.click());
await sleep(1700);
const code = await maker.evaluate(() => sessionStorage.getItem('myl.mine'));
report.phase = await maker.evaluate(() => document.querySelector('.myl')?.dataset.phase);
await shot(maker, '4-sent');
await maker.close();

// The friend: the link keeps the page, so it opens in the language it was sent from.
if (code) {
  const link = `${base}#${code}`;
  fs.writeFileSync(`${out}/${lang}-link.txt`, link);
  const friend = await open(link);
  await sleep(5200); // the cup is poured before their eyes
  report['friend: lang'] = await friend.evaluate(() => document.documentElement.lang);
  await shot(friend, '5-friend');
  const at = await cupOf(friend.mainFrame());
  await hold(friend, at(0.1, 0.1), 1500, sleep);
  await hold(friend, at(0.1, 0.1), 1500, sleep);
  await sleep(4200);
  report['friend: phase'] = await friend.evaluate(() => document.querySelector('.myl')?.dataset.phase);
  report['friend: pour one back on the screen'] = await seen(friend.mainFrame(), '.myl-back, .myl-another');
  report['friend: buttons'] = await friend.evaluate(() => [...document.querySelectorAll('.myl button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()));
  await shot(friend, '6-friend-note');
  await friend.close();
} else report.link = 'no link was made';

await browser.close();
report.errors = errors;
console.log(JSON.stringify(report, null, 1));
