import { reviews } from '@/content/stories';

/** What the patient came for, then what they said. */
export function Reviews() {
  return (
    <section className="gutter pb-[clamp(5rem,9.5vw,10.5rem)]" aria-labelledby="reviews">
      <div className="border-t border-line pt-[clamp(4rem,7vw,8rem)]">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
          <h2 id="reviews" className="font-display text-heading">
            Trusted by our patients
          </h2>
          <p className="text-lead lg:pb-1.5">Each one is a verified Facebook review.</p>
        </div>
        <ul className="mt-12 grid gap-x-[clamp(1.5rem,3vw,4rem)] gap-y-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-y-20">
          {reviews.map(({ quote, procedure }) => (
            <li key={quote}>
              <figure className="flex h-full flex-col">
                <blockquote className="font-display text-title text-balance">“{quote}”</blockquote>
                <figcaption className="mt-4 text-soft">{procedure}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
