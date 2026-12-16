/**
 * The sand garden, as one full-screen fragment shader.
 *
 * World space: the sand is the plane z = 0. x runs right, y runs away from the
 * visitor, z is up. One unit is roughly the height of the main stone.
 *
 * The raked pattern is a phase field. Every ridge is one whole step of phase,
 * so anything that bends the field (a stone, the face, a passing rake) bends
 * the lines with it.
 */

export const FULLSCREEN_VERT = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

/** Decodes the baked relief strip into a smooth half-float texture (slopeX, slopeY, height). */
export const RELIEF_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uStrip;
uniform vec2 uTexel;
out vec4 outColor;
float tile(vec2 uv, float index) {
  uv = clamp(uv, uTexel * 1.5, 1.0 - uTexel * 1.5);
  return texture(uStrip, vec2((uv.x + index) / 3.0, uv.y)).r;
}
void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  uv.y = 1.0 - uv.y;
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int y = -3; y <= 3; y++) {
    for (int x = -3; x <= 3; x++) {
      vec2 o = vec2(float(x), float(y));
      float w = exp(-dot(o, o) / 4.5);
      vec2 p = uv + o * uTexel;
      sum += w * vec3(tile(p, 0.0), tile(p, 1.0), tile(p, 2.0));
      total += w;
    }
  }
  sum /= total;
  outColor = vec4((sum.x - 0.5) * 16.0, -(sum.y - 0.5) * 16.0, sum.z, 1.0);
}
`;

/** One step of the rake trail: fade what is there, then press the newest stroke on top. */
export const TRAIL_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uPrevious;
uniform vec2 uResolution;
uniform vec4 uWindow;   // centre.xy, half-size.xy in world units
uniform vec4 uStroke;   // from.xy, to.xy in world units
uniform float uWidth;
uniform float uPress;   // 0 when the pointer is idle
uniform float uFade;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec4 previous = texture(uPrevious, uv);
  previous.g = max(0.0, previous.g - uFade);
  vec2 p = uWindow.xy + (uv * 2.0 - 1.0) * uWindow.zw;
  vec2 ab = uStroke.zw - uStroke.xy;
  float len = length(ab);
  if (uPress > 0.0 && len > 1e-5) {
    vec2 dir = ab / len;
    float along = dot(p - uStroke.xy, dir);
    float across = dot(p - uStroke.xy, vec2(-dir.y, dir.x));
    float margin = uWindow.z * 2.0 / uResolution.x * 2.0;
    if (abs(across) < uWidth + margin && along > -uWidth * 0.15 && along < len + margin) {
      float mask = smoothstep(uWidth + margin, uWidth - margin, abs(across));
      if (mask > 0.5 || previous.g < 0.01) previous = vec4(across / uWidth, 1.0, mask, 1.0);
    }
  }
  outColor = previous;
}
`;

export const SAND_FRAG = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uCamPos;
uniform mat3 uCamBasis;
uniform float uFocal;
uniform vec2 uShift;

uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform float uExposure;
uniform float uDapple;
uniform float uVignette;

uniform float uSpacings[6];  // distance between ridges, per pattern
uniform float uHeights[6];   // ridge height, per pattern
uniform float uRelief;
uniform float uDrawn;        // 0..1, how far the opening rake has travelled
uniform int uPatternA;
uniform int uPatternB;
uniform float uSweep;        // 0..1, pattern B replaces pattern A
uniform vec4 uTouch;         // xy centre, z radius, w strength
uniform vec4 uClear[3];      // screen-space rectangles kept smooth for type
uniform float uClearAmount[3];
uniform float uShade;        // how far those rectangles fall into shadow

uniform sampler2D uReliefMap;
uniform sampler2D uTrail;
uniform vec4 uTrailWindow;

