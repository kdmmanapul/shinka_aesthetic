'use client';

import { useRef } from 'react';
import { InRegister } from '@/components/motion/InRegister';
import { type Paper } from '@/content/portraits';
import { reviews } from '@/content/stories';
import { useInView } from '@/lib/use-in-view';

const PAPERS = ['mist', 'rose', 'celadon', 'lilac', 'straw'] as const satisfies readonly Paper[];

function Voice({ quote, procedure, index }: (typeof reviews)[number] & { index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, '0px 0px -8% 0px');
  return (
    <li ref={ref} className="voice" data-seen={seen || undefined}>
      <figure className={`voice-sheet gutter paper-${PAPERS[index % PAPERS.length]}`}>
        <figcaption>{procedure}</figcaption>
        <blockquote>“{quote}”</blockquote>
      </figure>
    </li>
  );
}

/** Eight reviews, one coloured sheet each: what the patient came for, then what they said. */
export function Voices() {
  return (
    <section data-tone="light" className="bg-chalk">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-4 gutter pb-10 lg:pb-14">
        <InRegister className="font-display text-heading">Trusted by our patients</InRegister>
        <p className="lg:pb-2">Each one is a verified Facebook review.</p>
      </div>
      <ul className="overflow-x-clip">
        {reviews.map((review, index) => (
          <Voice key={review.quote} index={index} {...review} />
        ))}
      </ul>
    </section>
  );
}
