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
    const b = [...document.querySelectorAll('.fc-side button')].find((x) => /Done/.test(x.textContent));
    const r = b.getBoundingClientRect();
    const seen = r.top >= 0 && r.bottom <= innerHeight;
    b.click();
    return seen;
  });
  await frame.waitForSelector('.fc-percent', { timeout: 5000 });
  await sleep(900);
  return done ? [] : ['the Done button is not on the screen while cutting'];
}
