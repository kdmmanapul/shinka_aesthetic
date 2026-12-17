import Image from 'next/image';
import { type CSSProperties } from 'react';
import { results } from '@/content/stories';

type Result = (typeof results)[number];

function Pair({ result, sizes }: { result: Result; sizes: string }) {
  return (
    <div>
      <Image
        src={result.image}
        alt={result.alt}
        width={result.width}
        height={result.height}
        sizes={sizes}
        className="h-auto w-full"
      />
      <div className="mt-3 grid grid-cols-2 text-soft" aria-hidden="true">
        <span>Before</span>
        <span>After</span>
      </div>
    </div>
  );
}

function Caption({ result }: { result: Result }) {
  return (
    <figcaption className="mt-5">
      <span className="block max-w-[15em] font-display text-title text-balance">{result.title}</span>
      <span className="mt-3 block max-w-[26em] text-balance text-soft">{result.note}</span>
    </figcaption>
  );
}

/** Real patients, shown whole and as published: no cropping, no filters, no sliders. */
export function Results() {
  const [first, ...others] = results;
  // Columns as wide as the pictures are, so that both pictures are equally tall.
  const columns = others.map(({ width, height }) => `${(width / height).toFixed(3)}fr`).join(' ');
  return (
    <section id="results" className="gutter section" aria-labelledby="results-title">
      <figure className="grid gap-x-[clamp(1.5rem,5vw,6rem)] gap-y-12 lg:grid-cols-[4fr_8fr]">
        <div className="flex flex-col justify-between">
          <div>
            <h2 id="results-title" className="max-w-[8em] font-display text-heading">
              Visible refinement, protected privacy.
            </h2>
            <p className="mt-6 max-w-[27em]">
              Real patient results, shown with privacy. Individual results vary. Treatment suitability is
              assessed during consultation.
            </p>
          </div>
          <div className="pb-8 max-lg:hidden">
            <Caption result={first} />
          </div>
        </div>
        <div>
          <Pair result={first} sizes="(min-width: 1024px) 60vw, 92vw" />
          <div className="lg:hidden">
            <Caption result={first} />
          </div>
        </div>
      </figure>
      <div
        className="mt-14 grid gap-x-[clamp(1.5rem,3vw,4rem)] gap-y-14 lg:mt-24 lg:grid-cols-(--columns)"
        style={{ '--columns': columns } as CSSProperties}
      >
        {others.map((result) => (
          <figure key={result.id}>
            <Pair result={result} sizes="(min-width: 1024px) 47vw, 92vw" />
            <Caption result={result} />
          </figure>
        ))}
      </div>
    </section>
  );
}
