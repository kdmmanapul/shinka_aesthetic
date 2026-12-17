import Image from 'next/image';
import { type ReactNode } from 'react';
import { GLASS } from '@/content/mirror';
import { photo, PICTURES, type View } from '@/content/pictures';
import { boxes, percent, Sheet } from './Sheet';

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Width of the glass over its height, on the photograph of the mirror. */
const GLASS_RATIO = (GLASS.wide.width * 3840) / (GLASS.wide.height * 1629);

/** Places a picture so that its point of interest is in the middle of the glass. */
function inGlass({ picture, x, y, zoom }: View) {
  const { width: across, height: down } = PICTURES[picture];
  const height = zoom;
  const width = (zoom * (across / down)) / GLASS_RATIO;
  return {
    width: percent(width),
    height: percent(height),
    left: percent(clamp(0.5 - x * width, 1 - width, 0)),
    top: percent(clamp(0.5 - y * height, 1 - height, 0)),
  };
}

/** The wall and the mirror that open every page. Without a view, the mirror is empty. */
export function Opening({
  view,
  className = '',
  children,
}: {
  view?: View;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`wall opening ${className}`}>
      <div className="sheet" aria-hidden="true">
        {view ? (
          <div className="glass" style={boxes(GLASS.wide, GLASS.tall)}>
            <Image
              key={view.picture}
              src={photo(view.picture)}
              alt=""
              width={PICTURES[view.picture].width}
              height={PICTURES[view.picture].height}
              sizes={`(min-width: 1024px) ${Math.round(36 * view.zoom)}vw, ${Math.round(70 * view.zoom)}vw`}
              quality={82}
              loading="eager"
              className="glass-picture"
              style={inGlass(view)}
            />
          </div>
        ) : null}
        {/* Every page carries the missing-page screen, so a picture there must not load ahead. */}
        {view ? (
          <Sheet name="mirror" tall="mirror-tall" eager />
        ) : (
          <Sheet name="mirror-empty" tall="mirror-empty-tall" />
        )}
      </div>
      <div className="wall-words">{children}</div>
    </section>
  );
}
