/**
 * Every width a picture is prepared in. `pnpm assets:images` and `pnpm assets:photos` write
 * one file for each, so the server never resizes anything: that work needs more memory than
 * a small server has.
 */
export const IMAGE_SIZES = [160, 320, 480];
export const DEVICE_SIZES = [640, 900, 1200, 1600, 2000, 2800, 3840];

/** Only the walls fill a large screen. Their crops are for phones, and the rest is a part of a page. */
export const widest = (file: string) => {
  if (file.includes('-tall.')) return 1200;
  return /\b(hero|mirror|mirror-empty|evening)\.webp$/.test(file) ? 3840 : 2000;
};
