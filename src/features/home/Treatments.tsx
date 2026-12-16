'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { LineReveal } from '@/components/motion/LineReveal';
import { getProcedure } from '@/content/procedures';
import { treatments } from '@/content/stories';

/** The shelf: six names set large, and an oval window onto whichever one you point at. */
export function Treatments() {
  const [active, setActive] = useState(0);
  const shown = treatments[active]?.image ? active : -1;

  return (
    <section
      data-tone="light"
      className="ground gutter pt-20 pb-28 [--ground:var(--color-gofun)] lg:pt-28 lg:pb-44"
    >
      <div className="ground-edge" aria-hidden="true" />
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <LineReveal as="h2" className="max-w-[11em] font-mincho text-title">
            Featured treatments and technologies
          </LineReveal>
          <p className="mt-4 max-w-[22em] text-nibi">Selected after doctor-led assessment.</p>
          <div className="oval relative mt-12 hidden aspect-[195/213] w-[min(24vw,21rem)] lg:block">
            {treatments.map(({ name, image }, index) =>
              image ? (
                <Image
                  key={name}
                  src={image}
                  alt=""
                  fill
                  sizes="24rem"
                  className="object-cover transition-[clip-path,scale] duration-[900ms] ease-(--ease-settle)"
                  style={{
                    clipPath: shown === index ? 'ellipse(50% 50%)' : 'ellipse(0% 50%)',
                    scale: shown === index ? '1' : '1.12',
                  }}
                />
              ) : null,
            )}
          </div>
        </div>

        <ul className="treatment-list border-t border-sumi/20 lg:col-span-8">
          {treatments.map(({ name, slug, image }, index) => (
            <li key={name} className="treatment-row border-b border-sumi/20">
              <Link
                href={`/procedures/${slug}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                className="flex items-center justify-between gap-6 py-4 lg:py-5"
              >
                <span className="font-mincho text-heading">{name}</span>
                <span className="flex items-center gap-5">
                  <span className="max-w-[11em] text-right text-nibi max-sm:hidden">
                    {getProcedure(slug)?.name}
                  </span>
                  {image ? (
                    <span className="oval relative block aspect-[195/213] w-16 shrink-0 lg:hidden">
                      <Image src={image} alt="" fill sizes="4rem" className="object-cover" />
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
