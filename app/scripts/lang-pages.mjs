// Writes an app's index.html in every language from the words of that language, so a page's
// <head> (title, description, link preview, the links between the languages) never drifts from
// its text. Run it in app/ after changing `head` in a words file or adding a language:
//
//   node scripts/lang-pages.mjs fuzz-cut
//
// An app that can use it has src/words/<lang>.ts, each exporting its words under the language's
// name in capitals (`export const ES`), with `page` and `head`; a page module per language in
// src/pages/<lang>.tsx, and src/App.tsx for English. The site tests check the result.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const app = process.argv[2];
if (!app || !fs.existsSync(path.join(app, 'src/words/en.ts'))) {
  console.error('Usage, in app/: node scripts/lang-pages.mjs <app-name>');
  process.exit(1);
}
const LOCALES = { en: 'en_US', es: 'es_ES', pt: 'pt_BR', fr: 'fr_FR', de: 'de_DE', ja: 'ja_JP' };
// Lines a listing site asks for on the game's own page, to prove the listing is ours. They are
// public, not secrets, sit in a comment on the English page, and go once the site has confirmed.
const CLAIMS = { 'fuzz-cut': { site: 'Front Row', line: 'front-row-check-56-d061' } };
const name = JSON.parse(fs.readFileSync('apps.json', 'utf8')).apps.find((a) => a.slug === app).name;

const words = {};
for (const file of fs.readdirSync(path.join(app, 'src/words')).filter((f) => /^[a-z]{2}\.ts$/.test(f))) {
  const lang = file.slice(0, 2);
  words[lang] = (await import(pathToFileURL(path.resolve(app, 'src/words', file)).href))[lang.toUpperCase()];
}
const langs = Object.keys(LOCALES).filter((l) => words[l]);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const lang of langs) {
  const { head, page } = words[lang];
  const dir = lang === 'en' ? app : path.join(app, lang);
  const route = lang === 'en' ? `/${app}` : `/${app}/${lang}`;
  const module = lang === 'en' ? `/${app}/src/App.tsx` : `/${app}/src/pages/${lang}.tsx`;
  const alternates = [...langs.map((l) => [l, words[l].page]), ['x-default', words.en.page]]
    .map(([l, href]) => `    <link rel="alternate" hreflang="${l}" href="${href}" />`)
    .join('\n');
  const claim = lang === 'en' && CLAIMS[app];
  const claimed = claim
    ? `    <!-- ${claim.site}'s check that its listing of this game is ours. Public, not a secret; remove it once they confirm.
${claim.line}
-->\n`
    : '';
  const html = `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <!-- Written by scripts/lang-pages.mjs from src/words/${lang}.ts: change it there. -->
${claimed}    <title>${esc(head.title)}</title>
    <meta name="description" content="${esc(head.description)}" />
    <link rel="canonical" href="${page}" />
${alternates}
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <meta property="og:title" content="${esc(head.title)}" />
    <meta property="og:description" content="${esc(head.social)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${LOCALES[lang]}" />
    <meta property="og:url" content="${page}" />
    <meta property="og:image" content="https://idangibauto.github.io/og/${app}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(head.picture)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#111a27" media="(prefers-color-scheme: dark)" />
    <link rel="stylesheet" href="/src/ui/theme.css" />
    <link rel="stylesheet" href="/${app}/src/app.css" />
    <!-- What is after the # never reaches analytics; the tab's title stays this page's own. -->
    <script>
      window.goatcounter = { path: '${route}', title: '${name}${lang === 'en' ? '' : ` (${lang})`}' };
    </script>
    <script data-goatcounter="GOATCOUNTER_ENDPOINT" async src="//gc.zgo.at/count.js"></script>
  </head>
  <body>
    <!-- The page is ${module.slice(1)}: rendered here at build time, then hydrated in the browser. -->
    <div id="root" data-page="${module}" data-hydrate></div>
  </body>
</html>
`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(`${route}/  ${head.title}  (title ${head.title.length}, description ${head.description.length})`);
}
