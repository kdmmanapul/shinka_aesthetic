'use client';

import { type ComponentPropsWithoutRef, type ElementType, useRef } from 'react';
import { gsap, MOTION_OK, SplitText, useGSAP } from '@/lib/gsap';
import { visit } from '@/lib/visit';

type LineRevealProps<T extends ElementType> = {
  as?: T;
  delay?: number;
  /**
   * For the first screen of a page. Plays when the visitor arrives from another page.
   * On a fresh load the heading is already there, and the rake is what moves.
   */
  immediate?: boolean;
} & ComponentPropsWithoutRef<T>;

/** Sets type line by line, each rising out of its own furrow. */
export function LineReveal<T extends ElementType = 'p'>({
  as,
  delay = 0,
  immediate = false,
  ...rest
}: LineRevealProps<T>) {
  const Tag: ElementType = as ?? 'p';
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (immediate && !visit.navigated) return;
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        const split = SplitText.create(ref.current, {
          type: 'lines',
          // Lines keep their words whole, so assistive technology can read them as they are.
          aria: 'none',
          mask: 'lines',
          linesClass: 'reveal-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 125,
              duration: 1.25,
              ease: 'power4.out',
              stagger: 0.09,
              delay,
              scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 84%', once: true },
            }),
        });
        return () => split.revert();
      });
    },
    { scope: ref },
  );

  return <Tag ref={ref} {...rest} />;
}
