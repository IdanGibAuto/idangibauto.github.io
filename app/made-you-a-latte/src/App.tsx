// Made You a Latte's page (/made-you-a-latte/): the cup first, then four questions.
// Rendered to HTML at build time, then hydrated (data-hydrate in index.html).
import { Container, Faq, PageShell, Section } from '../../src/ui';
import { Stage } from './Stage';
import { EN } from './words/en';

/** `listed` is false only on the workbench (lab.html), before the app is in apps.json: the frame is then the store's own. */
export function LattePage({ listed = true }: { listed?: boolean }) {
  const t = EN;
  return (
    <PageShell app={listed ? 'made-you-a-latte' : undefined}>
      <Container>
        <section>
          <Stage t={t} />
        </section>
        <Section id="questions" title={t.faqTitle} className="portal-hide">
          <Faq items={t.faq} />
        </Section>
      </Container>
    </PageShell>
  );
}

export default function App() {
  return <LattePage />;
}
