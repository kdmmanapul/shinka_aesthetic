import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { type ConcernId, getGroup, getProcedure, procedures, proceduresIn } from '@/content/procedures';
import { Clearing, HoldScene, SandSection } from '@/experience/sand/SandSection';
import { type SceneName } from '@/experience/sand/scenes';
import { RecoveryLines } from '@/features/procedures/RecoveryLines';
import { procedureSchema } from '@/lib/schema';

const SCENES: Record<ConcernId, SceneName> = {
  face: 'concerns',
  body: 'body',
  skin: 'skin',
  hair: 'hair',
  wellness: 'wellness',
};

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
      <HoldScene scene={SCENES[group.concern]} area={procedure.area} />
      <SandSection
        still={group.concern === 'face' ? 'concerns' : 'waves'}
        first
        className="flex min-h-[92svh] items-end gutter pt-[52svh] pb-40 lg:items-center lg:pt-32 lg:pb-56"
      >
        <Clearing className="w-full lg:w-[54%]">
          <nav aria-label="Breadcrumb">
            <Link className="text-link" href={`/services#${group.id}`}>
              {group.title}
            </Link>
          </nav>
          <LineReveal as="h1" immediate className="mt-4 font-mincho text-heading hyphens-auto">
            {procedure.name}
          </LineReveal>
          <p className="mt-6 max-w-[30em] text-lead">{procedure.description}</p>
          <Link href={book} className="button mt-8">
            Book a consultation
          </Link>
        </Clearing>
      </SandSection>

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
