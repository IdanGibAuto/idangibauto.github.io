// Plays One More Dog with a scripted pointer and takes pictures along the way: how the page is
// checked before it ships (a phone, itch.io's 960 x 640 player, light and dark), and how its
// link preview is made. A stand-in for a hand, not a player: it runs behind the sheep farthest
// from the fold.
//
//   npm install --no-save puppeteer-core
//   npm run build && npx vite preview --port 4173      (in another shell)
//   node scripts/omd-play.mjs <out-dir> [--size 390x760] [--rounds 2] [--dark] [--touch] [--hash "#…"] [--name phone]
//
//   --follow run.json   the pointer follows a run worked out beforehand ({ follow: [[x, y], …] }, a
//                       place every tenth of a second, in field units) instead of the sweep.
//   --shots 8000,14000  when to take the pictures of a round, in ms (default 14000).
//   --clip x,y,w,h      only this part of the page in the pictures.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const out = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const flag = (name) => args.includes(`--${name}`);
const [w, h] = opt('size', '390x760').split('x').map(Number);
const rounds = Number(opt('rounds', '2'));
const name = opt('name', `${w}x${h}`);
// With --follow and no --hash, the page opens on the pack the run was worked out against (its "hash").
const hash = opt('hash', '') || (opt('follow', '') ? '#' + (JSON.parse(fs.readFileSync(opt('follow', ''), 'utf8')).hash ?? '') : '');
const base = opt('url', 'http://localhost:4173/one-more-dog/');
const follow = opt('follow', '') ? JSON.parse(fs.readFileSync(opt('follow', ''), 'utf8')).follow : null;
const shotsAt = opt('shots', '14000').split(',').map(Number);
const clip = opt('clip', '') ? opt('clip', '').split(',').map(Number) : null;
if (!out) {
  console.error('Usage: node scripts/omd-play.mjs <out-dir> [--size 390x760] [--rounds 2] [--dark] [--touch] [--hash "#…"] [--name phone]');
  process.exit(2);
}
fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: w, height: h, deviceScaleFactor: flag('touch') ? 2 : 1, hasTouch: flag('touch'), isMobile: flag('touch') });
if (flag('dark')) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
await page.setRequestInterception(true);
const events = [];
page.on('request', (req) => {
  const url = req.url();
  if (url.includes('gc.zgo.at/count.js')) {
    // A stand-in counter that only remembers what the page would have sent.
    req.respond({ contentType: 'text/javascript', body: 'window.goatcounter=Object.assign(window.goatcounter||{},{count:function(v){(window.__sent=window.__sent||[]).push(v.path)}});' });
  } else if (url.includes('goatcounter.com')) req.abort();
  else req.continue();
});
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));

await page.goto(base + hash, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 600));
const shot = (label) =>
  page.screenshot({
    path: path.join(out, `${name}-${label}.${flag('jpg') ? 'jpg' : 'png'}`),
    ...(flag('jpg') ? { type: 'jpeg', quality: 88 } : {}),
    ...(clip ? { clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } } : {}),
  });
await shot('0-ready');

for (let r = 1; r <= rounds; r++) {
  // Where the canvas is, and the fold, in page pixels.
  const box = await page.$eval('.omd-canvas', (c) => {
    c.scrollIntoView({ block: 'nearest' });
    const b = c.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height };
  });
  const at = (fx, fy) => [box.x + (fx / 1000) * box.w, box.y + (fy / 1000) * box.h];
  // A sweep a person might do: come up one side behind the sheep and push toward the fold, each
  // round on another side.
  const side = [1, -1, 0.45, -0.5, 0.8, -0.9][(r - 1) % 6];
  const lift = [0, 0, -120, 90, 40, -60][(r - 1) % 6];
  const legs = [
    [500 + side * 380, 930],
    [500 + side * 430, 600],
    [500 + side * 300, 760],
    [500 + side * 120, 880],
    [500 + side * 60, 640],
    [500 + side * 330, 420],
    [500 + side * 200, 540],
    [500 + side * 40, 470],
    [500 + side * 150, 330],
    [500, 300],
  ];
  const [sx, sy] = at(500, 950);
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  const t0 = Date.now();
  let leg = 0;
  const pending = [...shotsAt];
  while (Date.now() - t0 < 31500) {
    const k = Math.min(legs.length - 1, Math.floor(((Date.now() - t0) / 30000) * legs.length));
    if (k !== leg) leg = k;
    const [fx, fy] = legs[leg];
    const wob = Math.sin((Date.now() - t0) / 300) * 60;
    const now = Date.now() - t0;
    // Following a run: aim at the place it reaches two tenths of a second from now.
    const ahead = follow ? follow[Math.min(follow.length - 1, Math.floor(now / 100) + 2)] : null;
    const [px, py] = ahead ? at(ahead[0], ahead[1]) : at(fx + wob, fy + lift);
    await page.mouse.move(px, py);
    if (pending.length && now > pending[0]) {
      const ms = pending.shift();
      await shot(shotsAt.length > 1 ? `${r}-running-${ms}` : `${r}-running`);
    }
    await new Promise((res) => setTimeout(res, 40));
  }
  await page.mouse.up();
  await new Promise((res) => setTimeout(res, 500));
  await shot(`${r}-over`);
  const text = await page.$eval('.omd-panel', (p) => p.innerText.replace(/\n+/g, ' | '));
  console.log(`round ${r}:`, text.slice(0, 160));
  if (r < rounds) {
    const clicked = await page.evaluate(() => {
      const b = [...document.querySelectorAll('.omd-panel button')].find((x) => /Add one more dog/.test(x.textContent));
      b?.click();
      return !!b;
    });
    if (!clicked) break;
    await new Promise((res) => setTimeout(res, 300));
  }
}
console.log('events:', JSON.stringify(await page.evaluate(() => window.__sent ?? [])));
console.log('hash length:', await page.evaluate(() => location.hash.length));
const fits = await page.evaluate(() => {
  const f = document.querySelector('.omd-field').getBoundingClientRect();
  return { top: Math.round(f.top + scrollY), bottom: Math.round(f.bottom + scrollY), width: Math.round(f.width), viewport: innerHeight, scrollWidth: document.documentElement.scrollWidth };
});
console.log('field:', JSON.stringify(fits));
if (flag('print-hash')) console.log('HASH', await page.evaluate(() => location.hash));
await browser.close();
