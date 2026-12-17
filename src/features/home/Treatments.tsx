'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Mark } from '@/components/layout/Logo';
import { BandEdge } from '@/components/motion/BandEdge';
import { InRegister } from '@/components/motion/InRegister';
import { getProcedure } from '@/content/procedures';
import { treatments } from '@/content/stories';

type Treatment = (typeof treatments)[number];
type Name = Treatment['name'];

const BANDS = [0, 1, 2, 3, 4];

/** The product, or the clinic's mark where there is no photograph it may use. */
function Product({ image, sizes }: { image: Treatment['image']; sizes: string }) {
  return image ? (
    <Image src={image} alt="" fill sizes={sizes} className="object-cover" />
  ) : (
    <span className="absolute inset-0 grid place-items-center bg-rose text-ink">
      <Mark className="w-[34%]" />
    </span>
  );
}

/**
 * A list that can be read from top to bottom: each treatment with its name and what it does.
 * On wide screens one picture stands beside it and shows the product pointed at. On small
 * screens every treatment has its own.
 */
export function Treatments() {
  const list = useRef<HTMLUListElement>(null);
  const [[shown, last], setShown] = useState<[Name, Name | null]>([treatments[0].name, null]);
  const show = (next: Name) => setShown(([now, before]) => (now === next ? [now, before] : [next, now]));

  // A large touch screen has nothing to point with, so the picture follows the scroll there.
  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries)
          if (isIntersecting) show((target as HTMLElement).dataset.name as Name);
      },
      { rootMargin: '-45% 0px -55% 0px' },
    );
    for (const row of list.current?.children ?? []) observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      data-tone="dark"
      className="relative bg-wine pt-20 pb-[calc(3rem+var(--edge))] text-chalk lg:pt-32 lg:pb-[calc(4rem+var(--edge))]"
    >
      <BandEdge colour="wine" />
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-4 gutter">
        <InRegister className="max-w-[13em] font-display text-title">
          Featured treatments and technologies
        </InRegister>
        <p>Selected after doctor-led assessment.</p>
      </div>

      <div className="remedies mt-8 gutter lg:mt-14">
        <ul ref={list}>
          {treatments.map(({ name, slug, image }) => {
            const procedure = getProcedure(slug);
            return (
              <li key={name} data-name={name}>
                <Link
                  href={`/procedures/${slug}`}
                  onPointerEnter={({ pointerType }) => pointerType === 'mouse' && show(name)}
                  onFocus={() => show(name)}
                  className="remedy"
                  data-shown={name === shown || undefined}
                >
                  <span className="remedy-picture">
                    <Product image={image} sizes="8rem" />
                  </span>
                  <span className="remedy-name">{name}</span>
                  <span className="remedy-text">
                    {procedure && procedure.name !== name ? (
                      <strong className="block">{procedure.name}</strong>
                    ) : null}
                    {procedure?.description}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="remedy-stage" data-picture={shown} aria-hidden="true">
          {BANDS.map((band) => (
            <div
              key={band}
              className="band"
              style={
                {
                  '--from': `${band * 20}cqh`,
                  '--to': `${band * 20 + 20}cqh`,
                  '--band': band,
                } as CSSProperties
              }
            >
              {treatments.map(({ name, image }) => (
                <div
                  key={name}
                  className="slide"
                  data-state={name === shown ? 'shown' : name === last ? 'gone' : 'waiting'}
                >
                  <div className="sheet">
                    <Product image={image} sizes="(min-width: 1024px) 34rem, 1px" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
