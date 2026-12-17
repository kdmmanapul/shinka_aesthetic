import { type CSSProperties, type ReactNode } from 'react';
import { PageTurn } from '@/components/motion/PageTurn';
import { type Paper, PAPER_OF, type Person, type View } from '@/content/portraits';
import { Cutout } from './Cutout';

const BANDS = [0, 1, 2, 3, 4] as const;
/** Cuts that fall between the features of a face, as in the opening of the home page. */
const FACE_CUTS = [0, 28.5, 44.1, 53.1, 72.8, 100];
const FRONT: View = { picture: 'lead', x: 0.5, y: 0.5, zoom: 1.12, at: 0.74 };

interface OpeningProps {
  paper: Paper;
  view?: View;
  /** One person for each band, for the page that could not be put together. */
  mixed?: readonly [Person, Person, Person, Person, Person];
  children: ReactNode;
  className?: string;
}

/** The top of every inner page: one paper, one person, and type beside them. */
export function Opening({ paper, view = FRONT, mixed, children, className = '' }: OpeningProps) {
  const upright = view.picture === 'body' || view.picture === 'legs';
  return (
    <>
      <PageTurn />
      <section
        data-tone="light"
        data-picture={mixed ? 'mixed' : view.picture}
        className={`opening paper-${paper} ${className}`}
        style={
          {
            '--x': view.x,
            '--y': view.y,
            '--z': view.zoom,
            '--at': view.at,
            '--ratio': upright ? 2480 / 3312 : 3312 / 2480,
          } as CSSProperties
        }
      >
        <div className="opening-stage" aria-hidden="true">
          {BANDS.map((band) => (
            <div
              key={band}
              className={`band ${mixed ? `paper-${PAPER_OF[mixed[band]]}` : ''}`}
              style={
                {
                  '--from': `${mixed ? FACE_CUTS[band] : band * 20}cqh`,
                  '--to': `${mixed ? FACE_CUTS[band + 1] : band * 20 + 20}cqh`,
                  '--band': band,
                } as CSSProperties
              }
            >
              <div className="sheet opening-sheet">
                <div className={`figure ${mixed ? 'figure-beside' : 'figure-view'}`}>
                  <Cutout
                    name={mixed ? mixed[band] : view.picture}
                    // Next.js carries the 404 page inside every other page, and React preloads every
                    // picture in it that is not lazy: five portraits nobody sees, before the one they do.
                    priority={!mixed}
                    sizes={`(min-width: 1024px) ${Math.round(view.zoom * (upright ? 70 : 125))}vh, ${Math.round(view.zoom * 48)}vh`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="opening-copy gutter">{children}</div>
      </section>
    </>
  );
}
