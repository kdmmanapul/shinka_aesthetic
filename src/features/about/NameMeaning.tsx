'use client';

import { useRef } from 'react';
import { CHARACTERS } from '@/components/logo-paths';
import { useInView } from '@/lib/use-in-view';

const BANDS = [0, 1, 2, 3, 4];
const [, , WIDTH, HEIGHT] = CHARACTERS.viewBox.split(' ').map(Number) as [number, number, number, number];

/** The two characters of the name, taken from the clinic's own mark and slid into register. */
export function NameMeaning() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, '0px 0px -30% 0px');
  return (
    <section
      data-tone="light"
      className="grid items-center gap-x-12 gap-y-12 bg-chalk gutter py-24 lg:grid-cols-12 lg:py-40"
      aria-labelledby="name"
    >
      <div ref={ref} className="characters lg:col-span-5" data-seen={seen || undefined} aria-hidden="true">
        <svg viewBox={CHARACTERS.viewBox}>
          <defs>
            <path id="characters" fill="currentColor" fillRule="evenodd" d={CHARACTERS.path} />
          </defs>
          {BANDS.map((band) => {
            const step = HEIGHT / BANDS.length;
            return (
              <svg
                key={band}
                viewBox={`0 ${band * step} ${WIDTH} ${step * 1.004}`}
                y={band * step}
                width={WIDTH}
                height={step * 1.004}
              >
                <use href="#characters" className="characters-band" />
              </svg>
            );
          })}
        </svg>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        <h2 id="name" className="font-display text-heading">
          What the name means
        </h2>
        <p className="mt-6 max-w-[27em] text-lead">
          Shinka is the Japanese word for evolution, written 進化. The first character means to move forward.
          The second means to become. We read it as a quiet idea: not a different person, but the same one,
          further along.
        </p>
      </div>
    </section>
  );
}
