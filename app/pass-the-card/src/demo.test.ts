// @vitest-environment happy-dom
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO, Demo, HOLIDAY_DEMO, OCCASION_DEMOS, type DemoCard } from './Demo';
import { COLORS, COVERS, FONTS, LIMITS, OCCASIONS, countChars } from './lib';
import { OCCASION_PAGES } from './occasions';

let root: Root | undefined;
let events: string[] = [];

async function mount(card?: DemoCard): Promise<HTMLElement> {
  document.body.innerHTML = '<main id="app"></main>';
  const app = document.getElementById('app') as HTMLElement;
  root = createRoot(app);
  root.render(createElement(Demo, card ? { card } : {}));
  await vi.waitFor(() => expect(app.firstChild).not.toBeNull());
  return app;
}

beforeEach(() => {
  events = [];
  (window as unknown as { goatcounter: unknown }).goatcounter = {
    count: (v: { path: string }) => events.push(v.path),
  };
});

afterEach(() => {
  root?.unmount();
  root = undefined;
  vi.unstubAllGlobals();
});

describe("the example card on Pass the Card's home page", () => {
  it('shows the inside of a signed card: its title and every message, under the page\'s own h1', async () => {
    const app = await mount();
    expect(app.querySelector('h2')?.textContent).toBe(DEMO.heading);
    expect(app.querySelector('.sheet .cover-title')?.textContent).toBe(DEMO.title);
    expect(app.querySelectorAll('.msg')).toHaveLength(DEMO.messages.length);
    expect(app.querySelector('h1')).toBeNull();
    // Looking at the example is not using the app: nothing is counted.
    expect(events).toEqual([]);
  });

  it('takes the visitor to the "Start a card" form', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q }));
    const app = await mount();
    document.body.insertAdjacentHTML('beforeend', '<h2 id="create-title">Start a card</h2><input id="title" />');
    const start = [...app.querySelectorAll('button')].find((b) => b.textContent === 'Start one like this') as HTMLButtonElement;
    start.click();
    expect(document.activeElement?.id).toBe('title');
  });
});

describe('the example cards', () => {
  const demos = [DEMO, ...Object.values(OCCASION_DEMOS)] as DemoCard[];

  it('are cards the app could really hold', () => {
    for (const card of demos) {
      expect(OCCASIONS.map((o) => o.id) as string[], card.title).toContain(card.occasion);
      expect(COVERS.map((c) => c.id) as string[], card.title).toContain(card.cover);
      expect(countChars(card.title)).toBeLessThanOrEqual(LIMITS.title);
      expect(new Set(card.messages.map((m) => m.body)).size).toBe(card.messages.length);
      for (const m of card.messages) {
        expect(FONTS.map((f) => f.id) as string[], m.body).toContain(m.font);
        expect(COLORS.map((c) => c.id) as string[], m.body).toContain(m.color);
        expect(countChars(m.body)).toBeLessThanOrEqual(LIMITS.body);
      }
    }
  });

  it('belong to an occasion that has a page, and match it', () => {
    for (const [id, card] of Object.entries(OCCASION_DEMOS)) {
      expect(card?.occasion).toBe(id);
      expect(OCCASION_PAGES.some((p) => p.id === id), id).toBe(true);
    }
  });

  it('the holiday one has its own heading and its own messages', async () => {
    const app = await mount(HOLIDAY_DEMO);
    expect(app.querySelector('h2')?.textContent).toBe(HOLIDAY_DEMO.heading);
    expect(app.querySelector('.sheet .cover-title')?.textContent).toBe(HOLIDAY_DEMO.title);
    expect(app.querySelectorAll('.msg')).toHaveLength(HOLIDAY_DEMO.messages.length);
    expect(app.textContent).toContain('stapler');
    expect(app.textContent).not.toContain('Priya');
  });
});
