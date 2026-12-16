'use client';

import { useRef } from 'react';
import { manifesto } from '@/content/philosophy';
import { FigureSection, PoseMark } from '@/experience/figure/FigureSection';
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap';

/** Four lines of the manifesto, while the camera goes round from her profile to her face. */
export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        const lines = gsap.utils.toArray<HTMLElement>('.manifesto-line', ref.current);
        const splits = lines.map((line) =>
          SplitText.create(line, { type: 'lines', aria: 'none', mask: 'lines', linesClass: 'reveal-line' }),
        );
        let current = -1;

        const show = (next: number) => {
          if (next === current) return;
          const forward = next > current ? 1 : -1;
          const leaving = lines[current];
          const leavingLines = splits[current]?.lines;
          if (leaving && leavingLines) {
            gsap.to(leavingLines, {
              yPercent: -125 * forward,
              duration: 0.6,
              ease: 'power3.in',
              stagger: 0.04 * forward,
              overwrite: true,
              onComplete: () => leaving.removeAttribute('data-active'),
            });
          }
          const arriving = lines[next];
          const arrivingLines = splits[next]?.lines;
          if (arriving && arrivingLines) {
            arriving.setAttribute('data-active', '');
            gsap.fromTo(
              arrivingLines,
              { yPercent: 125 * forward },
              {
                yPercent: 0,
                duration: 1.2,
                ease: 'power4.out',
                stagger: 0.08,
                delay: current < 0 ? 0 : 0.42,
                overwrite: true,
              },
            );
          }
          current = next;
        };

        show(0);
        ScrollTrigger.create({
          trigger: ref.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: ({ progress }) => show(Math.min(lines.length - 1, Math.floor(progress * lines.length))),
        });
        return () => {
          splits.forEach((split) => split.revert());
          lines.forEach((line) => line.removeAttribute('data-active'));
        };
      });
    },
    { scope: ref },
  );

  return (
    <FigureSection still="profile" id="philosophy">
      <div ref={ref} className="relative motion-safe:h-[430svh]">
        <PoseMark pose="profile" at="4svh" className="motion-reduce:hidden" />
        <PoseMark pose="turning" at="95svh" className="motion-reduce:hidden" />
        <PoseMark pose="facing" at="190svh" className="motion-reduce:hidden" />
        <PoseMark pose="settled" at="310svh" className="motion-reduce:hidden" />
        {/* Without the scroll story she simply stands there. */}
        <PoseMark pose="profile" at="0" className="motion-safe:hidden" />
        <div className="sticky top-0 flex min-h-svh items-end gutter pb-10 beside:items-center beside:pb-0">
          <div className="figure-type figure-beside w-full beside:w-[48%]">
            <h2 className="sr-only">The Shinka manifesto</h2>
            <div className="manifesto-stack space-y-8">
              {manifesto.map((line) => (
                <p key={line} className="manifesto-line font-mincho text-heading">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </FigureSection>
  );
}
