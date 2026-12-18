import { type ConcernId, type Place } from '@/content/procedures';
import { type FigureState, PORTRAIT } from './state';

/** What a scene controls. The mark on the skin is animated separately. */
export type Pose = Omit<FigureState, 'markX' | 'markY' | 'markZ' | 'markRadius' | 'markStrength'>;

interface Scene {
  landscape: Pose;
  portrait: Pose;
  /** What changes on a 4:3 window, where a close view would reach the type. */
  square?: Partial<Pose>;
}

/** Centre and radius of the ring that shows where a procedure works. */
export type Mark = readonly [x: number, y: number, z: number, radius: number];

/** Middle of the lit niche in the picture of the room. It frames her head. */
const NICHE = 0.653;

const BASE: Pose = {
  targetX: 0,
  targetY: 1.72,
  targetZ: 0.02,
  distance: 1.8,
  pitch: 2,
  yaw: 24,
  fov: 24,
  shiftX: 0,
  shiftY: 0,
  hour: 9,
  body: 0,
  stand: 0,
  roomX: NICHE,
  roomY: 0.56,
  roomZoom: 1.33,
  blur: 0.05,
  veil: 0.3,
  mist: 0,
  idle: 1,
};

export const KEYS = Object.keys(BASE) as (keyof Pose)[];

/** A view part of the way from one to another. */
export function blend(a: Pose, b: Pose, t: number): Pose {
  const mixed = { ...a };
  for (const key of KEYS) mixed[key] = a[key] + (b[key] - a[key]) * t;
  // A zoom feels even only when the distance changes by ratio.
  mixed.distance = a.distance * (b.distance / a.distance) ** t;
  return mixed;
}

const scene = (landscape: Partial<Pose>, portrait: Partial<Pose> = {}, square?: Partial<Pose>): Scene => ({
  landscape: { ...BASE, ...landscape },
  portrait: { ...BASE, ...landscape, shiftX: 0, roomY: 0.464, roomZoom: 1.1, ...portrait },
  square,
});

