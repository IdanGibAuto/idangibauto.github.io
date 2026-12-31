// Plays Made You a Latte as the friend who opens a cup's link, for
//   frames.mjs made-you-a-latte <out> --play scripts/acts/made-you-a-latte-friend.mjs --hash "#<code>" --2d
// (the maker's act leaves a code in /tmp/latte-cup.txt). Watches the cup poured, sips twice,
// and must end on the note with Pour one back on the screen.
import { cupOf, hold, seen } from './made-you-a-latte.mjs';

export const result = '.myl-canvas, .myl-back';

export default async function play({ frame, page, sleep }) {
  const problems = [];
  const first = await frame.evaluate(() => `${document.querySelector('.myl-pill')?.textContent ?? ''} / ${document.querySelector('.myl')?.dataset.mode}`);
  if (!first.includes('friend')) problems.push(`the link did not open as a friend's cup (${first})`);
  // The cup is poured in front of them: three seconds at most.
  await sleep(3400);
  const at = await cupOf(frame);
  await hold(page, at(0.1, 0.1), 1500, sleep);
  await hold(page, at(0.1, 0.1), 1500, sleep);
  await sleep(2800);
  const phase = await frame.evaluate(() => document.querySelector('.myl')?.dataset.phase);
  if (phase !== 'note') problems.push(`after two sips the note is not shown (the page is at "${phase}")`);
  if (!(await seen(frame, '.myl-back'))) problems.push('Pour one back is not on the screen');
  return problems;
}
