import Link from 'next/link';
import { LineReveal } from '@/components/motion/LineReveal';
import { RakeReveal } from '@/components/motion/RakeReveal';
import { proofHighlights } from '@/content/proof';
import { ProofCard } from '@/features/proof/ProofCard';

/** Real patients, one angle each. The gallery page has every case and every angle. */
export function ProofGallery() {
  return (
    <section
      id="proof"
      data-tone="light"
      className="ground scroll-mt-24 gutter pb-40 [--ground:var(--color-suna)] lg:pb-64"
    >
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
        <LineReveal as="h2" className="font-mincho text-heading lg:col-span-7">
          Shinka Proof Gallery
        </LineReveal>
        <p className="max-w-[32em] lg:col-span-4 lg:col-start-9">
          Before and after photos of real Shinka patients, with their identities protected. Individual results
          vary.
        </p>
      </div>

      <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-y-20">
        {proofHighlights.map((item, index) => (
          <li key={item.id}>
            <RakeReveal from={index % 2 ? 'right' : 'left'}>
              <ProofCard item={item} views={item.views.slice(0, 1)} />
            </RakeReveal>
          </li>
        ))}
      </ul>

      <div className="mt-16 flex flex-wrap gap-3 lg:mt-20">
        <Link href="/proof-gallery" className="button">
          See the full gallery
        </Link>
        <Link href="/consultation" className="button button-quiet">
          Ask what suits you
        </Link>
      </div>
    </section>
  );
}
