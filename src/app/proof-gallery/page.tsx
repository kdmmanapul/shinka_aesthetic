import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { LineReveal } from '@/components/motion/LineReveal';
import { getProcedure } from '@/content/procedures';
import { proof, proofCases } from '@/content/proof';
import { ProofCard } from '@/features/proof/ProofCard';
import { pageMetadata } from '@/lib/metadata';
import { gallerySchema } from '@/lib/schema';

export const metadata = pageMetadata({
  title: 'Proof Gallery: Before and After Photos',
  description:
    'Before and after photos of real Shinka patients in Parañaque: rhinoplasty, eyelid surgery, chin, jaw and cheek filler, and weight loss. Results vary.',
  path: '/proof-gallery',
});

export default function ProofGalleryPage() {
  return (
    <div className="page-enter">
      <JsonLd data={gallerySchema()} />
      <header
        data-tone="light"
        className="ground gutter pt-32 pb-14 [--ground:var(--color-suna)] lg:pt-44 lg:pb-20"
      >
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
          <LineReveal as="h1" immediate className="font-mincho text-display lg:col-span-7">
            Shinka Proof Gallery
          </LineReveal>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[30em] text-lead">
              {proofCases.length} real Shinka patients, before and after. The photos are cropped, and faces
              are covered or kept out of view where needed.
            </p>
            <p className="mt-3 max-w-[32em] text-nibi">
              Individual results vary. Your doctor tells you what is realistic for you at your consultation.
            </p>
          </div>
        </div>
        <nav
          aria-label="Areas"
          className="mt-12 flex flex-wrap gap-x-8 gap-y-1 border-t border-sumi/25 pt-5 font-mincho text-title lg:mt-20"
        >
          {proof.map(({ id, title }) => (
            <a key={id} href={`#${id}`} className="text-link py-1">
              {title}
            </a>
          ))}
        </nav>
      </header>

      {proof.map(({ id, title, cases }, index) => {
        const slugs = [...new Set(cases.map(({ slug }) => slug))];
        return (
          <section
            key={id}
            id={id}
            data-tone="light"
            aria-labelledby={`${id}-title`}
            className={`ground gutter py-16 lg:py-28 ${index % 2 ? '[--ground:var(--color-suna)]' : '[--ground:var(--color-gofun)]'}`}
          >
            <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <div className="lg:sticky lg:top-28">
                  <h2 id={`${id}-title`} className="font-mincho text-heading">
                    {title}
                  </h2>
                  <ul className="mt-5 space-y-1.5">
                    {slugs.map((slug) => (
                      <li key={slug}>
                        <Link className="text-link" href={`/procedures/${slug}`}>
                          About {getProcedure(slug)!.name.toLowerCase()}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={{ pathname: '/consultation', query: { procedure: slugs[0] } }}
                    className="button mt-8 max-lg:hidden"
                  >
                    Book a consultation
                  </Link>
                </div>
              </div>
              <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:col-span-9 lg:gap-y-20">
                {cases.map((item) => (
                  <li key={item.id}>
                    <ProofCard item={item} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section
        data-tone="dark"
        className="ground gutter pt-24 text-gofun [--ground:var(--color-koke)] lg:pt-32"
        aria-labelledby="next"
      >
        <div className="pb-20 lg:pb-28">
          <h2 id="next" className="max-w-[12em] font-mincho text-heading">
            Ask what is realistic for you.
          </h2>
          <p className="mt-5 max-w-[32em] text-lead">
            Tell us what you want to improve. The doctor looks at your own features first, then explains your
            options, recovery and costs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/consultation" className="button">
              Book a consultation
            </Link>
            <Link href="/faq" className="button button-quiet">
              Read common questions
            </Link>
          </div>
        </div>
        <Footer />
      </section>
    </div>
  );
}
