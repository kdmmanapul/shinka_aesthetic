import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { Departures } from '@/components/motion/Departures';
import { LineReveal } from '@/components/motion/LineReveal';
import { Questions } from '@/components/Questions';
import { knowledge, type Knowledge } from '@/content/knowledge';
import {
  FIGURE_NOTE,
  getGroup,
  getProcedure,
  OTHER_NAMES,
  type Procedure,
  procedures,
  proceduresIn,
} from '@/content/procedures';
import { casesFor } from '@/content/proof';
import { FigureSection, HoldPlace } from '@/experience/figure/FigureSection';
import { RecoveryLines } from '@/features/procedures/RecoveryLines';
import { ProofCard } from '@/features/proof/ProofCard';
import { pageMetadata } from '@/lib/metadata';
import { faqSchema, procedureSchema } from '@/lib/schema';

export const dynamicParams = false;

export const generateStaticParams = () => procedures.map(({ slug }) => ({ slug }));

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const titleCase = (text: string) => text.replace(/(^| )\w/g, (letter) => letter.toUpperCase());

export async function generateMetadata({ params }: PageProps<'/procedures/[slug]'>): Promise<Metadata> {
  const procedure = getProcedure((await params).slug);
  if (!procedure) return {};
  const { name, description, slug } = procedure;
  const other = OTHER_NAMES[slug]?.[0];
  const full = `${description} Downtime, recovery and booking at Shinka, Aseana City.`;
  return pageMetadata({
    title: `${name}${other ? ` (${titleCase(other)})` : ''} in Parañaque`,
    description: full.length <= 165 ? full : `${description} At Shinka, Aseana City.`,
    path: `/procedures/${slug}`,
  });
}

/** What the clinic's doctors explain most often, in the order people ask. */
function questionsFor({ suits, tell, sessions, questions }: Knowledge) {
  return [
    { question: 'Who is it for?', answer: suits },
    ...(sessions ? [{ question: 'How many sessions will I need?', answer: sessions }] : []),
    {
      question: 'What should I tell the doctor first?',
      answer: 'Before your assessment, tell the doctor about any of these.',
      points: tell,
    },
    ...questions,
  ];
}

function Downtime({ procedure }: { procedure: Procedure }) {
  return (
    <section aria-labelledby="downtime">
      <h2 id="downtime" className="font-mincho text-title">
        Downtime
      </h2>
      <p className="mt-4 max-w-[26em] text-lead">{procedure.downtime}</p>
      {procedure.recoveryDays ? (
        <div className="mt-9">
          <RecoveryLines days={procedure.recoveryDays} />
          <p className="mt-3 text-nibi">
            Each line is a day, up to day {procedure.recoveryDays[1]}. Yours may differ.
          </p>
        </div>
      ) : null}
    </section>
  );
}

