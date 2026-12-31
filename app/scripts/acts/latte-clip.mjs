// The clip of a sent cup, for clip.mjs --steady --2d --script: open a cup's link
// (/made-you-a-latte/#<code>, from scripts/latte-cup.mjs), watch it poured, sip twice,
// and stay on the words at the bottom. About 10.5 seconds.
import { cupOf, hold } from './made-you-a-latte.mjs';

export default async function act({ page, sleep }) {
  await sleep(3500);
  const at = await cupOf(page.mainFrame());
  await hold(page, at(0.12, 0.12), 1500, sleep);
  await sleep(450);
  await hold(page, at(0.12, 0.12), 1500, sleep);
  await sleep(2900);
}
