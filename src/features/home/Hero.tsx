import Link from 'next/link';
import { LineReveal } from '@/components/motion/LineReveal';
import { FigureSection, PoseMark } from '@/experience/figure/FigureSection';

export function Hero() {
  return (
    <FigureSection still="hero" first className="h-[118svh]">
      <PoseMark pose="hero" at="0" />
      <PoseMark pose="hero" at="22svh" />
      <div className="flex h-svh flex-col justify-end gutter pb-8 sm:pb-12 lg:pb-14">
        <div className="figure-type w-fit max-w-full">
          <LineReveal data-depart as="h1" immediate delay={0.25} className="font-mincho text-display">
            We don’t change
            <br /> who you are.
          </LineReveal>
          <div className="figure-beside mt-6 flex max-w-xl flex-col gap-6 sm:mt-8">
            <p data-depart className="max-w-[30em] text-lead">
              Natural-looking cosmetic surgery and aesthetic medicine in Aseana City, Parañaque, planned
              around you.
            </p>
            <div data-depart className="flex flex-wrap gap-3">
              <Link href="/consultation" className="button">
                Book a consultation
              </Link>
              <Link href="/services" className="button button-quiet">
                See procedures
              </Link>
            </div>
          </div>
        </div>
      </div>
    </FigureSection>
  );
}
