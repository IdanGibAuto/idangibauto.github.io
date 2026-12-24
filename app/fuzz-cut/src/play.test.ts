import { describe, expect, it } from 'vitest';
import { decodeDay, dayOf } from './chair';
import { EN } from './words/en';
import { dayLink, dayName, freshSeed, shareWords, todaySeed, total, versus } from './play';

describe('a day at the chair, as the page plays it', () => {
  it('gives everyone the same five customers on the same day, and new ones the next', () => {
    const morning = Date.UTC(2026, 11, 21, 6);
    const night = Date.UTC(2026, 11, 21, 23, 59);
    expect(todaySeed(morning)).toBe(todaySeed(night));
    expect(todaySeed(morning + 86_400_000)).toBe(todaySeed(morning) + 1);
    expect(dayOf(todaySeed(morning))).toEqual(dayOf(todaySeed(night)));
  });

  it('names the day', () => {
    const now = Date.UTC(2026, 11, 21, 12);
    expect(dayName(EN, todaySeed(now), now)).toBe('Today’s five');
    expect(dayName(EN, todaySeed(now) - 1, now)).toBe('Yesterday’s five');
    expect(dayName(EN, 20000, now)).toBe('Day 20000');
    expect(dayName(EN, freshSeed(() => 0.5), now)).toBe('A day of five');
  });

  it('keeps fresh seeds apart from day numbers and inside what a link can carry', () => {
    for (const r of [0, 0.25, 0.999999]) {
      const s = freshSeed(() => r);
      expect(s).toBeGreaterThanOrEqual(1_000_000);
      expect(decodeDay('#' + s.toString(36))?.seed).toBe(s);
    }
  });

  it('puts the scores in the link and reads them back', () => {
    const link = dayLink(EN, 20443, [91, 80, 74, 62, 55]);
    expect(link.startsWith('https://idangibauto.github.io/fuzz-cut/#')).toBe(true);
    expect(decodeDay(link.split('#')[1])).toEqual({ seed: 20443, percents: [91, 80, 74, 62, 55] });
    expect(link.length).toBeLessThan(70);
  });

  it('says what was cut, with the total', () => {
    const day = dayOf(20443);
    const words = shareWords(EN, day, [91, 80, 74, 62, 55]);
    expect(words).toContain('91% ');
    expect(words).toContain('362 of 500');
    expect(total([91, 80, 74, 62, 55])).toBe(362);
  });

  it('compares a finished day with the one in the link', () => {
    expect(versus([90, 80, 70, 60, 50], [85, 85, 70, 40, 50])).toEqual({ won: 2, lost: 1, mine: 350, theirs: 330, verdict: 'win' });
    expect(versus([10, 10, 10, 10, 10], [11, 10, 10, 10, 10]).verdict).toBe('lose');
    expect(versus([50, 50, 50, 50, 50], [50, 50, 50, 50, 50]).verdict).toBe('tie');
  });
});
