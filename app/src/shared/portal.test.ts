import { describe, expect, it } from 'vitest';
import { PORTAL_BUILD, PORTAL_SCRIPT, portalOf, withPortal } from './portal';

describe('portal mode', () => {
  it('is never the site\'s own build: PORTAL is set by scripts/portal-build.mjs alone', () => {
    expect(PORTAL_BUILD).toBe('');
  });

  it('reads the portal from the address, and nothing else', () => {
    expect(portalOf('?portal=crazygames&ref=crazygames')).toBe('crazygames');
    expect(portalOf('?ref=bluesky')).toBeNull();
    expect(portalOf('?portal=')).toBeNull();
    expect(portalOf('?portal=<script>')).toBeNull();
    expect(portalOf('?portal=' + 'x'.repeat(25))).toBeNull();
  });

  it('marks the page before it is drawn, only on a portal address', () => {
    const run = (search: string) => {
      const attrs: Record<string, string> = {};
      const documentElement = { setAttribute: (k: string, v: string) => (attrs[k] = v) };
      new Function('location', 'document', PORTAL_SCRIPT)({ search }, { documentElement });
      return attrs['data-portal'];
    };
    expect(run('?portal=crazygames&ref=crazygames')).toBe('crazygames');
    expect(run('?no-analytics')).toBeUndefined();
    expect(run('?portal=Bad%20Name')).toBeUndefined();
  });

  it('goes into pages that hydrate, once, and leaves pages without JavaScript alone', () => {
    const game = '<html><head>\n    <script type="module" crossorigin src="/assets/a.js"></script>\n  </head><body><div id="root"></div></body></html>';
    const once = withPortal(game);
    expect(once).toContain(`<script>${PORTAL_SCRIPT}</script>`);
    expect(withPortal(once)).toBe(once);
    const text = '<html><head>\n    <title>About</title>\n  </head><body><div id="root"></div></body></html>';
    expect(withPortal(text)).toBe(text);
  });
});
