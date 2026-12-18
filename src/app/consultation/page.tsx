import type { Metadata } from 'next';
import { ContactList } from '@/components/ContactList';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { clinic } from '@/content/clinic';
import { Clearing, HoldScene, SandSection } from '@/experience/sand/SandSection';
import { canDeliver } from '@/features/consultation/deliver';
import { InquiryForm } from '@/features/consultation/InquiryForm';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Book a Consultation in Aseana City, Parañaque',
  description: `Request a private consultation at SHINKA in Aseana City, Parañaque. Open ${clinic.hours.display}. Call ${clinic.phone.display} or message us on WhatsApp.`,
  path: '/consultation',
});

export default function ConsultationPage() {
  return (
    <div className="page-enter">
      <HoldScene scene="consultation" />
      <SandSection
        still="garden"
        first
        className="flex min-h-[64svh] items-end gutter pt-32 pb-28 lg:min-h-[70svh] lg:pb-52"
      >
        <Clearing className="w-fit">
          <LineReveal as="h1" immediate className="max-w-[10em] font-mincho text-heading">
            Book your private consultation.
          </LineReveal>
          <p className="mt-6 max-w-[26em] text-lead">
            Tell us what you want to improve, and we’ll guide the next step.
          </p>
        </Clearing>
      </SandSection>
      <div data-tone="light" className="ground gutter pt-12 [--ground:var(--color-gofun)] lg:pt-16">
        <div className="ground-edge" aria-hidden="true" />
        <div className="grid gap-x-12 gap-y-20 lg:grid-cols-12">
          <section className="lg:col-span-7" aria-label="Consultation request">
            <InquiryForm delivers={canDeliver} />
          </section>
          <aside className="lg:col-span-4 lg:col-start-9" aria-label="Clinic details">
            <div className="lg:sticky lg:top-28">
              <ContactList />
              <p className="mt-7">
                <span className="opacity-80">Payment</span>
                <br />
                {clinic.payments.join(', ')}
              </p>
            </div>
          </aside>
        </div>
        <Footer className="mt-24" />
      </div>
    </div>
  );
}
