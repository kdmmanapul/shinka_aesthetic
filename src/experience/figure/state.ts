/** Everything the renderer needs to draw one frame. GSAP tweens this object directly. */
export interface FigureState {
  /**
   * Point on the figure the camera looks at, before she is turned. One unit is
   * roughly 0.9 m, her feet stand at y = 0 and she faces +z.
   */
  targetX: number;
  targetY: number;
  targetZ: number;
  distance: number;
  /** Degrees above eye level. */
  pitch: number;
  /** Degrees she is turned. Positive turns her towards the type on the left. */
  yaw: number;
  /** Vertical field of view in degrees. */
  fov: number;
  /** Moves the picture inside the frame without changing perspective, in half-heights. */
  shiftX: number;
  shiftY: number;
  /** Clinic time, 9 (opening) to 18 (closing). Drives the window light. */
  hour: number;
  /** 0 the portrait in its wrap, 1 the full figure. */
  body: number;
  /** 0 hidden, 1 the infusion stand is beside her. */
  stand: number;
  /** The point of the room right behind her, 0 to 1 from the left, and at mid-height, 0 to 1 from below. How close. */
  roomX: number;
  roomY: number;
  roomZoom: number;
  /** How far the room is out of focus. */
  blur: number;
  /** Lightens the wall behind the type. */
  veil: number;
  /** Height from the bottom, 0 to 1, below which the picture fades into shell white. */
  mist: number;
  /** Strength of the slow, idle turn. */
  idle: number;
  markX: number;
  markY: number;
  markZ: number;
  markRadius: number;
  markStrength: number;
}

/** Height at which the portrait ends and the body begins. Set in scripts/build-figure.ts. */
export const NECK_CUT = 1.6;

/** Windows narrower than this, as width over height, use the portrait views. */
export const PORTRAIT = 0.86;
