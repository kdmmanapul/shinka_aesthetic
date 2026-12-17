import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactList } from '@/components/ContactList';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { InRegister } from '@/components/motion/InRegister';
import { Opening } from '@/components/portrait/Opening';
import { manifesto } from '@/content/philosophy';
import { NameMeaning } from '@/features/about/NameMeaning';
import { DoctorProfiles } from '@/features/doctors/DoctorProfiles';
import { doctorsSchema } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'About the Clinic and Our Doctors',
  description:
    'SHINKA approaches cosmetic surgery and aesthetic medicine with precision and purpose. Meet Dr. John Christian Hermoso and Dr. Kristina Joy Caras.',
  alternates: { canonical: '/about-us' },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={doctorsSchema()} />
      <Opening paper="rose" view={{ picture: 'elder', x: 0.5, y: 0.5, zoom: 1.2, at: 0.76 }}>
        <InRegister as="h1" immediate className="max-w-[9.5em] font-display text-opening">
          A quieter standard of care, led by surgical judgment.
        </InRegister>
        <p className="mt-6 max-w-[26em] text-lead">
          At SHINKA, cosmetic surgery and aesthetic medicine are approached with precision and purpose,
          preserving identity while enhancing natural harmony.
        </p>
      </Opening>

      <NameMeaning />

      <section data-tone="light" className="bg-chalk" aria-labelledby="manifesto">
        <h2 id="manifesto" className="gutter pb-8 font-display text-title lg:pb-12">
          The Shinka manifesto
        </h2>
        <ul>
          {manifesto.map((line, index) => (
            <li
              key={line}
              className={`paper-${(['mist', 'rose', 'celadon', 'straw'] as const)[index]} gutter py-9 font-display text-heading lg:py-14`}
            >
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section id="doctors" data-tone="light" className="bg-chalk pb-24 lg:pb-36" aria-label="Our doctors">
        <DoctorProfiles detailed />
      </section>

      <div data-tone="dark" className="bg-wine gutter pt-16 text-chalk lg:pt-28">
        <section className="grid gap-x-12 gap-y-12 lg:grid-cols-12" aria-labelledby="meet">
          <div className="lg:col-span-5">
            <InRegister id="meet" className="font-display text-heading">
              Meet us in person.
            </InRegister>
            <Link href="/consultation" className="button mt-8">
              Book a consultation
            </Link>
          </div>
          <ContactList className="sm:grid-cols-2 lg:col-span-6 lg:col-start-7" />
        </section>
        <Footer />
      </div>
    </>
  );
}
