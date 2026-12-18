import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ContactList } from '@/components/ContactList';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { RakeReveal } from '@/components/motion/RakeReveal';
import { manifesto } from '@/content/philosophy';
import { Clearing, HoldScene, SandSection } from '@/experience/sand/SandSection';
import { DoctorProfiles } from '@/features/doctors/DoctorProfiles';
import { pageMetadata } from '@/lib/metadata';
import { doctorsSchema } from '@/lib/schema';

export const metadata: Metadata = pageMetadata({
  title: 'Our Doctors and Clinic in Aseana City',
  description:
    'Meet Dr. John Christian Hermoso and Dr. Kristina Joy Caras, and see how SHINKA approaches cosmetic surgery and aesthetic medicine in Aseana City, Parañaque.',
  path: '/about-us',
});

/** Photographs of the clinic itself, as the clinic supplied them. */
const ROOMS = [
  {
    src: '/assets/images/clinic/facade.webp',
    alt: 'The front of the Shinka clinic: tall dark-framed windows with a lit Shinka sign.',
    caption: 'Our front on the ground floor of MidPark Towers',
    frame: 'aspect-square object-left',
    sizes: '(min-width: 1024px) 60vw, 138vw',
  },
  {
    src: '/assets/images/clinic/treatment-room.webp',
    alt: 'A treatment room at Shinka with a white treatment chair, oak panels and a laser machine.',
    caption: 'One of our treatment rooms',
    frame: 'aspect-[3/2] lg:aspect-[1.42]',
    sizes: '(min-width: 1024px) 58vw, 92vw',
  },
] as const;

export default function AboutPage() {
  return (
    <div className="page-enter">
      <JsonLd data={doctorsSchema()} />
      <HoldScene scene="about" />
      <SandSection
        still="garden"
        first
        className="flex min-h-svh items-end gutter pt-[48svh] pb-44 lg:items-center lg:pt-32 lg:pb-48"
      >
        <Clearing className="w-full lg:w-[56%]">
          <LineReveal as="h1" immediate className="font-mincho text-heading">
            A quieter standard of care, led by surgical judgment.
          </LineReveal>
          <p className="mt-6 max-w-[31em] text-lead">
            At SHINKA, cosmetic surgery and aesthetic medicine are approached with precision and purpose,
            preserving identity while enhancing natural harmony.
          </p>
        </Clearing>
      </SandSection>

      <div className="ground [--ground:var(--color-gofun)]" data-tone="light">
        <div className="ground-edge" aria-hidden="true" />
        <section
          className="grid gap-x-12 gap-y-12 gutter pt-16 pb-24 lg:grid-cols-12 lg:pt-24 lg:pb-36"
          aria-labelledby="name"
        >
          <div className="lg:col-span-5">
            <h2 id="name" className="font-mincho text-title">
              What the name means
            </h2>
            <p className="mt-5 max-w-[28em]">
              Shinka is the Japanese word for evolution, written 進化. The first character means to move
              forward. The second means to become. We read it as a quiet idea: not a different person, but the
              same one, further along.
            </p>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7" aria-label="The Shinka manifesto">
            {manifesto.map((line) => (
              <li key={line} className="index-row py-5 font-mincho text-title">
                {line}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section
        id="doctors"
        data-tone="light"
        className="ground scroll-mt-0 pb-16 [--ground:var(--color-gofun)] lg:pb-24"
        aria-label="Our doctors"
      >
        <DoctorProfiles detailed />
      </section>

      <section
        data-tone="light"
        className="ground gutter pt-8 pb-40 [--ground:var(--color-gofun)] lg:pt-12 lg:pb-64"
        aria-labelledby="clinic"
      >
        <h2 id="clinic" className="font-mincho text-title">
          Our clinic
        </h2>
        <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.42fr]">
          {ROOMS.map(({ src, alt, caption, frame, sizes }, index) => (
            <figure key={src}>
              <RakeReveal from={index ? 'right' : 'left'}>
                <Image
                  src={src}
                  alt={alt}
                  width={2000}
                  height={1333}
                  sizes={sizes}
                  className={`w-full object-cover ${frame}`}
                />
              </RakeReveal>
              <figcaption className="mt-3 text-nibi">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        data-tone="dark"
        className="ground gutter pt-20 text-gofun [--ground:var(--color-koke)] lg:pt-28"
        aria-labelledby="meet"
      >
        <div className="ground-edge" aria-hidden="true" />
        <div className="grid gap-x-12 gap-y-12 pb-20 lg:grid-cols-12 lg:pb-28">
          <div className="lg:col-span-5">
            <h2 id="meet" className="font-mincho text-heading">
              Meet us in person.
            </h2>
            <Link href="/consultation" className="button mt-8">
              Book a consultation
            </Link>
          </div>
          <ContactList className="sm:grid-cols-2 lg:col-span-6 lg:col-start-7" />
        </div>
        <Footer />
      </section>
    </div>
  );
}
