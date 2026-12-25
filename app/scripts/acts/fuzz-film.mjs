// Fuzz Cut's film for a portal: the last two customers of a day, each cut and shown the mirror, about
// 18 seconds of play from the first frame (Y8 wants 15 or more, 16:9, no titles, no menus). In app/,
// with the portal's build served (npx vite preview --outDir node_modules/.portal-zip --port 4174):
//
//   node scripts/clip.mjs "http://localhost:4174/#<day in base 36>" out.mp4 --size 1280x720 --scale 1 --steady --2d --seconds 18 \
//     --before scripts/acts/fuzz-cat-ready.mjs --script scripts/acts/fuzz-film.mjs --sheet sheet.jpg
import { dayOf, shapeOf, targetOf } from '../../fuzz-cut/src/chair.ts';
import { along, onPage, outline, press } from './fuzz-cat-clip.mjs';

export default async function film({ page, sleep }) {
  const day = dayOf(parseInt(new URL(page.url()).hash.slice(1), 36));
  for (const n of [3, 4]) {
    const at = await onPage(page);
    const hand = along(outline(targetOf(shapeOf(day[n].shape))));
    await page.mouse.move(...at([0.56, 0]));
    await sleep(200);
    await page.mouse.move(...at(hand(0)));
    await page.mouse.down();
    for (let i = 1; i <= 160; i++) {
      await page.mouse.move(...at(hand(i / 160)));
      await sleep(33);
    }
    await page.mouse.up();
    await sleep(600);
    await press(page, 'Done');
    await sleep(2000);
    await press(page, n === 3 ? 'Next customer' : 'See your day');
    await sleep(n === 3 ? 350 : 1500);
  }
}
