import { describe, expect, it } from 'vitest';
import { LANGUAGES, languageFor, type Lang } from '../../src/ui';
import { NAMES, SHAPES, dayOf } from './chair';
import { shareWords } from './play';
import { DE } from './words/de';
import { EN, type Words } from './words/en';
import { ES } from './words/es';
import { FR } from './words/fr';
import { JA } from './words/ja';
import { PT } from './words/pt';

const ALL: Record<Lang, Words> = { en: EN, es: ES, pt: PT, fr: FR, de: DE, ja: JA };

/** Every string in a language, functions called with a stand-in. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return [String((value as (...a: unknown[]) => string)(3, 5))];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('Fuzz Cut in every language', () => {
  for (const [lang, t] of Object.entries(ALL)) {
    describe(LANGUAGES[lang as Lang], () => {
      it('has its own address and every shape on the cards', () => {
        expect(t.lang).toBe(lang);
        expect(t.page).toBe(`https://idangibauto.github.io/fuzz-cut/${lang === 'en' ? '' : `${lang}/`}`);
        expect(Object.keys(t.shapes).sort()).toEqual(SHAPES.map((s) => s.id).sort());
        const names = Object.values(t.shapes).map((s) => s.name);
        expect(new Set(names).size).toBe(names.length);
        for (const s of Object.values(t.shapes)) expect(s.a.length).toBeGreaterThan(0);
        if (t.names) expect(Object.keys(t.names).sort()).toEqual([...NAMES].sort());
      });

      it('answers the same questions and has a frame unless it is English', () => {
        expect(t.faq).toHaveLength(EN.faq.length);
        expect(Boolean(t.frame)).toBe(lang !== 'en');
        if (t.frame) expect(`https://idangibauto.github.io${t.frame.home}`).toBe(t.page);
      });

      it('says who made it without naming the AI (Idan, #85), and leaves nothing undefined', () => {
        for (const s of strings(t)) {
          expect(s).not.toMatch(/Claude|undefined|NaN/);
        }
        expect(t.madeBy).toMatch(/\b(AI|IA|KI)\b|AIが/);
        expect(t.madeBy).toContain('Idan');
      });

      it('fits its search result and its hint fits a small phone', () => {
        expect(t.head.title.length).toBeLessThanOrEqual(60);
        expect(t.head.title).toContain('Fuzz Cut');
        expect(t.head.description.length).toBeLessThanOrEqual(240);
        for (const s of Object.values(t.shapes)) expect(t.hint(s.a).length, t.hint(s.a)).toBeLessThanOrEqual(37);
        expect(t.paused.length, t.paused).toBeLessThanOrEqual(37);
      });

      it('sends a day with its cuts and its total', () => {
        const words = shareWords(t, dayOf(20443), [91, 80, 74, 62, 55]);
        expect(words).toContain('91% ');
        expect(words).toContain('362');
        expect(words).toMatch(/[:：]$/);
      });
    });
  }

  it('picks a visitor’s language from what their browser asks for', () => {
    expect(languageFor(['pt-BR', 'en'])).toBe('pt');
    expect(languageFor(['nl-NL', 'fr'])).toBe('fr');
    expect(languageFor(['he-IL'])).toBeNull();
    expect(languageFor(['ja'], ['en', 'es'])).toBeNull();
  });
});
