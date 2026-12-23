// Before Fuzz Cut's clip: sends the day's first three customers home with one
// snip each, so the clip opens on the fourth, who wants a cat (fuzz-cat-clip.mjs).
import { onPage, press } from './fuzz-cat-clip.mjs';

export default async function ready({ page, sleep }) {
  for (let n = 0; n < 3; n++) {
    await sleep(300);
    const at = await onPage(page);
    await page.mouse.move(...at([0.5, 0.06]));
    await page.mouse.down();
    await page.mouse.move(...at([0.56, 0.08]));
    await sleep(100);
    await page.mouse.up();
    await sleep(100);
    await press(page, 'Done');
    await sleep(400);
    await press(page, 'Next customer');
    await sleep(400);
  }
  await page.evaluate(() => {
    document.querySelector('.fc-stage').scrollIntoView({ block: 'start', behavior: 'instant' });
    window.scrollBy(0, 14);
    document.activeElement?.blur();
  });
}
