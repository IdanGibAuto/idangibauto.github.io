// A day at the chair as the page plays it: which day a visitor gets, what the link says,
// and the words that go with it. Pure, no screen; the stage is Stage.tsx.
import { type Customer, dayOf, encodeDay, shapeOf } from './chair';

export const PAGE = 'https://idangibauto.github.io/fuzz-cut/';

/**
 * Today's customers: the same five for everyone on the same day (UTC). The seed is the day's
 * number since 1970, so tomorrow brings five new customers and a link keeps its own day.
 */
export function todaySeed(now: number = Date.now()): number {
  return Math.floor(now / 86_400_000);
}

/** A seed that isn't a day's: for "Another five". Kept clear of the day numbers. */
export function freshSeed(random: () => number = Math.random): number {
  return 1_000_000 + Math.floor(random() * 2_000_000_000);
}

/** What a day is called on the page: "Today's five", or "Day 20442" for a day from a link. */
export function dayName(seed: number, now: number = Date.now()): string {
  const today = todaySeed(now);
  if (seed === today) return 'Today’s five';
  if (seed === today - 1) return 'Yesterday’s five';
  return seed < 1_000_000 ? `Day ${seed}` : 'A day of five';
}

export function total(percents: number[]): number {
  return percents.reduce((a, b) => a + b, 0);
}

export function dayLink(seed: number, percents: number[]): string {
  return `${PAGE}#${encodeDay(seed, percents)}`;
}

/** The words that go with a finished day's link. */
export function shareWords(day: Customer[], percents: number[]): string {
  const cuts = day
    .slice(0, percents.length)
    .map((c, i) => `${percents[i]}% ${shapeOf(c.shape).name}`)
    .join(', ');
  return `I gave five fuzzy customers a shape-up: ${cuts}. ${total(percents)} of 500. Same five, your clippers:`;
}

export interface Versus {
  /** Customers where I did better, worse, the same. */
  won: number;
  lost: number;
  mine: number;
  theirs: number;
  verdict: 'win' | 'lose' | 'tie';
}

/** My finished day against the one in the link. */
export function versus(mine: number[], theirs: number[]): Versus {
  let won = 0;
  let lost = 0;
  mine.forEach((p, i) => {
    if (theirs[i] === undefined) return;
    if (p > theirs[i]) won++;
    else if (p < theirs[i]) lost++;
  });
  const a = total(mine);
  const b = total(theirs);
  return { won, lost, mine: a, theirs: b, verdict: a > b ? 'win' : a < b ? 'lose' : 'tie' };
}

/** A whole day, five customers, for the seed. */
export const customersOf = (seed: number) => dayOf(seed);
