import { LineReveal } from '@/components/motion/LineReveal';
import { reviews } from '@/content/stories';

/** Eight reviews, each in its own place: what the patient came for, then what they said. */
export function Voices() {
  return (
    <section
      data-tone="dark"
      className="ground gutter pt-20 pb-28 text-gofun [--ground:var(--color-koke)] lg:pt-28 lg:pb-60"
    >
      <div className="ground-edge" aria-hidden="true" />
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <LineReveal as="h2" className="max-w-[9em] font-mincho text-title">
            Trusted by our patients
          </LineReveal>
          <p className="mt-4 max-w-[22em] opacity-75">Each one is a verified Facebook review.</p>
        </div>
        <ul className="grid gap-x-12 sm:grid-cols-2 lg:col-span-8">
          {reviews.map(({ quote, procedure }) => (
            <li key={quote} className="voice border-t border-gofun/25 pt-5 pb-10 lg:pb-14">
              <figure>
                <figcaption>{procedure}</figcaption>
                <blockquote className="mt-3">“{quote}”</blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
