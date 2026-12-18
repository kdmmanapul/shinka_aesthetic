/** Small colour and picture tools shared by the figure's build scripts. */
import sharp from 'sharp';

/** A square picture, three bytes for each texel. */
export interface Picture {
  data: Buffer;
  size: number;
}

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smoothstep = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const linear = (value: number) => (value / 255) ** 2.2;
export const encoded = (value: number) => clamp(Math.round(255 * clamp(value) ** (1 / 2.2)), 0, 255);
export const light = (c: readonly number[]) => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;

/** Softens a square 0 to 1 mask. */
export async function soften(mask: Float32Array, sigma: number) {
  const size = Math.sqrt(mask.length);
  const bytes = Buffer.from(Uint8Array.from(mask, (value) => Math.round(255 * clamp(value))));
  const soft = await sharp(bytes, { raw: { width: size, height: size, channels: 1 } })
    .blur(sigma)
    .extractChannel(0)
    .raw()
    .toBuffer();
  return Float32Array.from(soft, (value) => value / 255);
}
