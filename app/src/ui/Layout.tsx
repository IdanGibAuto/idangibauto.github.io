// The frame of every page: header, main column and footer. An app's pages pass
// their slug, and the frame adds the app's name and icon, the way back to the
// store, the app's About section and the feedback link (the site tests check these).
import type { ReactNode } from 'react';
import type { StoreApp } from '../store/apps';
import { appBySlug } from '../store/registry';
import { PORTAL_BUILD } from '../shared/portal';
import { AppIcon } from './AppIcon';
import { Logo } from './Logo';
import { FEEDBACK_URL, STORE_HREF, TELEGRAM_URL, aboutHref, appHref } from './links';

/** The frame’s own words, for a page that isn’t in English (PageShell’s `words`). */
export interface FrameWords {
  /** The app’s page in this language: where its name in the header leads. */
  home: string;
  skip: string;
  allApps: string;
  about: string;
  free: string;
  privacy: string;
  telegram: string;
  feedback: string;
}
const ENGLISH: Omit<FrameWords, 'home'> = {
  skip: 'Skip to content',
  allApps: 'All apps',
  about: 'About',
  free: 'Free apps, no account needed',
  privacy: 'About and privacy',
  telegram: 'Updates on Telegram',
  feedback: 'Send feedback',
};

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`container-page ${className}`}>{children}</div>;
}

export function SiteHeader({ app, words }: { app?: StoreApp; words?: FrameWords }) {
  const t = words ?? ENGLISH;
  return (
    <header className="site-frame no-print border-b border-base-300 bg-base-100">
      <Container className="flex h-16 items-center gap-2">
        <a href={STORE_HREF} className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label={app ? 'IdanGibAuto: all apps' : 'IdanGibAuto home'}>
          <Logo className="size-8" />
          <span className={`font-display text-lg font-bold tracking-tight ${app ? 'hidden sm:inline' : ''}`}>IdanGibAuto</span>
        </a>
        {app && (
          <>
            <span aria-hidden="true" className="px-1 text-xl font-light text-base-content/25">
              /
            </span>
            <a href={words?.home ?? appHref(app.slug)} className="flex min-w-0 items-center gap-2 rounded-lg">
              <AppIcon app={app} size="xs" />
              <span className="truncate font-display text-[1.05rem] font-bold tracking-tight">{app.name}</span>
            </a>
          </>
        )}
        <nav aria-label="Site" className="ml-auto flex shrink-0 items-center gap-1">
          <a href={STORE_HREF} className="btn btn-ghost btn-sm font-medium">
            {t.allApps}
          </a>
          {/* On a phone an app's own name needs this room ("Name a…"); the footer links to About too. */}
          <a href={aboutHref(app?.slug)} className={`btn btn-ghost btn-sm font-medium ${app ? 'max-sm:hidden' : ''}`}>
            {t.about}
          </a>
        </nav>
      </Container>
    </header>
  );
}

export function SiteFooter({ app, words }: { app?: StoreApp; words?: FrameWords }) {
  const t = words ?? ENGLISH;
  return (
    <footer className="site-frame no-print mt-20 border-t border-base-300 bg-base-200/60">
      <Container className="flex flex-col gap-5 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <a href={STORE_HREF} className="flex items-center gap-2.5 self-start rounded-lg">
          <Logo className="size-6" />
          <span className="font-display font-bold">IdanGibAuto</span>
          <span className="text-base-content/70">{t.free}</span>
        </a>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-medium text-base-content/80">
          <a className="hover:text-primary" href={STORE_HREF}>
            {t.allApps}
          </a>
          <a className="hover:text-primary" href={aboutHref(app?.slug)}>
            {t.privacy}
          </a>
          <a className="hover:text-primary" href={TELEGRAM_URL} target="_blank" rel="noopener">
            {t.telegram}
          </a>
          {/* A new tab: GitHub can't open inside a frame, such as an app's itch.io page. */}
          <a className="hover:text-primary" href={FEEDBACK_URL} target="_blank" rel="noopener">
            {t.feedback}
          </a>
        </nav>
      </Container>
    </footer>
  );
}

/**
 * Every page's outermost component.
 *   <PageShell>…</PageShell>                  the store's own pages
 *   <PageShell app="my-app">…</PageShell>     an app's pages (its slug in apps.json)
 *   <PageShell app="my-app" words={…}>        the same, on a page in another language
 */
export function PageShell({ app, words, children }: { app?: string; words?: FrameWords; children: ReactNode }) {
  const entry = app ? appBySlug(app) : undefined;
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-field focus:bg-base-100 focus:px-4 focus:py-2 focus:shadow-lg"
      >
        {(words ?? ENGLISH).skip}
      </a>
      {!PORTAL_BUILD && <SiteHeader app={entry} words={words} />}
      <main id="main" className="flex-1">
        {children}
      </main>
      {!PORTAL_BUILD && <SiteFooter app={entry} words={words} />}
    </div>
  );
}
