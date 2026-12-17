import { type CSSProperties } from 'react';
import { type Picture } from '@/content/portraits';

const UPRIGHT = new Set<Picture>(['body', 'legs']);

interface CutoutProps {
  name: Picture;
  /**
   * How wide the picture is drawn, as in an img `sizes` attribute. On phones it is given as
   * two thirds of that, because twice the density is plenty and three times is slow.
   */
  sizes: string;
  alt?: string;
  eager?: boolean;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** A person cut out of their background, so the paper behind them is a colour in CSS. */
export function Cutout({ name, sizes, alt = '', eager, priority, className = '', style }: CutoutProps) {
  const upright = UPRIGHT.has(name);
  const widths = upright ? [600, 1100, 1700] : [800, 1400, 2200];
  const src = (width: number) => `/assets/portraits/${name}-${width}.avif`;
  return (
    // Already encoded in every width that is needed. The image optimizer would only add a step.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src(widths[1]!)}
      srcSet={widths.map((width) => `${src(width)} ${width}w`).join(', ')}
      sizes={sizes}
      width={upright ? 2480 : 3312}
      height={upright ? 3312 : 2480}
      alt={alt}
      draggable={false}
      loading={eager || priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      className={`cutout ${className}`}
      style={style}
    />
  );
}
