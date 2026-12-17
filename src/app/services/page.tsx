import type { Metadata } from 'next';
import { Closing } from '@/components/Closing';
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
      <div className="gutter pt-12 pb-[clamp(5rem,9.5vw,10.5rem)] lg:pt-24">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
          <h1 className="max-w-[11em] font-display text-opening lg:col-span-8">
            A complete treatment menu, edited with intention.
          </h1>
          <p className="max-w-[25em] self-end text-lead lg:col-span-4 lg:pb-2">
            {procedures.length} procedures, arranged by the concern you want to improve. Every plan starts
            with a consultation.
          </p>
        </div>
        <ProcedureIndex />
      </div>
      <Closing />
    </>
  );
}
