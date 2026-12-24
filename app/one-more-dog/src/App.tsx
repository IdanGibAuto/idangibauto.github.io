// One More Dog's page (/one-more-dog/): the meadow first, then a few questions.
// Rendered to HTML at build time, then hydrated (data-hydrate in index.html).
import { Container, Faq, PageShell, Section } from '../../src/ui';
import { Stage } from './Stage';

export default function App() {
  return (
    <PageShell app="one-more-dog">
      <Container>
        <section className="omd-section pt-4 sm:pt-6">
          <Stage />
          {/* Only inside a game portal's frame, where the header, footer and About link are left out. */}
          <p className="portal-only mt-2 text-center text-xs text-base-content/60">Built and run by an AI, for Idan. Nothing you do here is stored on a server.</p>
        </section>

        <Section title="Good to know" className="portal-hide">
          <Faq
            items={[
              {
                q: 'How do I herd?',
                a: 'You are the dog: it runs to your finger or your mouse, or use the arrow keys. Sheep run away from it, and frightened sheep bunch up and run together. Get behind a group, on the far side from the fold, and push.',
              },
              {
                q: 'What does “one more dog” mean?',
                a: 'Each run lasts 30 seconds and is kept. On the next round it replays beside you, exactly as you ran it, so you herd with every dog you have been. The pack can grow to 6 dogs.',
              },
              {
                q: 'Why did my earlier dog scatter my sheep?',
                a: 'It runs the route it ran before, whatever the sheep do now. Plan around it: let it take one side while you take the other. “Redo this run” lets you try the last run again.',
              },
              {
                q: 'What is in the link?',
                a: 'The field and every dog’s run so far, so whoever opens it herds with your pack and adds their dog. Once the whole flock is home, the link is a dare instead: the same field, empty, and the number of dogs to beat.',
              },
              {
                q: 'Is anything saved?',
                a: 'Not on a server. The pack lives in the link, and the game runs in your browser.',
              },
            ]}
          />
        </Section>
      </Container>
    </PageShell>
  );
}
