// Plays Fuzz Cut's first customer to the mirror, for frames.mjs --play: once round the face, then Done.
export const result = '.fc-chair-wrap, .fc-percent, .fc-next';

export default async function play({ frame, page, sleep }) {
  const box = await (await frame.$('.fc-chair')).boundingBox();
  const at = (a) => [box.x + box.width * (0.5 + Math.cos(a) * 0.3), box.y + box.height * (0.45 + Math.sin(a) * 0.3)];
  await page.mouse.move(...at(0));
  await page.mouse.down();
  for (let s = 1; s <= 62; s++) {
    await page.mouse.move(...at((s / 60) * Math.PI * 2), { steps: 2 });
    await sleep(12);
  }
  await page.mouse.up();
  // The button a player presses: it must be on the screen too, so nothing is scrolled to reach it.
  const done = await frame.evaluate(() => {
    const b = document.querySelector('.fc-done');
    const r = b.getBoundingClientRect();
    const seen = r.top >= 0 && r.bottom <= innerHeight;
    b.click();
    return seen;
  });
  await frame.waitForSelector('.fc-percent', { timeout: 5000 });
  await sleep(900);
  return done ? [] : ['the Done button is not on the screen while cutting'];
}

/** Looks away in the middle of a cut (portal-build.mjs): the clock must wait, and go on with the next cut. */
export async function away({ frame, page, sleep, lookAway, shot }) {
  const box = await (await frame.$('.fc-chair')).boundingBox();
  const snip = async (x) => {
    await page.mouse.move(box.x + box.width * x, box.y + box.height * 0.2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * (x + 0.05), box.y + box.height * 0.2, { steps: 4 });
    await sleep(150);
    await page.mouse.up();
  };
  const left = () => frame.evaluate(() => document.querySelector('.fc-bar').value);
  const problems = [];
  await snip(0.4);
  await sleep(300);
  await lookAway();
  await sleep(200);
  const before = await left();
  if (!(await frame.$('.fc-hint'))) problems.push('nothing on the screen says it is paused');
  await shot();
  await sleep(1200);
  const after = await left();
  if (after !== before) problems.push(`the clock ran while the player was away (${before} to ${after})`);
  await snip(0.5);
  await sleep(700);
  if (!((await left()) < before)) problems.push('the clock did not go on after the next cut');
  return problems;
}
