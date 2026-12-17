'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ContactList } from '@/components/ContactList';
import { Footer } from '@/components/layout/Footer';
import { InRegister } from '@/components/motion/InRegister';
import { Blink } from '@/components/portrait/Blink';
import { Cutout } from '@/components/portrait/Cutout';
import { PAPER_OF, type Person } from '@/content/portraits';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const EVERYONE: readonly Person[] = ['curls', 'elder', 'lead', 'man', 'glasses'];

/**
 * Everyone from the opening, whole again and side by side, with their eyes on one line.
 * They arrive at different heights and come into register as the page is scrolled.
 */
export function Visit() {
  const row = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(false);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap
          .timeline({
            defaults: { ease: 'power1.out', duration: 1 },
            scrollTrigger: {
              trigger: row.current,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.5,
              onUpdate: ({ progress }) => setLevel(progress > 0.97),
            },
          })
          .fromTo('.strip-sheet', { '--shift': (index: number) => (index % 2 ? 1 : -1) }, { '--shift': 0 });
      });
    },
    { scope: row },
  );

  return (
    <section id="visit" aria-labelledby="come">
      <div ref={row} data-tone="light" className="lineup">
        <div className="lineup-strips" aria-hidden="true">
          {EVERYONE.map((person, index) => (
            <div key={person} className={`strip paper-${PAPER_OF[person]}`}>
              <div className="strip-sheet">
                <Cutout name={person} sizes="(min-aspect-ratio: 6/5) 120vh, 190vw" />
                <Blink person={person} play={level} delay={250 + index * 420} />
              </div>
            </div>
          ))}
        </div>
        <InRegister id="come" className="lineup-words font-display">
          Come as you are.
        </InRegister>
      </div>

      <div data-tone="dark" className="bg-wine gutter pt-16 text-chalk lg:pt-28">
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="max-w-[24em] text-lead">
              Book your private consultation. Tell us what you want to improve, and we’ll guide the next step.
            </p>
            <Link href="/consultation" className="button mt-8">
              Book a consultation
            </Link>
          </div>
          <ContactList className="sm:grid-cols-2 lg:col-span-6 lg:col-start-7" />
        </div>
        <Footer />
      </div>
    </section>
  );
}
