import Image from 'next/image';
import { BandEdge } from '@/components/motion/BandEdge';
import { InRegister } from '@/components/motion/InRegister';
import { results } from '@/content/stories';

/**
 * Real patients, shown as published. Nothing on this site touches these pictures:
 * no bands, no filters, no colour matching, no sliders.
 */
export function Results() {
  return (
    <section
      id="results"
      data-tone="light"
      className="relative bg-chalk gutter pt-24 pb-24 lg:pt-40 lg:pb-40"
    >
      <BandEdge colour="chalk" />
      <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <InRegister className="max-w-[8em] font-display text-heading">
              Visible refinement, protected privacy.
            </InRegister>
            <p className="mt-6 max-w-[25em]">
              Real patient results, with the patient’s identity covered. Individual results vary, and
              suitability is assessed during your consultation.
            </p>
          </div>
        </div>

        <div className="space-y-16 lg:col-span-8 lg:space-y-28">
          {results.map((result) => (
            <figure key={result.id} className="max-lg:-mx-(--gutter) lg:-mr-(--gutter)">
              <Image
                src={result.image}
                alt={result.alt}
                width={result.width}
                height={result.height}
                sizes="(min-width: 1024px) 68vw, 100vw"
                className="h-auto w-full"
              />
              <div className="mt-3 grid grid-cols-2 max-lg:px-(--gutter)" aria-hidden="true">
                <span>Before</span>
                <span>After</span>
              </div>
              <figcaption className="mt-4 grid gap-x-8 gap-y-2 max-lg:px-(--gutter) lg:grid-cols-2 lg:pr-(--gutter)">
                <span className="max-w-[15em] font-display text-title">{result.title}</span>
                <span className="max-w-[26em] text-soft lg:pt-1.5">{result.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
