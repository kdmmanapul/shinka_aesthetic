'use client';

import { type CSSProperties, type ReactNode, useRef } from 'react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const TINES = 9;

/**
 * Uncovers a photograph the way a rake crosses sand: in parallel strokes, each
 * a little behind the one above. Without JavaScript the photograph is simply there.
 */
export function RakeReveal({
  children,
  className = '',
  from = 'left',
}: {
  children: ReactNode;
  className?: string;
  from?: 'left' | 'right';
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        const strokes = gsap.utils.toArray<HTMLElement>('[data-stroke]', ref.current);
        gsap.fromTo(
          strokes,
          { scaleX: 1 },
          {
            scaleX: 0,
            duration: 1.25,
            ease: 'power3.inOut',
            stagger: { each: 0.055, from: 'start' },
            scrollTrigger: { trigger: ref.current, start: 'top 74%', once: true },
          },
        );
        gsap.fromTo(
          '[data-raked]',
          { scale: 1.08 },
          {
            scale: 1,
            duration: 2,
            ease: 'power3.out',
            scrollTrigger: { trigger: ref.current, start: 'top 74%', once: true },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <div data-raked className="h-full w-full">
        {children}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -inset-px flex flex-col">
        {Array.from({ length: TINES }, (_, i) => (
          <i
            key={i}
            data-stroke
            className="-mb-px block flex-1 bg-(--ground)"
            style={
              {
                '--stroke': i / (TINES - 1),
                transform: 'scaleX(0)',
                transformOrigin: from === 'left' ? 'right center' : 'left center',
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
