// Plays Made You a Latte's whole loop on its real page with a scripted finger, the way two
// people would: a clumsy maker pours twice a thumb apart and pulls through, serves, picks a
// note and copies the link; then a friend, in a browser of their own, opens that link, watches
// the cup poured, sips twice, reads the note and presses Pour one back.
// Saves a picture of every step, says whether each step's way on was on the screen, counts
// the cup ("one someone would send"), lists the events a stand-in counter got, and measures
// a frame's cost with the processor slowed four times.
//
//   cd app && npm install --no-save puppeteer-core
//   npx vite --port 5173 --strictPort        (in the background)
//   node scripts/latte-lab.mjs <out-dir> [WIDTHxHEIGHT] [seed 1..5] [dark|light] [stand-in]
//
// Until the app is in the store it plays /made-you-a-latte/lab.html (the dev server's
// workbench); pass --page /made-you-a-latte/ once index.html exists.
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const out = process.argv[2] ?? '/tmp/latte';
const size = (process.argv[3] ?? '390x664').split('x').map(Number);
const seed = Number(process.argv[4] ?? 1);
const dark = process.argv[5] === 'dark';
const kind = process.argv[6] && !process.argv[6].startsWith('--') ? process.argv[6] : 'clumsy2';
const flag = (name) => process.argv.indexOf(`--${name}`);
const path = flag('page') > 0 ? process.argv[flag('page') + 1] : '/made-you-a-latte/lab.html';
const base = `http://localhost:5173${path}`;
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const touch = size[0] < 700;

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars'] });
const errors = [];

async function open(context, url) {
  const page = await context.newPage();
  await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: touch ? 2 : 1, hasTouch: touch, isMobile: touch });
  if (dark) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // A stand-in counter that only remembers what the page would have sent, and a clipboard that always works.
  await page.evaluateOnNewDocument(() => {
    window.__events = [];
    window.goatcounter = { count: (v) => window.__events.push(v.path) };
    window.__frames = [];
    let last = 0;
    const tick = (now) => {
      if (last) window.__frames.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.myl-canvas', { timeout: 20000 });
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => void (window.__copied = t) }, configurable: true });
    try {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    } catch {
      // No share sheet here anyway.
    }
  });
  return page;
}

// Where a point of the cup (unit square, the coffee a circle of 0.45 round the middle) is on the page: view.ts's own sums.
const at = (page) =>
  page.evaluate(() => {
    const b = document.querySelector('.myl-canvas').getBoundingClientRect();
    const R = Math.max(40, Math.min(b.width * 0.3, b.height * 0.318, 230));
    return { cx: b.left + b.width / 2, cy: b.top + b.height * 0.52, R };
  });
const px = (g, p) => [g.cx + ((p[0] - 0.5) / 0.45) * g.R, g.cy + ((p[1] - 0.5) / 0.45) * g.R];

async function down(page, x, y) {
  if (touch) await page.touchscreen.touchStart(x, y);
  else {
    await page.mouse.move(x, y);
    await page.mouse.down();
  }
}
async function move(page, x, y) {
  if (touch) await page.touchscreen.touchMove(x, y);
  else await page.mouse.move(x, y);
}
async function up(page) {
  if (touch) await page.touchscreen.touchEnd();
  else await page.mouse.up();
}

async function hand(page, gestures) {
  for (const g of gestures) {
    const geo = await at(page);
    if (g.t === 'hold') {
      const [x, y] = px(geo, [g.x, g.y]);
      await down(page, x, y);
      await sleep(g.ms);
      await up(page);
      await sleep(260);
    } else {
      const pts = [];
      for (let i = 1; i < g.path.length; i++) for (let k = 0; k < 3; k++) pts.push([g.path[i - 1][0] + ((g.path[i][0] - g.path[i - 1][0]) * k) / 3, g.path[i - 1][1] + ((g.path[i][1] - g.path[i - 1][1]) * k) / 3]);
      pts.push(g.path[g.path.length - 1]);
      const [x0, y0] = px(geo, pts[0]);
      await down(page, x0, y0);
      await sleep(40);
      for (const p of pts) {
        const [x, y] = px(geo, p);
        await move(page, x, y);
        await sleep(18);
      }
      await up(page);
      await sleep(260);
    }
  }
}

// The stand-in's gestures, with how long each hold lasts to pour its radius (latte.ts's own radiusAt, turned round).
const gesturesOf = (page, kind, seed) =>
  page.evaluate(
    (kind, seed) => {
      const L = window.__latte;
      return L.standIn(kind, seed).map((g) => {
        if (g.t !== 'hold') return g;
        let lo = 0;
        let hi = L.POUR_SECONDS;
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2;
          if (L.radiusAt(mid) < g.r) lo = mid;
          else hi = mid;
        }
        return { ...g, ms: Math.round(hi * 1000) };
      });
    },
    kind,
    seed,
  );

const onScreen = (page, selector) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector);
    if (!el) return `${selector}: not there`;
    const b = el.getBoundingClientRect();
    return b.top >= 0 && b.bottom <= innerHeight ? 'on the screen' : `OFF THE SCREEN (${Math.round(b.top)} to ${Math.round(b.bottom)} of ${innerHeight})`;
  }, selector);
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
const report = {};

