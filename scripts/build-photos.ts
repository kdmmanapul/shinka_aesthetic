/**
 * Turns the masters in assets-source/photos into the pictures the site uses.
 *
 * Every picture gets the same small colour correction. From `mirror` the glass is cut out,
 * so that any other picture can stand behind its bronze frame, and the outline of the
 * mirror in the opening picture is measured: the home page starts as that oval.
 * The measurements are written to src/content/mirror.ts.
 *
 * Each picture is written once at full size and once for every width in src/lib/image-sizes.ts,
 * which is what visitors download.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp, { type Sharp } from 'sharp';
import { DEVICE_SIZES, IMAGE_SIZES, widest } from '../src/lib/image-sizes';

const IN = path.resolve('assets-source/photos');
const OUT = path.resolve('public/assets/photos');
const POINTS = 72;

type Picture = { data: Buffer; width: number; height: number };
type Outline = { x: number; y: number }[];

/** Middle tones a little less pink. Black and white stay where they are. */
async function load(name: string, lift = 0): Promise<Picture> {
  const { data, info } = await sharp(path.join(IN, `${name}.webp`))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const curve = (shift: number) =>
    Uint8Array.from({ length: 256 }, (_, value) => {
      const middle = 4 * (value / 255) * (1 - value / 255);
      return Math.max(0, Math.min(255, Math.round(value + (shift + lift) * middle)));
    });
  const curves = [curve(-1), curve(3), curve(-2)];
  for (let index = 0; index < data.length; index++) data[index] = curves[index % 3]![data[index]!]!;
  return { data, width: info.width, height: info.height };
}

const raw = ({ data, width, height }: Picture) =>
  sharp(data, { raw: { width, height, channels: 3 }, limitInputPixels: false });

/** Bronze is much redder than the wall. From outside, its shadow on the wall has to be passed over. */
const isBronze = ({ data, width }: Picture, x: number, y: number, darkest: number) => {
  const at = (Math.round(y) * width + Math.round(x)) * 3;
  const [red = 0, green = 0, blue = 0] = [data[at], data[at + 1], data[at + 2]];
  return red - blue > 58 && 0.3 * red + 0.59 * green + 0.11 * blue < darkest;
};

/** Walks towards the frame along rays, then smooths what it found into one clean curve. */
function trace(picture: Picture, centre: { x: number; y: number }, from: 'inside' | 'outside'): Outline {
  const cx = centre.x * picture.width;
  const cy = centre.y * picture.height;
  const reach = picture.height * 0.5;
  const samples = Array.from({ length: 720 }, (_, index) => {
    const angle = (index / 720) * 2 * Math.PI;
    // In a space where the mirror is nearly round, so that the curve needs few terms.
    const ray = (length: number) => ({
      x: cx + Math.cos(angle) * length * 0.68,
      y: cy + Math.sin(angle) * length,
    });
    const step = from === 'inside' ? 1 : -1;
    let length = from === 'inside' ? reach * 0.72 : reach * 1.0;
    for (let run = 0; length > reach * 0.6 && length <= reach * 1.0; length += step) {
      const { x, y } = ray(length);
      if (y < 1 || y >= picture.height - 1) continue;
      run = isBronze(picture, x, y, from === 'inside' ? 168 : 132) ? run + 1 : 0;
      if (run === 5) return length - step * 4;
    }
    return Number.NaN;
  });
  // Fourier terms up to the fourth, fitted twice: the second time without the stray rays.
  const basis = (angle: number) => [
    1,
    ...[1, 2, 3, 4].flatMap((turn) => [Math.cos(turn * angle), Math.sin(turn * angle)]),
  ];
  let keep = samples.map((value) => Number.isFinite(value));
  let weights: number[] = [];
  for (let pass = 0; pass < 4; pass++) {
    const size = 9;
    const matrix = Array.from({ length: size }, () => new Array<number>(size + 1).fill(0));
    samples.forEach((value, index) => {
      if (!keep[index]) return;
      const terms = basis((index / 720) * 2 * Math.PI);
      for (let row = 0; row < size; row++) {
        for (let column = 0; column < size; column++) matrix[row]![column]! += terms[row]! * terms[column]!;
        matrix[row]![size]! += terms[row]! * value;
      }
    });
    for (let pivot = 0; pivot < size; pivot++) {
      const lead = matrix[pivot]![pivot]!;
      for (let column = pivot; column <= size; column++) matrix[pivot]![column]! /= lead;
      for (let row = 0; row < size; row++) {
        if (row === pivot) continue;
        const factor = matrix[row]![pivot]!;
        for (let column = pivot; column <= size; column++)
          matrix[row]![column]! -= factor * matrix[pivot]![column]!;
      }
    }
    weights = matrix.map((row) => row[size]!);
    const fitted = (index: number) =>
      basis((index / 720) * 2 * Math.PI).reduce((sum, term, at) => sum + term * weights[at]!, 0);
    const limit = [40, 16, 8, 8][pass]!;
    keep = samples.map((value, index) => Number.isFinite(value) && Math.abs(value - fitted(index)) < limit);
  }
  console.log(`  outline from ${keep.filter(Boolean).length} of 720 rays`);
  return Array.from({ length: POINTS }, (_, index) => {
    const angle = (index / POINTS) * 2 * Math.PI;
    const length = basis(angle).reduce((sum, term, at) => sum + term * weights[at]!, 0);
    return {
      x: (cx + Math.cos(angle) * length * 0.68) / picture.width,
      y: (cy + Math.sin(angle) * length) / picture.height,
    };
  });
}

