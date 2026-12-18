/**
 * Turns the two generated source models into the web models of the figure.
 *
 * Source: assets-source/figure/{head,body}.glb, two million triangles each.
 * Output: public/assets/models/{head,body}.glb, sharing one space: feet at y = 0, facing +z.
 *
 * The body's own head is cut away, because the detailed head stands on it. The
 * script also matches the two skin tones, shapes the neck so the join cannot be
 * seen, removes small flaws from the textures and bakes soft contact shadow.
 */
import { mkdir, stat } from 'node:fs/promises';
import { type Accessor, type Document, NodeIO, type Primitive, type Texture } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureAVIF } from '@gltf-transform/extensions';
import {
  clearNodeTransform,
  dedup,
  dequantize,
  meshopt,
  prune,
  simplifyPrimitive,
  weldPrimitive,
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { BufferAttribute, BufferGeometry, DoubleSide, Ray, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { FACE } from '../src/experience/figure/state';
import { clamp, encoded, light, linear, type Picture, smoothstep, soften } from './figure/colour';
import { facePicture, inEye } from './figure/face';

type Point = readonly [number, number, number];

const SOURCE = 'assets-source/figure';
const OUT = 'public/assets/models';

/** Measured from the necks: one scale fits the neck, the head's width and its height. */
const FEET = 0.9493;
const HEAD = { scale: 0.272, x: 0, y: 1.641, z: -0.0136 };

/** The head's skin ends here and the body's begins. `renderer.ts` mirrors `cut`. */
const NECK = { cut: 1.611, from: 1.568, to: 1.606, above: 1.619, axisZ: -0.025 };

/** The joint her arms hang from, the height of the armpit, and how far they swing in. */
const ARMS = { shoulder: [0.185, 1.465], pit: 1.325, turn: (11 * Math.PI) / 180 } as const;

/** Places, the same on both sides of her face, where the skin is eased towards a rested tone. */
const REST = [
  // Under the eyes.
  { at: [0.036, 1.732, 0.096], reach: [0.029, 0.0125, 0.03], ease: 0.9, smooth: 0.9 },
  // Outer corners of the eyes.
  { at: [0.062, 1.742, 0.078], reach: [0.013, 0.012, 0.02], ease: 0.4, smooth: 0.7 },
  // From the nose to the corners of the mouth.
  { at: [0.036, 1.684, 0.092], reach: [0.018, 0.028, 0.03], ease: 0.4, smooth: 0.8 },
  // The two ridges between nose and lips.
  { at: [0.006, 1.684, 0.118], reach: [0.01, 0.0085, 0.02], ease: 0.5, smooth: 0.7 },
  // Forehead and between the brows.
  { at: [0, 1.795, 0.1], reach: [0.06, 0.035, 0.05], ease: 0, smooth: 0.65 },
] as const;

/** Away from the cheeks, skin carries a little less colour. */
const FAIR = [0.98, 1.06, 1.16];

/** Gains for red, green and blue that bring her skin from warm to fair. */
const SKIN_TONE = [1, 1.07, 1.14];

/** Her neck and shoulders lie in softer light, which would turn them pinker than her face. */
const NECK_TONE = [0.985, 1.005, 1.035];

/**
 * Where the generator left loose loops of hair standing off her head. The outline of
 * the head is fitted across each patch, and what stands above it is pressed back down.
 * `axis` is the way out of the head, `side` its direction, `box` the two other axes.
 */
const LOOPS = [
  { axis: 1, side: 1, from: 1.865, box: { 0: [-0.052, 0.04], 2: [-0.012, 0.085] } },
  { axis: 0, side: 1, from: 0.078, box: { 1: [1.73, 1.842], 2: [-0.088, 0.045] } },
  { axis: 0, side: -1, from: 0.078, box: { 1: [1.73, 1.842], 2: [-0.088, 0.045] } },
] as const;

/** Her hair: a soft black, as gains on its own lightness. */
const HAIR_TONE = [1.12, 0.955, 1.1];

/** Textures of the web models, the size the generator paints them. */
const SIZE = 2048;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder,
});
await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;

/* ---------- helpers ---------- */

const onlyPrimitive = (document: Document) => document.getRoot().listMeshes()[0]!.listPrimitives()[0]!;

async function decode(texture: Texture): Promise<Picture> {
  const { data, info } = await sharp(texture.getImage()!)
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, size: info.width };
}

function geometryOf(primitive: Primitive) {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new BufferAttribute(Float32Array.from(primitive.getAttribute('POSITION')!.getArray()!), 3),
  );
  geometry.setIndex(new BufferAttribute(Uint32Array.from(primitive.getIndices()!.getArray()!), 1));
  return geometry;
}

function keepTriangles(primitive: Primitive, keep: (a: Point, b: Point, c: Point) => boolean) {
  const indices = primitive.getIndices()!;
  const position = primitive.getAttribute('POSITION')!;
  const at = (i: number) => position.getElement(indices.getScalar(i), []) as unknown as Point;
  const kept: number[] = [];
  for (let i = 0; i < indices.getCount(); i += 3) {
    if (!keep(at(i), at(i + 1), at(i + 2))) continue;
    kept.push(indices.getScalar(i), indices.getScalar(i + 1), indices.getScalar(i + 2));
  }
  indices.setArray(Uint32Array.from(kept));
}

/** For every texel, the place on the figure it paints, or which way that place faces. NaN where the texture is unused. */
function placeMap(primitive: Primitive, SIZE: number, of: 'POSITION' | 'NORMAL' = 'POSITION') {
  const places = new Float32Array(SIZE * SIZE * 3).fill(NaN);
  const uv = primitive.getAttribute('TEXCOORD_0')!;
  const position = primitive.getAttribute(of)!;
  const indices = primitive.getIndices()!;
  const t = [0, 1, 2].map(() => [0, 0]);
  const p = [0, 1, 2].map(() => [0, 0, 0]);
  for (let i = 0; i < indices.getCount(); i += 3) {
    for (let k = 0; k < 3; k++) {
      uv.getElement(indices.getScalar(i + k), t[k]!);
      position.getElement(indices.getScalar(i + k), p[k]!);
    }
    const [x0, y0, x1, y1, x2, y2] = t.flatMap(([u, v]) => [u! * SIZE, v! * SIZE]) as number[];
    const area = (x1! - x0!) * (y2! - y0!) - (x2! - x0!) * (y1! - y0!);
    if (Math.abs(area) < 1e-9) continue;
    const minX = Math.max(0, Math.floor(Math.min(x0!, x1!, x2!) - 1));
    const maxX = Math.min(SIZE - 1, Math.ceil(Math.max(x0!, x1!, x2!) + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0!, y1!, y2!) - 1));
    const maxY = Math.min(SIZE - 1, Math.ceil(Math.max(y0!, y1!, y2!) + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((x1! - x) * (y2! - y) - (x2! - x) * (y1! - y)) / area;
        const b = ((x2! - x) * (y0! - y) - (x0! - x) * (y2! - y)) / area;
        const c = 1 - a - b;
        // A little beyond each edge, so seams are treated like the surface beside them.
        if (a < -0.6 || b < -0.6 || c < -0.6) continue;
        const o = (y * SIZE + x) * 3;
        for (let k = 0; k < 3; k++) places[o + k] = a * p[0]![k]! + b * p[1]![k]! + c * p[2]![k]!;
      }
    }
  }
  return places;
}

