// Fuzz Cut's clip: a marmalade customer is cut into a cat, the coat drops off,
// the mirror says 98%. Day 12's fourth customer, cut by a scripted hand that
// wobbles a little. In app/, with `npx vite preview --port 4173` running:
//
//   node scripts/clip.mjs "http://localhost:4173/fuzz-cut/#c" out.mp4 --steady --2d --scale 2.4 --seconds 9 \
//     --before scripts/acts/fuzz-cat-ready.mjs --script scripts/acts/fuzz-cat-clip.mjs --poster out.jpg --sheet sheet.jpg
import { CLIPPERS, dayOf, FACE, N, shapeOf, targetOf } from '../../fuzz-cut/src/chair.ts';

const CAT = targetOf(shapeOf(dayOf(12)[3].shape));
const cell = (i) => (i + 0.5) / N;

function touches(target, x, y, reach) {
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      if (target[j * N + i] && (cell(i) - x) ** 2 + (cell(j) - y) ** 2 < reach * reach) return true;
    }
  }
  return false;
}

/** Once round the shape from the top, the clippers just outside it. */
export function outline(target, steps = 240) {
  const angle = (s) => -Math.PI / 2 + (s / steps) * Math.PI * 2;
  const reach = Array.from({ length: steps }, (_, s) => {
    let d = FACE.r;
    while (d < 0.5 && touches(target, FACE.x + Math.cos(angle(s)) * d, FACE.y + Math.sin(angle(s)) * d, CLIPPERS + 0.002)) d += 0.004;
    return d;
  });
  const points = reach.map((_, s) => {
    const smooth = (reach[(s + steps - 1) % steps] + reach[s] + reach[(s + 1) % steps]) / 3;
    const d = smooth + 0.004 * Math.sin(s / 7) + 0.003 * Math.sin(s / 3.1 + 1);
    return [FACE.x + Math.cos(angle(s)) * d, FACE.y + Math.sin(angle(s)) * d];
  });
  return [...points, ...points.slice(0, 3)];
}

/** The point a share `t` (0 to 1) of the way along a line, so the hand keeps one speed. */
export function along(points) {
  const far = [0];
  for (let i = 1; i < points.length; i++) far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return (t) => {
    const want = t * far.at(-1);
    let i = 1;
    while (i < far.length - 1 && far[i] < want) i++;
    const f = (want - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return points[i - 1].map((v, k) => v + (points[i][k] - v) * f);
  };
}

/** From the game's units (0 to 1 across the chair) to the page: view.ts keeps the chair in the middle 84% of its canvas. */
export async function onPage(page) {
  const box = await page.evaluate(() => {
    const r = document.querySelector('.fc-chair').getBoundingClientRect();
    return { x: r.x, y: r.y, w: Math.min(r.width, r.height) };
  });
  return ([x, y]) => [box.x + (0.08 + 0.84 * x) * box.w, box.y + (0.03 + 0.84 * y) * box.w];
}

export async function press(page, words) {
  const found = await page.evaluate((w) => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes(w));
    b?.click();
    return !!b;
  }, words);
  if (!found) throw new Error(`no button says "${words}"`);
}

export default async function clip({ page, sleep }) {
  const at = await onPage(page);
  const hand = along(outline(CAT));
  const edge = [0.53, 0.03];
  const first = hand(0);
  await page.mouse.move(...at([0.62, -0.02]));
  await sleep(250);
  await page.mouse.move(...at(edge));
  await page.mouse.down();
  for (let i = 1; i <= 5; i++) {
    await page.mouse.move(...at(edge.map((v, k) => v + ((first[k] - v) * i) / 5)));
    await sleep(33);
  }
  for (let i = 1; i <= 165; i++) {
    await page.mouse.move(...at(hand(i / 165)));
    await sleep(33);
  }
  await page.mouse.up();
  await sleep(900);
  await press(page, 'Done');
  await sleep(2300);
}
