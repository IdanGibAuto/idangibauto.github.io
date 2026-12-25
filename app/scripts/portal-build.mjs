// Makes the ZIP a games portal hosts itself, for portals that don't frame our address (Y8: "single-player
// games must be uploaded", and no GitHub Pages; docs.y8.com, read 2026-12-25). It holds one app and
// nothing else: index.html at the root, relative paths, no header, footer or link out, the licences.
// The visits still count: the page sends the same events, with the portal's name as the referrer.
// Then it plays the unpacked ZIP in a frame on another origin, as the portal does, and fails when
// something is wrong.
//
//   npm install --no-save puppeteer-core        (once; uses the installed Chrome)
//   node scripts/portal-build.mjs <app> <portal> [--play scripts/acts/<app>.mjs] [--stage ".fc-chair-wrap"] [--shots <dir>]
//
//   --y8-app-id <id>   adds Y8's own script (its SDK) to the copy, with no login and no ads. Y8 asks for it
//                      (docs.y8.com, developer.y8.com/terms). It is a script of another site and may count
//                      players by itself, so MISSION.md rule 6 makes it Idan's decision: only after his yes.
//                      Compare it with the snippet on the game's "SDK Initialization" tab first.
//
// It writes ../portals/<app>/<app>-<portal>.zip. Pictures of the check go to node_modules/.portal-check/
// (or --shots). Make it again, and upload it again, when the app changes in a way its players should get.
//
// The check, at a portal's usual sizes (4:3, 16:9 and a phone):
//   - every file the page asks for is in the ZIP, and nothing is asked of another site but the counter;
//   - no link leads out of the game;
//   - the stage fits the frame, and one round played to its end shows its result there (--play);
//   - looking away in the middle of a round rests it: Y8 wants a game to pause and go quiet.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const [app, portal] = args;
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
if (!/^[a-z0-9-]+$/.test(app ?? '') || !/^[a-z0-9-]{1,24}$/.test(portal ?? '')) {
  console.error('Usage: node scripts/portal-build.mjs <app> <portal> [--play act.mjs] [--stage css] [--shots dir]');
  process.exit(2);
}

// 1. The whole site with relative paths and PORTAL set, out of the way of the real build.
const built = path.resolve('node_modules/.portal');
const box = path.resolve('node_modules/.portal-zip');
const run = spawnSync('npx', ['vite', 'build', '--base', './', '--outDir', built, '--emptyOutDir', '--logLevel', 'error'], {
  stdio: 'inherit',
  env: { ...process.env, PORTAL: portal },
});
if (run.status !== 0) process.exit(1);

