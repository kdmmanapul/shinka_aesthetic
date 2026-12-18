/**
 * Turns the photographs supplied on Shinka's own websites into production files.
 *
 * Each photograph is written once at full size and once for every width in
 * src/lib/image-sizes.ts, which is what visitors download.
 *
 * Only cropping, resizing and encoding happen here. Patient photographs are
 * never retouched, relit or colour matched. The crops remove the captions that
 * were baked into the clinic's cards, because the site sets that text as HTML.
 * Where a card showed a patient's eyes beside a nose, they were blurred before
 * the photograph was added to assets-source.
 */
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { DEVICE_SIZES, IMAGE_SIZES } from '../src/lib/image-sizes';

interface Job {
  from: string;
  to: string;
  width: number;
  crop?: { left: number; top: number; width: number; height: number };
}

const IN = path.resolve('assets-source/shinka');
const OUT = path.resolve('public/assets/images');

const JOBS: Job[] = [
  {
    from: 'dr-hermoso-portrait.jpg',
    to: 'doctors/hermoso.webp',
    width: 2000,
  },
  { from: 'dr-caras.png', to: 'doctors/caras.webp', width: 852 },
  {
    from: 'result-chin-jaw-cheek.png',
    to: 'results/chin-jaw-cheek.webp',
    width: 2000,
    crop: { left: 0, top: 34, width: 3375, height: 1836 },
  },
  {
    from: 'result-rhinoplasty.png',
    to: 'results/rhinoplasty.webp',
    width: 1080,
    crop: { left: 0, top: 0, width: 1080, height: 706 },
  },
  {
    from: 'result-weight-loss.png',
    to: 'results/weight-loss.webp',
    width: 2000,
    crop: { left: 0, top: 0, width: 3375, height: 2022 },
  },
  { from: 'clinic-reception.jpg', to: 'clinic/reception.webp', width: 2000 },
  { from: 'clinic-facade.jpg', to: 'clinic/facade.webp', width: 2000 },
  { from: 'clinic-treatment-room.jpg', to: 'clinic/treatment-room.webp', width: 2000 },
  {
    from: 'product-juvelook.jpg',
    to: 'products/juvelook.webp',
    width: 900,
    crop: { left: 500, top: 1450, width: 2640, height: 2880 },
  },
  {
    from: 'product-rejuran.jpg',
    to: 'products/rejuran.webp',
    width: 447,
    crop: { left: 120, top: 0, width: 447, height: 488 },
  },
  {
    from: 'product-aqualyx.jpg',
    to: 'products/aqualyx.webp',
    width: 900,
    crop: { left: 0, top: 6, width: 950, height: 1036 },
  },
  {
    from: 'product-profhilo.png',
    to: 'products/profhilo.webp',
    width: 733,
    crop: { left: 62, top: 0, width: 733, height: 800 },
  },
  {
    from: 'product-sculptra.jpg',
    to: 'products/sculptra.webp',
    width: 900,
    crop: { left: 480, top: 0, width: 1377, height: 1503 },
  },
];

for (const job of JOBS) {
  const target = path.join(OUT, job.to);
  await mkdir(path.dirname(target), { recursive: true });
  let image = sharp(path.join(IN, job.from));
  if (job.crop) image = image.extract(job.crop);
  const info = await image
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: 86, effort: 6 })
    .toFile(target);
  console.log(`${job.to.padEnd(34)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);

  for (const width of [...IMAGE_SIZES, ...DEVICE_SIZES]) {
    await image
      .clone()
      .resize({ width: Math.min(width, job.width), withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 })
      .toFile(target.replace(/\.webp$/, `-${width}.webp`));
  }
}

/**
 * Before and after photographs. The clinic's cards are small, so each half is
 * written once, at the size it has on the card, and never enlarged.
 */
const PROOF = path.join(OUT, 'proof');
await mkdir(PROOF, { recursive: true });
const halves = (await readdir(path.join(IN, 'proof')))
  .filter((name) => name.endsWith('.png'))
  .map((name) => ({ name: name.replace('.png', ''), image: sharp(path.join(IN, 'proof', name)) }));
for (const [half, left] of [
  ['before', 0],
  ['after', 1749],
] as const) {
  halves.push({
    name: `weight-loss-front-${half}`,
    image: sharp(path.join(IN, 'result-weight-loss.png'))
      .extract({ left, top: 0, width: 1626, height: 2022 })
      .resize({ width: 526, height: 654 }),
  });
}
for (const { name, image } of halves) {
  await image.webp({ quality: 86, effort: 6 }).toFile(path.join(PROOF, `${name}.webp`));
}
console.log(`proof/ ${halves.length} photographs`);
