// Plays Made You a Latte as a clumsy maker, for frames.mjs --play: two pours a thumb apart, a
// wobbly pull through them, Serve it, a ready note, and the cup handed over. At the app's own
// address that is Copy the link (the cup slides off, Pour another comes up); in a portal's
// frame there is no link, so the maker drinks the cup down to the note.
// It writes the cup's link code to /tmp/latte-cup.txt, for the friend's act (--hash "#<code>").
import fs from 'node:fs';

export const result = '.myl-canvas, .myl-on';

/** Where the cup is on the page: the same sums as view.ts. */
export async function cupOf(frame) {
  const box = await (await frame.$('.myl-canvas')).boundingBox();
  const R = Math.max(40, Math.min(box.width * 0.3, box.height * 0.318, 230));
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height * 0.52;
  return (x, y) => [cx + x * R, cy + y * R];
}

export const seen = (frame, sel) =>
  frame.evaluate((s) => {
    const b = document.querySelector(s)?.getBoundingClientRect();
    return !!b && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight + 1;
  }, sel);

export async function hold(page, at, ms, sleep) {
  await page.mouse.move(...at);
  await page.mouse.down();
  await sleep(ms);
  await page.mouse.up();
  await sleep(200);
}

export async function pourAndPull({ frame, page, sleep }) {
  const at = await cupOf(frame);
  await hold(page, at(-0.06, -0.14), 900, sleep);
  await hold(page, at(0.1, 0.2), 700, sleep);
  await page.mouse.move(...at(0.04, -0.8));
  await page.mouse.down();
  for (let i = 1; i <= 26; i++) {
    await page.mouse.move(...at(0.04 + Math.sin(i / 4) * 0.03, -0.8 + (i * 1.55) / 26));
    await sleep(16);
  }
  await page.mouse.up();
  await sleep(350);
}

export default async function play({ frame, page, sleep }) {
  const problems = [];
  await pourAndPull({ frame, page, sleep });
  if (!(await seen(frame, '.myl-serve'))) problems.push('Serve it is not on the screen while pouring');
  await frame.evaluate(() => document.querySelector('.myl-serve')?.click());
  await sleep(900);
  const portal = await frame.evaluate(() => document.documentElement.hasAttribute('data-portal'));
  if (!(await seen(frame, '.myl-send'))) problems.push('Send the cup is not on the screen after Serve it');
  if (!portal && !(await seen(frame, '#myl-note'))) problems.push('the note field is not on the screen after Serve it');
  if (portal && (await frame.$('#myl-note:not([hidden])')) && (await seen(frame, '#myl-note'))) problems.push('a field to type in is shown inside a portal');
  await frame.evaluate(() => [...document.querySelectorAll('.myl-chips button')][2]?.click());
  await sleep(150);
  if (portal) {
    await frame.evaluate(() => document.querySelector('.myl-send')?.click());
    await sleep(500);
    const at = await cupOf(frame);
    await hold(page, at(0.1, 0.1), 1500, sleep);
    await hold(page, at(0.1, 0.1), 1500, sleep);
    await sleep(2600);
    const phase = await frame.evaluate(() => document.querySelector('.myl')?.dataset.phase);
    if (phase !== 'note') problems.push(`after two sips the note is not shown (the page is at "${phase}")`);
  } else {
    await frame.evaluate(() => document.querySelector('.myl-copy')?.click());
    await sleep(1700);
    const code = await frame.evaluate(() => sessionStorage.getItem('myl.mine'));
    if (!code) problems.push('no link was made');
    else fs.writeFileSync('/tmp/latte-cup.txt', code);
    const phase = await frame.evaluate(() => document.querySelector('.myl')?.dataset.phase);
    if (phase !== 'sent') problems.push(`after Copy the link the page is at "${phase}", not "sent"`);
  }
  return problems;
}
