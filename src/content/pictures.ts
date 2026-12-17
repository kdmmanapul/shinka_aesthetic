import { type ConcernId, type Place } from './procedures';

/**
 * The photographs of one shoot: the same wall, the same light, a few people. None of them
 * exists: see docs/assets.md. Sizes are those of the files in public/assets/photos.
 */
export const PICTURES = {
  front: { width: 2600, height: 3228 },
  profile: { width: 2600, height: 3228 },
  body: { width: 2600, height: 3228 },
  skin: { width: 2600, height: 3228 },
  hair: { width: 2600, height: 3228 },
  wellness: { width: 2600, height: 3228 },
  legs: { width: 1728, height: 2309 },
} as const;

export type Picture = keyof typeof PICTURES;

export const photo = (name: Picture) => `/assets/photos/${name}.webp`;

/** `share` is the width in the row on the home page, where all five are equally tall. */
export const CONCERN: Record<
  ConcernId,
  { picture: Picture; share: number; focus: string; examples: readonly string[] }
> = {
  face: {
    picture: 'profile',
    share: 1.16,
    focus: '42% 50%',
    examples: ['rhinoplasty', 'blepharoplasty', 'botox', 'dermal-fillers'],
  },
  body: {
    picture: 'body',
    share: 1.08,
    focus: '72% 40%',
    examples: ['liposuction', 'tummy-tuck', 'breast-augmentation', 'arm-tuck'],
  },
  skin: {
    picture: 'skin',
    share: 0.94,
    focus: '50% 50%',
    examples: ['profhilo', 'rejuran-healer', 'fractional-co2-laser', 'scar-treatment'],
  },
  hair: {
    picture: 'hair',
    share: 1,
    focus: '62% 30%',
    examples: ['hair-transplant', 'microneedling-with-exosomes', 'sclerotherapy'],
  },
  wellness: {
    picture: 'wellness',
    share: 1.1,
    focus: '70% 60%',
    examples: ['iv-therapy', 'nad-therapy', 'weight-management-program'],
  },
};

/** A point on a picture, as fractions of its width and height, and how close the mirror comes to it. */
export interface View {
  picture: Picture;
  x: number;
  y: number;
  zoom: number;
}

/** What the mirror shows on a procedure page. Intimate procedures get a general, clothed view. */
export const VIEW: Record<Place, View> = {
  forehead: { picture: 'front', x: 0.5, y: 0.25, zoom: 1.6 },
  brow: { picture: 'front', x: 0.5, y: 0.34, zoom: 1.6 },
  eyes: { picture: 'front', x: 0.5, y: 0.4, zoom: 1.75 },
  nose: { picture: 'profile', x: 0.31, y: 0.5, zoom: 1.4 },
  'nose-tip': { picture: 'profile', x: 0.27, y: 0.54, zoom: 1.9 },
  nostrils: { picture: 'front', x: 0.5, y: 0.5, zoom: 1.9 },
  cheeks: { picture: 'front', x: 0.46, y: 0.5, zoom: 1.45 },
  lips: { picture: 'front', x: 0.5, y: 0.6, zoom: 1.9 },
  'mouth-corner': { picture: 'front', x: 0.54, y: 0.6, zoom: 1.7 },
  chin: { picture: 'profile', x: 0.34, y: 0.66, zoom: 1.5 },
  jaw: { picture: 'profile', x: 0.42, y: 0.6, zoom: 1.2 },
  ear: { picture: 'profile', x: 0.68, y: 0.52, zoom: 1.6 },
  waist: { picture: 'body', x: 0.48, y: 0.44, zoom: 1.35 },
  abdomen: { picture: 'body', x: 0.45, y: 0.42, zoom: 1.5 },
  arms: { picture: 'body', x: 0.64, y: 0.3, zoom: 1.35 },
  hips: { picture: 'body', x: 0.46, y: 0.6, zoom: 1.3 },
  torso: { picture: 'body', x: 0.52, y: 0.5, zoom: 1 },
  legs: { picture: 'legs', x: 0.5, y: 0.5, zoom: 1 },
  skin: { picture: 'skin', x: 0.5, y: 0.5, zoom: 1 },
  hairline: { picture: 'hair', x: 0.62, y: 0.5, zoom: 1.05 },
  crown: { picture: 'hair', x: 0.62, y: 0.3, zoom: 1.3 },
  drip: { picture: 'wellness', x: 0.64, y: 0.5, zoom: 1 },
  figure: { picture: 'body', x: 0.5, y: 0.5, zoom: 1 },
  person: { picture: 'profile', x: 0.48, y: 0.5, zoom: 1 },
};
