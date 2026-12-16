'use client';

import { gsap, useGSAP } from '@/lib/gsap';

/**
 * On tall screens the stone stands above the type. Each marked line fades just
 * before it would scroll across the stone, where dark type cannot be read.
 */
export function Departures() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(max-aspect-ratio: 43/50)', () => {
      gsap.utils.toArray<HTMLElement>('[data-depart]').forEach((line) => {
        gsap.fromTo(
          line,
          { opacity: 1 },
          {
            opacity: 0,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: line, start: 'top 50%', end: 'top 40%', scrub: true },
          },
        );
      });
    });
  });
  return null;
}
