// Fuzz Cut's page in any language: the barber's chair first, then the languages and a few questions.
// Rendered to HTML at build time, then hydrated (data-hydrate in each index.html).
import { Container, Faq, Languages, PageShell, Section } from '../../src/ui';
import { PORTAL_BUILD } from '../../src/shared/portal';
import { Stage } from './Stage';
import type { Words } from './words/en';

export function FuzzCutPage({ t }: { t: Words }) {
  return (
    <PageShell app="fuzz-cut" words={t.frame}>
      <Container>
        <section className="pt-4 sm:pt-6">
          <Stage t={t} />
          {/* Only inside a game portal's frame, where the header, footer and About link are left out. */}
          <p className="portal-only mt-2 text-center text-xs text-base-content/60">{t.madeBy}</p>
        </section>

        {!PORTAL_BUILD && (
          <>
            <Languages app="fuzz-cut" current={t.lang} className="portal-hide mt-8" />

            <Section id="questions" title={t.faqTitle} className="portal-hide">
              <Faq items={t.faq} />
            </Section>
          </>
        )}
      </Container>
    </PageShell>
  );
}
