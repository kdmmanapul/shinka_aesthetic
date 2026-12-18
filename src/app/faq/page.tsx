import Link from 'next/link';
import { ContactList } from '@/components/ContactList';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { Questions } from '@/components/Questions';
import { faq } from '@/content/faq';
import { Clearing, HoldScene, SandSection } from '@/experience/sand/SandSection';
import { pageMetadata } from '@/lib/metadata';
import { faqSchema } from '@/lib/schema';

export const metadata = pageMetadata({
  title: 'Questions About Surgery and Treatments',
  description:
    'Plain answers from Shinka in Parañaque about consultations, cosmetic surgery recovery, results, how prices are decided, payment, parking and our doctors.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <div className="page-enter">
      <JsonLd
        data={faqSchema(
          faq.flatMap(({ questions }) => questions),
          '/faq',
        )}
      />
      <HoldScene scene="consultation" />
      <SandSection
        still="garden"
        first
        className="flex min-h-[64svh] items-end gutter pt-32 pb-28 lg:min-h-[70svh] lg:pb-52"
      >
        <Clearing className="w-fit">
          <LineReveal as="h1" immediate className="max-w-[11em] font-mincho text-heading">
            Questions people ask before they book.
          </LineReveal>
          <p className="mt-6 max-w-[28em] text-lead">
            Short answers about consultations, recovery, results and cost.
          </p>
        </Clearing>
      </SandSection>

      <div
        data-tone="light"
        className="ground gutter pt-12 pb-24 [--ground:var(--color-gofun)] lg:pt-20 lg:pb-36"
      >
        <div className="ground-edge" aria-hidden="true" />
        <div className="space-y-16 lg:space-y-24">
          {faq.map(({ id, title, questions }) => (
            <section
              key={id}
              id={id}
              className="grid gap-x-12 gap-y-5 lg:grid-cols-12"
              aria-labelledby={`${id}-title`}
            >
              <h2 id={`${id}-title`} className="font-mincho text-title lg:col-span-4">
                {title}
              </h2>
              <div className="lg:col-span-8">
                <Questions items={questions} />
              </div>
            </section>
          ))}
        </div>
      </div>

      <section
        data-tone="dark"
        className="ground gutter pt-20 text-gofun [--ground:var(--color-koke)] lg:pt-28"
        aria-labelledby="ask"
      >
        <div className="grid gap-x-12 gap-y-12 pb-20 lg:grid-cols-12 lg:pb-28">
          <div className="lg:col-span-5">
            <h2 id="ask" className="max-w-[9em] font-mincho text-heading">
              Ask us your own question.
            </h2>
            <Link href="/consultation" className="button mt-8">
              Book a consultation
            </Link>
          </div>
          <ContactList className="sm:grid-cols-2 lg:col-span-6 lg:col-start-7" />
        </div>
        <Footer />
      </section>
    </div>
  );
}
