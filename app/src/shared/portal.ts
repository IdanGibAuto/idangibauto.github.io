// Portal mode: an app inside a game portal's frame, such as its page on CrazyGames.
//
// Some portals forbid links inside a game to other games, to other sites that host
// games, or to a playable web version of the same game (CrazyGames' gameplay
// requirements, read 2026-12-16: "No Cross-Promotion"). So the address the portal
// frames carries ?portal=<portal>, for example
//   https://idangibauto.github.io/one-more-dog/?portal=crazygames&ref=crazygames
// and on such an address the page shows the app alone: no header or footer (they link
// to the store), nothing with the class `portal-hide`, and the app leaves out what
// links to its web version (share and copy links: usePortal()). The class
// `portal-only` shows a thing only there (the line that says an AI made the app).
// At the app's own address nothing changes. Analytics is untouched: ?ref= names the
// portal in the referrers, as it does for the posts.
//
// The build puts PORTAL_SCRIPT in the <head> of every page with data-hydrate (withPortal,
// from vite.config.ts; by then prerender.ts has turned data-hydrate into a module script),
// so the frame is hidden before the first paint.
// Pages that send no JavaScript are never framed by a portal and don't get it.
//
// A portal that hosts the game itself (Y8 takes a ZIP, no frame of our address) gets a build of its
// own: scripts/portal-build.mjs sets PORTAL, and then PORTAL_BUILD names the portal, so the frame,
// the links and the questions aren't in the files at all. The site's own build has it empty.
import { useEffect, useState } from 'react';

declare const __PORTAL__: string | undefined;
/** The portal this build is made for, or '' in the site's own build. */
export const PORTAL_BUILD: string = typeof __PORTAL__ === 'string' ? __PORTAL__ : '';

export const PORTAL_PARAM = 'portal';
const NAME = /^[a-z0-9-]{1,24}$/;

/** The portal named in an address's query (`?portal=crazygames`), or null. */
export function portalOf(search: string): string | null {
  const name = new URLSearchParams(search).get(PORTAL_PARAM);
  return name && NAME.test(name) ? name : null;
}

// Plain old JavaScript, inlined into the <head>: it runs before the body is drawn.
export const PORTAL_SCRIPT = `(function () {
  var name = new URLSearchParams(location.search).get('${PORTAL_PARAM}');
  if (name && ${NAME}.test(name)) document.documentElement.setAttribute('data-portal', name);
})();`;

/** Adds PORTAL_SCRIPT to a page that hydrates (games and toys); other pages stay without JavaScript. */
export function withPortal(html: string): string {
  const hydrates = /\sdata-hydrate[\s=>]/.test(html) || html.includes('<script type="module"');
  if (!hydrates || html.includes('data-portal')) return html;
  return html.replace(/(\s*)<\/head>/, (_, space: string) => `\n    <script>${PORTAL_SCRIPT}</script>${space}</head>`);
}

/**
 * The portal this page is framed by, or null at the app's own address. Null on the
 * first render, so the page hydrates exactly as it was built; it is set right after.
 */
export function usePortal(): string | null {
  const [portal, setPortal] = useState<string | null>(PORTAL_BUILD || null);
  useEffect(() => setPortal(document.documentElement.getAttribute('data-portal')), []);
  return portal;
}
