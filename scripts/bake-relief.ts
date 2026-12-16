/**
 * Bakes the face relief that the sand shader reads.
 *
 * Source: the generic neutral head from ICT FaceKit (MIT, USC Institute for
 * Creative Technologies). It is a statistical average, not a scan of a person.
 * The eyes are closed with the model's own blink shapes, then the head is
 * sunk into a ground plane so that only a low relief stands above the sand.
 *
 * Output: one greyscale strip of three square tiles: slope X, slope Y, height.
 * Greyscale keeps the WebP free of chroma subsampling, which would corrupt
 * slopes stored as colour channels.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE = 'https://raw.githubusercontent.com/USC-ICT/ICT-FaceKit/master/FaceXModel';
const CACHE = path.resolve('.cache/ict');
const OUT = path.resolve('public/assets/textures');

/** Polygons [0, 11143] are the face, head and neck. The rest is teeth, eyeballs and lashes. */
const SKIN_POLYGONS = 11144;

const TILE = 640;
const SUPERSAMPLE = 2;
const SIZE = TILE * SUPERSAMPLE;

/** Window onto the model, in model units (about centimetres). */
const CENTER_Y = -0.4;
const HALF = 13.4;
/** Depth at which the head meets the sand. */
const GROUND_Z = 2.6;
/** The sand closes over the head at an oval with the proportions of the brand mark. */
const OVAL = { y: -0.6, rx: 9.9, ry: 12.4 };
/**
 * Slopes are stored as d(height / peak) / d(uv), clamped to [-MAX_SLOPE, MAX_SLOPE].
 * The relief decoding pass in the sand renderer mirrors this constant.
 */
const MAX_SLOPE = 8;

type Vec3 = [number, number, number];

async function loadObj(name: string) {
  const file = path.join(CACHE, `${name}.obj`);
  if (!existsSync(file)) {
    await mkdir(CACHE, { recursive: true });
    const response = await fetch(`${SOURCE}/${name}.obj`);
    if (!response.ok) throw new Error(`Could not download ${name}: ${response.status}`);
    await writeFile(file, Buffer.from(await response.arrayBuffer()));
  }
  const vertices: Vec3[] = [];
  const faces: number[][] = [];
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    if (line.startsWith('v ')) {
      const [x = 0, y = 0, z = 0] = line.slice(2).trim().split(/\s+/).map(Number);
      vertices.push([x, y, z]);
    } else if (line.startsWith('f ')) {
      faces.push(
        line
          .slice(2)
          .trim()
          .split(/\s+/)
          .map((token) => Number(token.split('/')[0]) - 1),
      );
    }
  }
  return { vertices, faces };
}

function gaussianBlur(source: Float32Array, size: number, sigma: number) {
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: radius * 2 + 1 }, (_, i) =>
    Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)),
  );
  const total = kernel.reduce((a, b) => a + b, 0);
  const pass = (input: Float32Array, dx: number, dy: number) => {
    const output = new Float32Array(input.length);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) {
          const sx = Math.min(size - 1, Math.max(0, x + dx * k));
          const sy = Math.min(size - 1, Math.max(0, y + dy * k));
          sum += (input[sy * size + sx] ?? 0) * (kernel[k + radius] ?? 0);
        }
        output[y * size + x] = sum / total;
      }
    }
    return output;
  };
  return pass(pass(source, 1, 0), 0, 1);
}

/**
 * Grey-scale closing: fills slits narrower than the radius (the last sliver of
 * open eyelid, the parting of the lips, the nostrils) and leaves the rest alone.
 */
function close(source: Float32Array, size: number, radius: number) {
  const pass = (input: Float32Array, dx: number, dy: number, pick: (a: number, b: number) => number) => {
    const output = new Float32Array(input.length);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let value = input[y * size + x] ?? 0;
        for (let k = -radius; k <= radius; k++) {
          const sx = Math.min(size - 1, Math.max(0, x + dx * k));
          const sy = Math.min(size - 1, Math.max(0, y + dy * k));
          value = pick(value, input[sy * size + sx] ?? 0);
        }
        output[y * size + x] = value;
      }
    }
    return output;
  };
  const dilated = pass(pass(source, 1, 0, Math.max), 0, 1, Math.max);
  return pass(pass(dilated, 1, 0, Math.min), 0, 1, Math.min);
}

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Smooth maximum against the ground plane, so the rim has no hard crease. */
const softplus = (v: number, k = 1.2) => k * Math.log(1 + Math.exp(v / k));

