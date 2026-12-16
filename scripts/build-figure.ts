/**
 * Turns the two generated source models into the web models of the figure.
 *
 * Source: assets-source/figure/{head,body}.glb, 500,000 triangles each.
 * Output: public/assets/models/{head,body}.glb, sharing one space: feet at y = 0, facing +z.
 *
 * The body's own head is cut away, because the detailed head stands on it. The
 * script also matches the two skin tones, shapes the neck so the join cannot be
 * seen, removes small flaws from the textures and bakes soft contact shadow.
 */
import { mkdir, stat } from 'node:fs/promises';
import { type Document, NodeIO, type Primitive, type Texture } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureAVIF } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, simplifyPrimitive, weldPrimitive } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { BufferAttribute, BufferGeometry, DoubleSide, Ray, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';

const SOURCE = 'assets-source/figure';
const OUT = 'public/assets/models';

/** Measured from the necks: one scale fits the neck, the head's width and its height. */
const FEET = 0.9494;
const HEAD = { scale: 0.287, x: 0, y: 0.673 + FEET, z: -0.014 };

/** The head's skin ends here and the body's begins. `renderer.ts` mirrors `cut`. */
const NECK = { cut: 1.6, from: 1.545, to: 1.588, above: 1.625, axisZ: -0.037 };

const SIZE = 2048;

type Point = readonly [number, number, number];

interface Picture {
  data: Buffer;
  channels: 3;
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
});
await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;

/* ---------- helpers ---------- */

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smoothstep = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const linear = (value: number) => (value / 255) ** 2.2;
const encoded = (value: number) => clamp(Math.round(255 * clamp(value) ** (1 / 2.2)), 0, 255);

const onlyPrimitive = (document: Document) => document.getRoot().listMeshes()[0]!.listPrimitives()[0]!;

