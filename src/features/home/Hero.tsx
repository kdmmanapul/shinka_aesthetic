import Link from 'next/link';
import { type CSSProperties } from 'react';
import { Sheet } from '@/components/mirror/Sheet';
import { OPENING } from '@/content/mirror';

type Outline = readonly (readonly [number, number])[];

/** The outline of the mirror, grown around its own middle. The same points, so CSS can go from one to the other. */
function outline(points: Outline, growth: number) {
  const middle = [0, 1].map((axis) => points.reduce((sum, point) => sum + point[axis]!, 0) / points.length);
  const grown = points.map((point) =>
    point.map((value, axis) => `${(middle[axis]! + (value - middle[axis]!) * growth).toFixed(2)}%`).join(' '),
  );
  return `polygon(${grown.join(',')})`;
}

const { wide, tall } = OPENING as unknown as { wide: Outline; tall: Outline };
const ROOM = {
  '--wide-shut': outline(wide, 1),
  '--wide-open': outline(wide, 6.2),
  '--tall-shut': outline(tall, 1),
  '--tall-open': outline(tall, 2.8),
} as CSSProperties;

export function Hero() {
  return (
    <section className="wall hero">
      <div className="sheet" style={ROOM}>
        <Sheet name="hero" tall="hero-tall" eager alt="" />
      </div>
      <div className="wall-words">
        <h1 className="font-display">
          Refined <br />
          with care.
        </h1>
        <p className="mt-6 max-w-[25em] text-lead lg:mt-9">
          Natural-looking cosmetic surgery and aesthetic treatments, planned around you.
        </p>
        <div className="mt-7 flex flex-wrap gap-2 sm:gap-3 lg:mt-9">
          <Link href="/consultation" className="button">
            Book a consultation
          </Link>
          <Link href="/services" className="button button-quiet">
            See procedures
          </Link>
        </div>
      </div>
      <a href="#position" className="scroll-cue hero-cue">
        Scroll down
      </a>
    </section>
  );
}
