/**
 * Every width a photograph is prepared in. `pnpm assets:images` writes one file for each,
 * so the server never resizes anything: that work needs more memory than a small server has.
 */
export const IMAGE_SIZES = [160, 320];
export const DEVICE_SIZES = [640, 960, 1440, 2000];