const vec3 STONE_A = vec3(0.0, 0.0, 0.0);
const vec3 STONE_B = vec3(-2.35, 1.55, 0.0);
const float RING_A = 1.95;
const float RING_B = 0.98;
const vec2 PLOT = vec2(0.0, 12.0);   // where the face lies
const float PLOT_HALF = 3.35;
const float RELIEF_HEIGHT = 1.12;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
vec4 hash4(vec4 n) {
  n = fract(n * 0.1031);
  n *= n + 33.33;
  n *= n + n;
  return fract(n);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n = dot(i, vec3(1.0, 57.0, 113.0));
  vec4 m = mix(hash4(n + vec4(0.0, 1.0, 57.0, 58.0)), hash4(n + vec4(113.0, 114.0, 170.0, 171.0)), f.z);
  return mix(mix(m.x, m.y, f.x), mix(m.z, m.w, f.x), f.y);
}

/* ---------- the raked field ---------- */

vec3 reliefAt(vec2 p) {
  vec2 uv = (p - PLOT) / (2.0 * PLOT_HALF) + 0.5;
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return textureLod(uReliefMap, clamp(uv, 0.002, 0.998), 0.0).xyz * inside.x * inside.y;
}

/** Rounded crest, sharp furrow: what the tines of a wooden rake leave behind. */
float ridge(float phase) {
  float t = abs(fract(phase) * 2.0 - 1.0);
  return 1.0 - pow(t, 2.3);
}

/** Streamlines of an ideal flow past the stones. The ring edge is itself a streamline. */
float gardenPhase(vec2 p, float spacing) {
  vec2 a = p - STONE_A.xy;
  vec2 b = p - STONE_B.xy;
  float ra = length(a);
  float rb = length(b);
  if (ra < RING_A) return (RING_A - ra) / spacing;
  if (rb < RING_B) return (RING_B - rb) / spacing;
  float aroundA = 1.0 - RING_A * RING_A / (ra * ra);
  float psi = (p.y - b.y * RING_B * RING_B / (rb * rb)) * aroundA;
  return psi / spacing;
}
/** The rings end in a furrow, so the two patterns meet without a step. */
float gardenSeam(vec2 p) {
  float seam = min(abs(length(p - STONE_A.xy) - RING_A), abs(length(p - STONE_B.xy) - RING_B));
  return smoothstep(0.0, 0.075, seam);
}

float torso(vec2 q) {
  float w = 1.46 - 0.40 * exp(-pow((q.y - 0.15) / 1.15, 2.0)) + 0.26 * exp(-pow((q.y + 1.9) / 1.2, 2.0)) + 0.22 * smoothstep(1.2, 3.0, q.y);
  float s = clamp(1.0 - pow(abs(q.x) / w, 2.0), 0.0, 1.0);
  float body = pow(s, 0.72);
  float midline = 0.055 * exp(-pow(q.x / 0.13, 2.0)) * smoothstep(-1.2, 0.4, q.y);
  return (body - midline) * smoothstep(3.3, 0.6, abs(q.y));
}

/** x: phase, y: extra height that the pattern itself stands on, z: ridge strength. */
vec3 patternField(int pattern, vec2 p) {
  vec2 q = p - PLOT;
  float spacing = uSpacings[pattern];
  if (pattern == 0) {
    return vec3(gardenPhase(p, spacing), 0.0, gardenSeam(p));
  } else if (pattern == 1) {
    float h = reliefAt(p).z * uRelief;
    return vec3((q.y + h * 0.5) / spacing, 0.0, 1.0);
  } else if (pattern == 2) {
    float h = torso(q);
    return vec3((q.y + h * 0.62) / spacing, h * 0.8, 1.0);
  } else if (pattern == 3) {
    float uneven = smoothstep(2.2, -3.4, q.x);
    float wobble = (noise(q * vec2(0.85, 1.1) + 3.0) - 0.5) * 1.15 + (noise(q * 2.3 + 11.0) - 0.5) * 0.36;
    return vec3((q.y + wobble * uneven) / spacing, 0.0, 1.0);
  } else if (pattern == 4) {
    float r = length(q);
    float turns = atan(q.y, q.x) / 6.2831853;
    return vec3(r / spacing + turns * 6.0 + log(r + 0.25) * 1.6, 0.0, 1.0);
  }
  // Seigaiha, the wave pattern Shinka already uses on its result cards.
  float R = 1.2;
  float rowHeight = R * 0.5;
  float row = floor(q.y / rowHeight);
  for (float i = -2.0; i <= 2.0; i += 1.0) {
    float index = row + i;
    float shift = R * mod(index, 2.0);
    vec2 centre = vec2(round((q.x - shift) / (2.0 * R)) * 2.0 * R + shift, index * rowHeight);
    float d = length(q - centre);
    if (d < R) return vec3((R - d) / spacing, 0.0, 1.0);
  }
  return vec3(0.0);
}

