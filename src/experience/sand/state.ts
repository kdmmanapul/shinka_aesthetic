/** Everything the renderer needs to draw one frame. GSAP tweens this object directly. */
export interface SandState {
  /** Point on the sand the camera looks at. */
  targetX: number;
  targetY: number;
  targetZ: number;
  distance: number;
  /** Degrees above the horizon. 90 looks straight down. */
  pitch: number;
  /** Degrees around the target. 0 looks north. */
  yaw: number;
  /** Vertical field of view in degrees. */
  fov: number;
  /** Moves the picture inside the frame without changing perspective, in half-heights. */
  shiftX: number;
  shiftY: number;
  /** Clinic time, 9 (opening) to 18 (closing). Drives the sun. */
  hour: number;
  /** 0 flat sand, 1 full face relief. */
  relief: number;
  /** 0 smooth bed, 1 fully raked. */
  drawn: number;
  /** Strength of the moving leaf shadow. */
  dapple: number;
  vignette: number;
  /** Darkens the clear regions, for light type at dusk. */
  shade: number;
  touchX: number;
  touchY: number;
  touchRadius: number;
  touchStrength: number;
}

/** Ridge spacing and height for each pattern, in world units. Order matches PATTERN. */
export const RAKES = [
  { spacing: 0.17, height: 0.045 },
  { spacing: 0.062, height: 0.0125 },
  { spacing: 0.085, height: 0.018 },
  { spacing: 0.1, height: 0.024 },
  { spacing: 0.11, height: 0.027 },
  { spacing: 0.15, height: 0.036 },
] as const;

/** Pattern ids shared with the fragment shader. */
export const PATTERN = {
  garden: 0,
  face: 1,
  body: 2,
  skin: 3,
  hair: 4,
  waves: 5,
} as const;

export type PatternName = keyof typeof PATTERN;

/** Centre and half-size of the plot where the face and the other patterns lie. */
export const PLOT = { x: 0, y: 12, half: 3.35 } as const;

/** A region kept smooth so type stays legible. Normalised, origin bottom left. */
export interface ClearRegion {
  x: number;
  y: number;
  halfWidth: number;
  halfHeight: number;
  amount: number;
}
