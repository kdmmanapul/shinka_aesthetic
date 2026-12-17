import { getImageProps } from 'next/image';
import { type CSSProperties } from 'react';

const PHONE = '(max-width: 639px)';

/**
 * One photograph of the wall, on phones only the part of it around the mirror. It is placed
 * by its own size and not by `object-fit`, so that percentages on it always mean the same spot.
 */
export function Sheet({
  name,
  tall,
  eager = false,
  alt = '',
}: {
  name: string;
  tall: string;
  eager?: boolean;
  alt?: string;
}) {
  const shared = { alt, quality: 82, ...(eager ? { fetchPriority: 'high' as const } : {}) };
  const wide = getImageProps({
    ...shared,
    src: `/assets/photos/${name}.webp`,
    width: 3840,
    height: 1629,
    sizes: '(min-aspect-ratio: 2/1) 102vw, (min-width: 1024px) 140vw, 200vw',
  }).props;
  const narrow = getImageProps({
    ...shared,
    src: `/assets/photos/${tall}.webp`,
    width: 1500,
    height: 1579,
    sizes: '102vw',
  }).props;
  return (
    <picture>
      <source media={PHONE} srcSet={narrow.srcSet} sizes={narrow.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is in the props */}
      <img {...wide} loading={eager ? 'eager' : 'lazy'} className="sheet-picture" />
    </picture>
  );
}

export const percent = (value: number) => `${Math.round(value * 1e4) / 100}%`;

type Rect = { left: number; top: number; width: number; height: number };

/** The same box for both crops of a photograph. CSS picks the one that is on screen. */
export const boxes = (wide: Rect, tall: Rect) =>
  Object.fromEntries(
    (['left', 'top', 'width', 'height'] as const).flatMap((side) => [
      [`--wide-${side}`, percent(wide[side])],
      [`--tall-${side}`, percent(tall[side])],
    ]),
  ) as CSSProperties;