export default async function ProcedurePage({ params }: PageProps<'/procedures/[slug]'>) {
  const procedure = getProcedure((await params).slug);
  if (!procedure) notFound();
  const { slug, name } = procedure;
  const group = getGroup(procedure.group);
  const related = proceduresIn(group.id).filter((other) => other.slug !== slug);
  const facts = knowledge[slug];
  const cases = casesFor(slug);
  const other = OTHER_NAMES[slug];
  const book = { pathname: '/consultation', query: { procedure: slug } } as const;

  return (
    <div className="page-enter">
      <JsonLd data={procedureSchema(procedure)} />
      {facts?.questions.length ? <JsonLd data={faqSchema(facts.questions, `/procedures/${slug}`)} /> : null}
      <HoldPlace place={procedure.place} />
      <Departures />
      <FigureSection
        still={`at-${procedure.place}`}
        first
        className="flex min-h-[92svh] items-end gutter pt-[52svh] pb-40 beside:items-center beside:pt-32 beside:pb-56"
      >
        <div className="figure-type figure-beside w-full beside:w-[54%]">
          <nav data-depart aria-label="Breadcrumb">
            <Link className="text-link" href={`/services#${group.id}`}>
              {group.title}
            </Link>
          </nav>
          <LineReveal data-depart as="h1" immediate className="mt-4 font-mincho text-heading hyphens-auto">
            {name}
          </LineReveal>
          <p data-depart className="mt-6 max-w-[30em] text-lead">
            {procedure.description}
          </p>
          <div data-depart className="mt-8 flex flex-wrap gap-3">
            <Link href={book} className="button">
              Book a consultation
            </Link>
            {cases.length ? (
              <a href="#proof" className="button button-quiet">
                See before and after
              </a>
            ) : null}
          </div>
          <p data-depart className="mt-5 text-nibi">
            {FIGURE_NOTE}
          </p>
        </div>
      </FigureSection>

      <div
        data-tone="light"
        className="ground gutter pt-12 pb-20 [--ground:var(--color-gofun)] lg:pt-20 lg:pb-28"
      >
        <div className="ground-edge" aria-hidden="true" />
        <div className="grid gap-x-12 gap-y-16 lg:grid-cols-12 lg:gap-y-24">
          {facts ? (
            <>
              <section className="lg:col-span-6" aria-labelledby="what">
                <h2 id="what" className="font-mincho text-title">
                  What it is
                </h2>
                <p className="mt-4 max-w-[32em] text-lead">{facts.about}</p>
                {other ? (
                  <p className="mt-4 text-nibi">Also called {other.map(lowerFirst).join(' or ')}.</p>
                ) : null}
              </section>
              <section className="lg:col-span-5 lg:col-start-8" aria-labelledby="concerns">
                <h2 id="concerns" className="font-mincho text-title">
                  What people come for
                </h2>
                <ul className="mt-4">
                  {facts.concerns.map((concern) => (
                    <li key={concern} className="index-row py-3">
                      {concern}
                    </li>
                  ))}
                </ul>
              </section>
            </>
          ) : null}
          <div className="lg:col-span-6">
            <Downtime procedure={procedure} />
            {other && !facts ? (
              <p className="mt-6 text-nibi">
                {name} is also called {other.map(lowerFirst).join(' or ')}.
              </p>
            ) : null}
          </div>
          {facts ? (
            <section className="lg:col-span-5 lg:col-start-8" aria-labelledby="recovery">
              <h2 id="recovery" className="font-mincho text-title">
                Recovery and care
              </h2>
              <p className="mt-4 max-w-[34em]">{facts.recovery}</p>
              <p className="mt-4 max-w-[34em]">{facts.care}</p>
              {facts.urgent ? <p className="mt-4 max-w-[34em] font-medium">{facts.urgent}</p> : null}
            </section>
          ) : (
            <Related className="lg:col-span-5 lg:col-start-8" items={related} />
          )}
        </div>
      </div>

      {cases.length ? (
        <section
          id="proof"
          data-tone="light"
          className="ground gutter py-20 [--ground:var(--color-suna)] lg:py-28"
          aria-labelledby="proof-title"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-3">
            <h2 id="proof-title" className="font-mincho text-heading">
              Before and after
            </h2>
            <Link href="/proof-gallery" className="text-link font-medium">
              See the full gallery
            </Link>
          </div>
          <p className="mt-4 max-w-[34em]">
            Real Shinka patients, with their identities protected. Individual results vary.
          </p>
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-20">
            {cases.map((item) => (
              <li key={item.id}>
                <ProofCard item={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div data-tone="light" className="ground gutter pt-20 [--ground:var(--color-gofun)] lg:pt-28">
        {facts ? (
          <div className="grid gap-x-12 gap-y-16 lg:grid-cols-12">
            <section className="lg:col-span-7" aria-labelledby="questions">
              <h2 id="questions" className="mb-4 font-mincho text-title">
                Common questions
              </h2>
              <Questions items={questionsFor(facts)} />
            </section>
            <Related className="lg:col-span-4 lg:col-start-9" items={related} />
          </div>
        ) : null}
        <div className={`flex flex-wrap items-center gap-x-8 gap-y-6 ${facts ? 'mt-20' : ''}`}>
          <Link href={book} className="button">
            Book a consultation
          </Link>
          <p className="max-w-[34em] text-nibi">
            Individual results vary. Suitability is assessed during your consultation, and this page is not
            medical advice.
          </p>
        </div>
        <Footer className="mt-20" />
      </div>
    </div>
  );
}

function Related({ items, className }: { items: readonly Procedure[]; className: string }) {
  return (
    <section className={className} aria-labelledby="related">
      <h2 id="related" className="font-mincho text-title">
        Also considered for this concern
      </h2>
      <ul className="mt-4">
        {items.map(({ slug, name }) => (
          <li key={slug} className="index-row">
            <Link href={`/procedures/${slug}`} className="block py-3 font-medium">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
