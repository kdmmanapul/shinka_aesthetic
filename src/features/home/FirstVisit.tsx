import Image from 'next/image';
import Link from 'next/link';
import { LineReveal } from '@/components/motion/LineReveal';
import { RakeReveal } from '@/components/motion/RakeReveal';
import { Questions } from '@/components/Questions';
import { firstQuestions } from '@/content/faq';

const STEPS = [
  {
    title: 'Book a time',
    text: 'Choose an online or in-person consultation. Walk-ins are welcome when there is space.',
  },
  {
    title: 'Talk with the doctor',
    text: 'You go through your concerns and medical history, then your options, risks, recovery and costs.',
  },
  {
    title: 'Plan what follows',
    text: 'If you go ahead, we set your procedure and your follow-up visits together.',
  },
] as const;

/** What happens after booking, in the real clinic, and the questions that hold people back. */
export function FirstVisit() {
  return (
    <section
      id="first-visit"
      data-tone="light"
      className="ground scroll-mt-0 gutter pt-16 pb-32 [--ground:var(--color-suna)] lg:pt-28 lg:pb-52"
      aria-labelledby="first-visit-title"
    >
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-center">
        <figure className="lg:col-span-7">
          <RakeReveal>
            <Image
              src="/assets/images/clinic/reception.webp"
              alt="The reception of the Shinka clinic: a white marble desk before a lit arch with the Shinka sign."
              width={2000}
              height={1333}
              sizes="(min-width: 1024px) 56vw, 92vw"
              className="h-auto w-full"
            />
          </RakeReveal>
          <figcaption className="mt-3 text-nibi">Our reception in MidPark Towers, Aseana City</figcaption>
        </figure>
        <div className="lg:col-span-4 lg:col-start-9">
          <LineReveal as="h2" id="first-visit-title" className="font-mincho text-heading">
            Your first visit
          </LineReveal>
          <ol className="mt-8">
            {STEPS.map(({ title, text }) => (
              <li key={title} className="index-row py-5">
                <h3 className="font-mincho text-title">{title}</h3>
                <p className="mt-1.5 max-w-[28em]">{text}</p>
              </li>
            ))}
          </ol>
          <Link href="/consultation" className="button mt-6">
            Book a consultation
          </Link>
        </div>
      </div>

      <div className="mt-24 grid gap-x-12 gap-y-6 lg:mt-36 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-mincho text-title">Before you book</h2>
          <p className="mt-4">
            <Link href="/faq" className="text-link font-medium">
              Read all questions
            </Link>
          </p>
        </div>
        <div className="lg:col-span-8">
          <Questions items={firstQuestions} />
        </div>
      </div>
      <div className="ground-edge ground-edge-bottom" aria-hidden="true" />
    </section>
  );
}
