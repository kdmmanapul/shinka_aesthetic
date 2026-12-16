import { type FaceArea } from '@/content/procedures';
import { type PatternName, PLOT, type SandState } from './state';

/** Properties a scene controls. Touch and the opening rake are animated separately. */
export type SceneState = Omit<SandState, 'drawn' | 'touchX' | 'touchY' | 'touchRadius' | 'touchStrength'>;

interface Scene {
  pattern: PatternName;
  landscape: SceneState;
  portrait: SceneState;
}

const BASE: SceneState = {
  targetX: 0,
  targetY: 0,
  targetZ: 0.2,
  distance: 7.6,
  pitch: 28,
  yaw: 0,
  fov: 36,
  shiftX: 0,
  shiftY: 0,
  hour: 9,
  relief: 0,
  dapple: 0,
  vignette: 0.28,
  shade: 0,
};

const scene = (
  pattern: PatternName,
  landscape: Partial<SceneState>,
  portrait: Partial<SceneState> = {},
): Scene => ({
  pattern,
  landscape: { ...BASE, ...landscape },
  portrait: { ...BASE, ...landscape, shiftX: 0, ...portrait },
});

const plot = { targetX: PLOT.x, targetY: PLOT.y - 0.1, targetZ: 0 };

export const scenes = {
  /** 9 AM. The stone, the garden, first light through the leaves. */
  hero: scene(
    'garden',
    { shiftX: 0.84, shiftY: 0.02, dapple: 0.9, hour: 9 },
    { distance: 10.4, pitch: 33, fov: 42, shiftX: 0.1, shiftY: 0.36, targetX: -0.35 },
  ),
  /** The camera walks round the stone. The stone does not move. */
  garden: scene(
    'garden',
    { distance: 5.9, pitch: 25, yaw: 34, shiftX: -0.66, shiftY: -0.06, dapple: 0.5, hour: 9.8 },
    { distance: 8.2, pitch: 30, yaw: 30, fov: 42, shiftY: 0.4, dapple: 0.5 },
  ),
  /** Finer lines, no features yet. */
  blank: scene(
    'face',
    { ...plot, distance: 9.6, pitch: 80, yaw: -26, fov: 40, shiftX: 0.76, hour: 10.4 },
    { distance: 13, shiftY: 0.34 },
  ),
  /** The face rises through the lines as the light comes round. */
  emerging: scene(
    'face',
    { ...plot, distance: 8.9, pitch: 82, yaw: -21, fov: 40, shiftX: 0.76, hour: 11.2, relief: 0.5 },
    { distance: 12.4, shiftY: 0.34 },
  ),
  present: scene(
    'face',
    { ...plot, distance: 8.3, pitch: 84, yaw: -16, fov: 40, shiftX: 0.76, hour: 12.2, relief: 1 },
    { distance: 11.6, shiftY: 0.34 },
  ),
  settled: scene(
    'face',
    { ...plot, distance: 8.3, pitch: 80, yaw: -10, fov: 40, shiftX: 0.8, hour: 13.4, relief: 1 },
    { distance: 11.4, shiftY: 0.34 },
  ),
  /** The interactive treatment map. */
  concerns: scene(
    'face',
    { ...plot, distance: 9.4, pitch: 82, yaw: -8, fov: 40, shiftX: 1.02, hour: 14.4, relief: 1 },
    { distance: 12.8, shiftY: 0.62 },
  ),
  /** 6 PM. Long shadows, the same stone. */
  dusk: scene(
    'garden',
    { distance: 8.4, pitch: 27, yaw: -6, shiftX: 0.66, shiftY: -0.02, hour: 18, vignette: 0.45, shade: 0.94 },
    { distance: 11.5, pitch: 34, fov: 44, shiftY: 0.46, shade: 0.94 },
  ),
  /** The end of the page. On a phone the stone makes room for the address. */
  closing: scene(
    'garden',
    { distance: 8.9, pitch: 29, yaw: -9, shiftX: 0.68, shiftY: 0.06, hour: 18, vignette: 0.5, shade: 0.94 },
    { distance: 11.5, pitch: 34, fov: 44, shiftY: 1.5, shade: 0.94 },
  ),
  /** Inner pages. */
  waves: scene(
    'waves',
    { ...plot, distance: 9, pitch: 58, yaw: 16, fov: 40, hour: 15, vignette: 0.35 },
    { distance: 11 },
  ),
  about: scene(
    'garden',
    { targetY: 0.2, distance: 8, pitch: 40, yaw: 110, shiftX: 0.86, hour: 15.6, dapple: 0.5 },
    { distance: 11, pitch: 46, shiftX: -0.04, shiftY: 0.42 },
  ),
  consultation: scene(
    'garden',
    { distance: 8.6, pitch: 60, yaw: 12, shiftX: 1.06, shiftY: 0.14, hour: 10.5, dapple: 0.8 },
    { distance: 14, pitch: 50, yaw: 142, fov: 44, shiftX: 0.1, shiftY: 0.6 },
  ),
  body: scene(
    'body',
    { ...plot, distance: 8.2, pitch: 74, yaw: -24, fov: 40, shiftX: 0.6, hour: 14 },
    { distance: 12, shiftY: 0.42 },
  ),
  skin: scene(
    'skin',
    { ...plot, distance: 7.2, pitch: 70, yaw: -14, fov: 40, shiftX: 0.2, hour: 14 },
    { distance: 10 },
  ),
  hair: scene(
    'hair',
    { ...plot, distance: 7.4, pitch: 72, yaw: 10, fov: 40, shiftX: 0.62, hour: 14 },
    { distance: 11, shiftY: 0.42 },
  ),
  wellness: scene('waves', { ...plot, distance: 8, pitch: 64, yaw: 18, fov: 40, hour: 15 }, { distance: 11 }),
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof scenes;

/** Where each facial area lies on the sand, and how wide its ripple is. */
export const faceAreas: Record<FaceArea, { x: number; y: number; radius: number }> = {
  forehead: { x: 0, y: PLOT.y + 1.62, radius: 0.62 },
  brow: { x: 0.02, y: PLOT.y + 1.2, radius: 0.5 },
  eyes: { x: 0.74, y: PLOT.y + 0.82, radius: 0.46 },
  nose: { x: 0, y: PLOT.y + 0.22, radius: 0.5 },
  'nose-tip': { x: 0, y: PLOT.y - 0.12, radius: 0.32 },
  nostrils: { x: 0.22, y: PLOT.y - 0.24, radius: 0.28 },
  cheeks: { x: 0.98, y: PLOT.y - 0.1, radius: 0.52 },
  lips: { x: 0, y: PLOT.y - 0.98, radius: 0.46 },
  'mouth-corner': { x: 0.62, y: PLOT.y - 0.9, radius: 0.3 },
  chin: { x: 0, y: PLOT.y - 1.58, radius: 0.42 },
  jaw: { x: 0.98, y: PLOT.y - 1.12, radius: 0.5 },
  ear: { x: 1.68, y: PLOT.y + 0.3, radius: 0.4 },
};

/** A procedure page looks at one part of the face. */
export function areaScene(area: FaceArea): SceneState {
  const spot = faceAreas[area];
  return {
    ...scenes.concerns.landscape,
    targetX: spot.x * 0.6,
    targetY: PLOT.y + (spot.y - PLOT.y) * 0.6,
    distance: 6.2,
    yaw: -18,
    pitch: 74,
    hour: 10.2 + ((spot.y - PLOT.y + 2) / 4) * 4,
  };
}