const luminance = (data: Buffer, o: number) =>
  0.2126 * linear(data[o]!) + 0.7152 * linear(data[o + 1]!) + 0.0722 * linear(data[o + 2]!);

/* ---------- texture tools ---------- */

/**
 * Carries known colours into every texel without one, by halving the picture
 * until the gaps close and then filling them from the coarser copies.
 */
function spread(color: Float32Array, weight: Float32Array, size = Math.sqrt(weight.length)): Float32Array {
  const out = new Float32Array(color.length);
  if (size > 1) {
    const half = size / 2;
    const c = new Float32Array(half * half * 3);
    const w = new Float32Array(half * half);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const j = (y >> 1) * half + (x >> 1);
        w[j]! += weight[i]!;
        for (let k = 0; k < 3; k++) c[j * 3 + k]! += color[i * 3 + k]! * weight[i]!;
      }
    }
    for (let j = 0; j < w.length; j++) {
      if (w[j]) for (let k = 0; k < 3; k++) c[j * 3 + k]! /= w[j]!;
      w[j] = Math.min(1, w[j]!);
    }
    const coarse = spread(c, w, half);
    const at = (x: number, y: number, k: number) =>
      coarse[(clamp(y, 0, half - 1) * half + clamp(x, 0, half - 1)) * 3 + k]!;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (weight[i] === 1) continue;
        const [fx, fy] = [x / 2 - 0.25, y / 2 - 0.25];
        const [x0, y0] = [Math.floor(fx), Math.floor(fy)];
        const [u, v] = [fx - x0, fy - y0];
        for (let k = 0; k < 3; k++) {
          out[i * 3 + k] =
            (at(x0, y0, k) * (1 - u) + at(x0 + 1, y0, k) * u) * (1 - v) +
            (at(x0, y0 + 1, k) * (1 - u) + at(x0 + 1, y0 + 1, k) * u) * v;
        }
      }
    }
  }
  for (let i = 0; i < weight.length; i++) {
    for (let k = 0; k < 3; k++) {
      out[i * 3 + k] = color[i * 3 + k]! * weight[i]! + out[i * 3 + k]! * (1 - weight[i]!);
    }
  }
  return out;
}

/** Fills the unused parts of a texture from its edges, so no background shines through the seams. */
function pad({ data, size }: Picture, places: Float32Array) {
  const TEXELS = size * size;
  const weight = new Float32Array(TEXELS);
  for (let i = 0; i < TEXELS; i++) weight[i] = Number.isNaN(places[i * 3]!) ? 0 : 1;
  const filled = spread(Float32Array.from(data), weight);
  for (let i = 0; i < TEXELS; i++) {
    if (weight[i]) continue;
    for (let k = 0; k < 3; k++) data[i * 3 + k] = Math.round(filled[i * 3 + k]!);
  }
}

/** Skin is clearly warmer than cloth, which is nearly colourless. */
const warmth = (data: Buffer, o: number) => linear(data[o]!) / Math.max(linear(data[o + 2]!), 1e-4);

/* ---------- texture repairs ---------- */

/** Her own skin tone, read from both cheeks beside the mouth, clear of blush and shade. */
function cheekTone({ data }: Picture, places: Float32Array) {
  const tone = [0, 0, 0];
  let count = 0;
  for (let o = 0; o < places.length; o += 3) {
    const away = Math.hypot(Math.abs(places[o]!) - 0.052, places[o + 1]! - 1.688);
    if (!(away < 0.008 && places[o + 2]! > 0.03)) continue;
    for (let k = 0; k < 3; k++) tone[k]! += linear(data[o + k]!);
    count++;
  }
  return tone.map((value) => value / count);
}

/**
 * Lets the skin under her eyes and beside her mouth look rested: shade and redness
 * go part of the way to the tone of her cheeks, and fine creases flatten.
 */
async function rest(
  color: Picture,
  normal: Picture,
  places: Float32Array,
  wet: Float32Array,
  tone: readonly number[],
) {
  const { data, size } = color;
  const even = await sharp(data, { raw: { width: size, height: size, channels: 3 } })
    .median(9)
    .blur(2)
    .raw()
    .toBuffer();
  const usual = light(tone);

  for (let o = 0; o < places.length; o += 3) {
    const [x, y, z] = [Math.abs(places[o]!), places[o + 1]!, places[o + 2]!];
    if (!(y > 1.55) || wet[o / 3]! > 0) continue;
    const own = [linear(data[o]!), linear(data[o + 1]!), linear(data[o + 2]!)];
    // Brows, lashes and hair keep their detail.
    const skin = smoothstep(0.12, 0.28, light(own));
    let eased = 0;
    let flat = 0.8;
    for (const { at, reach, ease, smooth } of REST) {
      const away = Math.hypot((x - at[0]) / reach[0], (y - at[1]) / reach[1], (z - at[2]) / reach[2]);
      const amount = 1 - smoothstep(0.35, 1, away);
      eased = Math.max(eased, ease * amount);
      flat = Math.max(flat, smooth * amount);
    }
    for (let k = 0; k < 2; k++) {
      normal.data[o + k] = Math.round(128 + (normal.data[o + k]! - 128) * (1 - flat * skin));
    }
    // Stray strands painted on the side of her neck.
    const strands = smoothstep(1.665, 1.655, y) * smoothstep(-0.052, -0.042, z) * smoothstep(0.05, 0.03, z);
    if (eased < 0.01 && !strands) continue;
    const c = own.map(
      (value, k) =>
        value + (linear(even[o + k]!) - value) * Math.max(Math.min(1, eased * 1.3) * skin, strands),
    );
    const now = light(c);
    const goal = now * clamp((usual / Math.max(now, 1e-3)) ** 0.8, 1, 2.2);
    for (let k = 0; k < 3; k++) {
      const clean = (tone[k]! / usual) * goal;
      data[o + k] = encoded(c[k]! + (clean - c[k]!) * eased * smoothstep(0.05, 0.16, now));
    }
  }
}

