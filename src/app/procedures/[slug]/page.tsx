import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Closing } from '@/components/Closing';
import { JsonLd } from '@/components/JsonLd';
import { Opening } from '@/components/mirror/Opening';
import { VIEW } from '@/content/pictures';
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

  return (
    <>
      <JsonLd data={procedureSchema(procedure)} />
      <Opening view={VIEW[procedure.place]}>
        <nav aria-label="Breadcrumb">
          <Link className="text-link inline-block py-2" href={`/services#${group.id}`}>
            {group.title}
          </Link>
        </nav>
        <h1 className="mt-3 max-w-[10em] font-display text-opening">{procedure.name}</h1>
        <p className="mt-6 max-w-[27em] text-lead">{procedure.description}</p>
        <Link
          href={{ pathname: '/consultation', query: { procedure: procedure.slug } }}
          className="button mt-8"
        >
          Book a consultation
        </Link>
      </Opening>

      <div className="grid gap-x-12 gap-y-20 gutter section lg:grid-cols-12">
        <section className="lg:col-span-6" aria-labelledby="downtime">
          <h2 id="downtime" className="text-soft">
            Downtime
          </h2>
          <p className="mt-3 max-w-[17em] font-display text-title lg:text-[2.2rem]">{procedure.downtime}</p>
          {procedure.recoveryDays ? (
            <div className="mt-10">
              <RecoveryLines days={procedure.recoveryDays} />
              <p className="mt-4 text-soft">
                Each line is a day, up to day {procedure.recoveryDays[1]}. Yours may differ.
              </p>
            </div>
          ) : null}
          <p className="mt-10 max-w-[34em] text-soft">
            Individual results vary. Suitability is assessed during your consultation, and this page is not
            medical advice.
          </p>
        </section>

        <section className="lg:col-span-5 lg:col-start-8" aria-labelledby="related">
          <h2 id="related" className="text-soft">
            Also considered for this concern
          </h2>
          <ul className="mt-4">
            {related.map(({ slug, name }) => (
              <li key={slug} className="index-row">
                <Link
                  href={`/procedures/${slug}`}
                  className="block py-3.5 font-display text-[1.35rem] leading-snug"
                >
                  <span className="row-title">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Closing procedure={procedure.slug} />
    </>
  );
}
