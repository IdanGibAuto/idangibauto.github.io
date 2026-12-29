// Counts "a cup someone would send" over the stand-in cups of looks.html, with the
// pull as designed and with the prototype's needle, for the brief's table.
//   node briefs/made-you-a-latte/count-cups.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../app/package.json'));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
for (const [name, query] of [['the pull as designed (grip 0.05, hold 0.62, fade 0.9)', ''], ['the needle of the prototype (grip 0.026, hold 1, no fade)', '&grip=0.026&hold=1&fade=99']]) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 390 });
  await page.goto(pathToFileURL(path.join(here, 'looks.html')).href + '?screen=cup&cup=heart' + query);
  await page.waitForFunction('document.title === "ready"', { timeout: 60000 });
  const t = await page.evaluate(() => window.__table());
  console.log('\n' + name);
  for (const [k, v] of Object.entries(t)) console.log(k.padEnd(9), `whole ${v.whole}  even ${v.even}  cut ${v.cut}  fill ${v.fill}  layers ${v.layers}  ${v.send ? 'SEND' : '-'}`);
  for (const kind of ['clumsy', 'clumsy2', 'random']) console.log(kind + ':', Object.entries(t).filter(([k, v]) => k.replace(/\d$/, '') === kind && v.send).length, 'of 5 would be sent');
  await page.close();
}
await browser.close();
