import type { Metadata } from 'next';
import { Closing } from '@/components/Closing';
import { JsonLd } from '@/components/JsonLd';
import { CHARACTERS } from '@/components/logo-paths';
import { Opening } from '@/components/mirror/Opening';
import { manifesto } from '@/content/philosophy';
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
      <Opening view={{ picture: 'front', x: 0.5, y: 0.5, zoom: 1 }}>
        <h1 className="max-w-[10em] font-display text-opening">
          A quieter standard of care, led by surgical judgment.
        </h1>
        <p className="mt-6 max-w-[27em] text-lead">
          At SHINKA, cosmetic surgery and aesthetic medicine are approached with precision and purpose,
          preserving identity while enhancing natural harmony.
        </p>
      </Opening>

      <section
        className="grid items-center gap-x-12 gap-y-12 gutter section lg:grid-cols-12"
        aria-labelledby="name"
      >
        <svg
          viewBox={CHARACTERS.viewBox}
          className="w-40 text-bronze lg:col-span-3 lg:col-start-2 lg:w-full lg:max-w-[19rem]"
          aria-hidden="true"
        >
          <path fill="currentColor" fillRule="evenodd" d={CHARACTERS.path} />
        </svg>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="name" className="font-display text-heading">
            What the name means
          </h2>
          <p className="mt-6 max-w-[29em] text-lead">
            Shinka is the Japanese word for evolution, written 進化. The first character means to move
            forward. The second means to become. We read it as a quiet idea: not a different person, but the
            same one, further along.
          </p>
        </div>
      </section>

      <section className="bg-plaster gutter section" aria-labelledby="manifesto">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
          <h2 id="manifesto" className="text-lead lg:col-span-4 lg:pt-3">
            The Shinka manifesto
          </h2>
          <ul className="lg:col-span-8">
            {manifesto.map((line) => (
              <li
                key={line}
                className="index-row py-6 font-display text-[clamp(1.7rem,2vw+1rem,3rem)] leading-[1.2] tracking-[-0.02em] lg:py-9"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="doctors" className="gutter section" aria-labelledby="doctors-title">
        <h2 id="doctors-title" className="mb-12 font-display text-heading lg:mb-20">
          Our doctors
        </h2>
        <DoctorProfiles detailed />
      </section>

      <Closing />
    </>
  );
}
