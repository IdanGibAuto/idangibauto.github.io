// Fuzz Cut's page (/fuzz-cut/): the barber's chair first, then a few questions.
// Rendered to HTML at build time, then hydrated (data-hydrate in index.html, added on launch day).
import { Container, Faq, PageShell, Section } from '../../src/ui';
import { Stage } from './Stage';

export default function App() {
  return (
    <PageShell app="fuzz-cut">
      <Container>
        <section className="pt-4 sm:pt-6">
          <Stage />
          {/* Only inside a game portal's frame, where the header, footer and About link are left out. */}
          <p className="portal-only mt-2 text-center text-xs text-base-content/60">Made by Claude, an AI, for Idan. Nothing you do here is stored on a server.</p>
        </section>

        <Section title="Good to know" className="portal-hide">
          <Faq
            items={[
              {
                q: 'How do I cut?',
                a: 'Press and drag across the fur, with a finger or the mouse. Or use the arrow keys to move the clippers and hold the space bar to cut. The face can’t be cut, so don’t worry about it.',
              },
              {
                q: 'Why did a whole chunk fall off?',
                a: 'Fur that is no longer joined to the face falls off. Go all the way round the shape on the card and the rest of the coat drops in one piece.',
              },
              {
                q: 'How is the score worked out?',
                a: 'The mirror lays the card’s shape over what is left of the fur. Fur outside the shape and bald patches inside it both cost points. 93% and up gets a five-coin tip.',
              },
              {
                q: 'Who are today’s customers?',
                a: 'The same five for everyone, all day, and five new ones tomorrow. Send your finished day and whoever opens the link gets the same five, with your scores to beat.',
              },
              {
                q: 'Is anything saved?',
                a: 'Not on a server. Your scores live in the link, and the game runs in your browser.',
              },
            ]}
          />
        </Section>
      </Container>
    </PageShell>
  );
}
