// Does the live site still count its visitors? Opens pages in headless Chrome and reports what
// GoatCounter's count.js tries to send, while refusing every request to the counting address
// before it leaves, so the check itself is never counted as a visit (MISSION.md rule 1).
//
//   cd app && npm install --no-save puppeteer-core
//   node scripts/count-check.mjs https://idangibauto.github.io/ https://idangibauto.github.io/one-more-dog/
//
// A healthy page prints one "would send" address with its own path (p=%2Fone-more-dog).
// The one error each page logs, net::ERR_FAILED, is the refused request. What this can't see
// is GoatCounter's own side: whether a count that arrives is stored.
import puppeteer from 'puppeteer-core';

const pages = process.argv.slice(2);
if (!pages.length) {
  console.error('usage: node scripts/count-check.mjs <url> [<url>…]');
  process.exit(2);
}

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
for (const url of pages) {
  const page = await browser.newPage();
  // count.js skips browsers that say they are automated, as this one does: answer as a person's browser would.
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  await page.setRequestInterception(true);
  const sent = [];
  let script = false;
  page.on('request', (req) => {
    const u = req.url();
    if (/goatcounter\.com\/count/.test(u)) {
      sent.push(u);
      req.abort();
      return;
    }
    if (/gc\.zgo\.at\/count\.js/.test(u)) script = true;
    req.continue();
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));
  const ok = script && sent.length > 0;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${url}\n     count.js loaded: ${script}\n     would send: ${sent.map((s) => s.replace(/&rnd=.*/, '')).join('\n                 ') || 'nothing'}${errors.length ? '\n     page errors: ' + errors.slice(0, 3).join(' | ') : ''}`);
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
