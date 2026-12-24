// Checks one app in every frame it will be played in, on the built site, and takes a picture of
// each: three phones at the app's own address (two of them as tall as a phone is with the browser’s
// bars on screen), a laptop, itch.io's 960 x 640 player and CrazyGames'
// 16:9 frames (800 x 450 and 1280 x 720, in portal mode). The players come from those doors, so a
// game ships only when it passes all of them (STRATEGY.md, "What we know" 5, 14).
//
//   npm install --no-save puppeteer-core
//   npm run build && npx vite preview --port 4173      (in another shell)
//   (--2d for a game drawn on a 2D canvas, such as Fuzz Cut and One More Dog; leave it out for WebGL)
//   (an app in another language is <app-name>/<lang>; several go in one run, with a comma between
//   them: fuzz-cut,fuzz-cut/ja. Never start two runs at once: the starved pages play too slowly)
//   node scripts/frames.mjs <app-name> <out-dir> [--stage ".omd-canvas"] [--needs "#field"] [--play scripts/acts/<app>.mjs] [--only phone,phone-small] [--hash "#…"] [--dark] [--2d] [--min 0.6] [--base http://localhost:4173]
//
// For each frame it reports, and fails (exit code 1) when:
//   - the stage (--stage, a CSS selector; default: the first canvas) is not wholly on the first
//     screen, or its short side is under --min (0.6) of the frame's short side;
//   - what the player needs to start (--needs, a CSS selector, may match several) is not on the
//     first screen;
//   - with --play, a round played to its end leaves the result or the button to go on off the
//     screen: --play names an act in scripts/acts/ that plays one round, and says which elements
//     (its `result`) a player must see then without scrolling. It also saves a picture of that
//     moment (<app>-<frame>-result.jpg);
//   - the page scrolls sideways;
//   - the page throws an error;
//   - in portal mode, a visible link leads anywhere but the About page (CrazyGames forbids
//     cross-promotion: no links to other games or to a playable web version).
// It also lists the events the page sent to a stand-in counter, so you can see what a visit counts.
// The itch.io and CrazyGames frames load the app in an iframe on another origin, as they do.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const [names, out] = args;
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
if (!names || !out || out.startsWith('--')) {
  console.error('Usage: node scripts/frames.mjs <app-name> <out-dir> [--stage <selector>] [--needs <selector>] [--play scripts/acts/<app>.mjs] [--only <frames>] [--hash "#…"] [--dark] [--2d] [--base <url>]');
  process.exit(2);
}
const base = opt('base', 'http://localhost:4173');
const stage = opt('stage', 'canvas');
const needs = opt('needs', '');
const hash = opt('hash', '');
const dark = args.includes('--dark');
// A 2D canvas crawls when Chrome emulates a graphics card (20 strokes in Fuzz Cut took 46 seconds on
// 2026-12-24, so its clock ran out); without one it runs at 60 frames a second. WebGL needs the emulation.
const gl = args.includes('--2d') ? ['--disable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
// The stage's short side, as a share of the frame's short side, below which a game feels like a page.
const minSide = Number(opt('min', '0.6'));
// One round, played: { default: async ({ frame, page, sleep }) => string[] of problems, result: selector }.
const act = opt('play', '') ? await import(pathToFileURL(path.resolve(opt('play', ''))).href) : null;
const only = opt('only', '') ? opt('only', '').split(',') : null;
fs.mkdirSync(out, { recursive: true });

const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
if (!chrome) {
  console.error('No Chrome found.');
  process.exit(1);
}

// Framed pages load the app from [::1] inside a page on localhost: two origins, as on a portal.
// (vite preview listens on localhost, which is ::1 on the runner; --other changes it.)
const other = opt('other', base.replace('localhost', '[::1]'));
const framesOf = (app) => {
  const own = `${base}/${app}/`;
  const ownFramed = `${other}/${app}/`;
  const portal = `${ownFramed}?portal=crazygames&ref=crazygames`;
  return [
    { name: 'phone', w: 390, h: 760, url: own, touch: true },
    { name: 'phone-bars', w: 390, h: 664, url: own, touch: true },
    { name: 'phone-small', w: 360, h: 640, url: own, touch: true },
    { name: 'laptop', w: 1366, h: 650, url: own },
    { name: 'itchio', w: 960, h: 640, url: ownFramed, framed: true },
    { name: 'crazygames-small', w: 800, h: 450, url: portal, framed: true, portal: true },
    { name: 'crazygames', w: 1280, h: 720, url: portal, framed: true, portal: true },
  ].map((f) => ({ ...f, app }));
};

let failed = 0;

async function check(f) {
  const { app } = f;
  // A browser of its own: a tab in the background draws no frames. WebGL is drawn in software.
  const browser = await puppeteer.launch({
    executablePath: chrome,
    args: ['--no-sandbox', '--hide-scrollbars', ...gl],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: f.w, height: f.h, deviceScaleFactor: f.touch ? 2 : 1, hasTouch: !!f.touch, isMobile: !!f.touch });
  if (dark) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (url.includes('gc.zgo.at/count.js')) {
      // A stand-in counter that only remembers what the page would have sent.
      req.respond({ contentType: 'text/javascript', body: 'window.goatcounter=Object.assign(window.goatcounter||{},{count:function(v){(window.__sent=window.__sent||[]).push(v.path)}});' });
    } else if (url.startsWith(base) || url.startsWith(other)) req.continue();
    else req.abort();
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text()) && errors.push(m.text()));

  let frame = page.mainFrame();
  if (f.framed) {
    // Another origin around the app, the way a portal frames it.
    await page.goto(`${base}/robots.txt`);
    await page.setContent(`<!doctype html><body style="margin:0;background:#222"><iframe src="${f.url}${hash}" style="border:0;width:${f.w}px;height:${f.h}px;display:block" allow="autoplay; fullscreen"></iframe></body>`, { waitUntil: 'networkidle0' });
    frame = page.frames().find((x) => x.url().startsWith(other));
  } else {
    await page.goto(f.url + hash, { waitUntil: 'networkidle0' });
  }
  await new Promise((r) => setTimeout(r, 700));

  const report = await frame.evaluate(
    (sel, isPortal, appPath, needed) => {
      const el = document.querySelector(sel);
      const r = el?.getBoundingClientRect();
      const visible = (a) => {
        const b = a.getBoundingClientRect();
        const s = getComputedStyle(a);
        return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !a.closest('[hidden], .sr-only');
      };
      const links = [...document.querySelectorAll('a[href]')].filter(visible).map((a) => a.href);
      const promo = isPortal ? links.filter((href) => !/\/about\/(#|$)/.test(new URL(href).pathname + new URL(href).hash) && !href.startsWith(location.href.split('#')[0] + '#')) : [];
      return {
        stage: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), area: Math.round(r.width * r.height) } : null,
        viewport: { w: innerWidth, h: innerHeight },
        needs: needed ? [...document.querySelectorAll(needed)].map((x) => x.getBoundingClientRect()).map((b) => ({ top: Math.round(b.top), bottom: Math.round(b.bottom) })) : null,
        sideways: document.documentElement.scrollWidth > innerWidth + 1,
        promo,
        portal: document.documentElement.hasAttribute('data-portal'),
        sent: window.__sent ?? [],
        app: appPath,
      };
    },
    stage,
    !!f.portal,
    `/${app}/`,
    needs,
  );

  const problems = [];
  const s = report.stage;
  if (!s) problems.push(`no element matches ${stage}`);
  else {
    if (s.top < 0 || s.left < 0 || s.bottom > report.viewport.h + 1 || s.right > report.viewport.w + 1) problems.push(`stage not wholly on the first screen (${JSON.stringify(s)})`);
    const side = Math.min(s.right - s.left, s.bottom - s.top);
    const room = Math.min(report.viewport.w, report.viewport.h);
    if (side < minSide * room) problems.push(`stage is small: its short side is ${Math.round((100 * side) / room)}% of the frame’s`);
  }
  if (report.needs) {
    if (!report.needs.length) problems.push(`no element matches ${needs}`);
    for (const n of report.needs) if (n.top < 0 || n.bottom > report.viewport.h || n.bottom <= n.top) problems.push(`${needs} is not on the first screen (${n.top} to ${n.bottom} of ${report.viewport.h})`);
  }
  if (report.sideways) problems.push('the page scrolls sideways');
  if (f.portal && !report.portal) problems.push('portal mode is not on');
  if (report.promo.length) problems.push(`links out of the game in portal mode: ${report.promo.join(', ')}`);
  for (const e of errors) problems.push(`page error: ${e}`);

  await page.screenshot({ path: path.join(out, `${app.replaceAll('/', '-')}-${f.name}${dark ? '-dark' : ''}.jpg`), type: 'jpeg', quality: 85 });
  if (act) {
    problems.push(...(await act.default({ frame, page, sleep: (ms) => new Promise((r) => setTimeout(r, ms)) })));
    const seen = await frame.evaluate((sel) => {
      return sel.split(',').map((x) => {
        const el = document.querySelector(x.trim());
        const b = el?.getBoundingClientRect();
        return { sel: x.trim(), found: !!el, top: Math.round(b?.top ?? 0), bottom: Math.round(b?.bottom ?? 0), h: innerHeight };
      });
    }, act.result);
    for (const e of seen) {
      if (!e.found) problems.push(`after a round, nothing matches ${e.sel}`);
      else if (e.top < 0 || e.bottom > e.h + 1) problems.push(`after a round, ${e.sel} is not on the screen (${e.top} to ${e.bottom} of ${e.h})`);
    }
    for (const e of errors) if (!problems.includes(`page error: ${e}`)) problems.push(`page error: ${e}`);
    await page.screenshot({ path: path.join(out, `${app.replaceAll('/', '-')}-${f.name}-result${dark ? '-dark' : ''}.jpg`), type: 'jpeg', quality: 85 });
  }
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${apps.length > 1 ? `${app} ` : ''}${f.name} ${f.w}x${f.h}${problems.length ? '\n     ' + problems.join('\n     ') : ''}${report.sent.length ? `\n     sent: ${report.sent.join(', ')}` : ''}`);
  if (problems.length) failed++;
  await browser.close();
}

// Three at a time: quick, without starving the ones that draw WebGL in software.
const apps = names.split(',');
const queue = apps.flatMap(framesOf).filter((f) => !only || only.includes(f.name));
await Promise.all([1, 2, 3].map(async () => {
  for (let f = queue.shift(); f; f = queue.shift()) await check(f);
}));
process.exit(failed ? 1 : 0);
