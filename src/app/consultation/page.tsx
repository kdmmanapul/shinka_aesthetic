import type { Metadata } from 'next';
import { Sheet } from '@/components/mirror/Sheet';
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
    <div className="booking">
      <div className="wall booking-wall">
        <div className="sheet" aria-hidden="true">
          <Sheet name="mirror-empty" tall="mirror-empty-tall" eager />
        </div>
      </div>
      <div className="booking-form">
        <h1 className="max-w-[10em] font-display text-heading">Book your private consultation.</h1>
        <p className="mt-5 max-w-[27em] text-lead">
          Tell us what you want to improve, and we’ll guide the next step.
        </p>
        <section className="mt-12 lg:mt-14" aria-label="Consultation request">
          <InquiryForm delivers={canDeliver} />
        </section>
        <p className="mt-14 border-t border-line pt-7 text-soft">
          Prefer to talk? Call{' '}
          <a className="text-link text-ink" href={`tel:${clinic.phone.e164}`}>
            {clinic.phone.display}
          </a>{' '}
          or message us on{' '}
          <a className="text-link text-ink" href={clinic.links.whatsapp} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          . We accept {clinic.payments.slice(0, -1).join(', ')} and {clinic.payments.at(-1)}.
        </p>
      </div>
    </div>
  );
}
