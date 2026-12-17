'use client';

import Link from 'next/link';
import { Fragment, useRef, useState } from 'react';
import { Blink } from '@/components/portrait/Blink';
import { Cutout } from '@/components/portrait/Cutout';
import { manifesto } from '@/content/philosophy';
import { PAPER_OF, type Person } from '@/content/portraits';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const HEADLINE = 'We don’t change who you are.';

interface Sheet {
  /** One person, or one for each band from the hair down to the shoulders. */
  people: Person | readonly [Person, Person, Person, Person, Person];
  /** The sentence, printed on both sides of the face. A slash breaks the line. */
  left: string;
  right: string;
}

/** The headline and the four lines of the manifesto, each with the face that shows what it says. */
const SHEETS: readonly Sheet[] = [
  { people: 'lead', left: 'We don’t / change', right: 'who / you are.' },
  // Five people in one face. The only sheet where nobody can be recognised.
  {
    people: ['curls', 'glasses', 'man', 'lead', 'elder'],
    left: 'Beauty should / never erase',
    right: 'identity.',
  },
  { people: 'glasses', left: 'Refinement is / more powerful', right: 'than / transformation.' },
  { people: 'man', left: 'Trust begins / with honest', right: 'conversations.' },
  { people: 'elder', left: 'Natural results / age', right: 'beautifully.' },
];

const FACE_BANDS = [0, 1, 2, 3, 4];
const EYES = 1;
const STEPS = SHEETS.length - 1;
/** Which band leaves first. Never top to bottom, so it reads as a hand and not as a shutter. */
const LAG = [0.1, 0, 0.17, 0.05, 0.22, 0.12];
/** How far each band still stands off when “Refinement” arrives, in hundredths of the train. */
const OFF = [0.34, -0.5, 0.26, -0.4, 0.3, 0];

function Half({ text, side }: { text: string; side: 'left' | 'right' }) {
  return (
    <span className={`sheet-${side}`}>
      {text.split(' / ').map((line, index) => (
        <Fragment key={line}>
          {index ? (
            <>
              {' '}
              <br />
            </>
          ) : null}
          {line}
        </Fragment>
      ))}{' '}
    </span>
  );
}

function SheetText({ sheet, first }: { sheet: Sheet; first: boolean }) {
  return (
    <p className={`sheet-text ${first ? 'sheet-headline' : ''}`}>
      <Half text={sheet.left} side="left" />
      <Half text={sheet.right} side="right" />
    </p>
  );
}

/**
 * A flip-book of faces. Five people stand in exactly the same place, and the picture is cut
 * into bands that slide past each other: mixed, it is nobody. In register, it is one person
 * again. Scrolling turns it. Without motion it is one portrait, and the lines follow as a list.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  /** The sheet that is in register now, or -1 while the bands are on their way. */
  const [shown, setShown] = useState(0);
  const [left, setLeft] = useState(false);
  const [ended, setEnded] = useState(false);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        const length = STEPS + 0.12;
        const timeline = gsap.timeline({
          defaults: { ease: 'power2.inOut', duration: 0.56 },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            onUpdate: ({ progress }) => {
              const at = progress * length;
              const near = Math.round(at);
              setShown(at <= 0.14 || at > near - 0.14 ? near : -1);
              setLeft(at > 0.3);
              setEnded(at > STEPS - 0.3);
            },
          },
        });
        gsap.utils.toArray<HTMLElement>('.flip-train', root.current).forEach((train, band) => {
          // Every other train runs the opposite way.
          const back = band % 2 === 1;
          const place = (sheet: number) => (back ? sheet - STEPS : -sheet) * (100 / SHEETS.length);
          gsap.set(train, { x: 0, xPercent: place(0) });
          for (let sheet = 1; sheet <= STEPS; sheet++) {
            const refine = sheet === 2 ? OFF[band]! : 0;
            timeline.fromTo(
              train,
              { xPercent: place(sheet - 1) },
              { xPercent: place(sheet) + refine, immediateRender: false },
              sheet - 1 + 0.12 + LAG[band]!,
            );
            if (refine)
              timeline.to(
                train,
                { xPercent: place(sheet), duration: 0.16, ease: 'power1.inOut' },
                sheet - 0.06,
              );
          }
        });
        timeline.set({}, {}, length);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="flip" data-tone="light" aria-labelledby="headline">
      <h1 id="headline" className="sr-only">
        {HEADLINE}
      </h1>
      <div className="flip-stage">
        {FACE_BANDS.map((band) => (
          <div key={band} className="band" data-band={band} aria-hidden="true">
            <div className="flip-arrival">
              <div className="flip-train">
                {SHEETS.map((sheet, index) => {
                  const mixed = typeof sheet.people !== 'string';
                  const person = typeof sheet.people === 'string' ? sheet.people : sheet.people[band]!;
                  return (
                    <div
                      key={sheet.left}
                      className={`flip-cell paper-${PAPER_OF[person]}`}
                      data-mixed={mixed || undefined}
                    >
                      <div className="sheet">
                        <div className="figure figure-front">
                          <Cutout
                            name={person}
                            sizes="(min-aspect-ratio: 6/5) 150vh, 50vh"
                            priority={index === 0}
                            eager={index < 2}
                          />
                          {band === EYES && !mixed ? (
                            <Blink person={person} play={shown === index} delay={index ? 350 : 2600} />
                          ) : null}
                        </div>
                        <SheetText sheet={sheet} first={index === 0} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}

        <div className="band" data-band="5">
          <div className="flip-arrival">
            <div className="flip-train">
              {SHEETS.map((sheet, index) => (
                <div key={sheet.left} className="flip-cell paper-chalk" data-mixed={index === 1 || undefined}>
                  <div aria-hidden="true" className="foot-text">
                    <SheetText sheet={sheet} first={index === 0} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="foot" data-left={left || undefined}>
            <p>
              Natural-looking cosmetic surgery and aesthetic medicine in Aseana City, Parañaque, planned
              around you.
            </p>
            <a href="#procedures" className="scroll-cue" data-done={ended || undefined}>
              Scroll down
              <span aria-hidden="true">
                <svg viewBox="0 0 12 28">
                  <path d="M6 0v26M1 20.5l5 5.5 5-5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </span>
            </a>
            <div>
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

      <div className="flip-plain">
        <h2 className="sr-only">The Shinka manifesto</h2>
        <ul>
          {manifesto.map((line, index) => {
            const people = SHEETS[index + 1]!.people;
            return (
              <li key={line} className={`paper-${PAPER_OF[typeof people === 'string' ? people : 'curls']}`}>
                {line}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
