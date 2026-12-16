/**
 * Prepares the picture of the room behind the figure.
 *
 * Source: assets-source/figure/room-curved-wall.jpg. Output: public/assets/images/room.avif.
 *
 * The generated picture has faint pink and green patches on the plain wall. The
 * script evens out the colour there. Light, shadow and every edge stay as they are.
 */
import { stat } from 'node:fs/promises';
import sharp from 'sharp';

const SOURCE = 'assets-source/figure/room-curved-wall.jpg';
const OUT = 'public/assets/images/room.avif';
const WIDTH = 2400;

/** The colour is evened out on a small copy, because it changes slowly. */
const SMALL = 480;
const REACH = 26;
/** Colour steps below this are patches. Larger ones are real, such as the lamp in the niche. */
const STEP = 3.2;

async function pixels(width: number) {
  return sharp(SOURCE).resize({ width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
}

/** Blue and red difference of each pixel, without its brightness. */
function tints(data: Buffer) {
  const count = data.length / 3;
  const blue = new Float32Array(count);
  const red = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const [r, g, b] = [data[i * 3]!, data[i * 3 + 1]!, data[i * 3 + 2]!];
    const light = 0.299 * r + 0.587 * g + 0.114 * b;
    blue[i] = b - light;
    red[i] = r - light;
  }
  return { blue, red };
}

const small = await pixels(SMALL);
const { width, height } = small.info;
const { blue, red } = tints(small.data);
const even = Buffer.alloc(width * height * 2 * 4);

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const at = y * width + x;
    let total = 0;
    let sumBlue = 0;
    let sumRed = 0;
    for (let dy = -REACH; dy <= REACH; dy += 2) {
      const row = Math.min(height - 1, Math.max(0, y + dy));
      for (let dx = -REACH; dx <= REACH; dx += 2) {
        const other = row * width + Math.min(width - 1, Math.max(0, x + dx));
        const far = (dx * dx + dy * dy) / (REACH * REACH * 0.5);
        const differs = ((blue[other]! - blue[at]!) ** 2 + (red[other]! - red[at]!) ** 2) / (2 * STEP * STEP);
        const weight = Math.exp(-far - differs);
        total += weight;
        sumBlue += blue[other]! * weight;
        sumRed += red[other]! * weight;
      }
    }
    even.writeFloatLE(sumBlue / total, (at * 2 + 0) * 4);
    even.writeFloatLE(sumRed / total, (at * 2 + 1) * 4);
  }
}

/** Everything in the room is one warm white, so red follows blue along one line. */
const hue = { slope: 0, rest: 0 };
{
  let [n, sb, sr, sbb, sbr] = [0, 0, 0, 0, 0];
  for (let i = 0; i < width * height; i++) {
    const [b, r] = [even.readFloatLE(i * 8), even.readFloatLE(i * 8 + 4)];
    n++;
    sb += b;
    sr += r;
    sbb += b * b;
    sbr += b * r;
  }
  hue.slope = (n * sbr - sb * sr) / (n * sbb - sb * sb);
  hue.rest = (sr - hue.slope * sb) / n;
}

const full = await pixels(WIDTH);
const own = tints(full.data);
/** Reads the evened colour between the small copy's pixels. */
const read = (channel: 0 | 1, x: number, y: number) => {
  const fx = Math.min(width - 1.001, Math.max(0, ((x + 0.5) / full.info.width) * width - 0.5));
  const fy = Math.min(height - 1.001, Math.max(0, ((y + 0.5) / full.info.height) * height - 0.5));
  const [x0, y0] = [Math.floor(fx), Math.floor(fy)];
  const value = (ax: number, ay: number) => even.readFloatLE(((ay * width + ax) * 2 + channel) * 4);
  const top = value(x0, y0) * (1 - fx + x0) + value(x0 + 1, y0) * (fx - x0);
  const bottom = value(x0, y0 + 1) * (1 - fx + x0) + value(x0 + 1, y0 + 1) * (fx - x0);
  return top * (1 - fy + y0) + bottom * (fy - y0);
};

const out = Buffer.alloc(full.data.length);
for (let i = 0; i < out.length / 3; i++) {
  const x = i % full.info.width;
  const y = Math.floor(i / full.info.width);
  const [r, g, b] = [full.data[i * 3]!, full.data[i * 3 + 1]!, full.data[i * 3 + 2]!];
  const light = 0.299 * r + 0.587 * g + 0.114 * b;
  const smoothBlue = read(0, x, y);
  const line = hue.slope * smoothBlue + hue.rest;
  const off = read(1, x, y) - line;
  const smoothRed = line + off * Math.min(1, Math.abs(off) / STEP) ** 2;
  // Real edges of colour, such as the window frame, keep their own.
  const edge = Math.min(1, Math.hypot(own.blue[i]! - smoothBlue, own.red[i]! - smoothRed) / (STEP * 3)) ** 2;
  const tintBlue = smoothBlue + (own.blue[i]! - smoothBlue) * edge;
  const tintRed = smoothRed + (own.red[i]! - smoothRed) * edge;
  const tintGreen = -(0.299 * tintRed + 0.114 * tintBlue) / 0.587;
  // Less than one step of noise hides the steps between neighbouring colours.
  const grain = ((x * 7 + y * 13) % 17) / 17 - 0.5;
  for (const [k, tint] of [tintRed, tintGreen, tintBlue].entries())
    out[i * 3 + k] = Math.min(255, Math.max(0, Math.round(light + tint + grain)));
}

await sharp(out, { raw: { width: full.info.width, height: full.info.height, channels: 3 } })
  .avif({ quality: 72, effort: 7, chromaSubsampling: '4:4:4' })
  .toFile(OUT);
console.log(OUT, full.info.width, 'x', full.info.height, Math.round((await stat(OUT)).size / 1024), 'KB');