float sweepMask(vec2 p) {
  float front = mix(-5.2, 5.2, uSweep);
  return smoothstep(0.22, -0.22, p.x - PLOT.x - front + (noise(p * 1.7) - 0.5) * 0.35);
}

float gRaked;     // 0..1 at this pixel, after clearing and anti-aliasing

/** Height of the sand above the plane, without the baked relief. */
float sandHeight(vec2 p) {
  vec3 f = patternField(uPatternA, p);
  float tall = uHeights[uPatternA];
  float h = ridge(f.x) * tall * f.z * gRaked + f.y;
  if (uSweep > 0.001) {
    vec3 g = patternField(uPatternB, p);
    float m = sweepMask(p);
    h = mix(h, ridge(g.x) * uHeights[uPatternB] * g.z * gRaked + g.y, m);
    tall = mix(tall, uHeights[uPatternB], m);
  }
  if (uTouch.w > 0.001) {
    float d = length(p - uTouch.xy);
    float inside = smoothstep(uTouch.z, uTouch.z - 0.07, d) * uTouch.w;
    h = mix(h, ridge((uTouch.z - d) / (uSpacings[uPatternA] * 1.25)) * tall * 1.5, inside);
  }
  vec2 uv = (p - uTrailWindow.xy) / (2.0 * uTrailWindow.zw) + 0.5;
  if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
    vec3 t = textureLod(uTrail, uv, 0.0).rgb;
    float pressed = smoothstep(0.0, 0.5, t.g) * smoothstep(0.55, 0.98, t.b);
    h = mix(h, ridge(t.r * 2.5) * tall * 1.15 * gRaked, pressed);
  }
  return h;
}

/* ---------- the stones ---------- */