// 2. The app's page, moved to the root, without what only our own address needs.
let html = fs.readFileSync(path.join(built, app, 'index.html'), 'utf8');
// (Comments only in the head: React needs the ones in the body.)
const headEnd = html.indexOf('</head>');
html = (html.slice(0, headEnd).replace(/\s*<!--[^>]*-->/g, '') + html.slice(headEnd))
  .replace(/\s*<link rel="(?:canonical|alternate|icon)"[^>]*>/g, '')
  .replace(/\s*<meta (?:property="og:|name="twitter:)[^>]*>/g, '')
  .replace(/(["'(])\.\.\/assets\//g, '$1./assets/')
  .replace(/src="\/\/gc\.zgo\.at/, 'src="https://gc.zgo.at')
  .replace(/<html /, `<html data-portal="${portal}" data-theme="idangibauto" `)
  .replace(/window\.goatcounter = \{/, `window.goatcounter = { referrer: '${portal}',`);
const y8 = opt('y8-app-id');
if (y8) {
  if (portal !== 'y8' || !/^[\w-]{4,64}$/.test(y8)) throw new Error('--y8-app-id takes the App ID Y8 shows, and only for the portal y8');
  html = html.replace(
    '</head>',
    () => `  <script src="https://cdn.y8.com/minimal-sdk/2-0/y8.min.js" async></script>
    <script>
      function startY8() { window.y8.sdk().init({ appId: ${JSON.stringify(y8)}, autoLogin: false }); }
      window.addEventListener('y8sdk.ready', startY8, { once: true });
      if (window.y8 && window.y8.emitReadyEvent) window.y8.emitReadyEvent();
    </script>
  </head>`,
  );
}
if (!html.includes(`referrer: '${portal}'`)) throw new Error('The page has no window.goatcounter line to name the portal in');

// 3. Only the files this page reaches.
fs.rmSync(box, { recursive: true, force: true });
fs.mkdirSync(path.join(box, 'assets'), { recursive: true });
fs.writeFileSync(path.join(box, 'index.html'), html);
const all = fs.readdirSync(path.join(built, 'assets'), { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name);
const taken = new Set();
const reach = (text) => {
  for (const name of all) {
    if (taken.has(name) || !text.includes(name)) continue;
    taken.add(name);
    fs.copyFileSync(path.join(built, 'assets', name), path.join(box, 'assets', name));
    if (/\.(js|css)$/.test(name)) reach(fs.readFileSync(path.join(built, 'assets', name), 'utf8'));
  }
};
reach(html);
fs.copyFileSync(path.join(built, 'third-party-licenses.txt'), path.join(box, 'third-party-licenses.txt'));

// 4. The ZIP, the same bytes for the same files.
const zip = path.resolve(`../portals/${app}/${app}-${portal}.zip`);
fs.mkdirSync(path.dirname(zip), { recursive: true });
fs.rmSync(zip, { force: true });
const files = ['index.html', 'third-party-licenses.txt', ...[...taken].sort().map((n) => `assets/${n}`)];
for (const f of files) fs.utimesSync(path.join(box, f), 1766620800, 1766620800);
if (spawnSync('zip', ['-X', '-q', '-9', zip, ...files], { cwd: box, stdio: 'inherit' }).status !== 0) process.exit(1);
console.log(`${path.relative(process.cwd(), zip)}: ${files.length} files, ${Math.round(fs.statSync(zip).size / 1024)} KB`);

// 5. Played as the portal plays it: the files on one origin, the frame on another.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain' };
const problems = [];
const game = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/hosted\/build-1\//, '') || 'index.html';
  const file = path.join(box, name);
  if (!req.url.startsWith('/hosted/build-1/') || !file.startsWith(box) || !fs.existsSync(file)) {
    if (!/favicon/.test(req.url)) problems.push(`asked for ${req.url}, which isn't in the ZIP`);
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(name)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
});
await new Promise((r) => game.listen(4181, r));
const outer = http.createServer((req, res) => {
  const [w, h] = (new URL(req.url, 'http://x').searchParams.get('size') ?? '1x1').split('x');
  res.writeHead(200, { 'content-type': 'text/html' }).end(
    `<!doctype html><body style="margin:0;background:#223"><iframe style="border:0;width:${w}px;height:${h}px;display:block" allow="autoplay; fullscreen" src="http://127.0.0.1:4181/hosted/build-1/index.html"></iframe><button id="outside">outside</button>`,
  );
});
await new Promise((r) => outer.listen(4182, r));

const shots = path.resolve(opt('shots', 'node_modules/.portal-check'));
fs.mkdirSync(shots, { recursive: true });
const act = opt('play') ? await import(pathToFileURL(path.resolve(opt('play'))).href) : null;
const stage = opt('stage', 'canvas');
// No site isolation: headless Chrome takes the focus from a frame in another process the moment it gets it,
// so a click outside would prove nothing (tried 2026-12-25).
const flags = ['--no-sandbox', '--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-site-isolation-trials', '--disable-features=IsolateOrigins,site-per-process'];
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: flags });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const check = async (size) => {
  const [w, h] = size.split('x').map(Number);
  // A context each and focus as in a window in front, so the three can play at the same time.
  const page = await (await browser.createBrowserContext()).newPage();
  await (await page.createCDPSession()).send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.setViewport({ width: w, height: h + 40, deviceScaleFactor: 1 });
  const events = [];
  await page.exposeFunction('__counted', (v) => events.push(v));
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (url.startsWith('https://gc.zgo.at/count.js')) {
      // A stand-in for the counter: it says what would be counted and sends nothing.
      req.respond({ contentType: 'text/javascript', body: "window.goatcounter=Object.assign(window.goatcounter||{},{count:function(v){window.__counted(((v||{}).path||window.goatcounter.path)+' from '+window.goatcounter.referrer)}});window.goatcounter.count();" });
    } else if (/^http:\/\/(127\.0\.0\.1|localhost):418[12]\//.test(url) || url.startsWith('data:') || url.startsWith('blob:')) req.continue();
    else if (y8 && url.startsWith('https://cdn.y8.com/')) req.respond({ contentType: 'text/javascript', body: "window.y8={sdk:()=>({init:(o)=>window.__counted('Y8 SDK started, login '+o.autoLogin)})};window.dispatchEvent(new Event('y8sdk.ready'));" });
    else {
      problems.push(`${size}: asked another site for ${url}`);
      req.abort();
    }
  });
  page.on('pageerror', (e) => problems.push(`${size}: ${e.message}`));
  await page.goto(`http://localhost:4182/?size=${size}`, { waitUntil: 'networkidle0' });
  const frame = page.frames().find((f) => f.url().includes('4181'));
  await frame.waitForSelector(stage);
  await sleep(700);
  await page.screenshot({ path: path.join(shots, `${app}-${portal}-${size}.png`) });
  const seen = await frame.evaluate((css) => {
    const r = document.querySelector(css).getBoundingClientRect();
    return {
      fits: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth,
      sideways: document.documentElement.scrollWidth > innerWidth,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => !h.startsWith('#')),
      display: getComputedStyle(document.documentElement).getPropertyValue('--font-display').length > 0,
    };
  }, stage);
  if (!seen.fits) problems.push(`${size}: the stage is not wholly in the frame`);
  if (seen.sideways) problems.push(`${size}: the page scrolls sideways`);
  if (seen.links.length) problems.push(`${size}: links lead out: ${seen.links.join(' ')}`);
  if (act) {
    if (act.away) for (const p of await act.away({ frame, page, sleep, lookAway: () => page.click('#outside'), shot: () => page.screenshot({ path: path.join(shots, `${app}-${portal}-${size}-away.png`) }) })) problems.push(`${size}: ${p}`);
    for (const p of (await act.default({ frame, page, sleep })) ?? []) problems.push(`${size}: ${p}`);
    const off = await frame.evaluate((css) => [...document.querySelectorAll(css)].filter((el) => { const r = el.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight + 1; }).map((el) => el.className), act.result);
    if (off.length) problems.push(`${size}: off the screen at the result: ${off.join(', ')}`);
    await page.screenshot({ path: path.join(shots, `${app}-${portal}-${size}-result.png`) });
  }
  console.log(`${size}: ${events.join(', ') || 'nothing counted'}`);
  if (!events.length) problems.push(`${size}: the visit was not counted`);
  await page.close();
};
await Promise.all(['760x570', '1280x720', '390x600'].map(check));
await browser.close();
game.close();
outer.close();
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}
console.log('ok: plays from the ZIP alone in every frame.');