/** One even, fair skin from her face down over the ears, the neck and the shoulders. */
function evenSkin({ data }: Picture, places: Float32Array, wet: Float32Array, cheek: readonly number[]) {
  const tone = cheek.map((value, k) => value * FAIR[k]!);
  const usual = 0.2126 * tone[0]! + 0.7152 * tone[1]! + 0.0722 * tone[2]!;
  for (let o = 0; o < places.length; o += 3) {
    const [x, y, z] = [Math.abs(places[o]!), places[o + 1]!, places[o + 2]!];
    if (Number.isNaN(x) || wet[o / 3]! > 0) continue;
    const now = luminance(data, o);
    const warm = warmth(data, o);
    // Above the wrap there is nothing but skin and hair, however pale a highlight is.
    const skin =
      smoothstep(0.07, 0.2, now) * Math.max(smoothstep(1.46, 1.7, warm), smoothstep(1.505, 1.52, y));
    // The line of her jaw rises from the chin to the ear.
    const jaw = 1.617 + (0.1 - z) * 0.5;
    const below = smoothstep(jaw + 0.026, jaw - 0.004, y);
    const ear = smoothstep(0.07, 0.078, x) * smoothstep(0.035, 0.02, z) * 0.7;
    const amount = Math.max(below * 0.88, ear) * skin;
    // Red fringes along the hairline, the brows and the lids.
    const fringe = Math.max(smoothstep(1.754, 1.76, y), smoothstep(0.062, 0.07, x), below);
    const lid = smoothstep(1.7415, 1.744, y) * smoothstep(0.07, 0.08, z);
    const red = smoothstep(1.9, 2.5, warm) * smoothstep(0.02, 0.05, now) * Math.max(fringe * 0.75, lid * 0.5);
    // Her face comes most of the way to the same tone. Lips are darker, and her blush stays.
    const blush = 1 - smoothstep(0.012, 0.026, Math.hypot(x - 0.054, y - 1.712));
    const face = smoothstep(1.62, 1.9, warm) * smoothstep(0.3, 0.42, now) * (1 - blush) * 0.65;
    const calming = Math.max(red, face);
    if (!amount && !calming) continue;
    const goal = now * ((usual * 1.08) / now) ** 0.7;
    for (let k = 0; k < 3; k++) {
      const c = linear(data[o + k]!);
      const calm = c + ((tone[k]! / usual) * now - c) * calming;
      data[o + k] = encoded(calm + (((tone[k]! * NECK_TONE[k]!) / usual) * goal - calm) * amount);
    }
  }
}

/** Daylight on fair skin is cooler than the generator paints it. */
function coolSkin({ data }: Picture, places: Float32Array, wet: Float32Array) {
  for (let o = 0; o < data.length; o += 3) {
    // The shine on her face is pale, yet still skin. Below it, only cloth is that pale.
    const pale = places[o + 1]! > 1.52 ? 1.05 : 1.24;
    const skin = smoothstep(pale, pale + 0.18, warmth(data, o)) * smoothstep(0.03, 0.12, luminance(data, o));
    const amount = skin * (1 - wet[o / 3]!);
    if (!amount) continue;
    SKIN_TONE.forEach((gain, k) => {
      data[o + k] = encoded(linear(data[o + k]!) * (1 + (gain - 1) * amount));
    });
  }
}

/** Her wrap is plain off-white cotton. */
function whitenWrap({ data }: Picture, places: Float32Array) {
  for (let o = 0; o < places.length; o += 3) {
    if (!(places[o + 1]! < 1.58)) continue;
    const now = luminance(data, o);
    const amount = smoothstep(1.52, 1.42, warmth(data, o)) * smoothstep(0.2, 0.35, now);
    [1.03, 1, 0.94].forEach((tone, k) => {
      const c = linear(data[o + k]!);
      data[o + k] = encoded(c + (tone * now - c) * amount);
    });
  }
}

/** Grey, washed-out patches and red edges in her hair go back to one deep, even tone. */
function deepenHair({ data }: Picture, places: Float32Array, wet: Float32Array) {
  for (let o = 0; o < places.length; o += 3) {
    const [x, y, z] = [Math.abs(places[o]!), places[o + 1]!, places[o + 2]!];
    if (!(y > 1.6) || wet[o / 3]! > 0) continue;
    // Brows, lashes and the shade inside nose, mouth and ears are not hair.
    if (x < 0.067 && y < 1.787 && z > 0.045) continue;
    if (x > 0.07 && y > 1.683 && y < 1.737 && z > -0.03 && z < 0.03) continue;
    const now = luminance(data, o);
    const grey = smoothstep(2, 1.5, warmth(data, o)) * smoothstep(0.2, 0.12, now);
    const amount = Math.max(grey, smoothstep(0.12, 0.06, now));
    if (!amount) continue;
    const goal = now < 0.055 ? now : 0.055 + (now - 0.055) * 0.35;
    HAIR_TONE.forEach((tone, k) => {
      const c = linear(data[o + k]!);
      data[o + k] = encoded(c + (tone * goal - c) * amount);
    });
  }
}

