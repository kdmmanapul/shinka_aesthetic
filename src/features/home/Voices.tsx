'use client';

import { useRef } from 'react';
import { reviews } from '@/content/stories';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/** Keeps the treatment on the same line as the last word of its review. */
const NBSP = '\u00a0';

/** Eight patients set as one passage of text. Each voice comes up as the reader reaches it. */
export function Voices() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('[data-voice]', ref.current).forEach((voice) => {
          gsap.fromTo(
            voice.querySelector('q'),
            { opacity: 0.5 },
            {
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: voice, start: 'top 80%', end: 'top 50%', scrub: true },
            },
          );
        });
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      data-tone="dark"
      className="ground gutter pt-20 pb-28 text-gofun [--ground:var(--color-koke)] lg:pt-28 lg:pb-60"
    >
      <div className="ground-edge" aria-hidden="true" />
      <h2 className="text-lead">Trusted by our patients. Every line here is a verified Facebook review.</h2>
      <ul className="voices mt-10 font-mincho lg:mt-14">
        {reviews.map(({ quote, procedure }) => (
          <li key={quote} data-voice className="inline">
            <q>{quote}</q>
            {NBSP}
            <cite>{procedure}</cite>{' '}
          </li>
        ))}
      </ul>
    </section>
  );
}
