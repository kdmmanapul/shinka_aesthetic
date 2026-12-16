import type { Metadata } from 'next';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { procedures } from '@/content/procedures';
import { Clearing, HoldScene, SandSection } from '@/experience/sand/SandSection';
import { ProcedureIndex } from '@/features/procedures/ProcedureIndex';

export const metadata: Metadata = {
  title: 'Procedures and Treatments',
  description: `All ${procedures.length} cosmetic surgery, skin, body, hair and wellness procedures offered at SHINKA in Parañaque, with typical downtime for each.`,
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  return (
    <div className="page-enter">
      <HoldScene scene="waves" />
      <SandSection still="waves" first className="flex min-h-[72svh] items-end gutter pt-32 pb-40 lg:pb-56">
        <Clearing className="w-fit">
          <LineReveal as="h1" immediate className="max-w-[12em] font-mincho text-heading">
            A complete treatment menu, edited with intention.
          </LineReveal>
          <p className="mt-6 max-w-[30em] text-lead">
            {procedures.length} procedures, arranged by the concern you want to improve. Every plan starts
            with a consultation.
          </p>
        </Clearing>
      </SandSection>
      <div data-tone="light" className="ground gutter pt-12 [--ground:var(--color-gofun)]">
        <div className="ground-edge" aria-hidden="true" />
        <ProcedureIndex />
        <Footer className="mt-16" />
      </div>
    </div>
  );
}