async function main() {
  const neutral = await loadObj('generic_neutral_mesh');
  const blinkLeft = await loadObj('eyeBlink_L');
  const blinkRight = await loadObj('eyeBlink_R');

  const smileLeft = await loadObj('mouthSmile_L');
  const smileRight = await loadObj('mouthSmile_R');
  const shapes = [
    { mesh: blinkLeft, weight: 1 },
    { mesh: blinkRight, weight: 1 },
    { mesh: smileLeft, weight: 0.22 },
    { mesh: smileRight, weight: 0.22 },
  ];

  const positions = neutral.vertices.map((v, i): Vec3 => {
    const moved: Vec3 = [...v];
    for (const { mesh, weight } of shapes) {
      const target = mesh.vertices[i] ?? v;
      for (const axis of [0, 1, 2] as const) moved[axis] += (target[axis] - v[axis]) * weight;
    }
    // Soften the average head: a narrower jaw, a finer nose, a quieter brow.
    const jaw = 1 - smoothstep(-9, -1.5, moved[1]);
    const nose = Math.exp(-((moved[0] / 2.6) ** 2) - ((moved[1] + 0.6) / 2.4) ** 2);
    const brow = Math.exp(-((moved[1] - 4.6) ** 2) / 1.6);
    moved[0] *= 1 - 0.1 * jaw - 0.16 * nose;
    moved[2] -= 0.55 * nose + 0.45 * brow;
    return moved;
  });

  const depth = new Float32Array(SIZE * SIZE).fill(-100);
  const toPixel = (v: Vec3): Vec3 => [
    ((v[0] + HALF) / (2 * HALF)) * SIZE,
    ((CENTER_Y + HALF - v[1]) / (2 * HALF)) * SIZE,
    v[2],
  ];

  for (const face of neutral.faces.slice(0, SKIN_POLYGONS)) {
    for (let t = 1; t < face.length - 1; t++) {
      const corners = [face[0], face[t], face[t + 1]].map((i) => positions[i ?? 0]);
      const [a, b, c] = corners.map((v) => toPixel(v ?? [0, 0, 0]));
      if (!a || !b || !c) continue;
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-9) continue;
      const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(SIZE - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(SIZE - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5;
          const py = y + 0.5;
          const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
          const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          const index = y * SIZE + x;
          if (z > (depth[index] ?? -100)) depth[index] = z;
        }
      }
    }
  }

  const closed = gaussianBlur(close(depth, SIZE, 15), SIZE, 2);

  let height: Float32Array = new Float32Array(SIZE * SIZE);
  const floor = softplus(-3);
  for (let y = 0; y < SIZE; y++) {
    const modelY = CENTER_Y + HALF - ((y + 0.5) / SIZE) * 2 * HALF;
    for (let x = 0; x < SIZE; x++) {
      const modelX = ((x + 0.5) / SIZE) * 2 * HALF - HALF;
      const edge = Math.hypot(modelX / OVAL.rx, (modelY - OVAL.y) / OVAL.ry);
      const buried = smoothstep(0.62, 1.04, edge) * 11 + (1 - smoothstep(-10.4, -6.6, modelY)) * 9;
      const above = Math.max((closed[y * SIZE + x] ?? -100) - GROUND_Z - buried, -3);
      height[y * SIZE + x] = softplus(above) - floor;
    }
  }
  height = gaussianBlur(height, SIZE, 3.6);

  // Bas-relief compression: hold back the dome of the head, keep the features.
  const dome = gaussianBlur(height, SIZE, 92);
  height = height.map((h, i) => (dome[i] ?? 0) * 0.82 + (h - (dome[i] ?? 0)) * 1.06);
  let lowest = Infinity;
  for (const h of height) lowest = Math.min(lowest, h);
  height = height.map((h) => Math.max(0, h - Math.max(0, lowest)));

  let peak = 0;
  for (const h of height) peak = Math.max(peak, h);

  const strip = Buffer.alloc(TILE * 3 * TILE);
  const encode = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const sx = Math.min(SIZE - 2, Math.max(1, x * SUPERSAMPLE));
      const sy = Math.min(SIZE - 2, Math.max(1, y * SUPERSAMPLE));
      const at = (dx: number, dy: number) => height[(sy + dy) * SIZE + sx + dx] ?? 0;
      const slopeX = (((at(1, 0) - at(-1, 0)) / 2) * SIZE) / peak;
      const slopeY = (((at(0, 1) - at(0, -1)) / 2) * SIZE) / peak;
      const row = y * TILE * 3;
      strip[row + x] = encode(0.5 + slopeX / (2 * MAX_SLOPE));
      strip[row + TILE + x] = encode(0.5 + slopeY / (2 * MAX_SLOPE));
      strip[row + TILE * 2 + x] = encode(at(0, 0) / peak);
    }
  }

  await mkdir(OUT, { recursive: true });
  const info = await sharp(strip, { raw: { width: TILE * 3, height: TILE, channels: 1 } })
    .webp({ quality: 94, effort: 6 })
    .toFile(path.join(OUT, 'relief.webp'));
  console.log(`relief.webp  ${(info.size / 1024).toFixed(0)} KB  peak height ${peak.toFixed(2)}`);

  if (process.argv.includes('--preview')) {
    const preview = Buffer.alloc(TILE * TILE);
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const row = y * TILE * 3;
        const nx = -(((strip[row + x] ?? 0) / 255 - 0.5) * 2 * MAX_SLOPE) * 0.3;
        const ny = -(((strip[row + TILE + x] ?? 0) / 255 - 0.5) * 2 * MAX_SLOPE) * 0.3;
        const length = Math.hypot(nx, ny, 1);
        const light = (nx * -0.75 + ny * -0.35 + 0.55) / length;
        preview[y * TILE + x] = encode(0.15 + light * 0.85);
      }
    }
    await sharp(preview, { raw: { width: TILE, height: TILE, channels: 1 } })
      .png()
      .toFile(path.resolve('.cache/relief-preview.png'));
  }
}

await main();
