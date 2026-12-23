// Types one word into Name a Planet and waits for its planet to land, for frames.mjs --play.
export const result = '.nap-tier.is-shown, .nap-word';

export default async function play({ frame, sleep }) {
  await frame.type('#nap-word', 'Lisbon', { delay: 40 });
  await frame.evaluate(() => document.querySelector('.nap-form').requestSubmit());
  await frame.waitForSelector('.nap-tier.is-shown', { timeout: 15000 });
  await sleep(1200);
  const word = await frame.$eval('.nap-word', (e) => e.textContent.trim());
  return /Lisbon/.test(word) ? [] : [`the planet shown is ${word}, not Lisbon`];
}
