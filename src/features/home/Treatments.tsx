import Image from 'next/image';
import Link from 'next/link';
import { Mark } from '@/components/layout/Logo';
import { getProcedure } from '@/content/procedures';
import { treatments } from '@/content/stories';

/** Six treatments, each with its product, its name and what it is for. */
export function Treatments() {
  return (
    <section
      className="grid gap-x-12 gap-y-12 bg-plaster gutter section lg:grid-cols-12"
      aria-labelledby="treatments"
    >
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[calc(var(--header)+4rem)]">
          <h2 id="treatments" className="max-w-[8em] font-display text-heading">
            Featured treatments and technologies
          </h2>
          <p className="mt-6 text-lead">Selected after doctor-led assessment.</p>
        </div>
      </div>
      <ul className="lg:col-span-7">
        {treatments.map(({ name, slug, image }) => (
          <li key={name} className="index-row">
            <Link
              href={`/procedures/${slug}`}
              className="grid grid-cols-[6.5rem_1fr] items-center gap-x-6 py-5 lg:grid-cols-[10rem_1fr] lg:gap-x-12 lg:py-7"
            >
              <span className="photo aspect-square">
                {image ? (
                  <Image src={image} alt="" fill sizes="(min-width: 1024px) 14vw, 7rem" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center bg-white text-bronze">
                    <Mark className="h-2/5 w-auto" />
                  </span>
                )}
              </span>
              <span>
                <span className="block font-display text-title lg:text-[2.1rem]">
                  <span className="row-title">{name}</span>
                </span>
                <span className="mt-2 block max-w-[29em] text-soft">{getProcedure(slug)!.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