const box = (outline: Outline) => {
  const xs = outline.map(({ x }) => x);
  const ys = outline.map(({ y }) => y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { left, top, width: right - left, height: bottom - top };
};

/** The part of a wide picture that a phone shows. */
const TALL = { left: 0.4245, width: 0.403 };
const inTall = (outline: Outline) => outline.map(({ x, y }) => ({ x: (x - TALL.left) / TALL.width, y }));
const tall = ({ width, height }: Picture, left = TALL.left) => ({
  left: Math.round(width * left),
  top: 0,
  width: Math.round(width * TALL.width),
  height,
});

const save = async (image: Sharp, name: string, width: number, quality = 88) => {
  const info = await image
    .clone()
    .resize({ width })
    .webp({ quality, alphaQuality: 95, effort: 6, smartSubsample: true })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log(`${name.padEnd(14)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);

  for (const size of [...IMAGE_SIZES, ...DEVICE_SIZES].filter((one) => one <= widest(`${name}.webp`)))
    await image
      .clone()
      .resize({ width: Math.min(size, width) })
      .webp({ quality: 76, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toFile(path.join(OUT, `${name}-${size}.webp`));
};

await mkdir(OUT, { recursive: true });

const hero = await load('hero');
const opening = trace(hero, { x: 0.625, y: 0.596 }, 'outside');
await save(raw(hero), 'hero', 3840);
await save(raw(hero).extract(tall(hero)), 'hero-tall', 1500);

const mirror = await load('mirror');
const glass = trace(mirror, { x: 0.6235, y: 0.536 }, 'inside');
await save(raw(mirror), 'mirror-empty', 3840);
await save(raw(mirror).extract(tall(mirror)), 'mirror-empty-tall', 1500);
const path2d = glass.map(({ x, y }) => `${x * mirror.width},${y * mirror.height}`).join(' ');
const hole = await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${mirror.width}" height="${mirror.height}"><polygon points="${path2d}"/></svg>`,
  ),
)
  .blur(1.6)
  .png()
  .toBuffer();
const frame = await raw(mirror)
  .ensureAlpha()
  .composite([{ input: hole, blend: 'dest-out' }])
  .png()
  .toBuffer();
await save(sharp(frame), 'mirror', 3840);
await save(sharp(frame).extract(tall(mirror)), 'mirror-tall', 1500);

const evening = await load('evening');
await save(raw(evening), 'evening', 3840);
await save(raw(evening).extract(tall(evening, 0.5075)), 'evening-tall', 1500);
for (const name of ['front', 'profile', 'body', 'hair', 'wellness'])
  await save(raw(await load(name)), name, 2600, 86);
await save(raw(await load('legs')), 'legs', 1728, 86);
await save(raw(await load('skin', 16)).modulate({ saturation: 0.84 }), 'skin', 2600, 86);

const round = (value: number) => Math.round(value * 1e4) / 1e4;
const points = (outline: Outline) =>
  JSON.stringify(outline.map(({ x, y }) => [round(x * 100), round(y * 100)]));
const rect = (outline: Outline) =>
  JSON.stringify(Object.fromEntries(Object.entries(box(outline)).map(([key, value]) => [key, round(value)])));
await writeFile(
  'src/content/mirror.ts',
  `/** Measured by scripts/build-photos.ts. Do not edit by hand. */

/** Outline of the mirror in the opening picture, in percent: the whole picture, and its part for phones. */
export const OPENING = {
  wide: ${points(opening)},
  tall: ${points(inTall(opening))},
} as const;

/** Where the glass is in \`mirror.webp\` and in \`mirror-tall.webp\`, as fractions. */
export const GLASS = {
  wide: ${rect(glass)},
  tall: ${rect(inTall(glass))},
} as const;
`,
);