export const scenes = {
  /** 9 AM. Head and shoulders in window light. */
  hero: scene(
    { targetY: 1.72, distance: 1.44, yaw: 26, shiftX: 0.72, shiftY: -0.04, hour: 9 },
    { distance: 2.2, shiftY: 0.34, shiftX: 0.02, mist: 0.56 },
  ),
  /** The manifesto: the camera goes round from profile to front. */
  profile: scene(
    { targetY: 1.74, distance: 1.36, yaw: 84, shiftX: 0.72, hour: 10.2, roomX: 0.55 },
    { distance: 2.1, shiftY: 0.26, mist: 0.42 },
  ),
  turning: scene(
    { targetY: 1.74, distance: 1.22, yaw: 54, shiftX: 0.72, hour: 11.2, roomX: 0.58 },
    { distance: 1.95, shiftY: 0.26, mist: 0.42 },
  ),
  facing: scene(
    { targetY: 1.74, distance: 1.16, yaw: 22, shiftX: 0.72, hour: 12.2, roomX: 0.62 },
    { distance: 1.85, shiftY: 0.26, mist: 0.42 },
  ),
  settled: scene(
    { targetY: 1.73, distance: 1.38, yaw: 4, shiftX: 0.78, hour: 13.4 },
    { distance: 2, shiftY: 0.26, mist: 0.42 },
  ),
  /** The five tabs. They share one hour, so choosing a tab does not move the clock. */
  face: scene(
    { targetY: 1.73, distance: 1.5, yaw: 14, shiftX: 0.98, shiftY: 0.02, hour: 14.4, veil: 0.62 },
    { distance: 1.95, shiftY: 0.46, mist: 0.52 },
  ),
  body: scene(
    {
      targetY: 1.2,
      targetZ: 0,
      distance: 3.55,
      pitch: 3,
      yaw: 20,
      shiftX: 0.98,
      hour: 14.4,
      body: 1,
      roomZoom: 1.2,
      veil: 0.62,
    },
    { targetY: 1.3, distance: 5, shiftY: 0.36, mist: 0.48 },
  ),
  skin: scene(
    {
      targetX: 0.04,
      targetY: 1.718,
      targetZ: 0.066,
      // A portrait lens from further away: close by, a wide one makes her nose too large.
      distance: 0.95,
      fov: 14,
      yaw: 29,
      shiftX: 1.1,
      hour: 14.4,
      idle: 0.5,
      blur: 0.3,
      veil: 0.62,
    },
    { targetX: 0.04, targetY: 1.712, distance: 1.38, yaw: 29, shiftY: 0.38, mist: 0.5 },
    { distance: 1.64, shiftY: -0.18 },
  ),
  hair: scene(
    {
      targetX: 0.01,
      targetY: 1.83,
      targetZ: 0.02,
      distance: 0.98,
      pitch: 22,
      yaw: 34,
      shiftX: 0.8,
      shiftY: 0.04,
      hour: 14.4,
      idle: 0.6,
      blur: 0.16,
      veil: 0.62,
    },
    { distance: 1.36, shiftY: 0.44, mist: 0.5 },
    { distance: 1.14 },
  ),
  wellness: scene(
    {
      targetX: 0.16,
      targetY: 1.04,
      targetZ: 0,
      distance: 5.5,
      pitch: 3,
      yaw: 14,
      shiftX: 0.98,
      hour: 14.4,
      body: 1,
      stand: 1,
      roomY: 0.48,
      roomZoom: 1.1,
      blur: 0.03,
      veil: 0.62,
    },
    { distance: 8.4, shiftY: 0.42, mist: 0.4 },
  ),
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof scenes;

/** The interactive section shows whichever tab is open. */
export type StopName = SceneName | 'concerns';

interface View {
  /** The tab this view belongs to. */
  tab: ConcernId;
  pose?: Partial<Pose>;
  /** The lowest height a standing view must show on a procedure page. */
  down?: number;
  mark?: Mark;
}

/**
 * Where the camera goes for each procedure. Intimate procedures keep the general,
 * clothed view of their tab and carry no mark.
 */
export const views: Record<Place, View> = {
  forehead: {
    tab: 'face',
    pose: { targetY: 1.785, targetZ: 0.082, distance: 0.95, yaw: 18, pitch: 6 },
    mark: [0, 1.802, 0.1131, 0.027],
  },
  brow: {
    tab: 'face',
    pose: { targetY: 1.766, targetZ: 0.082, distance: 0.85, yaw: 20 },
    mark: [0.04, 1.769, 0.102, 0.023],
  },
  eyes: {
    tab: 'face',
    pose: { targetX: 0.02, targetY: 1.748, targetZ: 0.092, distance: 0.76, yaw: 18 },
    mark: [0.036, 1.746, 0.104, 0.023],
  },
  nose: {
    tab: 'face',
    pose: { targetY: 1.72, targetZ: 0.102, distance: 0.78, yaw: 44 },
    mark: [0.003, 1.722, 0.1298, 0.028],
  },
  'nose-tip': {
    tab: 'face',
    pose: { targetY: 1.706, targetZ: 0.107, distance: 0.7, yaw: 50 },
    mark: [0, 1.7055, 0.139, 0.0125],
  },
  nostrils: {
    tab: 'face',
    pose: { targetY: 1.7, targetZ: 0.107, distance: 0.66, yaw: 22, pitch: -6 },
    mark: [0.0135, 1.697, 0.1256, 0.0115],
  },
  cheeks: {
    tab: 'face',
    pose: { targetX: 0.035, targetY: 1.715, targetZ: 0.082, distance: 0.8, yaw: 34 },
    mark: [0.052, 1.712, 0.0953, 0.024],
  },
  lips: {
    tab: 'face',
    pose: { targetY: 1.668, targetZ: 0.102, distance: 0.68, yaw: 20 },
    mark: [0, 1.663, 0.1126, 0.029],
  },
  'mouth-corner': {
    tab: 'face',
    pose: { targetX: 0.02, targetY: 1.671, targetZ: 0.092, distance: 0.7, yaw: 30 },
    mark: [0.029, 1.667, 0.0965, 0.011],
  },
  chin: {
    tab: 'face',
    pose: { targetY: 1.652, targetZ: 0.092, distance: 0.78, yaw: 36 },
    mark: [0, 1.634, 0.1068, 0.02],
  },
  jaw: {
    tab: 'face',
    pose: { targetX: 0.03, targetY: 1.685, targetZ: 0.052, distance: 0.86, yaw: 54 },
    mark: [0.0658, 1.672, 0.0315, 0.023],
  },
  ear: {
    tab: 'face',
    pose: { targetX: 0.06, targetY: 1.718, targetZ: 0.022, distance: 0.82, yaw: 76 },
    mark: [0.082, 1.713, -0.006, 0.033],
  },
  waist: {
    tab: 'body',
    pose: { targetY: 1.2, distance: 2.5, yaw: 28 },
    down: 1.14,
    mark: [0.104, 1.22, 0.099, 0.044],
  },
  abdomen: {
    tab: 'body',
    pose: { targetY: 1.2, distance: 2.4, yaw: 20 },
    down: 1.12,
    mark: [0, 1.2, 0.1336, 0.058],
  },
  arms: {
    tab: 'body',
    pose: { targetX: 0.1, targetY: 1.33, distance: 2.4, yaw: 34 },
    down: 1.2,
    mark: [0.2206, 1.345, -0.019, 0.047],
  },
  hips: {
    tab: 'body',
    pose: { targetY: 1.05, distance: 2.5, yaw: 40 },
    down: 0.92,
    mark: [0.1916, 1.0, 0.014, 0.06],
  },
  torso: { tab: 'body' },
  skin: { tab: 'skin' },
  forearm: {
    tab: 'body',
    pose: { targetX: 0.18, targetY: 1.12, distance: 2, yaw: 46 },
    down: 1.06,
    mark: [0.2747, 1.1, 0.0046, 0.036],
  },
  hairline: { tab: 'hair', mark: [0.004, 1.834, 0.097, 0.024] },
  crown: {
    tab: 'hair',
    pose: { targetZ: 0, pitch: 32, yaw: 140, distance: 1.05 },
    mark: [0.025, 1.884, -0.017, 0.028],
  },
  legs: {
    tab: 'body',
    pose: { targetY: 0.5, distance: 2.9, yaw: 24 },
    down: 0,
    mark: [0.1034, 0.36, 0.0076, 0.06],
  },
  drip: {
    tab: 'wellness',
    pose: { targetX: 0.2, targetY: 1.36, distance: 3.3, yaw: 10 },
    down: 1.1,
  },
  figure: { tab: 'wellness' },
};

/** Below this width the tabs stand under the picture, not beside it. */
export const STACKED = 1024;

/** One tab, framed for the layout of the window it is shown in. */
export function tabPose(tab: ConcernId, width: number, height: number): Pose {
  const { landscape, portrait, square }: Scene = scenes[tab];
  const aspect = width / height;
  if (aspect < PORTRAIT) return portrait;
  // The type stands under the picture here, so she keeps to the top as on a phone.
  if (width < STACKED) return { ...portrait, shiftX: landscape.shiftX };
  if (!square) return landscape;
  return blend(landscape, { ...landscape, ...square }, Math.min(1, Math.max(0, (1.6 - aspect) / 0.27)));
}

/** How far the camera stands back on a phone, compared with a wide screen. */
const FARTHER = 1.3;

/** What must stay below the header, and above the type or the edge of the next section. */
const FRAME = {
  face: { top: 1.9, down: 1.63 },
  skin: { top: 1.9, down: 1.69 },
  body: { top: 1.9, down: 1 },
  wellness: { top: 2.1, down: 0 },
};

/** A view as it stands on a procedure page, where the header crosses the top of the frame. */
export function viewPose(place: Place, portrait: boolean): Pose {
  const { tab, pose = {}, down } = views[place];
  const base = scenes[tab][portrait ? 'portrait' : 'landscape'];
  const page: Pose = portrait
    ? { ...base, ...pose, distance: pose.distance ? pose.distance * FARTHER : base.distance, mist: 0.6 }
    : { ...base, ...pose, shiftX: 0.8 };
  if (tab === 'hair') return page;
  const frame = FRAME[tab];
  const half = (frame.top - (down ?? frame.down)) / (portrait ? 0.86 : 1.2);
  const targetY = frame.top - 0.8 * half;
  const feet = 0.5 + targetY / (2 * half);
  return {
    ...page,
    // Seen in full beside the type, she stands on the floor of the room, which begins just behind her feet.
    ...(!portrait && (down ?? frame.down) === 0 ? { roomZoom: 1, roomY: feet - 0.375 } : null),
    ...(tab === 'face' || tab === 'skin' ? { targetX: 0, targetZ: 0.01 } : null),
    targetY,
    distance: half / Math.tan((page.fov / 2) * (Math.PI / 180)),
    shiftY: 0,
  };
}
