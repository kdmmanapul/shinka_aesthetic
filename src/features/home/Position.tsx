import { position } from '@/content/philosophy';

/** What the mirror above means, in the clinic's own two sentences. */
export function Position() {
  const [first, second] = position;
  return (
    <p
      id="position"
      className="gutter pt-[clamp(5rem,11vw,12rem)] pb-[clamp(0rem,2vw,2.5rem)] font-display text-opening max-sm:text-[2.95rem]"
    >
      <span className="block max-w-[12em] text-balance">{first}</span>
      <span className="block max-w-[14em] text-balance text-bronze">{second}</span>
    </p>
  );
}
