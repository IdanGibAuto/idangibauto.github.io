// Made You a Latte's page (/made-you-a-latte/): the cup first, then four questions.
// Rendered to HTML at build time, then hydrated (data-hydrate in index.html).
import { Container, Faq, PageShell, Section } from '../../src/ui';
import * as latte from './latte';
import { Stage } from './Stage';
import { EN } from './words/en';

// On the dev server only, for scripts/latte-lab.mjs: the stand-ins and the count, on the real page.
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __latte: typeof latte }).__latte = latte;

export function LattePage() {
  const t = EN;
  return (
    <PageShell app="made-you-a-latte">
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
