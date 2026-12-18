/**
 * The picture of her face, taken from the reference the 3D head was made from.
 *
 * The generator blurs the face and cuts grooves into her eyelids. The reference is
 * clear, and has the same proportions to within a millimetre, so it is laid back over
 * the head from the front, once the surface below is smooth.
 */
import sharp from 'sharp';
import { FACE } from '../../src/experience/figure/state';
import { clamp, encoded, light, linear, smoothstep, soften } from './colour';

/** Where the reference stands on the head: the pixel of x = 0 and of y = 1.746, and the size of one pixel. */
const REFERENCE = { file: 'assets-source/figure/face.jpg', x: 438, y: 586.9, pixel: 2.675e-4 };

/** The height of the eyes, where the reference is pinned. */
const IRIS_LINE = 1.746;

/** The middle of each iris, and how much larger her eyes are drawn than in the reference. */
export const IRIS = [0.0358, 1.7465] as const;
const OPEN = 0.08;

/** The opening of her left eye in the reference. The right one is its mirror image. */
const LID = [
  [0.0195, 1.741],
  [0.022, 1.7435],
  [0.0245, 1.7462],
  [0.0275, 1.749],
  [0.031, 1.7508],
  [0.0355, 1.7515],
  [0.04, 1.7508],
  [0.0445, 1.7485],
  [0.048, 1.746],
  [0.0505, 1.7447],
  [0.047, 1.7425],
  [0.043, 1.7408],
  [0.0385, 1.7402],
  [0.034, 1.7403],
  [0.03, 1.7408],
  [0.025, 1.7412],
].map(([x, y]) => [IRIS[0] + (x! - IRIS[0]) * (1 + OPEN), IRIS[1] + (y! - IRIS[1]) * (1 + OPEN)] as const);

/** Small shifts that bring the wings of the nose and the mouth onto the surface: place, shift, reach. */
const SHIFTS = [
  [-0.0185, 1.698, -0.0022, 0, 0.006],
  [0.0188, 1.698, 0.0013, 0, 0.006],
  [-0.029, 1.667, 0, 0.0016, 0.011],
  [0.0285, 1.667, 0, 0.0016, 0.011],
  [0, 1.665, 0, 0.0008, 0.011],
] as const;

/** The colour of her lips, for a light of 1. */
const ROSE = [2.55, 0.56, 0.62];

