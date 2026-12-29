// Several pictures side by side in one JPEG, to judge them at a glance.
//   node briefs/made-you-a-latte/sheet.mjs <out.jpg> <tile width> <tile height> <picture> <picture> ...
// A picture may carry a caption: "path/to.jpg=the caption".
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../app/package.json'));
const puppeteer = require('puppeteer-core');
const [out, tw, th, ...pics] = process.argv.slice(2);
const tiles = pics.map((p) => { const [file, cap] = p.split('='); return { src: 'data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64'), cap: cap || '' }; });
const html = `<body style="margin:0;background:#fff;display:flex;gap:8px;padding:8px;font:12px system-ui">${tiles.map((t) => `<div><img src="${t.src}" style="width:${tw}px;height:${th}px;object-fit:cover;display:block;border-radius:6px">${t.cap ? `<div style="padding:4px 0 0;width:${tw}px">${t.cap}</div>` : ''}</div>`).join('')}</body>`;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
const anyCap = tiles.some((t) => t.cap);
await page.setViewport({ width: tiles.length * (+tw + 8) + 8, height: +th + 16 + (anyCap ? 22 : 0), deviceScaleFactor: 1 });
await page.setContent(html);
await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
await browser.close();
console.log(out + ' ' + Math.round(fs.statSync(out).size / 1000) + ' KB');