async function decode(texture: Texture): Promise<Picture> {
  const data = await sharp(texture.getImage()!).removeAlpha().toColourspace('srgb').raw().toBuffer();
  return { data, channels: 3 };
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

/** For every texel, the place on the figure it paints. NaN where the texture is unused. */
function placeMap(primitive: Primitive) {
  const places = new Float32Array(SIZE * SIZE * 3).fill(NaN);
  const uv = primitive.getAttribute('TEXCOORD_0')!;
  const position = primitive.getAttribute('POSITION')!;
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

/** Visits every painted texel within reach of a point. */
function near(
  places: Float32Array,
  [x, y, z]: Point,
  reach: number,
  visit: (offset: number, distance: number) => void,
) {
  for (let o = 0; o < places.length; o += 3) {
    const distance = Math.hypot(places[o]! - x, places[o + 1]! - y, places[o + 2]! - z);
    if (distance < reach) visit(o, distance);
  }
}

const luminance = (data: Buffer, o: number) =>
  0.2126 * linear(data[o]!) + 0.7152 * linear(data[o + 1]!) + 0.0722 * linear(data[o + 2]!);

/* ---------- texture tools ---------- */

const TEXELS = SIZE * SIZE;

/**
 * Carries known colours into every texel without one, by halving the picture
 * until the gaps close and then filling them from the coarser copies.
 */
function spread(color: Float32Array, weight: Float32Array, size = SIZE): Float32Array {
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

/** Softens a 0 to 1 mask. */
async function soften(mask: Float32Array, sigma: number) {
  const bytes = Buffer.from(Uint8Array.from(mask, (value) => Math.round(255 * clamp(value))));
  const soft = await sharp(bytes, { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .blur(sigma)
    .extractChannel(0)
    .raw()
    .toBuffer();
  return Float32Array.from(soft, (value) => value / 255);
}

/** Fills the unused parts of a texture from its edges, so no background shines through the seams. */
function pad({ data }: Picture, places: Float32Array) {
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

/** Paints over marks darker or lighter than the skin around them. */
function heal(picture: Picture, places: Float32Array, at: Point, radius: number, strength: number) {
  const { data } = picture;
  const ring: number[][] = [];
  near(places, at, radius * 1.9, (o, distance) => {
    if (distance > radius) ring.push([data[o]!, data[o + 1]!, data[o + 2]!]);
  });
  if (!ring.length) return;
  // The median ignores lashes and shadow that happen to cross the ring.
  ring.sort((a, b) => a[0]! + a[1]! + a[2]! - (b[0]! + b[1]! + b[2]!));
  const middle = ring.slice(Math.floor(ring.length * 0.45), Math.ceil(ring.length * 0.75));
  const tone = [0, 1, 2].map((k) => middle.reduce((sum, c) => sum + c[k]!, 0) / middle.length);
  near(places, at, radius, (o, distance) => {
    const amount = strength * (1 - smoothstep(radius * 0.6, radius, distance));
    for (let k = 0; k < 3; k++) data[o + k] = Math.round(data[o + k]! * (1 - amount) + tone[k]! * amount);
  });
}

/** Single bright dots left by the generator. */
async function despeckle(picture: Picture, places: Float32Array, above: number, limit: number) {
  const median = await sharp(picture.data, { raw: { width: SIZE, height: SIZE, channels: 3 } })
    .median(13)
    .raw()
    .toBuffer();
  let count = 0;
  for (let o = 0; o < picture.data.length; o += 3) {
    if (!(places[o + 1]! > above)) continue;
    const difference = luminance(picture.data, o) - luminance(median, o);
    if (difference < limit) continue;
    count++;
    for (let k = 0; k < 3; k++) picture.data[o + k] = median[o + k]!;
  }
  return count;
}

/** Takes some of the blush out of the cheeks, so the face looks rested and not made up. */
function calm(picture: Picture, places: Float32Array, at: Point, reach: number, amount: number) {
  const { data } = picture;
  near(places, at, reach, (o, distance) => {
    const strength = amount * (1 - smoothstep(reach * 0.35, reach, distance));
    const [r, g, b] = [linear(data[o]!), linear(data[o + 1]!), linear(data[o + 2]!)];
    // The ratio of red to green in unblushed skin.
    const excess = Math.max(0, r / Math.max(g, 1e-4) - 1.42);
    if (!excess) return;
    const lift = 1 + excess * 0.42 * strength;
    data[o] = encoded(r * (1 - excess * 0.13 * strength));
    data[o + 1] = encoded(g * lift);
    data[o + 2] = encoded(b * lift * 0.985);
  });
}

/**
 * Redraws the edge between garment and skin, which the generator leaves frayed,
 * and evens out the light it painted into the skin.
 */
async function tidy(color: Picture, normal: Picture, places: Float32Array) {
  const { data } = color;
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
      if (!(y > 1.59 && y < 1.612) || Math.hypot(places[o]!, places[o + 2]! - NECK.axisZ) > 0.1) continue;
      if (warmth(picture.data, o) < 1.5) continue;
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
    if (!(y > 1.5) || warmth(body.data, o) < 1.3) continue;
    const at = sector(bodyPlaces, o) - 0.5;
    const low = Math.floor(at);
    const [a, b] = [gains[(low + SECTORS) % SECTORS]!, gains[(low + 1) % SECTORS]!];
    const amount = smoothstep(1.5, 1.59, y);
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

async function paint(
  document: Document,
  color: Picture,
  normal: Picture,
  surface: Texture,
  quality: { color: number; normal: number },
) {
  document.createExtension(EXTTextureAVIF).setRequired(true);
  const raw = { raw: { width: SIZE, height: SIZE, channels: 3 as const } };
  const material = onlyPrimitive(document).getMaterial()!;
  const set = (texture: Texture, image: Buffer) =>
    texture.setImage(new Uint8Array(image)).setMimeType('image/avif');
  set(
    material.getBaseColorTexture()!,
    await sharp(color.data, raw)
      .avif({ quality: quality.color, effort: 6, chromaSubsampling: '4:4:4' })
      .toBuffer(),
  );
  // Full chroma, because a normal map stores slopes in its colour channels.
  set(
    material.getNormalTexture()!,
    await sharp(normal.data, raw)
      .avif({ quality: quality.normal, effort: 6, chromaSubsampling: '4:4:4' })
      .toBuffer(),
  );
  set(
    surface,
    await sharp(surface.getImage()!).removeAlpha().resize(1024).avif({ quality: 50, effort: 6 }).toBuffer(),
  );
}

/* ---------- the figure ---------- */

await mkdir(OUT, { recursive: true });

const head = await io.read(`${SOURCE}/head.glb`);
const body = await io.read(`${SOURCE}/body.glb`);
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

// Its neck follows the surface of the detailed head, a hair's breadth inside.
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

const headColor = await decode(headPrimitive.getMaterial()!.getBaseColorTexture()!);
const bodyColor = await decode(bodyPrimitive.getMaterial()!.getBaseColorTexture()!);
const headNormals = await decode(headPrimitive.getMaterial()!.getNormalTexture()!);
const bodyNormals = await decode(bodyPrimitive.getMaterial()!.getNormalTexture()!);
const headPlaces = placeMap(headPrimitive);
const bodyPlaces = placeMap(bodyPrimitive);

await tidy(bodyColor, bodyNormals, bodyPlaces);

// One skin tone, measured where the two meet.
{
  const tone = (picture: Picture, places: Float32Array) => {
    const sum = [0, 0, 0];
    let count = 0;
    for (let o = 0; o < places.length; o += 3) {
      const y = places[o + 1]!;
      if (!(y > 1.596 && y < 1.622) || Math.abs(places[o]!) > 0.075) continue;
      for (let k = 0; k < 3; k++) sum[k]! += linear(picture.data[o + k]!);
      count++;
    }
    return sum.map((value) => value / count);
  };
  const from = tone(bodyColor, bodyPlaces);
  const to = tone(headColor, headPlaces);
  const gain = to.map((value, k) => value / from[k]!);
  console.log('skin gain', gain.map((value) => value.toFixed(2)).join(' '));
  const { data } = bodyColor;
  for (let o = 0; o < data.length; o += 3) {
    const c = [0, 1, 2].map((k) => linear(data[o + k]!)) as [number, number, number];
    // Cloth is nearly colourless. Skin is clearly warmer.
    const skin = smoothstep(1.16, 1.38, c[0] / Math.max(c[2], 1e-4));
    for (let k = 0; k < 3; k++) data[o + k] = encoded(c[k]! * (1 + (gain[k]! - 1) * skin));
  }
}

matchNeck(headColor, headPlaces, bodyColor, bodyPlaces);

const REPAIRS: {
  heal: [at: Point, radius: number, strength: number][];
  calm: [at: Point, reach: number, amount: number][];
} = {
  heal: [
    // A dark fleck at the inner corner of her right eye, light ones on the chin and in the ear.
    [[-0.0208, 1.7523, 0.0779], 0.0036, 0.9],
    [[-0.0137, 1.6557, 0.0811], 0.0034, 1],
    [[0.0773, 1.7291, -0.0185], 0.005, 0.7],
    // Smudged lashes below her left eye.
    [[0.0362, 1.7363, 0.0762], 0.011, 0.55],
  ],
  // The blush the generator gave her cheeks.
  calm: [
    [[0.0595, 1.7213, 0.065], 0.046, 1],
    [[-0.0541, 1.7138, 0.0681], 0.046, 1],
  ],
};
for (const [at, radius, strength] of REPAIRS.heal) heal(headColor, headPlaces, at, radius, strength);
for (const [at, reach, amount] of REPAIRS.calm) calm(headColor, headPlaces, at, reach, amount);
console.log(`${await despeckle(headColor, headPlaces, NECK.cut, 0.12)} bright texels healed`);

const surface = (primitive: Primitive) => primitive.getMaterial()!.getMetallicRoughnessTexture()!;
for (const [picture, places] of [
  [headColor, headPlaces],
  [headNormals, headPlaces],
  [bodyColor, bodyPlaces],
  [bodyNormals, bodyPlaces],
] as const) {
  pad(picture, places);
}
await paint(head, headColor, headNormals, surface(headPrimitive), { color: 62, normal: 66 });
await paint(body, bodyColor, bodyNormals, surface(bodyPrimitive), { color: 52, normal: 52 });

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

await write(head, 'head', headSurface, 150_000, 0.11);
await write(body, 'body', standing, 90_000, 0.16);
