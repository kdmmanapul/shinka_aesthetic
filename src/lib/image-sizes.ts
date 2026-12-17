/**
 * Every width a photograph is prepared in. `pnpm assets:images` writes one file for each,
 * so the server never resizes anything: that work needs more memory than a small server has.
 * The small ones are for the product pictures, the others for doctors and results.
 */
export const IMAGE_SIZES = [128, 256, 384];
export const DEVICE_SIZES = [640, 900, 1200, 1600, 2000];
