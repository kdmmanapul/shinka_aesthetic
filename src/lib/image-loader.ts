'use client';

/** Points next/image at the prepared file of the right width: hermoso.webp becomes hermoso-640.webp. */
export default function preparedImage({ src, width }: { src: string; width: number }) {
  return src.replace(/\.webp$/, `-${width}.webp`);
}
