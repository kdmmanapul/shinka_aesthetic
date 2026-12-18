'use client';

import Image from 'next/image';
import { useState } from 'react';
import { pair, type ProofCase } from '@/content/proof';

/** Both photographs, cropped and lit the same way the clinic published them. No slider and no filter. */
function Pair({
  item,
  view,
  hidden,
}: {
  item: ProofCase;
  view: ProofCase['views'][number];
  hidden: boolean;
}) {
  const { halves, width, height } = pair(item, view);
  return (
    <div
      hidden={hidden}
      className={`aspect-[1.62] gap-1 [&:not([hidden])]:grid ${item.shape === 'side' ? 'grid-cols-2' : 'grid-rows-2'}`}
    >
      {halves.map(({ half, src, alt }) => (
        <div key={half} className="relative min-h-0 overflow-hidden">
          {/* Already at its final size, so there is nothing for the browser to choose from. */}
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            unoptimized
            className="h-full w-full object-cover"
          />
          <span aria-hidden="true" className="proof-label">
            {half}
          </span>
        </div>
      ))}
    </div>
  );
}

/** One patient. Where the clinic photographed several angles, the visitor can go through them. */
export function ProofCard({ item, views = item.views }: { item: ProofCase; views?: ProofCase['views'] }) {
  const [active, setActive] = useState(views[0]!);
  return (
    <figure>
      {views.map((view) => (
        <Pair key={view} item={item} view={view} hidden={view !== active} />
      ))}
      <figcaption className="mt-4">
        {views.length > 1 ? (
          <div
            role="group"
            aria-label={`Angles of this ${item.title.charAt(0).toLowerCase()}${item.title.slice(1)}`}
            className="mb-3 flex flex-wrap gap-x-6"
          >
            {views.map((view) => (
              <button
                key={view}
                type="button"
                aria-pressed={view === active}
                onClick={() => setActive(view)}
                className="concern-tab"
              >
                {pair(item, view).view}
              </button>
            ))}
          </div>
        ) : null}
        <span className="block font-mincho text-[clamp(1.3rem,0.5vw+1.1rem,1.75rem)] leading-tight">
          {item.title}
        </span>
        <span className="mt-1.5 block max-w-[32em]">{item.caption}</span>
        {item.note ? <span className="mt-1 block max-w-[32em] text-nibi">{item.note}</span> : null}
      </figcaption>
    </figure>
  );
}