// ── the maker ──
const A = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
const maker = await open(A, base);
await sleep(2500);
await shot(maker, '01-start-pouring');
await sleep(2300);
await shot(maker, '02-start-tulip');
const gestures = await gesturesOf(maker, kind, seed);
await hand(maker, gestures.filter((g) => g.t === 'hold'));
await shot(maker, '03-poured');
report['Serve it, after the pours'] = await onScreen(maker, '.myl-serve');
await hand(maker, gestures.filter((g) => g.t !== 'hold'));
await shot(maker, '04-pulled');
await maker.click('.myl-serve');
await sleep(800);
await shot(maker, '05-note');
report['the note field'] = await onScreen(maker, '#myl-note');
report['Send the cup'] = await onScreen(maker, '.myl-send');
await maker.evaluate(() => [...document.querySelectorAll('.myl-chips button')][1].click());
await maker.evaluate(() => [...document.querySelectorAll('.myl-row-quiet button')][0].click());
await sleep(350);
await shot(maker, '06-sliding-off');
await sleep(1200);
await shot(maker, '07-sent');
report['Pour another'] = await onScreen(maker, '.myl-panel .btn-primary');
const copied = await maker.evaluate(() => window.__copied ?? '');
const code = copied.split('#')[1] ?? '';
report.link = `${copied.length} characters copied; the cup's part is ${code.length}`;
report.cup = await maker.evaluate((code) => {
  const L = window.__latte;
  const cup = L.decodeCup(code);
  if (!cup) return 'THE LINK DOES NOT READ';
  const c = L.countCup(L.play(cup.moves));
  return `${cup.moves.length} moves, note "${cup.note}" · whole ${c.whole.toFixed(2)} even ${c.even.toFixed(2)} cut ${c.cut.toFixed(2)} fill ${c.fill.toFixed(2)} → ${c.send ? 'a cup someone would send' : 'NOT one to send'}`;
}, code);
report['the maker’s events'] = (await maker.evaluate(() => window.__events)).join(', ');

// The maker opens their own link: not greeted as the friend.
await maker.goto('about:blank');
await maker.goto(`${base}#${code}`, { waitUntil: 'networkidle0' });
await sleep(900);
await shot(maker, '08-own-link');
report['the maker’s own link says'] = await maker.evaluate(() => document.querySelector('.myl-panel .myl-line')?.textContent ?? '');

// ── the friend, in a browser of their own ──
const B = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
const friend = await open(B, `${base}#${code}`);
await sleep(1100);
await shot(friend, '09-friend-being-poured');
await sleep(3400);
await shot(friend, '10-friend-poured');
report['the friend’s first line'] = await friend.evaluate(() => `${document.querySelector('.myl-pill')?.textContent} / ${document.querySelector('.myl-panel .myl-line')?.textContent}`);
let geo = await at(friend);
const t0 = Date.now();
await down(friend, ...px(geo, [0.5, 0.56]));
await sleep(700);
await shot(friend, '11-friend-sipping');
await sleep(600);
await up(friend);
await sleep(300);
await shot(friend, '12-friend-one-sip');
await down(friend, ...px(geo, [0.6, 0.64]));
await sleep(1250);
await up(friend);
await sleep(180);
await shot(friend, '13-friend-note-coming');
await sleep(1500);
await shot(friend, '14-friend-note');
report['seconds from the first sip to the note'] = ((Date.now() - t0 - 1500) / 1000).toFixed(1);
report['Pour one back'] = await onScreen(friend, '.myl-back');
await friend.click('.myl-back');
await sleep(500);
geo = await at(friend);
await hand(friend, (await gesturesOf(friend, 'heart', 1)).map((g) => g));
await shot(friend, '15-friend-pours-back');
await friend.click('.myl-serve');
await sleep(700);
await friend.evaluate(() => [...document.querySelectorAll('.myl-row-quiet button')][0].click());
await sleep(300);
report['the friend’s events'] = (await friend.evaluate(() => window.__events)).join(', ');

// ── a frame's cost with the processor slowed four times ──
const C = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
const slow = await open(C, base);
const cdp = await slow.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await sleep(800);
const frames = async (label, fn) => {
  await slow.evaluate(() => (window.__frames.length = 0));
  await fn();
  const f = (await slow.evaluate(() => window.__frames.slice())).sort((a, b) => a - b);
  const mid = f[Math.floor(f.length / 2)] ?? 0;
  const p95 = f[Math.floor(f.length * 0.95)] ?? 0;
  report[`frames, 4× slower processor, ${label}`] = `median ${mid.toFixed(1)} ms (${(1000 / mid).toFixed(0)} a second), 95th ${p95.toFixed(1)} ms, worst ${(f[f.length - 1] ?? 0).toFixed(1)} ms, over ${f.length} frames`;
};
const five = await gesturesOf(slow, 'tulip5', 1);
await frames('the demo', () => sleep(4000));
await frames('five pours', () => hand(slow, five.filter((g) => g.t === 'hold')));
await frames('the pull through five pours', () => hand(slow, five.filter((g) => g.t !== 'hold')));
await shot(slow, '16-five-pours');

report.errors = errors.length ? errors.join(' | ') : 'none';
for (const [k, v] of Object.entries(report)) console.log(`${k}: ${v}`);
await browser.close();