/** Presses loose strands back onto the outline of her head. */
function pressLoops(primitive: Primitive, { data, size }: Picture) {
  const position = primitive.getAttribute('POSITION')!;
  const uv = primitive.getAttribute('TEXCOORD_0')!;
  for (const { axis, side, from, box } of LOOPS) {
    const [a, b] = [0, 1, 2].filter((k) => k !== axis) as [number, number];
    const range = box as Record<number, readonly [number, number]>;
    const [[a0, a1], [b0, b1]] = [range[a]!, range[b]!];
    const found: { index: number; u: number; v: number; height: number }[] = [];
    for (let index = 0; index < position.getCount(); index++) {
      const p = position.getElement(index, [0, 0, 0]);
      const height = p[axis]! * side;
      if (height < from || p[a]! < a0 || p[a]! > a1 || p[b]! < b0 || p[b]! > b1) continue;
      found.push({
        index,
        u: ((p[a]! - a0) / (a1 - a0)) * 2 - 1,
        v: ((p[b]! - b0) / (b1 - b0)) * 2 - 1,
        height,
      });
    }
    const terms = (u: number, v: number) => [1, u, v, u * u, u * v, v * v];
    let fit: number[] = [];
    const outline = (u: number, v: number) => terms(u, v).reduce((sum, t, k) => sum + t * fit[k]!, 0);
    for (let round = 0; round < 12; round++) {
      // Least squares on the points that lie along the outline: no strands above, no grooves below.
      const m = Array.from({ length: 6 }, () => new Array<number>(7).fill(0));
      for (const { u, v, height } of found) {
        if (fit.length) {
          const off = height - outline(u, v);
          const slack = Math.max(0.0016, 0.008 - round * 0.0008);
          if (off > slack || off < -slack * 1.5) continue;
        }
        const t = terms(u, v);
        for (let i = 0; i < 6; i++) {
          for (let j = 0; j < 6; j++) m[i]![j]! += t[i]! * t[j]!;
          m[i]![6]! += t[i]! * height;
        }
      }
      fit = solve(m);
    }
    let pressed = 0;
    for (const { index, u, v, height } of found) {
      const limit = outline(u, v) + 0.0008;
      if (height <= limit) continue;
      const inside = smoothstep(1, 0.8, Math.abs(u)) * smoothstep(1, 0.8, Math.abs(v));
      const p = position.getElement(index, [0, 0, 0]);
      p[axis] = side * (height + (limit + (height - limit) * 0.06 - height) * inside);
      position.setElement(index, p);
      pressed++;
    }
    console.log(`hair: ${pressed} points pressed onto the head`);
  }
  // The two loops that hang over her ears go back under the hair.
  for (let index = 0; index < position.getCount(); index++) {
    const p = position.getElement(index, [0, 0, 0]) as [number, number, number];
    const [x, y, z] = [Math.abs(p[0]), p[1], p[2]];
    const out = smoothstep(0.0862, 0.0885, x) * smoothstep(1.748, 1.742, y) * smoothstep(1.716, 1.72, y);
    if (!out || z < -0.075 || z > 0.04) continue;
    if (luminance(data, texelAt(uv, index, size)) > 0.1) continue; // Her ear.
    p[0] = Math.sign(p[0]) * (x + (0.078 - x) * out);
    position.setElement(index, p);
  }
  // One strand on top still arches over the hair below it, so the room would show through.
  // Seen from above, it has two sides and then a gap: it sinks by the height of that gap.
  const [cell, reach] = [0.0005, 4];
  const area = { x: [-0.034, 0], z: [-0.006, 0.048], above: 1.875 } as const;
  const heights = new Map<string, number[]>();
  const order = primitive.getIndices()!;
  for (let t = 0; t < order.getCount(); t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) =>
      position.getElement(order.getScalar(t + k), [0, 0, 0]),
    ) as number[][];
    if (Math.min(a![1]!, b![1]!, c![1]!) < area.above) continue;
    const bend = (b![2]! - c![2]!) * (a![0]! - c![0]!) + (c![0]! - b![0]!) * (a![2]! - c![2]!);
    if (Math.abs(bend) < 1e-14) continue;
    const span = (k: number) => [Math.min(a![k]!, b![k]!, c![k]!), Math.max(a![k]!, b![k]!, c![k]!)] as const;
    const [[x0, x1], [z0, z1]] = [span(0), span(2)];
    if (x1 < area.x[0] || x0 > area.x[1] || z1 < area.z[0] || z0 > area.z[1]) continue;
    for (let i = Math.ceil(x0 / cell); i * cell <= x1; i++) {
      for (let j = Math.ceil(z0 / cell); j * cell <= z1; j++) {
        const [dx, dz] = [i * cell - c![0]!, j * cell - c![2]!];
        const u = ((b![2]! - c![2]!) * dx + (c![0]! - b![0]!) * dz) / bend;
        const v = ((c![2]! - a![2]!) * dx + (a![0]! - c![0]!) * dz) / bend;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const key = `${i},${j}`;
        const height = u * a![1]! + v * b![1]! + (1 - u - v) * c![1]!;
        heights.set(key, [...(heights.get(key) ?? []), height]);
      }
    }
  }
  const gaps = new Map<string, { gap: number; below: number }>();
  for (const [key, found] of heights) {
    const [, under, below] = found.sort((a, b) => b - a);
    if (below !== undefined && under! - below > 0.0003 && under! - below < 0.006) {
      gaps.set(key, { gap: under! - below, below });
    }
  }
  let lowered = 0;
  for (let index = 0; index < position.getCount(); index++) {
    const p = position.getElement(index, [0, 0, 0]);
    if (
      p[1]! < area.above ||
      p[0]! < area.x[0] ||
      p[0]! > area.x[1] ||
      p[2]! < area.z[0] ||
      p[2]! > area.z[1]
    )
      continue;
    const [i, j] = [Math.round(p[0]! / cell), Math.round(p[2]! / cell)];
    let [nearest, found] = [Infinity, null as { gap: number; below: number } | null];
    for (let di = -reach; di <= reach; di++) {
      for (let dj = -reach; dj <= reach; dj++) {
        const here = gaps.get(`${i + di},${j + dj}`);
        const away = Math.hypot(di, dj);
        if (here && away < nearest) [nearest, found] = [away, here];
      }
    }
    if (!found || p[1]! < found.below + Math.min(0.0006, found.gap * 0.6)) continue;
    p[1]! -= found.gap + 0.0006;
    position.setElement(index, p);
    lowered++;
  }
  console.log(`hair: ${lowered} points of one strand lowered`);
  // One point above her right ear was left standing alone, and showed as a thin spike.
  for (let index = 0; index < position.getCount(); index++) {
    const [x, y, z] = position.getElement(index, [0, 0, 0]) as [number, number, number];
    if (x > -0.0875 || Math.hypot(y - 1.7352, z + 0.0169) > 0.0012) continue;
    position.setElement(index, [-0.0802, y, z]);
  }
}

/** The inner wall of each nostril is dark, with no light on it. */
function darkenNostrils({ data }: Picture, places: Float32Array) {
  for (let o = 0; o < places.length; o += 3) {
    const [x, y, z] = [Math.abs(places[o]!), places[o + 1]!, places[o + 2]!];
    const amount = 1 - smoothstep(0.0012, 0.0032, Math.hypot(x - 0.0056, (y - 1.6937) * 1.2, z - 0.1186));
    if (!amount) continue;
    [0.075, 0.03, 0.022].forEach((tone, k) => {
      const c = linear(data[o + k]!);
      data[o + k] = encoded(c + (Math.min(c, tone) - c) * amount);
    });
  }
}

/** Where in a picture the colour of a vertex lies. */
function texelAt(uv: Accessor, index: number, size: number) {
  const [u, v] = uv.getElement(index, [0, 0]) as [number, number];
  return (clamp(Math.floor(v * size), 0, size - 1) * size + clamp(Math.floor(u * size), 0, size - 1)) * 3;
}

/** Solves six equations by elimination. */
function solve(m: number[][]) {
  const n = m.length;
  for (let i = 0; i < n; i++) {
    const best = m
      .slice(i)
      .reduce((top, row, k) => (Math.abs(row[i]!) > Math.abs(m[top]![i]!) ? i + k : top), i);
    [m[i], m[best]] = [m[best]!, m[i]!];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const factor = m[j]![i]! / m[i]![i]!;
      for (let k = i; k <= n; k++) m[j]![k]! -= factor * m[i]![k]!;
    }
  }
  return m.map((row, i) => row[n]! / row[i]!);
}

/**
 * How much the surface itself is smoothed at a place: over the eyes, brows and forehead,
 * on the neck and chest, where the generator left ridges, and a little on her hair, which
 * it left covered in fine cracks.
 */
