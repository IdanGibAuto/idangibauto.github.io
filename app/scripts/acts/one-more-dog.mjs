// Plays One More Dog's first round to its end, for frames.mjs --play: a slow sweep up from below the
// flock, the way the hint asks, then the result.
export const result = '.omd-again, .omd-score';

export default async function play({ frame, page, sleep }) {
  const box = await (await frame.$('.omd-canvas')).boundingBox();
  const at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
  await page.mouse.move(...at(0.5, 0.95));
  await page.mouse.down();
  const start = Date.now();
  while (Date.now() - start < 40000) {
    const t = Math.min(1, (Date.now() - start) / 30000);
    await page.mouse.move(...at(0.5 + 0.36 * Math.sin(t * Math.PI * 14), 0.95 - 0.7 * t));
    await sleep(60);
    if (await frame.$('.omd-score')) break;
  }
  await page.mouse.up();
  await sleep(500);
  return (await frame.$('.omd-score')) ? [] : ['the round never ended'];
}
