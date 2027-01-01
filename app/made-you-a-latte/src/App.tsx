// Made You a Latte's page in any language (/made-you-a-latte/ is English; src/pages/ has the others):
// the cup first, then the languages and four questions.
// Rendered to HTML at build time, then hydrated (data-hydrate in index.html).
import { Container, Faq, Languages, PageShell, Section } from '../../src/ui';
import * as latte from './latte';
import { Stage } from './Stage';
import { EN, type Words } from './words/en';

// On the dev server only, for scripts/latte-lab.mjs: the stand-ins and the count, on the real page.
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __latte: typeof latte }).__latte = latte;

export function LattePage({ t = EN }: { t?: Words }) {
  return (
    <PageShell app="made-you-a-latte" words={t.frame}>
      <Container>
        <section>
          <Stage t={t} />
        </section>
        <Languages app="made-you-a-latte" current={t.lang} className="portal-hide mt-8" />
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