function ridges(x: number, y: number, z: number, hair: boolean) {
  const side = Math.abs(x);
  // Where the loops over her ears were tucked away.
  const tucked =
    smoothstep(0.074, 0.08, side) * smoothstep(1.722, 1.728, y) * smoothstep(1.752, 1.744, y) * 0.5;
  const brow = smoothstep(1.757, 1.7605, y) * smoothstep(1.83, 1.815, y) * smoothstep(0.066, 0.056, side);
  const corner = 1 - smoothstep(0.004, 0.008, Math.hypot(side - 0.0295, y - 1.667));
  const upper = Math.max(
    lids(x, y, z),
    brow * smoothstep(0.045, 0.06, z),
    corner * smoothstep(0.05, 0.07, z),
  );
  // Brows and lashes are only painted on. All other hair has a shape of its own.
  if (hair && !upper) return y > 1.62 && !(side < 0.06 && y < 1.79 && z > 0.05) ? Math.max(0.22, tucked) : 0;
  const jaw = 1.617 + (0.1 - z) * 0.5;
  const neck = smoothstep(jaw - 0.002, jaw - 0.012, y) * smoothstep(1.505, 1.52, y);
  return Math.max(tucked, upper, neck * mixed(1, 0.8, smoothstep(1.56, 1.59, y)));
}
/** Her eyelids, which the generator cut open in slices. They close into one calm surface. */
function lids(x: number, y: number, z: number) {
  const side = Math.abs(x);
  return (
    smoothstep(0.04, 0.055, z) *
    smoothstep(1.768, 1.76, y) *
    smoothstep(1.714, 1.722, y) *
    smoothstep(0.012, 0.017, side) *
    smoothstep(0.072, 0.062, side)
  );
}
const mixed = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooths those places, and everything else not at all. */
function smoothSurface(primitive: Primitive, picture: Picture, amount: typeof ridges, rounds: number) {
  const position = primitive.getAttribute('POSITION')!;
  const normal = primitive.getAttribute('NORMAL')!;
  const uv = primitive.getAttribute('TEXCOORD_0')!;
  const indices = primitive.getIndices()!.getArray()!;
  // Points along the seams of the texture exist twice. Here they count as one.
  const known = new Map<string, number>();
  const pointOf = new Uint32Array(position.getCount());
  const at: number[] = [];
  const weights: number[] = [];
  for (let i = 0; i < pointOf.length; i++) {
    const p = position.getElement(i, [0, 0, 0]) as [number, number, number];
    const key = p.map((value) => Math.round(value * 2e6)).join();
    let point = known.get(key);
    if (point === undefined) {
      point = weights.length;
      known.set(key, point);
      at.push(...p);
      weights.push(amount(...p, luminance(picture.data, texelAt(uv, i, picture.size)) < 0.12));
    }
    pointOf[i] = point;
  }
  let now = Float64Array.from(at);
  const count = weights.length;
  const corners = Uint32Array.from(indices, (index) => pointOf[index]!).filter((_, i, all) => {
    const face = i - (i % 3);
    return weights[all[face]!] || weights[all[face + 1]!] || weights[all[face + 2]!];
  });
  const beside = new Uint16Array(count);
  for (let i = 0; i < corners.length; i++) beside[corners[i]!]! += 2;
  for (let round = 0; round < rounds; round++) {
    const sum = new Float64Array(count * 3);
    for (let i = 0; i < corners.length; i += 3) {
      const [a, b, c] = [corners[i]! * 3, corners[i + 1]! * 3, corners[i + 2]! * 3];
      for (let k = 0; k < 3; k++) {
        const [p, q, r] = [now[a + k]!, now[b + k]!, now[c + k]!];
        sum[a + k]! += q + r;
        sum[b + k]! += p + r;
        sum[c + k]! += p + q;
      }
    }
    const next = now.slice();
    for (let i = 0; i < count; i++) {
      if (!weights[i] || beside[i]! < 6) continue;
      for (let k = i * 3; k < i * 3 + 3; k++) {
        next[k] = now[k]! + (sum[k]! / beside[i]! - now[k]!) * 0.7 * weights[i]!;
      }
    }
    now = next;
  }
  const slopes = new Float64Array(count * 3);
  const [p, q, r] = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < corners.length; i += 3) {
    p.fromArray(now, corners[i]! * 3);
    q.fromArray(now, corners[i + 1]! * 3).sub(p);
    r.fromArray(now, corners[i + 2]! * 3).sub(p);
    q.cross(r);
    for (let k = 0; k < 3; k++) {
      const o = corners[i + k]! * 3;
      slopes[o]! += q.x;
      slopes[o + 1]! += q.y;
      slopes[o + 2]! += q.z;
    }
  }
  for (let i = 0; i < pointOf.length; i++) {
    const point = pointOf[i]!;
    const weight = weights[point]!;
    if (!weight || beside[point]! < 6) continue;
    position.setElement(i, [now[point * 3]!, now[point * 3 + 1]!, now[point * 3 + 2]!]);
    q.fromArray(slopes, point * 3).normalize();
    p.fromArray(normal.getElement(i, []))
      .lerp(q, Math.min(1, weight * 4))
      .normalize();
    normal.setElement(i, p.toArray());
  }
  console.log(`${weights.filter(Boolean).length} points smoothed`);
}

/** Single bright dots left by the generator. */
async function despeckle(picture: Picture, places: Float32Array, wet: Float32Array, limit: number) {
  const { size } = picture;
  const median = await sharp(picture.data, { raw: { width: size, height: size, channels: 3 } })
    .median(13)
    .raw()
    .toBuffer();
  let count = 0;
  for (let o = 0; o < picture.data.length; o += 3) {
    // The light in her eyes is meant to be there.
    if (!(places[o + 1]! > NECK.cut) || wet[o / 3]! > 0) continue;
    const difference = luminance(picture.data, o) - luminance(median, o);
    if (difference < limit) continue;
    count++;
    for (let k = 0; k < 3; k++) picture.data[o + k] = median[o + k]!;
  }
  return count;
}

/**
 * Redraws the edge between garment and skin, which the generator leaves frayed,
 * and evens out the light it painted into the skin.
 */
async function tidy(color: Picture, normal: Picture, places: Float32Array) {
  const { data, size } = color;
  const TEXELS = size * size;
  const skin = new Float32Array(TEXELS);
  const cloth = new Float32Array(TEXELS);
  for (let i = 0; i < TEXELS; i++) {
    if (Number.isNaN(places[i * 3]!)) continue;
    const warm = warmth(data, i * 3);
    const light = luminance(data, i * 3);
    if (warm > 1.75 && light > 0.05) skin[i] = 1;
    else if (warm < 1.45 && light > 0.42) cloth[i] = 1;
  }
  // The frayed band: everything close to both.
  const nearSkin = await soften(skin, 5);
  const nearCloth = await soften(cloth, 5);
  const skinSure = skin.map((value, i) => (value && nearCloth[i]! < 0.04 ? 1 : 0));
  const clothSure = cloth.map((value, i) => (value && nearSkin[i]! < 0.04 ? 1 : 0));
  const source = Float32Array.from(data);
  const skinTone = spread(source, skinSure);
  const clothTone = spread(source, clothSure);
  const side = await soften(
    skin.map((value, i) => (value || cloth[i] ? value : nearSkin[i]! > nearCloth[i]! ? 1 : 0)),
    3,
  );
  for (let i = 0; i < TEXELS; i++) {
    const band = smoothstep(0.015, 0.06, Math.min(nearSkin[i]!, nearCloth[i]!));
    if (!band) continue;
    const share = smoothstep(0.4, 0.6, side[i]!);
    for (let k = 0; k < 3; k++) {
      const o = i * 3 + k;
      const clean = clothTone[o]! + (skinTone[o]! - clothTone[o]!) * share;
      data[o] = Math.round(data[o]! + (clean - data[o]!) * band);
      normal.data[o] = Math.round(normal.data[o]! + ((k === 2 ? 255 : 128) - normal.data[o]!) * band);
    }
  }
  // Painted highlights and shade: keep a third of the difference from the skin around it.
  const wide = new Float32Array(TEXELS * 3);
  const isSkin = new Float32Array(TEXELS);
  for (let i = 0; i < TEXELS; i++) {
    if (Number.isNaN(places[i * 3]!) || warmth(data, i * 3) < 1.6) continue;
    isSkin[i] = 1;
    wide[i * 3] = luminance(data, i * 3);
  }
  let sum = 0;
  let count = 0;
  for (let i = 0; i < TEXELS; i++) if (isSkin[i]) [sum, count] = [sum + wide[i * 3]!, count + 1];
  const usual = sum / count;
  const around = await soften(
    isSkin.map((value, i) => value * clamp(wide[i * 3]! / (usual * 3))),
    26,
  );
  const share = await soften(isSkin, 26);
  for (let i = 0; i < TEXELS; i++) {
    if (!isSkin[i] || share[i]! < 0.02) continue;
    const local = (around[i]! / share[i]!) * usual * 3;
    const gain = clamp((usual / Math.max(local, 1e-4)) ** 0.66, 0.6, 1.7);
    for (let k = 0; k < 3; k++) data[i * 3 + k] = encoded(linear(data[i * 3 + k]!) * gain);
  }
}

