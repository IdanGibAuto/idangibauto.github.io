// An app in more than one language: a page per language, /<app>/ in English and /<app>/<lang>/
// in the others, each with its own title and words, so people who search in their language can
// find it and a link someone sends opens in the language it was sent from.
import { useEffect, useState } from 'react';

export type Lang = 'en' | 'es' | 'pt' | 'fr' | 'de' | 'ja';

/** Each language by its own name, in the order the row shows them. */
export const LANGUAGES: Record<Lang, string> = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  de: 'Deutsch',
  ja: '日本語',
};
const ALL = Object.keys(LANGUAGES) as Lang[];

export const langHref = (app: string, lang: Lang) => (lang === 'en' ? `/${app}/` : `/${app}/${lang}/`);

/** The first of the browser's languages that has a page here, or null. */
export function languageFor(wanted: readonly string[], have: readonly Lang[] = ALL): Lang | null {
  for (const w of wanted) {
    const code = w.toLowerCase().split('-')[0] as Lang;
    if (have.includes(code)) return code;
  }
  return null;
}

/**
 * The visitor's own language when it isn't this page's and there is a page in it; otherwise null.
 * Null on the first render, so the page hydrates as it was built. Offer it, never redirect:
 * the language of the browser isn't always the one its owner wants.
 */
export function useOwnLanguage(current: Lang, have: readonly Lang[] = ALL): Lang | null {
  const [lang, setLang] = useState<Lang | null>(null);
  useEffect(() => {
    const own = languageFor(navigator.languages ?? [navigator.language], have);
    setLang(own === current ? null : own);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
  return lang;
}

/** The row of an app's languages. The one on screen is marked, not a link. */
export function Languages({ app, current, have = ALL, className = '' }: { app: string; current: Lang; have?: readonly Lang[]; className?: string }) {
  return (
    <nav aria-label="Languages" className={`flex flex-wrap items-center justify-center gap-x-1 gap-y-1 text-sm ${className}`}>
      {have.map((lang) =>
        lang === current ? (
          <span key={lang} lang={lang} aria-current="page" className="px-3 py-1.5 font-semibold">
            {LANGUAGES[lang]}
          </span>
        ) : (
          <a key={lang} href={langHref(app, lang)} lang={lang} hrefLang={lang} className="btn btn-ghost btn-sm font-medium">
            {LANGUAGES[lang]}
          </a>
        ),
      )}
    </nav>
  );
}
