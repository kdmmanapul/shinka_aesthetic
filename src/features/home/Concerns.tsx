import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties } from 'react';
import { CONCERN, photo } from '@/content/pictures';
import { concerns, getProcedure, groups, procedures } from '@/content/procedures';

const SHARES = concerns.map(({ id }) => `minmax(0, ${CONCERN[id].share}fr)`).join(' ');
const TOTAL = concerns.reduce((sum, { id }) => sum + CONCERN[id].share, 0);

/** Five photographs, equally tall and each as wide as its subject needs, with where to go from there. */
export function Concerns() {
  return (
    <section id="concerns" className="gutter section" aria-labelledby="concerns-title">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
        <h2 id="concerns-title" className="max-w-[12em] font-display text-heading">
          Choose what you want to improve.
        </h2>
        <p className="max-w-[24em] text-lead lg:pb-1.5">
          Start with your concern. We’ll guide the right plan.
        </p>
      </div>

      <ul className="concerns mt-12 lg:mt-20" style={{ '--shares': SHARES } as CSSProperties}>
        {concerns.map(({ id, name }) => {
          const { picture, share, focus, examples } = CONCERN[id];
          const mine = groups.filter((group) => group.concern === id);
          const count = procedures.filter(({ group }) => mine.some((one) => one.id === group)).length;
          const href = `/services#${mine[0]!.id}` as const;
          return (
            <li key={id} className="concern">
              <Link href={href} className="photo" tabIndex={-1} aria-hidden="true">
                <Image
                  src={photo(picture)}
                  alt=""
                  fill
                  sizes={`(min-width: 900px) ${Math.round((92 * share) / TOTAL)}vw, 40vw`}
                  quality={82}
                  style={{ objectPosition: focus }}
                />
              </Link>
              <div>
                <h3 className="font-display text-title">
                  <Link href={href}>
                    <span className="row-title">{name}</span>
                  </Link>
                </h3>
                <ul className="mt-2 lg:mt-3">
                  {examples.map((slug) => (
                    <li key={slug}>
                      <Link href={`/procedures/${slug}`} className="row-link leading-snug text-soft">
                        {getProcedure(slug)!.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={href} className="text-link mt-2 inline-block py-1 lg:mt-3">
                  All {count}
                  <span className="sr-only"> {name.toLowerCase()} procedures</span>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