/** The skin of the body takes on the tone of the head all the way round the join. */
function matchNeck(head: Picture, headPlaces: Float32Array, body: Picture, bodyPlaces: Float32Array) {
  const SECTORS = 48;
  const sector = (places: Float32Array, o: number) =>
    ((Math.atan2(places[o]!, places[o + 2]! - NECK.axisZ) / (2 * Math.PI) + 1) % 1) * SECTORS;
  const tones = (picture: Picture, places: Float32Array) => {
    const sums = Array.from({ length: SECTORS }, () => [0, 0, 0, 0]);
    for (let o = 0; o < places.length; o += 3) {
      const y = places[o + 1]!;
      if (
        !(y > NECK.cut - 0.01 && y < NECK.cut + 0.012) ||
        Math.hypot(places[o]!, places[o + 2]! - NECK.axisZ) > 0.1
      )
        continue;
      if (warmth(picture.data, o) < 1.22) continue;
      const sum = sums[Math.floor(sector(places, o)) % SECTORS]!;
      for (let k = 0; k < 3; k++) sum[k]! += linear(picture.data[o + k]!);
      sum[3]!++;
    }
    return sums;
  };
  const [from, to] = [tones(body, bodyPlaces), tones(head, headPlaces)];
  // Averaged over neighbouring sectors, so the match has no edges of its own.
  const gains = from.map((_, i) =>
    [0, 1, 2].map((k) => {
      const total = (sums: number[][]) => {
        let [value, count] = [0, 0];
        for (let j = -2; j <= 2; j++) {
          const sum = sums[(i + j + SECTORS) % SECTORS]!;
          value += sum[k]!;
          count += sum[3]!;
        }
        return count ? value / count : 0;
      };
      const [a, b] = [total(from), total(to)];
      return a && b ? clamp(b / a, 0.4, 2.5) : 1;
    }),
  );
  for (let o = 0; o < bodyPlaces.length; o += 3) {
    const y = bodyPlaces[o + 1]!;
    if (!(y > NECK.cut - 0.1) || warmth(body.data, o) < 1.22) continue;
    const at = sector(bodyPlaces, o) - 0.5;
    const low = Math.floor(at);
    const [a, b] = [gains[(low + SECTORS) % SECTORS]!, gains[(low + 1) % SECTORS]!];
    const amount = smoothstep(NECK.cut - 0.1, NECK.cut - 0.01, y);
    for (let k = 0; k < 3; k++) {
      const gain = a[k]! + (b[k]! - a[k]!) * (at - low);
      body.data[o + k] = encoded(linear(body.data[o + k]!) * (1 + (gain - 1) * amount));
    }
  }
}

/* ---------- soft contact shadow ---------- */

/** How much of the sky each vertex sees, from rays cast against the full-resolution surface. */
function contactShadow(primitive: Primitive, occluder: MeshBVH, reach: number) {
  const RAYS = 96;
  const directions = Array.from({ length: RAYS }, (_, i) => {
    // Cosine-weighted hemisphere on a Fibonacci spiral.
    const r = Math.sqrt((i + 0.5) / RAYS);
    const angle = i * 2.399963229728653;
    return [r * Math.cos(angle), r * Math.sin(angle), Math.sqrt(1 - r * r)] as const;
  });
  const position = primitive.getAttribute('POSITION')!;
  const normal = primitive.getAttribute('NORMAL')!;
  const shade = new Uint8Array(position.getCount());
  const ray = new Ray();
  const [n, t, b] = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < shade.length; i++) {
    n.fromArray(normal.getElement(i, [])).normalize();
    t.set(Math.abs(n.x) > 0.8 ? 0 : 1, Math.abs(n.x) > 0.8 ? 1 : 0, 0)
      .cross(n)
      .normalize();
    b.crossVectors(n, t);
    ray.origin.fromArray(position.getElement(i, [])).addScaledVector(n, 0.0009);
    let open = 0;
    for (const [x, y, z] of directions) {
      ray.direction.set(0, 0, 0).addScaledVector(t, x).addScaledVector(b, y).addScaledVector(n, z);
      const hit = occluder.raycastFirst(ray, DoubleSide, 0, reach);
      open += hit ? smoothstep(0, 1, hit.distance / reach) : 1;
    }
    shade[i] = Math.round((255 * open) / RAYS);
  }
  return shade;
}

/* ---------- output ---------- */

async function write(document: Document, file: string, occluder: MeshBVH, triangles: number, reach: number) {
  const primitive = onlyPrimitive(document);
  weldPrimitive(primitive);
  simplifyPrimitive(primitive, {
    simplifier: MeshoptSimplifier,
    ratio: triangles / (primitive.getIndices()!.getCount() / 3),
    error: 0.002,
  });
  const accessor = document
    .createAccessor('contact')
    .setType('SCALAR')
    .setNormalized(true)
    .setArray(contactShadow(primitive, occluder, reach))
    .setBuffer(document.getRoot().listBuffers()[0]!);
  primitive.setAttribute('_CONTACT', accessor);
  await document.transform(
    dedup(),
    prune({ keepAttributes: true }),
    meshopt({
      encoder: MeshoptEncoder,
      level: 'high',
      quantizePosition: 16,
      quantizeTexcoord: 14,
      quantizeNormal: 10,
    }),
  );
  await io.write(`${OUT}/${file}.glb`, document);
  const { size } = await stat(`${OUT}/${file}.glb`);
  console.log(
    `${file}.glb ${Math.round(size / 1024)} KB, ${Math.round(primitive.getIndices()!.getCount() / 3)} triangles`,
  );
}

