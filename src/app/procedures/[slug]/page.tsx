import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { InRegister } from '@/components/motion/InRegister';
import { Opening } from '@/components/portrait/Opening';
import { CONCERN, VIEW } from '@/content/portraits';
import { getGroup, getProcedure, procedures, proceduresIn } from '@/content/procedures';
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
    <>
      <JsonLd data={procedureSchema(procedure)} />
      <Opening paper={CONCERN[group.concern].paper} view={VIEW[procedure.place]}>
        <nav aria-label="Breadcrumb">
          <Link className="text-link" href={`/services#${group.id}`}>
            {group.title}
          </Link>
        </nav>
        <InRegister as="h1" immediate className="mt-4 font-display text-opening hyphens-auto">
          {procedure.name}
        </InRegister>
        <p className="mt-6 max-w-[25em] text-lead">{procedure.description}</p>
        <Link href={book} className="button mt-8">
          Book a consultation
        </Link>
      </Opening>

      <div data-tone="light" className="bg-chalk gutter pt-16 pb-24 lg:pt-28 lg:pb-32">
        <div className="grid gap-x-12 gap-y-20 lg:grid-cols-12">
          <section className="lg:col-span-6" aria-labelledby="downtime">
            <h2 id="downtime" className="text-soft">
              Downtime
            </h2>
            <p className="mt-2 max-w-[16em] font-display text-title">{procedure.downtime}</p>
            {procedure.recoveryDays ? (
              <div className="mt-10">
                <RecoveryLines days={procedure.recoveryDays} />
                <p className="mt-3 text-soft">
                  Each line is a day, up to day {procedure.recoveryDays[1]}. Yours may differ.
                </p>
              </div>
            ) : null}
            <p className="mt-10 max-w-[32em] text-soft">
              Individual results vary. Suitability is assessed during your consultation, and this page is not
              medical advice.
            </p>
          </section>

          <section className="lg:col-span-5 lg:col-start-8" aria-labelledby="related">
            <h2 id="related" className="text-soft">
              Also considered for this concern
            </h2>
            <ul className="mt-2">
              {related.map(({ slug, name }) => (
                <li key={slug} className="index-row">
                  <Link href={`/procedures/${slug}`} className="block py-3 font-display text-[1.5rem]">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <div data-tone="dark" className="bg-wine gutter pt-6 text-chalk">
        <Footer />
      </div>
    </>
  );
}
