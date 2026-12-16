import { type PatternName, PLOT, type SandState } from './state';

/** Properties a scene controls. The opening rake is animated separately. */
export type SceneState = Omit<SandState, 'drawn'>;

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
  /** The garden from the other side. Photographed as the still of the About and booking pages. */
  garden: scene(
    'garden',
    { distance: 5.9, pitch: 25, yaw: 34, shiftX: -0.66, shiftY: -0.06, dapple: 0.5, hour: 9.8 },
    { distance: 8.2, pitch: 30, yaw: 30, fov: 42, shiftY: 0.4, dapple: 0.5 },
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
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof scenes;