float smax(float a, float b, float k) {
  float h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
float stone(vec3 p) {
  vec3 a = p - vec3(0.0, 0.0, 0.22);
  a.xy = mat2(0.94, -0.34, 0.34, 0.94) * a.xy;
  a.x += a.z * 0.16;
  float d = (length(a / vec3(1.12, 0.86, 1.16)) - 1.0) * 0.86;
  /* Cleavage planes, worn soft. They keep it a stone rather than a pebble. */
  d = smax(d, dot(a, normalize(vec3(-0.80, -0.42, 0.52))) - 0.83, 0.16);
  d = smax(d, dot(a, normalize(vec3(0.46, -0.74, 0.60))) - 0.80, 0.12);
  d = smax(d, dot(a, normalize(vec3(0.92, 0.05, 0.36))) - 0.90, 0.18);
  d = smax(d, dot(a, normalize(vec3(-0.20, 0.62, 0.76))) - 0.88, 0.20);
  d = smax(d, dot(a, normalize(vec3(0.12, -0.10, 1.0))) - 0.94, 0.14);
  vec3 b = p - STONE_B - vec3(0.0, 0.0, 0.03);
  b.xy = mat2(0.86, 0.5, -0.5, 0.86) * b.xy;
  float e = (length(b / vec3(0.54, 0.40, 0.34)) - 1.0) * 0.34;
  e = smax(e, dot(b, normalize(vec3(0.3, -0.5, 0.8))) - 0.25, 0.08);
  e = smax(e, dot(b, normalize(vec3(-0.7, -0.2, 0.6))) - 0.34, 0.08);
  return min(d, e);
}
float fbm3(vec3 p) {
  return noise3(p) * 0.53 + noise3(p * 2.13 + 5.2) * 0.27 + noise3(p * 4.41 + 1.3) * 0.13 + noise3(p * 9.1 + 8.8) * 0.07;
}
float stoneDetail(vec3 p) {
  float d = stone(p);
  if (d > 0.14) return d - 0.05;
  vec3 q = mat3(0.80, 0.36, -0.48, -0.48, 0.86, -0.15, 0.36, 0.35, 0.86) * p;
  d += (fbm3(q * 2.3 + 4.0) - 0.5) * 0.16;
  float cracks = abs(noise3(q * vec3(2.2, 2.2, 5.4) + 2.0) - 0.5);
  d += 0.008 * smoothstep(0.035, 0.0, cracks);
  return d;
}

bool nearStones(vec3 ro, vec3 rd, out float tNear, out float tFar) {
  tNear = 1e5; tFar = -1.0;
  vec4 spheres[2];
  spheres[0] = vec4(0.0, 0.0, 0.3, 1.45);
  spheres[1] = vec4(STONE_B.xy, 0.05, 0.62);
  for (int i = 0; i < 2; i++) {
    vec3 oc = ro - spheres[i].xyz;
    float b = dot(oc, rd);
    float c = dot(oc, oc) - spheres[i].w * spheres[i].w;
    float disc = b * b - c;
    if (disc > 0.0) {
      float s = sqrt(disc);
      tNear = min(tNear, max(0.0, -b - s));
      tFar = max(tFar, -b + s);
    }
  }
  return tFar > 0.0;
}

float stoneShadow(vec3 p) {
  float a, b;
  if (!nearStones(p, uSunDir, a, b)) return 1.0;
  float res = 1.0, t = max(a, 0.03);
  for (int i = 0; i < 22; i++) {
    float d = stone(p + uSunDir * t);
    res = min(res, 9.0 * d / t);
    t += clamp(d, 0.035, 0.3);
    if (res < 0.005 || t > b) break;
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

/* ---------- light ---------- */

/** Light through a maple somewhere out of frame. */
float dapple(vec2 p) {
  if (uDapple < 0.001) return 1.0;
  vec2 q = p * 0.62 + vec2(uTime * 0.018, uTime * 0.011);
  float sway = sin(uTime * 0.31 + p.x * 0.4) * 0.06;
  float canopy = fbm(q + sway) * 0.66 + noise(q * 4.1 - sway * 2.0) * 0.34;
  float branches = smoothstep(0.42, 0.62, canopy);
  return mix(1.0, mix(0.24, 1.0, branches), uDapple);
}

vec3 shadeStone(vec3 p, vec3 rd) {
  vec2 e = vec2(1.0, -1.0) * 0.0035;
  vec3 n = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 k = i == 0 ? e.xyy : i == 1 ? e.yyx : i == 2 ? e.yxy : e.xxx;
    n += k * stoneDetail(p + k);
  }
  n = normalize(n);
  vec3 r = mat3(0.80, 0.36, -0.48, -0.48, 0.86, -0.15, 0.36, 0.35, 0.86) * p;
  float mottling = fbm3(r * 7.0) * 0.55 + noise3(r * 58.0) * 0.45;
  vec3 albedo = mix(vec3(0.050, 0.053, 0.053), vec3(0.175, 0.172, 0.160), mottling * mottling);
  float lichen = smoothstep(0.54, 0.66, fbm3(r * 3.1 + 9.0) + 0.10 * (noise3(r * 40.0) - 0.5)) * smoothstep(0.0, 0.6, n.z);
  albedo = mix(albedo, vec3(0.165, 0.170, 0.135), lichen * 0.45);
  float moss = smoothstep(0.17, 0.0, p.z + (fbm3(r * 4.0) - 0.5) * 0.30);
  albedo = mix(albedo, vec3(0.050, 0.066, 0.026), moss * 0.85);
  float diffuse = max(dot(n, uSunDir), 0.0);
  diffuse *= smoothstep(-0.02, 0.2, stone(p + uSunDir * 0.22) + 0.02);
  float sky = 0.5 + 0.5 * n.z;
  vec3 bounce = uSunColor * vec3(0.62, 0.60, 0.55) * max(-n.z * 0.5 + 0.5, 0.0) * max(uSunDir.z, 0.05) * 0.7;
  vec3 halfway = normalize(uSunDir - rd);
  float gloss = pow(max(dot(n, halfway), 0.0), 26.0) * (0.35 + mottling) * diffuse * (1.0 - moss);
  float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
  float contact = smoothstep(-0.05, 0.28, p.z);
  vec3 color = albedo * (uSunColor * diffuse * dapple(p.xy) + (uSkyColor * sky + bounce) * mix(0.35, 1.0, contact));
  return color + uSunColor * gloss * 0.22 + uSkyColor * fresnel * 0.16;
}

void main() {
  vec2 ndc = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;
  vec2 screen = gl_FragCoord.xy / uResolution;
  vec3 rd = normalize(uCamBasis * vec3(ndc - uShift, uFocal));
  vec3 ro = uCamPos;

  float tPlane = rd.z < -0.0005 ? -ro.z / rd.z : 1e4;

  /* Stones first: they are the only true 3D objects in the garden. */
  float a, b;
  if (nearStones(ro, rd, a, b)) {
    float t = a;
    float limit = min(b, tPlane);
    for (int i = 0; i < 56; i++) {
      float d = stoneDetail(ro + rd * t);
      if (d < 0.0022 * t * 0.2 + 0.0008) break;
      t += d * 0.78;
      if (t > limit) break;
    }
    if (t < limit) {
      vec3 c = shadeStone(ro + rd * t, rd) * uExposure;
      c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
      outColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }
  }

  vec3 hit = ro + rd * min(tPlane, 60.0);
  vec2 p = hit.xy;

  /* The face has real height, so march its relief instead of painting it on. */
  float reliefOn = 0.0;
  if (uRelief > 0.001) {
    if (uPatternA == 1) reliefOn = 1.0 - (uSweep > 0.001 ? sweepMask(p) : 0.0);
    if (uPatternB == 1 && uSweep > 0.001) reliefOn = max(reliefOn, sweepMask(p));
    reliefOn *= uRelief;
  }
  float groundZ = 0.0;
  vec3 relief = vec3(0.0);
  if (reliefOn > 0.001 && abs(p.x - PLOT.x) < PLOT_HALF + 1.2 && abs(p.y - PLOT.y) < PLOT_HALF + 1.6) {
    float top = RELIEF_HEIGHT * reliefOn;
    vec3 entry = ro + rd * ((top - ro.z) / rd.z);
    vec3 stride = (hit - entry) / 14.0;
    vec3 q = entry;
    float before = top;
    for (int i = 0; i < 14; i++) {
      float gap = q.z - reliefAt(q.xy).z * top;
      if (gap < 0.0) { q -= stride * (gap / (gap - before)); break; }
      before = gap;
      q += stride;
    }
    p = q.xy;
    relief = reliefAt(p);
    groundZ = relief.z * top;
  }

  /* Fade the ridges out before they alias, and wherever type needs calm ground. */
  float footprint = length(vec2(length(dFdx(p)), length(dFdy(p))));
  float spacing = uSweep > 0.001 ? mix(uSpacings[uPatternA], uSpacings[uPatternB], sweepMask(p)) : uSpacings[uPatternA];
  float tallest = max(uHeights[uPatternA], 0.001);
  gRaked = smoothstep(0.66, 0.17, footprint / spacing);
  float calm = 0.0;
  float ragged = (fbm(p * 1.5 + 4.0) - 0.5) * 0.2;
  for (int i = 0; i < 3; i++) {
    vec2 d = abs(screen - uClear[i].xy) - uClear[i].zw;
    d.x *= uResolution.x / uResolution.y;
    float outside = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    calm = max(calm, (1.0 - smoothstep(-0.02, 0.2, outside + ragged)) * uClearAmount[i]);
  }
  gRaked *= 1.0 - calm;
  if (uDrawn < 0.999) {
    float drawFront = mix(-9.0, 24.0, uDrawn) + (noise(vec2(p.y * 2.0, 3.0)) - 0.5) * 0.8;
    gRaked *= smoothstep(0.0, -0.5, p.x - drawFront);
  }
  gRaked *= 0.82 + 0.36 * noise(p * 3.1);

  float eps = max(0.006, footprint * 0.6);
  vec2 toSun = normalize(uSunDir.xy);
  float rise = uSunDir.z / length(uSunDir.xy);
  float offset = hash(gl_FragCoord.xy) * 0.6 + 0.4;

  /* Height, slope, and the short shadows inside the furrows. One loop, because
     every extra call site of sandHeight adds most of a second to compilation. */
  float h0 = 0.0;
  vec2 slope = vec2(0.0);
  float furrow = 0.0;
  for (int i = 0; i < 7; i++) {
    float t = spacing * 0.34 * (float(i - 3) + offset);
    vec2 o = i == 0 ? vec2(0.0) : i == 1 ? vec2(eps, 0.0) : i == 2 ? vec2(0.0, eps) : toSun * t;
    float h = sandHeight(p + o);
    if (i == 0) h0 = h;
    else if (i == 1) slope.x = (h - h0) / eps;
    else if (i == 2) slope.y = (h - h0) / eps;
    else furrow = max(furrow, (h - h0 - t * rise) / (t * 0.5 + 0.012));
  }
  slope += relief.xy * reliefOn * RELIEF_HEIGHT / (2.0 * PLOT_HALF);

  /* Grain, at the scale of the grains. It disappears with distance. */
  float nearness = smoothstep(0.03, 0.004, footprint);
  float coarse = smoothstep(0.12, 0.02, footprint);
  vec2 g1 = vec2(hash(floor(p * 190.0)), hash(floor(p * 190.0) + 71.0)) - 0.5;
  vec2 g2 = vec2(noise(p * 46.0), noise(p * 46.0 + 31.0)) - 0.5;
  slope += (g1 * 0.34 * nearness + g2 * 0.30 * coarse) * (1.0 - calm * 0.6);
  vec3 n = normalize(vec3(-slope, 1.0));

  /* Long shadows under the features. */
  float light = 1.0 - clamp(furrow, 0.0, 1.0) * smoothstep(0.35, 0.08, footprint);
  if (reliefOn > 0.001) {
    float shade = 0.0;
    float top = RELIEF_HEIGHT * reliefOn;
    for (int i = 1; i <= 9; i++) {
      float t = 0.2 * (float(i) + offset - 0.7);
      shade = max(shade, (reliefAt(p + toSun * t).z * top - groundZ - t * rise) / (t * 0.28 + 0.05));
    }
    light *= 1.0 - clamp(shade, 0.0, 1.0) * 0.92;
  }
  light *= stoneShadow(vec3(p, 0.02));
  light *= dapple(p);
  light *= 1.0 - calm * uShade;

  /* Stones darken the sand they sit in. */
  float occlusion = 1.0;
  if (length(p) < 4.0) occlusion = mix(0.38, 1.0, smoothstep(0.0, 0.62, stone(vec3(p, 0.02))));

  float valley = mix(0.80, 1.0, clamp(h0 / tallest, 0.0, 1.0));
  float tone = fbm(p * 0.7) * 0.5 + noise(p * 120.0) * 0.5 * coarse + 0.25 * (1.0 - coarse);
  vec3 albedo = mix(vec3(0.66, 0.65, 0.62), vec3(0.80, 0.79, 0.765), tone);
  float speck = step(0.986, hash(floor(p * 150.0) + 5.0)) * nearness;
  albedo = mix(albedo, vec3(0.26, 0.25, 0.23), speck * 0.7);

  float diffuse = max(dot(n, uSunDir), 0.0);
  float sky = 0.55 + 0.45 * n.z;
  vec3 color = albedo * (uSunColor * diffuse * light + uSkyColor * sky * occlusion * valley * (1.0 - calm * uShade * 0.35));
  color += albedo * uSunColor * 0.06 * (1.0 - light) * uSunDir.z;

  float far = smoothstep(9.0, 34.0, length(hit - ro));
  color = mix(color, uSkyColor * 0.86 + uSunColor * 0.20, far * 0.75);

  float edge = length((screen - 0.5) * vec2(1.0, 0.9));
  color *= 1.0 - uVignette * smoothstep(0.42, 0.95, edge);

  color *= uExposure;
  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  color += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
  outColor = vec4(color, 1.0);
}
`;
