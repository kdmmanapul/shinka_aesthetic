'use client';

import { useRef } from 'react';
import { manifesto } from '@/content/philosophy';
import { Clearing, SandSection, SceneMark } from '@/experience/sand/SandSection';
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap';

/** Four lines of the manifesto, while a face rises out of the sand beside them. */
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
              yPercent: -108 * forward,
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
              { yPercent: 108 * forward },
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
    <SandSection still="face" id="philosophy">
      <div ref={ref} className="relative motion-safe:h-[430svh]">
        <SceneMark scene="blank" at="4svh" className="motion-reduce:hidden" />
        <SceneMark scene="emerging" at="95svh" className="motion-reduce:hidden" />
        <SceneMark scene="present" at="190svh" className="motion-reduce:hidden" />
        <SceneMark scene="settled" at="310svh" className="motion-reduce:hidden" />
        {/* Without the scroll story the face is simply there. */}
        <SceneMark scene="present" at="0" className="motion-safe:hidden" />
        <div className="sticky top-0 flex min-h-svh items-end gutter pb-10 lg:items-center lg:pb-0">
          <Clearing className="w-full lg:w-[48%]">
            <h2 className="sr-only">The Shinka manifesto</h2>
            <div className="manifesto-stack space-y-8">
              {manifesto.map((line) => (
                <p key={line} className="manifesto-line font-mincho text-heading">
                  {line}
                </p>
              ))}
            </div>
          </Clearing>
        </div>
      </div>
    </SandSection>
  );
}