const encode = ({ data, size }: Picture, to: number, quality: number) =>
  sharp(data, { raw: { width: size, height: size, channels: 3 } })
    .resize(to)
    // Full chroma: a normal map stores slopes in its colour channels, and the edge of the eye is fine.
    .avif({ quality, effort: 6, chromaSubsampling: '4:4:4' })
    .toBuffer();

async function paint(
  document: Document,
  { color, normal, surface }: { color: Picture; normal: Picture; surface: Picture },
  quality: { color: number; normal: number },
) {
  document.createExtension(EXTTextureAVIF).setRequired(true);
  const material = onlyPrimitive(document).getMaterial()!;
  const set = (texture: Texture, image: Buffer) =>
    texture.setImage(new Uint8Array(image)).setMimeType('image/avif');
  set(material.getBaseColorTexture()!, await encode(color, SIZE, quality.color));
  set(material.getNormalTexture()!, await encode(normal, SIZE, quality.normal));
  set(material.getMetallicRoughnessTexture()!, await encode(surface, 1024, 55));
}

/* ---------- the figure ---------- */

await mkdir(OUT, { recursive: true });

/** The sources are packed to keep the repository small. */
async function unpack(file: string) {
  const document = await io.read(`${SOURCE}/${file}.glb`);
  await document.transform(dequantize());
  for (const node of document.getRoot().listNodes()) if (node.getMesh()) clearNodeTransform(node);
  return document;
}

const head = await unpack('head');
const body = await unpack('body');
const headPrimitive = onlyPrimitive(head);
const bodyPrimitive = onlyPrimitive(body);

// One shared space.
const place = (primitive: Primitive, move: (p: number[]) => number[]) => {
  const position = primitive.getAttribute('POSITION')!;
  for (let i = 0; i < position.getCount(); i++) position.setElement(i, move(position.getElement(i, [])));
};
place(headPrimitive, ([x, y, z]) => [
  x! * HEAD.scale + HEAD.x,
  y! * HEAD.scale + HEAD.y,
  z! * HEAD.scale + HEAD.z,
]);
place(bodyPrimitive, ([x, y, z]) => [x!, y! + FEET, z!]);

// The body without its own head.
keepTriangles(bodyPrimitive, (a, b, c) => Math.min(a[1], b[1], c[1]) < NECK.above);

// The generator spreads her arms. Here they hang as they do on someone at ease.
{
  const position = bodyPrimitive.getAttribute('POSITION')!;
  const normal = bodyPrimitive.getAttribute('NORMAL')!;
  for (let i = 0; i < position.getCount(); i++) {
    const [x, y, z] = position.getElement(i, [0, 0, 0]) as [number, number, number];
    const side = Math.sign(x);
    // The gap between arm and waist opens at the armpit and widens on the way down.
    const gap = 0.16 + Math.max(0, ARMS.pit - y) * 0.3;
    const soft = 0.035 * smoothstep(ARMS.pit - 0.12, ARMS.pit, y);
    const beside = smoothstep(gap - soft - 0.0005, gap + soft * 1.4, side * x);
    const along = smoothstep(ARMS.shoulder[1] + 0.06, ARMS.shoulder[1] - 0.1, y);
    const angle = -side * ARMS.turn * beside * along;
    if (!angle) continue;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    const [a, b] = [x - side * ARMS.shoulder[0], y - ARMS.shoulder[1]];
    position.setElement(i, [
      side * ARMS.shoulder[0] + a * cos - b * sin,
      ARMS.shoulder[1] + a * sin + b * cos,
      z,
    ]);
    const [u, v, w] = normal.getElement(i, [0, 0, 0]) as [number, number, number];
    normal.setElement(i, [u * cos - v * sin, u * sin + v * cos, w]);
  }
}

// Its neck follows the surface of the detailed head, a hair's breadth inside.
{
  const painted = await decode(headPrimitive.getMaterial()!.getBaseColorTexture()!);
  pressLoops(headPrimitive, painted);
  smoothSurface(headPrimitive, painted, ridges, 90);
  smoothSurface(headPrimitive, painted, lids, 260);
}
const headGeometry = geometryOf(headPrimitive);
const headNormal = headPrimitive.getAttribute('NORMAL')!;
const headSurface = new MeshBVH(headGeometry);
{
  const ray = new Ray();
  const position = bodyPrimitive.getAttribute('POSITION')!;
  const normal = bodyPrimitive.getAttribute('NORMAL')!;
  const [own, other] = [new Vector3(), new Vector3()];
  let moved = 0;
  for (let i = 0; i < position.getCount(); i++) {
    const [x, y, z] = position.getElement(i, [0, 0, 0]) as [number, number, number];
    if (y < NECK.from || y > NECK.above + 0.02) continue;
    const radius = Math.hypot(x, z - NECK.axisZ);
    ray.origin.set(0, y, NECK.axisZ);
    ray.direction.set(x / radius, 0, (z - NECK.axisZ) / radius);
    const hit = headSurface.raycastFirst(ray, DoubleSide);
    if (!hit || radius > hit.distance * 1.5) continue;
    const amount = smoothstep(NECK.from, NECK.to, y);
    const to = radius + (hit.distance - 0.0007 - radius) * amount;
    position.setElement(i, [ray.direction.x * to, y, NECK.axisZ + ray.direction.z * to]);
    // Lit like the head as well: its normals take over towards the join.
    const { a, b, c } = hit.face!;
    other.set(0, 0, 0);
    for (const corner of [a, b, c]) other.add(own.fromArray(headNormal.getElement(corner, [])));
    own.fromArray(normal.getElement(i, [])).lerp(other.normalize(), amount).normalize();
    normal.setElement(i, own.toArray());
    moved++;
  }
  console.log(`neck: ${moved} points shaped`);
}

/**
 * The wet surface of the eyes. The blue channel of the surface texture carries it,
 * because nothing here is metal.
 */
async function eyes(places: Float32Array) {
  const wet = new Float32Array(places.length / 3);
  for (let i = 0; i < wet.length; i++) {
    const [x, y, z] = [places[i * 3]!, places[i * 3 + 1]!, places[i * 3 + 2]!];
    if (z > 0.06 && y > 1.73 && y < 1.76 && inEye(x, y)) wet[i] = 1;
  }
  return soften(wet, 1.6);
}

