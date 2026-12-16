import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { Departures } from '@/components/motion/Departures';
import { LineReveal } from '@/components/motion/LineReveal';
import { FIGURE_NOTE, getGroup, getProcedure, procedures, proceduresIn } from '@/content/procedures';
import { FigureSection, HoldPlace } from '@/experience/figure/FigureSection';
import { RecoveryLines } from '@/features/procedures/RecoveryLines';
import { procedureSchema } from '@/lib/schema';

export const dynamicParams = false;

export const generateStaticParams = () => procedures.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<'/procedures/[slug]'>): Promise<Metadata> {
  const procedure = getProcedure((await params).slug);
  if (!procedure) return {};
  return {
    title: `${procedure.name} in Parañaque`,
    description: `${procedure.description} Downtime: ${procedure.downtime}`,
    alternates: { canonical: `/procedures/${procedure.slug}` },
  };
}

export default async function ProcedurePage({ params }: PageProps<'/procedures/[slug]'>) {
  const procedure = getProcedure((await params).slug);
  if (!procedure) notFound();
  const group = getGroup(procedure.group);
  const related = proceduresIn(group.id).filter(({ slug }) => slug !== procedure.slug);
  const book = { pathname: '/consultation', query: { procedure: procedure.slug } } as const;

  return (
    <div className="page-enter">
      <JsonLd data={procedureSchema(procedure)} />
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
            {procedure.name}
          </LineReveal>
          <p data-depart className="mt-6 max-w-[30em] text-lead">
            {procedure.description}
          </p>
          <Link data-depart href={book} className="button mt-8">
            Book a consultation
          </Link>
          <p data-depart className="mt-5 text-nibi">
            {FIGURE_NOTE}
          </p>
        </div>
      </FigureSection>

      <div data-tone="light" className="ground gutter pt-12 [--ground:var(--color-gofun)] lg:pt-20">
        <div className="ground-edge" aria-hidden="true" />
        <div className="grid gap-x-12 gap-y-16 lg:grid-cols-12">
          <section className="lg:col-span-6" aria-labelledby="downtime">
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
            <p className="mt-8 max-w-[34em] text-nibi">
              Individual results vary. Suitability is assessed during your consultation, and this page is not
              medical advice.
            </p>
          </section>

          <section className="lg:col-span-5 lg:col-start-8" aria-labelledby="related">
            <h2 id="related" className="font-mincho text-title">
              Also considered for this concern
            </h2>
            <ul className="mt-4">
              {related.map(({ slug, name }) => (
                <li key={slug} className="index-row">
                  <Link href={`/procedures/${slug}`} className="block py-3 font-medium">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <Footer className="mt-24" />
      </div>
    </div>
  );
}
