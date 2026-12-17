import { widest } from './image-sizes';

/**
 * Points next/image at the prepared file of the right width: hero.webp becomes hero-1200.webp.
 * Not marked "use client", because Sheet.tsx also calls it on the server.
 */
export default function preparedImage({ src, width }: { src: string; width: number }) {
  return src.replace(/\.webp$/, `-${Math.min(width, widest(src))}.webp`);
}