/** Lays the picture of her face over the texture, wherever the surface looks to the front. */
function layFace(color: Picture, normal: Picture, places: Float32Array, facing: Float32Array, face: Buffer) {
  const { size, left, top, span } = FACE;
  for (let o = 0; o < places.length; o += 3) {
    const [x, y, z] = [places[o]!, places[o + 1]!, places[o + 2]!];
    if (!(z > 0.02)) continue;
    const u = ((x - left) / span) * size - 0.5;
    const v = ((top - y) / span) * size - 0.5;
    if (!(u > 0 && v > 0 && u < size - 1 && v < size - 1)) continue;
    const [fx, fy] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - fx, v - fy];
    const at = (k: number) => {
      const p = (dx: number, dy: number) => face[((fy + dy) * size + fx + dx) * 4 + k]!;
      return (p(0, 0) * (1 - a) + p(1, 0) * a) * (1 - b) + (p(0, 1) * (1 - a) + p(1, 1) * a) * b;
    };
    // `materials.ts` mirrors these limits.
    const amount =
      (at(3) / 255) * smoothstep(FACE.turn[0], FACE.turn[1], facing[o + 2]!) * smoothstep(0.02, 0.045, z);
    if (!amount) continue;
    // The hollow of each nostril stays as dark as it is.
    if (FACE.nostrils[0] < y && y < FACE.nostrils[1] && luminance(color.data, o) < 0.1) continue;
    for (let k = 0; k < 3; k++) {
      color.data[o + k] = Math.round(color.data[o + k]! + (at(k) - color.data[o + k]!) * amount);
      const flat = k === 2 ? 255 : 128;
      normal.data[o + k] = Math.round(normal.data[o + k]! + (flat - normal.data[o + k]!) * amount * 0.9);
    }
  }
}

const headColor = await decode(headPrimitive.getMaterial()!.getBaseColorTexture()!);
const bodyColor = await decode(bodyPrimitive.getMaterial()!.getBaseColorTexture()!);
const headNormals = await decode(headPrimitive.getMaterial()!.getNormalTexture()!);
const bodyNormals = await decode(bodyPrimitive.getMaterial()!.getNormalTexture()!);
const headSurfaces = await decode(headPrimitive.getMaterial()!.getMetallicRoughnessTexture()!);
const bodySurfaces = await decode(bodyPrimitive.getMaterial()!.getMetallicRoughnessTexture()!);
const headPlaces = placeMap(headPrimitive, headColor.size);
const bodyPlaces = placeMap(bodyPrimitive, bodyColor.size);

const wet = await eyes(headPlaces);
console.log(`eyes: ${wet.reduce((sum, value) => sum + value, 0).toFixed(0)} texels`);
console.log(`${await despeckle(headColor, headPlaces, wet, 0.12)} bright texels healed`);
const tone = cheekTone(headColor, headPlaces);
console.log('cheeks', tone.map((value) => value.toFixed(2)).join(' '));
await rest(headColor, headNormals, headPlaces, wet, tone);
whitenWrap(headColor, headPlaces);
evenSkin(headColor, headPlaces, wet, tone);
coolSkin(headColor, headPlaces, wet);
deepenHair(headColor, headPlaces, wet);
darkenNostrils(headColor, headPlaces);
const face = await facePicture(tone.map((value, k) => value * FAIR[k]! * SKIN_TONE[k]!));
layFace(headColor, headNormals, headPlaces, placeMap(headPrimitive, headColor.size, 'NORMAL'), face);

await tidy(bodyColor, bodyNormals, bodyPlaces);

// One skin tone, measured where the two meet. Her arms and hands take it on as well.
{
  const toneOf = (picture: Picture, places: Float32Array, reach: number) => {
    const sum = [0, 0, 0];
    let count = 0;
    for (let o = 0; o < places.length; o += 3) {
      if (!(Math.abs(places[o + 1]! - NECK.cut) < reach) || Math.abs(places[o]!) > 0.075) continue;
      if (warmth(picture.data, o) < 1.22) continue;
      for (let k = 0; k < 3; k++) sum[k]! += linear(picture.data[o + k]!);
      count++;
    }
    return sum.map((value) => value / count);
  };
  const tone = toneOf(headColor, headPlaces, 0.011);
  const { data } = bodyColor;
  let [sum, count] = [0, 0];
  for (let o = 0; o < data.length; o += 3) {
    if (Number.isNaN(bodyPlaces[o]!) || warmth(data, o) < 1.6) continue;
    sum += luminance(data, o);
    count++;
  }
  const usual = sum / count;
  console.log('skin', tone.map((value) => value.toFixed(2)).join(' '), 'from', usual.toFixed(2));
  for (let o = 0; o < data.length; o += 3) {
    const c = [0, 1, 2].map((k) => linear(data[o + k]!));
    // Cloth is nearly colourless. Skin is clearly warmer.
    const skin = smoothstep(1.16, 1.38, c[0]! / Math.max(c[2]!, 1e-4));
    // The material tells the two apart in the same way, so cloth stays clear of the line.
    if (skin < 0.5 && light(c) > 0.2) data[o + 2] = Math.max(data[o + 2]!, encoded(c[0]! / 1.15));
    if (!skin) continue;
    const now = light(c);
    const goal = light(tone) * (now / usual) ** 0.6;
    for (let k = 0; k < 3; k++) {
      // A trace of their own colour stays, in knuckles, elbows and feet.
      const own = c[k]! * (goal / Math.max(now, 1e-4)) * 0.2;
      const clean = (tone[k]! / light(tone)) * goal * 0.8 + own;
      data[o + k] = encoded(c[k]! + (clean - c[k]!) * skin);
    }
  }
}

matchNeck(headColor, headPlaces, bodyColor, bodyPlaces);

for (let i = 0; i < wet.length; i++) headSurfaces.data[i * 3 + 2] = Math.round(255 * wet[i]!);
for (let o = 2; o < bodySurfaces.data.length; o += 3) bodySurfaces.data[o] = 0;

for (const [picture, places] of [
  [headColor, headPlaces],
  [headNormals, headPlaces],
  [bodyColor, bodyPlaces],
  [bodyNormals, bodyPlaces],
] as const) {
  pad(picture, places);
}
await paint(
  head,
  { color: headColor, normal: headNormals, surface: headSurfaces },
  { color: 62, normal: 66 },
);
// The same picture again at its own, finer size. It travels in the slot for light of her own, which she has none of.
onlyPrimitive(head)
  .getMaterial()!
  .setEmissiveTexture(
    head
      .createTexture('face')
      .setMimeType('image/avif')
      .setImage(
        new Uint8Array(
          await sharp(face, { raw: { width: FACE.size, height: FACE.size, channels: 4 } })
            .avif({ quality: 62, effort: 6, chromaSubsampling: '4:4:4' })
            .toBuffer(),
        ),
      ),
  );
await paint(
  body,
  { color: bodyColor, normal: bodyNormals, surface: bodySurfaces },
  { color: 52, normal: 52 },
);
const bodySurface = geometryOf(bodyPrimitive);
const headAbove = geometryOf(
  (() => {
    const copy = headPrimitive.clone();
    copy.setIndices(headPrimitive.getIndices()!.clone());
    keepTriangles(copy, (a, b, c) => Math.max(a[1], b[1], c[1]) > NECK.cut);
    return copy;
  })(),
);
const standing = new MeshBVH(mergeGeometries([bodySurface, headAbove])!);

await write(head, 'head', headSurface, 180_000, 0.11);
await write(body, 'body', standing, 90_000, 0.16);
