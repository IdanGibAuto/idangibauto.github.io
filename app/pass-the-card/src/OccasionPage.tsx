// One occasion's page, such as /pass-the-card/farewell-card/: the "Start a card"
// form set to that occasion, and ideas for what to write, shown as notes on a
// card. The words are in occasions.ts; each page's module in pages/ names its occasion.
import { CheckList, Container, PageShell, Section, Steps } from '../../src/ui';
import { Demo, OCCASION_DEMOS } from './Demo';
import { COLORS, FONTS } from './lib';
import { Maker } from './Maker';
import { OccasionLinks } from './OccasionLinks';
import { occasionPage } from './occasions';
import { APP, BASE, copyText, toast, track } from './shared';

// The handwriting styles, without the typed one.
const HANDS = FONTS.filter((f) => f.id !== 'serif');

function Ideas({ ideas }: { ideas: string[] }) {
  async function copy(text: string): Promise<void> {
    const ok = await copyText(text);
    toast(ok ? 'Copied. Paste it in the card and make it yours.' : "Couldn't copy it. Select the text instead.");
    if (ok) track('pass-the-card/idea-copy');
  }
  return (
    <div className="sheet" data-theme="idangibauto">
      <ul className="messages ideas">
        {ideas.map((idea, i) => (
          <li key={idea} className={`msg hand-${HANDS[i % HANDS.length].id} ink-${COLORS[i % COLORS.length].id} tilt-${i % 4}`}>
            <p className="msg-body">{idea}</p>
            <div className="msg-actions">
              <button className="msg-link" type="button" onClick={() => void copy(idea)}>
                Copy<span className="sr-only">: {idea}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OccasionPage({ slug }: { slug: string }) {
  const page = occasionPage(slug);
  const demo = OCCASION_DEMOS[page.id];
  return (
    <PageShell app={APP}>
      <Container>
        <section className="pt-8 sm:pt-12" aria-labelledby="hero-title">
          <div>
            <div>
              <h1 id="hero-title" className="text-[2.5rem] leading-[1.02] font-bold tracking-tight sm:text-6xl">
                {`A free group ${page.card} everyone signs by link`}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-base-content/75">{page.intro}</p>
            </div>
            <div className="mt-5">
              <CheckList items={['Free', 'No account', 'No ads']} />
            </div>
          </div>
          <div className="mt-7 sm:mt-9">
            <Maker occasion={page.id} />
          </div>
        </section>

        <Section title="How it works">
          <Steps
            items={[
              { title: 'Start the card', text: 'Write what it should say and pick a colour.' },
              {
                title: 'Pass the link around',
                text: 'Paste it in the group chat or an email. Everyone writes a message in their own handwriting style. Nobody signs up.',
              },
              {
                title: 'Give it',
                text: 'Send the recipient their link: the card opens in front of them. Or print it.',
              },
            ]}
          />
        </Section>

        {demo && (
          <div className="mt-16 sm:mt-20">
            <Demo card={demo} />
          </div>
        )}

        <Section
          id="ideas"
          title={`What to write in ${page.article} ${page.card}`}
          intro="Stuck on a blank card? Borrow one of these and make it yours."
        >
          <Ideas ideas={page.ideas} />
        </Section>

        <Section title="More cards">
          <OccasionLinks except={page.slug} />
          <p className="mt-5 text-base-content/75">
            Something else?{' '}
            <a className="link-text" href={BASE}>
              Start a card for any occasion
            </a>
            .
          </p>
        </Section>
      </Container>
    </PageShell>
  );
}
