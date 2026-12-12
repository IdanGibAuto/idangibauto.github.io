// Pass the Card's home page (/pass-the-card/): the card being made stands on the
// stage beside the "Start a card" form. Rendered to HTML at build time, then
// hydrated (data-hydrate in index.html).
import { useEffect, useState } from 'react';
import { CheckList, Container, Faq, PageShell, Section, Steps, aboutHref } from '../../src/ui';
import { Demo } from './Demo';
import { CARD_PATH } from './lib';
import { Maker } from './Maker';
import { OccasionLinks } from './OccasionLinks';
import { APP, store, type MyCard } from './shared';

/** Cards made on this device. Read after the page loads, so the built HTML stays the same for everyone. */
function MyCards() {
  const [cards, setCards] = useState<MyCard[]>([]);
  useEffect(() => setCards(store.myCards()), []);
  if (cards.length === 0) return null;
  return (
    <section id="my-cards" aria-labelledby="my-cards-title" className="mt-10">
      <h2 id="my-cards-title" className="text-lg font-bold">
        Your cards on this device
      </h2>
      <ul className="mt-3 divide-y divide-base-300 overflow-hidden rounded-box border border-base-300">
        {cards.map((c) => (
          <li key={c.id}>
            <a
              href={`${CARD_PATH}#${c.id}`}
              className="flex items-center justify-between gap-4 px-4 py-3 font-medium hover:bg-base-200"
            >
              <span className="truncate">{c.title || 'Untitled card'}</span>
              <span className="shrink-0 text-sm text-primary">Open</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function HomePage() {
  return (
    <PageShell app={APP}>
      <Container>
        <section className="pt-8 sm:pt-12" aria-labelledby="hero-title">
          <div>
            <div>
              <h1 id="hero-title" className="text-[2.5rem] leading-[1.02] font-bold tracking-tight sm:text-6xl">
                A pop-up group card everyone signs, by link
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-base-content/75">
                Start one in 15 seconds, drop the link in your group chat, and everyone adds a message. It opens like a
                real card.
              </p>
            </div>
            <div className="mt-5">
              <CheckList items={['Free', 'No account', 'No ads']} />
            </div>
          </div>
          <div className="mt-7 sm:mt-9">
            <Maker />
          </div>
          <MyCards />
        </section>

        <Section title="How it works">
          <Steps
            items={[
              { title: 'Start a card', text: 'Pick the occasion and write what it should say. Done.' },
              {
                title: 'Pass the link around',
                text: 'Paste it in the team chat, the family group or an email. Everyone writes a message in their own handwriting style and ink. Nobody signs up for anything.',
              },
              {
                title: 'Give it',
                text: 'Send the recipient their link: the card opens in front of them, with every message inside. Or print it.',
              },
            ]}
          />
        </Section>

        <div className="mt-16 sm:mt-20">
          <Demo />
        </div>

        <Section title="Good for" intro="Each has ideas for what to write.">
          <OccasionLinks />
        </Section>

        <Section title="Questions">
          <div className="max-w-3xl">
            <Faq
              items={[
                {
                  q: 'Is it really free?',
                  a: 'Yes. There is no paid plan, no ads and no "upgrade to see all messages". A card takes up to 300 messages. Cards are text only (no photos, GIFs or videos), which is why it costs almost nothing to run.',
                },
                {
                  q: 'Who can see a card?',
                  a: "Only people who have its link. Cards are not listed anywhere and search engines are told not to index them. Don't write anything on a card you wouldn't write on a paper one.",
                },
                {
                  q: 'Can I fix or remove a message?',
                  a: 'Signers can edit or delete their own message from the device they wrote it on. The organiser can remove any message, close the card for signing, or delete the whole card.',
                },
                {
                  q: 'What do you store?',
                  a: (
                    <>
                      The card's title and note, and the messages. No names, emails or accounts, and no cookies.
                      Everything is deleted after one year. Details are on the{' '}
                      <a className="link-text" href={aboutHref(APP)}>
                        About page
                      </a>
                      .
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Section>
      </Container>
    </PageShell>
  );
}
