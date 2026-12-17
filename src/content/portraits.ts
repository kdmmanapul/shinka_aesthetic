import { type ConcernId, type Place } from './procedures';

/** Five people, photographed in exactly one position. None of them exists: see docs/assets.md. */
export type Person = 'lead' | 'man' | 'elder' | 'glasses' | 'curls';
export type Picture = Person | 'profile' | 'body' | 'legs' | 'skin' | 'hair' | 'wellness';

/** The coloured studio papers. One belongs to each person, and one to each concern. */
export type Paper = 'celadon' | 'straw' | 'rose' | 'mist' | 'lilac' | 'chalk';

export const PAPER_OF: Record<Person, Paper> = {
  lead: 'celadon',
  man: 'straw',
  elder: 'rose',
  glasses: 'mist',
  curls: 'lilac',
};

export const CONCERN: Record<ConcernId, { picture: Picture; paper: Paper }> = {
  face: { picture: 'profile', paper: 'celadon' },
  body: { picture: 'body', paper: 'straw' },
  skin: { picture: 'skin', paper: 'rose' },
  hair: { picture: 'hair', paper: 'mist' },
  wellness: { picture: 'wellness', paper: 'lilac' },
};

interface Spot {
  /** The point on the picture, as fractions of its width and height. */
  x: number;
  y: number;
  zoom: number;
}

/** What moves closer when a procedure is pointed at. Places with no entry keep the general view. */
export const SPOT: Partial<Record<Place, Spot & { on: Picture }>> = {
  forehead: { on: 'profile', x: 0.36, y: 0.21, zoom: 1.4 },
  brow: { on: 'profile', x: 0.37, y: 0.29, zoom: 1.45 },
  eyes: { on: 'profile', x: 0.38, y: 0.345, zoom: 1.5 },
  nose: { on: 'profile', x: 0.335, y: 0.43, zoom: 1.5 },
  'nose-tip': { on: 'profile', x: 0.315, y: 0.457, zoom: 1.65 },
  nostrils: { on: 'profile', x: 0.335, y: 0.47, zoom: 1.65 },
  cheeks: { on: 'profile', x: 0.45, y: 0.46, zoom: 1.4 },
  lips: { on: 'profile', x: 0.35, y: 0.525, zoom: 1.55 },
  'mouth-corner': { on: 'profile', x: 0.375, y: 0.53, zoom: 1.55 },
  chin: { on: 'profile', x: 0.365, y: 0.605, zoom: 1.45 },
  jaw: { on: 'profile', x: 0.47, y: 0.57, zoom: 1.4 },
  ear: { on: 'profile', x: 0.58, y: 0.4, zoom: 1.45 },
  waist: { on: 'body', x: 0.457, y: 0.643, zoom: 1.45 },
  abdomen: { on: 'body', x: 0.467, y: 0.56, zoom: 1.45 },
  arms: { on: 'body', x: 0.75, y: 0.42, zoom: 1.4 },
  hips: { on: 'body', x: 0.435, y: 0.75, zoom: 1.35 },
  skin: { on: 'skin', x: 0.5, y: 0.39, zoom: 1.2 },
  hairline: { on: 'hair', x: 0.5, y: 0.36, zoom: 1.3 },
  crown: { on: 'hair', x: 0.52, y: 0.2, zoom: 1.35 },
  drip: { on: 'wellness', x: 0.71, y: 0.27, zoom: 1.4 },
  forearm: { on: 'wellness', x: 0.64, y: 0.6, zoom: 1.4 },
};

export interface View extends Spot {
  picture: Picture;
  /** Where the point stands across the opening of a page, as a fraction of its width. */
  at: number;
}

/**
 * The picture at the top of a procedure page. `zoom` is the height of the picture in
 * openings: 1 shows all of it. Intimate procedures get a general, clothed view.
 */
export const VIEW: Record<Place, View> = {
  forehead: { picture: 'man', x: 0.5, y: 0.22, zoom: 1.75, at: 0.74 },
  brow: { picture: 'elder', x: 0.5, y: 0.31, zoom: 1.8, at: 0.74 },
  eyes: { picture: 'lead', x: 0.5, y: 0.355, zoom: 1.9, at: 0.74 },
  nose: { picture: 'profile', x: 0.335, y: 0.43, zoom: 1.6, at: 0.64 },
  'nose-tip': { picture: 'profile', x: 0.315, y: 0.45, zoom: 1.95, at: 0.63 },
  nostrils: { picture: 'man', x: 0.5, y: 0.46, zoom: 2, at: 0.74 },
  cheeks: { picture: 'glasses', x: 0.5, y: 0.45, zoom: 1.75, at: 0.74 },
  lips: { picture: 'lead', x: 0.5, y: 0.53, zoom: 2.05, at: 0.74 },
  'mouth-corner': { picture: 'elder', x: 0.5, y: 0.53, zoom: 2, at: 0.74 },
  chin: { picture: 'profile', x: 0.4, y: 0.56, zoom: 1.75, at: 0.68 },
  jaw: { picture: 'curls', x: 0.5, y: 0.55, zoom: 1.75, at: 0.74 },
  ear: { picture: 'profile', x: 0.58, y: 0.4, zoom: 1.9, at: 0.78 },
  waist: { picture: 'body', x: 0.457, y: 0.6, zoom: 1.6, at: 0.74 },
  abdomen: { picture: 'body', x: 0.467, y: 0.52, zoom: 1.6, at: 0.74 },
  arms: { picture: 'body', x: 0.6, y: 0.4, zoom: 1.6, at: 0.76 },
  hips: { picture: 'body', x: 0.45, y: 0.6, zoom: 1.4, at: 0.74 },
  torso: { picture: 'body', x: 0.5, y: 0.5, zoom: 1.05, at: 0.74 },
  forearm: { picture: 'wellness', x: 0.64, y: 0.55, zoom: 1.5, at: 0.74 },
  legs: { picture: 'legs', x: 0.5, y: 0.5, zoom: 1.08, at: 0.74 },
  skin: { picture: 'skin', x: 0.5, y: 0.45, zoom: 1.04, at: 0.88 },
  hairline: { picture: 'hair', x: 0.5, y: 0.36, zoom: 1.2, at: 0.79 },
  crown: { picture: 'hair', x: 0.52, y: 0.3, zoom: 1.25, at: 0.79 },
  drip: { picture: 'wellness', x: 0.58, y: 0.4, zoom: 1.06, at: 0.77 },
  figure: { picture: 'lead', x: 0.5, y: 0.5, zoom: 1.1, at: 0.74 },
};