/** Whether a place seen from the front lies in the opening of an eye. */
export function inEye(x: number, y: number) {
  const side = Math.abs(x);
  let inside = false;
  for (let a = 0, b = LID.length - 1; a < LID.length; b = a++) {
    const [[xa, ya], [xb, yb]] = [LID[a]!, LID[b]!];
    if (ya > y !== yb > y && side < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
  }
  return inside;
}

/** Her face seen from the front, as red, green, blue and how much of it to use. `fair` is her skin tone. */
export async function facePicture(fair: readonly number[]) {
  const { size, left, top, span } = FACE;
  const scale = 2;
  const { data: source, info } = await sharp(REFERENCE.file)
    .resize({ width: 876 * scale, kernel: 'lanczos3' })
    .sharpen({ sigma: 1.4, m1: 0.5, m2: 1.2 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number, k: number) =>
    linear(source[(clamp(y, 0, info.height - 1) * info.width + clamp(x, 0, info.width - 1)) * 3 + k]!);

  const color = new Float32Array(size * size * 3);
  const place = (i: number) =>
    [left + (((i % size) + 0.5) / size) * span, top - ((Math.floor(i / size) + 0.5) / size) * span] as const;
  for (let i = 0; i < size * size; i++) {
    const [x, y] = place(i);
    let [u, v] = [x, y];
    for (const side of [-1, 1]) {
      const [dx, dy] = [x - side * IRIS[0], y - IRIS[1]];
      const open = OPEN * smoothstep(1, 0.5, Math.hypot(dx, dy * 1.25) / 0.032);
      u -= dx * (1 - 1 / (1 + open));
      v -= dy * (1 - 1 / (1 + open));
    }
    for (const [cx, cy, sx, sy, reach] of SHIFTS) {
      const near = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * reach ** 2));
      u += sx * near;
      v += sy * near;
    }
    const [px, py] = [
      (REFERENCE.x + u / REFERENCE.pixel) * scale - 0.5,
      (REFERENCE.y + (IRIS_LINE - v) / REFERENCE.pixel) * scale - 0.5,
    ];
    const [fx, fy] = [Math.floor(px), Math.floor(py)];
    const [a, b] = [px - fx, py - fy];
    for (let k = 0; k < 3; k++) {
      color[i * 3 + k] =
        (at(fx, fy, k) * (1 - a) + at(fx + 1, fy, k) * a) * (1 - b) +
        (at(fx, fy + 1, k) * (1 - a) + at(fx + 1, fy + 1, k) * a) * b;
    }
  }

  // Which parts are plain skin: not hair, brow, lash or eye, and not the red of her lips.
  const skin = new Float32Array(size * size);
  const shade = new Float32Array(size * size);
  const mean = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < skin.length; i++) {
    const [x, y] = place(i);
    const c = [color[i * 3]!, color[i * 3 + 1]!, color[i * 3 + 2]!];
    const now = light(c);
    const inFace = Math.hypot(x / 0.078, (y - 1.728) / 0.112) < 1;
    if (!inFace || inEye(x, y)) continue;
    skin[i] = smoothstep(0.2, 0.3, now) * smoothstep(2.3, 1.95, c[0]! / c[1]!);
    shade[i] = skin[i]! * now;
    if (skin[i]! < 0.9) continue;
    for (let k = 0; k < 3; k++) mean[k]! += c[k]!;
    count++;
  }
  for (let k = 0; k < 3; k++) mean[k]! /= count;
  const usual = light(mean);

  // The light of the photo studio goes most of the way. The room lights her from here.
  const wide = size * 0.05;
  const [around, share] = [await soften(shade, wide), await soften(skin, wide)];
  const [close, part] = [await soften(shade, size * 0.012), await soften(skin, size * 0.012)];
  const out = Buffer.alloc(size * size * 4);
  for (let i = 0; i < skin.length; i++) {
    const [x, y] = place(i);
    const c = [color[i * 3]!, color[i * 3 + 1]!, color[i * 3 + 2]!];
    const local = share[i]! > 0.03 ? around[i]! / share[i]! : usual;
    const eye = inEye(x, y);
    let gain = clamp((usual / local) ** 0.7, 0.8, 1.45);
    // Shade and redness under the eyes and beside the nose ease off.
    const tired = [
      [0.037, 1.7315, 0.026, 0.0095, 0.85],
      [0.055, 1.737, 0.012, 0.0055, 0.8],
      [0.031, 1.682, 0.014, 0.02, 0.5],
      [0, 1.681, 0.014, 0.008, 0.6],
      [0.0355, 1.667, 0.0075, 0.0075, 0.7],
    ].reduce((most, [cx, cy, rx, ry, ease]) => {
      const away = Math.hypot((Math.abs(x) - cx!) / rx!, (y - cy!) / ry!);
      return Math.max(most, ease! * (1 - smoothstep(0.45, 1, away)));
    }, 0);
    const now = light(c) * gain;
    const even = part[i]! > 0.2 ? clamp((close[i]! / part[i]!) * gain, usual * 0.8, usual * 1.12) : usual;
    // Under the eyes that goes for the stray lashes too, fading in below the lash line.
    const below = smoothstep(1.7425, 1.737, y) * smoothstep(1.718, 1.722, y);
    const plain = eye ? 0 : Math.max(skin[i]!, below * smoothstep(0.1, 0.4, tired));
    // Highlights stay gentle, because the window adds its own.
    let goal = now > even * 1.1 ? even * 1.1 + (now - even * 1.1) * 0.35 : now;
    goal += (usual * 1.03 - goal) * tired * plain * (goal < usual * 1.03 ? 1 : 0.6);
    gain *= plain ? 1 + (goal / Math.max(now, 1e-4) - 1) * plain : 1;
    // Her skin takes the fair tone, lips about half of it, brows and lashes a little, and her eyes none.
    const tint = eye ? 0 : Math.max(plain, 0.45 * smoothstep(0.05, 0.15, light(c)));
    const own = light(fair) / usual;
    const done = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      let value = c[k]! * gain * (eye ? 1.22 : own);
      const toned = (value / own) * (fair[k]! / mean[k]!);
      if (!eye) value += (toned - value) * tint;
      const calm = (fair[k]! / light(fair)) * light([c[0]!, c[1]!, c[2]!]) * gain * own;
      value += (calm - value) * tired * plain * 0.8;
      done[k] = value;
    }
    // Shade in the photo is orange. Brows, lids and the shade around her mouth come back to a quiet brown.
    const lips = 1 - smoothstep(0.85, 1.1, Math.hypot(x / 0.031, (y - 1.6645) / 0.0145));
    const orange = done[0]! / Math.max(done[2]!, 1e-4) / (fair[0]! / fair[2]!);
    const calmer = eye ? 0 : 0.8 * smoothstep(1.08, 1.5, orange) * (1 - lips);
    const level = light(done);
    // Both lips take one fresh rose. In the photo the upper one is brown.
    const rosy = lips * 0.65 * smoothstep(1.7, 2.3, c[0]! / c[1]!);
    for (let k = 0; k < 3; k++) {
      const quiet = (fair[k]! / light(fair)) ** 1.25 * level;
      const value = done[k]! + (quiet - done[k]!) * calmer;
      out[i * 4 + k] = encoded(Math.min(value + (ROSE[k]! * level * 1.12 - value) * rosy, 0.93));
    }
    const away = Math.abs(x / 0.069) ** 2.4 + Math.abs((y - 1.7215) / 0.1) ** 2.4;
    out[i * 4 + 3] = Math.round(255 * smoothstep(1, 0.72, away));
  }
  return out;
}
