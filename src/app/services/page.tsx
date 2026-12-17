import type { Metadata } from 'next';
import { Footer } from '@/components/layout/Footer';
import { InRegister } from '@/components/motion/InRegister';
import { Opening } from '@/components/portrait/Opening';
import { procedures } from '@/content/procedures';
import { ProcedureIndex } from '@/features/procedures/ProcedureIndex';

export const metadata: Metadata = {
  title: 'Procedures and Treatments',
  description: `All ${procedures.length} cosmetic surgery, skin, body, hair and wellness procedures offered at SHINKA in Parañaque, with typical downtime for each.`,
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  return (
    <>
      <Opening paper="lilac" view={{ picture: 'curls', x: 0.5, y: 0.5, zoom: 1.2, at: 0.75 }}>
        <InRegister as="h1" immediate className="max-w-[9em] font-display text-opening">
          A complete treatment menu, edited with intention.
        </InRegister>
        <p className="mt-6 max-w-[25em] text-lead">
          {procedures.length} procedures, arranged by the concern you want to improve. Every plan starts with
          a consultation.
        </p>
      </Opening>
      <div data-tone="light" className="bg-chalk gutter pt-14 pb-24 lg:pt-24 lg:pb-32">
        <ProcedureIndex />
      </div>
      <div data-tone="dark" className="bg-wine gutter pt-6 text-chalk">
        <Footer />
      </div>
    </>
  );
}
