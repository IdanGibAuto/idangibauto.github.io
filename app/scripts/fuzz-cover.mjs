// Draws Fuzz Cut's link preview (public/og/fuzz-cut.jpg, 1200×630): three customers on the shop's
// wall, one still fuzzy, one losing its coat, one cut into a star. It uses the game's own drawing
// code (chair.ts, view.ts) from the dev server and cuts with real pointer events, so the picture is
// what a player sees. Listings that fetch a page's picture show this one.
//
//   cd app && npm install --no-save puppeteer-core
//   npx vite --port 5173 --strictPort        (in the background)
//   node scripts/fuzz-cover.mjs <out.jpg>
import puppeteer from 'puppeteer-core';

const out = process.argv[2] ?? 'public/og/fuzz-cut.jpg';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.goto('http://localhost:5173/robots.txt');

await page.evaluate(async () => {
  const chair = await import('/fuzz-cut/src/chair.ts');
  const view = await import('/fuzz-cut/src/view.ts');
  await import('/src/ui/theme.css');
  document.body.innerHTML = '';
  document.body.style.cssText = `margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:
    linear-gradient(to bottom, transparent 0 87%, #d9c7a7 87% 100%),
    repeating-linear-gradient(90deg, #f6e9d3 0 40px, #f1dfc2 40px 80px)`;

  // Left to right: before, during, after. "to" is how far round the hand goes (1 is the whole way).
  const customers = [
    { x: 188, size: 520, seed: 4, coat: 0, shape: 'heart', to: 0 },
    { x: 566, size: 560, seed: 9, coat: 1, shape: 'cat', to: 0.62 },
    { x: 970, size: 720, seed: 7, coat: 2, shape: 'star', to: 1 },
  ];
  // Where the chair sits in its canvas (view.ts: K, OX, OY).
  const K = 0.84;
  const OX = (1 - K) / 2;
  const OY = 0.03;
  const name = document.createElement('div');
  name.textContent = 'Fuzz Cut';
  name.style.cssText = 'position:absolute;left:44px;top:14px;font:700 124px/1.1 var(--font-display);letter-spacing:-0.03em;color:#2a2233';
  document.body.append(name);
  const fonts = await document.fonts.load('700 124px "Bricolage Grotesque"');
  if (!fonts.length) throw new Error('The display font did not load');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Everybody sits on the floor line; the mirrors hang behind them all.
  for (const c of customers) {
    c.left = c.x - c.size / 2;
    c.top = 572 - c.size * 0.84;
    const d = c.size * 0.6;
    const mirror = document.createElement('div');
    mirror.style.cssText = `position:absolute;left:${c.x - d / 2}px;top:${c.top + c.size * 0.45 - d / 2}px;width:${d}px;height:${d}px;box-sizing:border-box;border-radius:50%;background:rgba(255,255,255,.5);border:9px solid rgba(181,132,79,.35)`;
    document.body.append(mirror);
  }
  const seated = customers.map((c) => {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `position:absolute;left:${c.left}px;top:${c.top}px;width:${c.size}px;height:${c.size}px;outline:none`;
    canvas.setPointerCapture = undefined; // a made-up pointer cannot be captured
    document.body.append(canvas);
    return { ...c, canvas, chair: view.createChairView(canvas, { seed: c.seed, coat: c.coat }) };
  });
  await wait(300);

  const send = (c, type, x, y) => {
    const box = c.canvas.getBoundingClientRect();
    c.canvas.dispatchEvent(new PointerEvent(type, { pointerId: 1, bubbles: true, cancelable: true, clientX: box.left + box.width * (OX + K * x), clientY: box.top + box.height * (OY + K * y) }));
  };
  // Once round the shape, just outside it, from the top.
  const cutRound = async (c) => {
    const shape = chair.shapeOf(c.shape);
    const at = (s) => {
      const a = (s / 240) * Math.PI * 2 - Math.PI / 2;
      let d = 0.1;
      for (let t = 0.1; t < 0.48; t += 0.002) if (shape.inside(Math.cos(a) * t, -Math.sin(a) * t)) d = t;
      d += chair.CLIPPERS + 0.004;
      return [0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d];
    };
    send(c, 'pointerdown', ...at(0));
    const steps = Math.round(240 * c.to);
    for (let s = 1; s <= steps + (c.to === 1 ? 4 : 0); s++) {
      send(c, 'pointermove', ...at(s));
      if (s % 3 === 0) await wait(12);
    }
  };
  await cutRound(seated[2]);
  send(seated[2], 'pointerup', 0.5, 0.5);
  // The finished one gives its big smile: the portrait the day's row shows, in the same place.
  const smile = new Image();
  smile.src = seated[2].chair.portrait(seated[2].size * K);
  await smile.decode();
  smile.style.cssText = `position:absolute;left:${seated[2].left + OX * seated[2].size}px;top:${seated[2].top + OY * seated[2].size}px;width:${K * seated[2].size}px`;
  seated[2].chair.destroy();
  seated[2].canvas.replaceWith(smile);
  await wait(200);
  await cutRound(seated[1]);
});
await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
console.log('link preview:', out);
await browser.close();
