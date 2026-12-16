import Image from 'next/image';
import { LineReveal } from '@/components/motion/LineReveal';
import { RakeReveal } from '@/components/motion/RakeReveal';
import { results } from '@/content/stories';

const PLACEMENT = [
  {
    figure: 'lg:col-span-12 lg:grid lg:grid-cols-12 lg:gap-x-8',
    picture: 'lg:col-span-8',
    caption: 'lg:col-span-4 lg:self-end',
    sizes: '(min-width: 1024px) 68vw, 92vw',
  },
  { figure: 'lg:col-span-5', picture: '', caption: 'mt-5', sizes: '(min-width: 1024px) 38vw, 92vw' },
  {
    figure: 'lg:col-span-6 lg:col-start-7 lg:mt-40',
    picture: '',
    caption: 'mt-5',
    sizes: '(min-width: 1024px) 46vw, 92vw',
  },
] as const;

/** Real patients, shown as published. No filters, no colour matching, no sliders. */
export function Results() {
  return (
    <section
      id="results"
      data-tone="light"
      className="ground scroll-mt-0 gutter pt-24 pb-40 [--ground:var(--color-suna)] lg:pt-32 lg:pb-64"
    >
      <div className="ground-edge" aria-hidden="true" />
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
        <LineReveal as="h2" className="font-mincho text-heading lg:col-span-7">
          Visible refinement, protected privacy.
        </LineReveal>
        <p className="max-w-[32em] lg:col-span-4 lg:col-start-9">
          Real patient results, with the patient’s identity covered. Individual results vary, and suitability
          is assessed during your consultation.
        </p>
      </div>

      <div className="mt-12 grid gap-y-16 lg:mt-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-24">
        {results.map((result, index) => {
          const place = PLACEMENT[index] ?? PLACEMENT[1];
          return (
            <figure key={result.id} className={place.figure}>
              <div className={place.picture}>
                <RakeReveal from={index % 2 ? 'right' : 'left'}>
                  <Image
                    src={result.image}
                    alt={result.alt}
                    width={result.width}
                    height={result.height}
                    sizes={place.sizes}
                    className="h-auto w-full"
                  />
                </RakeReveal>
                <div className="mt-3 flex" aria-hidden="true">
                  <span className="w-1/2">Before</span>
                  <span className="w-1/2">After</span>
                </div>
              </div>
              <figcaption className={`max-w-[28em] max-lg:mt-5 ${place.caption}`}>
                <span className="block font-mincho text-title">{result.title}</span>
                <span className="mt-2 block text-nibi">{result.note}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
