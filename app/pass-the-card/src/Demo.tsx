// An example card's inside page: what a card looks like once people have signed
// it. The app's home page shows a farewell card; the holiday card's page shows a
// holiday one. Nothing here talks to the backend; the cards and their messages
// are written for these pages.
import type { CSSProperties } from 'react';

export interface DemoCard {
  occasion: string;
  cover: string;
  title: string;
  /** The line above the example. */
  heading: string;
  messages: readonly { body: string; font: string; color: string }[];
}

export const DEMO: DemoCard = {
  occasion: 'farewell',
  cover: 'sky',
  title: 'Good luck, Priya!',
  heading: 'Inside a card, once the team has signed',
  messages: [
    { body: "Who's going to rescue the printer now? Good luck out there!\n– Marco", font: 'caveat', color: 'blue' },
    { body: 'Thank you for every code review and every terrible pun. Keep in touch.\n– Jen', font: 'patrick', color: 'ink' },
    { body: 'Sad for us, thrilled for you. Go build something great 🚀\n– Sam', font: 'indie', color: 'green' },
    { body: "You made Mondays better. That's not nothing.\n– Ade", font: 'shadows', color: 'purple' },
    { body: 'All the best in the new job. The snack drawer will miss you most.\n– Lior', font: 'serif', color: 'red' },
    { body: "Best desk neighbour I ever had. Don't be a stranger!\n– Kim", font: 'caveat', color: 'ink' },
  ],
};

export const HOLIDAY_DEMO: DemoCard = {
  occasion: 'holidays',
  cover: 'night',
  title: 'Happy holidays, team!',
  heading: 'Inside a holiday card, once the team has signed',
  messages: [
    { body: "Best team I've had. Now go eat too much and sleep in.\n– Marco", font: 'caveat', color: 'blue' },
    { body: 'Happy holidays, everyone! See you in January, well rested.\n– Jen', font: 'patrick', color: 'ink' },
    { body: "Thank you for a year of rescuing each other's deadlines ❄️\n– Sam", font: 'indie', color: 'green' },
    { body: "Merry Christmas! Whoever has my stapler: keep it, it's a gift.\n– Ade", font: 'shadows', color: 'purple' },
    { body: 'Happy Hanukkah, and happy everything. Proud of what we made this year.\n– Lior', font: 'serif', color: 'red' },
    { body: 'To a new year with fewer meetings. Cheers, all!\n– Kim', font: 'caveat', color: 'ink' },
  ],
};

/** The example an occasion's page shows, by occasion id. */
export const OCCASION_DEMOS: Record<string, DemoCard | undefined> = { holidays: HOLIDAY_DEMO };

/** Puts the visitor in the "Start a card" form. */
function startOne(): void {
  const form = document.getElementById('create-title');
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  form?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  (document.getElementById('title') as HTMLInputElement | null)?.focus({ preventScroll: true });
}

export function Demo({ card = DEMO }: { card?: DemoCard }) {
  return (
    <section className="demo" aria-labelledby="demo-heading">
      <h2 id="demo-heading" className="mb-6 text-2xl font-bold sm:text-3xl">
        {card.heading}
      </h2>
      <div className="sheet" data-theme="idangibauto">
        <header className="sheet-head">
          <p className="sheet-kicker">An example</p>
          <p className="cover-title" dir="auto">
            {card.title}
          </p>
          <p className="cover-count">{card.messages.length} messages</p>
        </header>
        <ol className="messages" aria-label="Messages on the example card">
          {card.messages.map((m, i) => (
            <li key={m.body} className={`msg hand-${m.font} ink-${m.color} tilt-${i % 4}`} style={{ '--i': i } as CSSProperties}>
              <p className="msg-body">{m.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-center">
          <button className="btn btn-primary rounded-full px-6" type="button" onClick={startOne}>
            Start one like this
          </button>
        </p>
      </div>
    </section>
  );
}
