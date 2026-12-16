type Rgb = readonly [number, number, number];

interface SunKey {
  hour: number;
  /** Direction towards the sun, degrees counter-clockwise from east. */
  azimuth: number;
  elevation: number;
  sun: Rgb;
  sky: Rgb;
  exposure: number;
}

/** The clinic day, from opening to closing. The sun crosses behind the garden. */
const DAY: readonly SunKey[] = [
  { hour: 9, azimuth: 146, elevation: 13, sun: [3.7, 2.98, 2.18], sky: [0.34, 0.385, 0.45], exposure: 0.7 },
  { hour: 12, azimuth: 122, elevation: 24, sun: [2.75, 2.55, 2.26], sky: [0.36, 0.4, 0.45], exposure: 0.62 },
  { hour: 15, azimuth: 50, elevation: 20, sun: [3.0, 2.5, 1.86], sky: [0.34, 0.37, 0.42], exposure: 0.66 },
  { hour: 17, azimuth: 34, elevation: 12, sun: [3.3, 2.2, 1.28], sky: [0.28, 0.3, 0.37], exposure: 0.74 },
  { hour: 18, azimuth: 26, elevation: 7.5, sun: [3.0, 1.48, 0.68], sky: [0.15, 0.17, 0.25], exposure: 0.8 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Rgb, b: Rgb, t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export function sunAt(hour: number) {
  const last = DAY.length - 1;
  let index = 0;
  while (index < last - 1 && hour > DAY[index + 1]!.hour) index++;
  const a = DAY[index]!;
  const b = DAY[index + 1]!;
  const t = Math.min(1, Math.max(0, (hour - a.hour) / (b.hour - a.hour)));
  const azimuth = (lerp(a.azimuth, b.azimuth, t) * Math.PI) / 180;
  const elevation = (lerp(a.elevation, b.elevation, t) * Math.PI) / 180;
  return {
    direction: [
      Math.cos(azimuth) * Math.cos(elevation),
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
    ] as [number, number, number],
    sun: mix(a.sun, b.sun, t),
    sky: mix(a.sky, b.sky, t),
    exposure: lerp(a.exposure, b.exposure, t),
  };
}
