import type { Metadata } from 'next';
import { ContactList } from '@/components/ContactList';
import { Footer } from '@/components/layout/Footer';
import { InRegister } from '@/components/motion/InRegister';
import { Opening } from '@/components/portrait/Opening';
import { clinic } from '@/content/clinic';
import { canDeliver } from '@/features/consultation/deliver';
import { InquiryForm } from '@/features/consultation/InquiryForm';

export const metadata: Metadata = {
  title: 'Book a Consultation',
  description: `Request a private consultation at SHINKA in Aseana City, Parañaque. Open ${clinic.hours.display}. Call ${clinic.phone.display}, or message us on WhatsApp or Messenger.`,
  alternates: { canonical: '/consultation' },
};

export default function ConsultationPage() {
  return (
    <>
      <Opening paper="mist" view={{ picture: 'glasses', x: 0.5, y: 0.45, zoom: 1.45, at: 0.75 }}>
        <InRegister as="h1" immediate className="max-w-[8em] font-display text-opening">
          Book your private consultation.
        </InRegister>
        <p className="mt-6 max-w-[24em] text-lead">
          Tell us what you want to improve, and we’ll guide the next step.
        </p>
      </Opening>
      <div data-tone="light" className="bg-chalk gutter pt-14 pb-24 lg:pt-24 lg:pb-32">
        <div className="grid gap-x-12 gap-y-20 lg:grid-cols-12">
          <section className="lg:col-span-7" aria-label="Consultation request">
            <InquiryForm delivers={canDeliver} />
          </section>
          <aside className="lg:col-span-4 lg:col-start-9" aria-label="Clinic details">
            <div className="lg:sticky lg:top-28">
              <ContactList />
              <p className="mt-7">
                <span className="text-soft">Payment</span>
                <br />
                {clinic.payments.join(', ')}
              </p>
            </div>
          </aside>
        </div>
      </div>
      <div data-tone="dark" className="bg-wine gutter pt-6 text-chalk">
        <Footer />
      </div>
    </>
  );
}
