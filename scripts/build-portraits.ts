/**
 * Turns the generated portraits in assets-source/portraits into what the site serves.
 *
 * The people do not exist: they were generated for this edition (see docs/assets.md).
 * Every head was made in one position, so any horizontal band of one fits any other.
 *
 * Stills become AVIF cut-outs with transparency, in a few widths. The blink clips are
 * cropped to the eyes only, which keeps each one near 60 KB. Needs ffmpeg on the PATH.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const IN = path.resolve('assets-source/portraits');
const OUT = path.resolve('public/assets/portraits');

const WIDTHS: Record<string, readonly number[]> = {
  landscape: [800, 1400, 2200],
  upright: [600, 1100, 1700],
};

/** Where the blink clips sit in the stills, in the pixels of the 1920 x 1080 clip. */
const EYES = { left: 544, top: 382, width: 832, height: 262 };

/**
 * The curls were cut from a pale wall that still shows between the strands.
 * Light, cool pixels around the hair are that wall, so they give way to the paper.
 */
async function withoutHalo(file: string) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  for (let y = 0; y < height * 0.66; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
      const face = ((x / width - 0.5) / 0.135) ** 2 + ((y / height - 0.42) / 0.235) ** 2 < 1;
      if (face || data[i + 3] === 0 || r - b > 10) continue;
      const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const wall = Math.min(1, Math.max(0, (light - 34) / 90));
      if (wall === 0) continue;
      data[i + 3] = Math.round(data[i + 3]! * (1 - wall));
      data[i] = 30;
      data[i + 1] = 22;
      data[i + 2] = 20;
    }
  }
  return sharp(data, { raw: { width, height, channels: 4 } });
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const file of (await readdir(IN)).filter((name) => name.endsWith('.webp'))) {
  const name = path.parse(file).name;
  const from = path.join(IN, file);
  const { width = 0, height = 0 } = await sharp(from).metadata();
  const image = name === 'curls' ? await withoutHalo(from) : sharp(from);
  const pixels = await image.png({ compressionLevel: 1 }).toBuffer();
  for (const size of WIDTHS[width > height ? 'landscape' : 'upright']!) {
    const { size: bytes } = await sharp(pixels)
      .resize(size)
      .avif({ quality: size > 1500 ? 56 : 62, effort: 6 })
      .toFile(path.join(OUT, `${name}-${size}.avif`));
    console.log(`${name}-${size}.avif`, `${Math.round(bytes / 1024)} KB`);
  }
}

for (const file of (await readdir(IN)).filter((name) => name.endsWith('.mp4'))) {
  const to = path.join(OUT, file);
  const { left, top, width, height } = EYES;
  execFileSync(process.env.FFMPEG ?? 'ffmpeg', [
    ...['-v', 'error', '-y', '-i', path.join(IN, file), '-an'],
    ...['-vf', `crop=${width}:${height}:${left}:${top},setpts=PTS/1.45,fps=25,format=yuv420p`],
    ...['-c:v', 'libx264', '-preset', 'veryslow', '-crf', '24', '-movflags', '+faststart', to],
  ]);
  if (!existsSync(to)) throw new Error(`ffmpeg wrote no ${file}`);
  console.log(file);
}
