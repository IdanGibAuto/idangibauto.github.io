import { describe, expect, it } from 'vitest';
import { LANGUAGES, type Lang } from '../../src/ui';
import { NOTE_MAX, cleanNote, decodeCup, encodeCup, handToMoves, standIn } from './latte';
import { wrap } from './view';
import { DE } from './words/de';
import { EN, type Words } from './words/en';
import { ES } from './words/es';
import { FR } from './words/fr';
import { JA } from './words/ja';
import { PT } from './words/pt';

const ALL: Record<Lang, Words> = { en: EN, es: ES, pt: PT, fr: FR, de: DE, ja: JA };

/** Every string in a language, functions called with stand-ins. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') {
    const f = value as (...a: unknown[]) => string;
    return [String(f(3, 'x')), String(f(1, 'x')), String(f('x', 'y'))];
  }
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}
const letters = (s: string) => Array.from(s).length;
/** How wide a line is beside an English one: a Japanese letter takes about two. */
const width = (s: string) => Array.from(s).reduce((n, c) => n + (/[　-ヿ㐀-鿿＀-￯]/.test(c) ? 2 : 1), 0);

describe('Made You a Latte in every language', () => {
  for (const [lang, t] of Object.entries(ALL)) {
    describe(LANGUAGES[lang as Lang], () => {
      it('has its own address, every key of the English and a frame unless it is English', () => {
        expect(t.lang).toBe(lang);
        expect(t.page).toBe(`https://idangibauto.github.io/made-you-a-latte/${lang === 'en' ? '' : `${lang}/`}`);
        expect(Object.keys(t).filter((k) => k !== 'frame').sort()).toEqual(Object.keys(EN).sort());
        expect(Boolean(t.frame)).toBe(lang !== 'en');
        if (t.frame) expect(`https://idangibauto.github.io${t.frame.home}`).toBe(t.page);
      });

      it('has seven cups, three ready notes that fit one line of the cup, and the four questions', () => {
        expect(t.cups).toHaveLength(7);
        expect(new Set(t.cups).size).toBe(7);
        expect(t.readyNotes).toHaveLength(3);
        for (const n of t.readyNotes) {
          expect(cleanNote(n), n).toBe(n);
          expect(wrap(n).length, n).toBeLessThanOrEqual(2);
          expect(width(n), n).toBeLessThanOrEqual(16);
        }
        expect(t.faq).toHaveLength(EN.faq.length);
      });

      it('says who made it without naming the AI (Idan, #85), and leaves nothing undefined', () => {
        for (const s of strings(t)) expect(s).not.toMatch(/Claude|undefined|NaN|\[object/);
        expect(t.madeBy).toMatch(/\b(AI|IA|KI)\b|AIが/);
        expect(t.madeBy).toContain('Idan');
      });

      it('fits its search result, and its buttons and hints fit a small phone', () => {
        expect(t.head.title.length).toBeLessThanOrEqual(60);
        expect(t.head.title).toContain('Made You a Latte');
        expect(t.head.description.length).toBeLessThanOrEqual(240);
        expect(t.shareWords).toBe(t.head.social);
        for (const key of ['serve', 'send', 'copy', 'keepPouring', 'another', 'pourBack', 'undo', 'newCup', 'drink', 'soundOn', 'soundOff'] as const) {
          expect(width(t[key]), `${key}: ${t[key]}`).toBeLessThanOrEqual(24);
        }
        for (const key of ['first', 'pullHint', 'sipHint', 'sipSmall', 'forYou', 'heading', 'atBottom', 'full'] as const) {
          expect(width(t[key]), `${key}: ${t[key]}`).toBeLessThanOrEqual(46);
        }
      });

      it('sends a cup whose ready note comes back as it was written', () => {
        const moves = handToMoves(standIn('heart'));
        for (const note of t.readyNotes) {
          const cup = decodeCup(encodeCup({ special: 0, moves, note }));
          expect(cup?.note).toBe(note);
        }
      });
    });
  }
});

describe('a note at the bottom of the cup', () => {
  const text = (note: string) => wrap(note).map((l) => l.text);

  it('breaks an English note at its spaces, as every cup already sent does', () => {
    expect(text('good luck today')).toEqual(['good luck', 'today']);
    expect(text('happy new year')).toEqual(['happy new', 'year']);
    expect(text('hi')).toEqual(['hi']);
    expect(text('')).toEqual(['']);
    expect(text('congratulations to you')).toEqual(['congratulations', 'to you']);
  });

  it('breaks Japanese, which has no spaces, into even lines of at most eight letters', () => {
    expect(text('おつかれさま')).toEqual(['おつかれさま']);
    const long = 'いつもありがとう。今日もいい一日になりますように';
    const lines = text(long);
    expect(lines.join('')).toBe(long);
    for (const l of lines) expect(letters(l)).toBeLessThanOrEqual(8);
    const most = 'あ'.repeat(NOTE_MAX);
    expect(text(most)).toHaveLength(5);
  });

  it('counts a dropped space as a letter and nothing else, so the last letter is always written', () => {
    for (const note of ['good luck today', 'いつもありがとう。今日もいい一日になりますように', 'ありがとう thank you so much', 'a b']) {
      const lines = wrap(note);
      const counted = lines.reduce((n, l) => n + letters(l.text) + l.gap, 0);
      expect(counted, note).toBe(letters(note));
      expect(lines[lines.length - 1].gap).toBe(0);
    }
  });
});
