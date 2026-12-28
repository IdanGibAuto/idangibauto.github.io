import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/home/runner/work/idangibauto.github.io/idangibauto.github.io/app/package.json');
const puppeteer = require('puppeteer-core');
const URL = 'http://localhost:5181/';
const OUT = '/tmp/proto-latte/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
async function open(q = '') {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 664, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL + q); await sleep(300);
  return { browser, page, errors };
}
const shot = (page, name) => page.screenshot({ path: OUT + name, type: 'jpeg', quality: 72 });
async function hold(page, x, y, ms) { await page.mouse.move(x, y); await page.mouse.down(); await sleep(ms); await page.mouse.up(); await sleep(120); }
async function drag(page, pts, ms) { await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const [x, y] of pts.slice(1)) { await page.mouse.move(x, y); await sleep(ms / pts.length); } await page.mouse.up(); await sleep(120); }

const players = {
  async random(page, g, r) {
    for (let i = 0; i < 6; i++) {
      const pt = () => [20 + r() * 350, 70 + r() * 470];
      if (r() < 0.5) { const [x, y] = pt(); await hold(page, x, y, 200 + r() * 1000); }
      else { const a = pt(), b = pt(), pts = []; for (let k = 0; k <= 12; k++) pts.push([a[0] + (b[0] - a[0]) * k / 12, a[1] + (b[1] - a[1]) * k / 12]); await drag(page, pts, 300 + r() * 500); }
    }
  },
  async hinted(page, g, r) {
    const off = () => (r() * 2 - 1);
    const hx = g.cx + off() * 0.15 * g.R, hy = g.cy + off() * 0.15 * g.R;
    await hold(page, hx, hy, 500 + r() * 1000);
    const x0 = g.cx + off() * 0.12 * g.R, x1 = g.cx + off() * 0.12 * g.R, ph = r() * 6, pts = [];
    for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([x0 + (x1 - x0) * u + Math.sin(u * 7 + ph) * 0.05 * g.R + off() * 2, g.cy - 0.7 * g.R + u * 1.45 * g.R]); }
    await drag(page, pts, 800);
  },
  async good(page, g, r, seed) {
    if (seed % 2 === 0) { // a clean heart
      await hold(page, g.cx, g.cy - 0.05 * g.R, 1100);
      const pts = []; for (let k = 0; k <= 16; k++) pts.push([g.cx, g.cy - 0.75 * g.R + k / 16 * 1.5 * g.R]);
      await drag(page, pts, 700);
    } else { // a tulip: three stacked pours, each pushing the one before, then one pull through
      await hold(page, g.cx, g.cy - 0.1 * g.R, 1000);
      await hold(page, g.cx, g.cy + 0.12 * g.R, 800);
      await hold(page, g.cx, g.cy + 0.3 * g.R, 600);
      const pts = []; for (let k = 0; k <= 16; k++) pts.push([g.cx, g.cy + 0.75 * g.R - k / 16 * 1.5 * g.R]);
      await drag(page, pts, 700);
    }
  },
};

async function run(kind) {
  const { browser, page, errors } = await open();
  const rows = [];
  for (let seed = 1; seed <= 5; seed++) {
    await page.reload(); await sleep(250);
    const g = await page.evaluate(() => window.__proto.geom);
    const r = rng(seed * 7919 + kind.length);
    const t0 = Date.now();
    await players[kind](page, g, r, seed);
    await sleep(150);
    const made = Date.now() - t0;
    if (seed === 1) await shot(page, kind + '.jpg');
    if (seed === 2) await shot(page, kind + '-2.jpg');
    const like = await page.evaluate(() => window.__proto.heartLikeness());
    const info = await page.evaluate(() => ({ blobs: window.__proto.blobs, points: window.__proto.points, moves: window.__proto.moves.length, perf: window.__proto.perfNow() }));
    await page.click('#serve'); await sleep(150);
    for (let i = 0; i < 3; i++) await hold(page, g.cx + (r() - .5) * 100, g.cy + (r() - .5) * 100, 750);
    await sleep(100);
    const state = await page.evaluate(() => window.__proto.state);
    const total = Date.now() - t0;
    if (seed === 1) await shot(page, kind + '-note.jpg');
    rows.push({ seed, like, madeS: +(made / 1000).toFixed(1), noteS: +(total / 1000).toFixed(1), state, ...info, errors: errors.length });
  }
  await browser.close();
  return rows;
}

async function demoShots() {
  const { browser, page } = await open('?nowords');
  const base = await page.evaluate(() => ({ baseline: window.__proto.baseline(), bench: window.__proto.bench() }));
  await page.reload(); await sleep(1300); await shot(page, 'demo-a.jpg');
  await sleep(1350); await shot(page, 'demo-b.jpg');
  await sleep(700); await shot(page, 'demo-c.jpg');
  await browser.close();
  return base;
}

const [base, random, hinted, good] = await Promise.all([demoShots(), run('random'), run('hinted'), run('good')]);
const out = { base, random, hinted, good };
fs.writeFileSync(OUT + 'results.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(base));
for (const k of ['random', 'hinted', 'good']) { console.log(k); for (const row of out[k]) console.log(' ', JSON.stringify(row)); }
