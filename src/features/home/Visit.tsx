import Link from 'next/link';
import { ContactList } from '@/components/ContactList';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { Clearing, SandSection, SceneMark } from '@/experience/sand/SandSection';

/** Closing time. The same stone, in the last light of the clinic day. */
export function Visit() {
  return (
    <SandSection still="dusk" tone="dark" id="visit" className="text-gofun">
      <SceneMark scene="dusk" at="-110svh" />
      <SceneMark scene="dusk" at="0" />
      <SceneMark scene="closing" at="calc(100% - 100svh)" />
      <div className="flex min-h-[135svh] flex-col justify-end gutter pt-[62svh] lg:min-h-[120svh] lg:pt-48">
        <Clearing className="pb-12 lg:w-[58%] lg:pb-20">
          <LineReveal as="h2" className="max-w-[7.5em] font-mincho text-display">
            Come as you are.
          </LineReveal>
          <p className="mt-6 max-w-[28em] text-lead">
            Book your private consultation. Tell us what you want to improve, and we’ll guide the next step.
          </p>
          <Link href="/consultation" className="button mt-8">
            Book a consultation
          </Link>
          <ContactList brief className="mt-12 sm:grid-cols-2 lg:mt-16" />
        </Clearing>
        <Clearing>
          <Footer />
        </Clearing>
      </div>
    </SandSection>
  );
}
