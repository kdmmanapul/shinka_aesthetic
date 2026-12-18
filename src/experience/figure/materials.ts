import { MeshDepthMaterial, MeshPhysicalMaterial, RGBADepthPacking, ShaderChunk, type Texture } from 'three';
import { FACE, NECK_CUT } from './state';

/** Values both materials and the director share. */
export const shared = {
  /** 0 the portrait in its wrap, 1 the full figure. */
  uBody: { value: 0 },
  /** Place and radius of the mark on the skin. */
  uMark: { value: [0, 0, 0, 0.1] as [number, number, number, number] },
  uMarkStrength: { value: 0 },
  /** Size of one pixel on the figure. Fine skin texture fades out when it is smaller than that. */
  uPixel: { value: 0.001 },
};

type Part = 'head' | 'body';

/** Which part of the crossfade a pixel belongs to. Complementary for head and body, so no pixel is empty. */
const dissolve = (part: Part) => /* glsl */ `
  {
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    ${
      part === 'head'
        ? `if (vPlace.y < ${NECK_CUT.toFixed(3)} + (fract(grain * 7.13) - 0.5) * 0.01 && grain < uBody) discard;`
        : 'if (grain >= uBody) discard;'
    }
  }
`;

const VERTEX_HEAD = /* glsl */ `
  attribute float _contact;
  uniform mat4 uLocal;
  varying vec3 vPlace;
  varying vec3 vOut;
  varying float vContact;
`;
const VERTEX_PLACE = /* glsl */ `
  vPlace = (uLocal * vec4(transformed, 1.0)).xyz;
  vOut = mat3(uLocal) * normal;
  vContact = _contact;
`;

const FRAGMENT_HEAD = /* glsl */ `
  uniform float uBody;
  uniform vec4 uMark;
  uniform float uMarkStrength;
  uniform float uPixel;
  varying vec3 vPlace;
  varying vec3 vOut;
  varying float vContact;
  float skinAmount = 0.0;
  float hairAmount = 0.0;
  float eyeAmount = 0.0;

  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  // Value noise with its slope: x is the height, yzw the gradient.
  vec4 noised(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    vec3 u = f * f * (3.0 - 2.0 * f);
    vec3 du = 6.0 * f * (1.0 - f);
    float a = hash(i), b = hash(i + vec3(1, 0, 0)), c = hash(i + vec3(0, 1, 0)), d = hash(i + vec3(1, 1, 0));
    float e = hash(i + vec3(0, 0, 1)), g = hash(i + vec3(1, 0, 1)), h = hash(i + vec3(0, 1, 1)), k = hash(i + vec3(1));
    float k1 = b - a, k2 = c - a, k3 = e - a;
    float k4 = a - b - c + d, k5 = a - c - e + h, k6 = a - b - e + g, k7 = -a + b + c - d + e - g - h + k;
    return vec4(
      a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z,
      du * vec3(
        k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z,
        k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x,
        k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y
      )
    );
  }
`;

/** Her face from the front, finer than the texture that wraps around the head. Same limits as the build. */
const FACE_PICTURE = /* glsl */ `
  {
    vec4 face = texture2D(uFace, vec2(vPlace.x - (${FACE.left}), ${FACE.top} - vPlace.y) / ${FACE.span});
    float on = face.a * smoothstep(${FACE.turn.join(', ')}, normalize(vOut).z) * smoothstep(0.02, 0.045, vPlace.z);
    on *= step(vPlace.y, ${FACE.top}) * step(${FACE.top - FACE.span}, vPlace.y);
    // The hollow of each nostril stays as dark as it is.
    float hollow = step(${FACE.nostrils[0]}, vPlace.y) * step(vPlace.y, ${FACE.nostrils[1]});
    on *= mix(1.0, smoothstep(0.06, 0.14, dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), hollow);
    diffuseColor.rgb = mix(diffuseColor.rgb, face.rgb, on);
  }
`;

/** Sorts each pixel into skin, hair, eye or cloth. */
const classify = (part: Part) => /* glsl */ `
  #include <map_fragment>
  ${part === 'head' ? FACE_PICTURE : ''}
  {
    vec3 c = diffuseColor.rgb;
    float light = dot(c, vec3(0.2126, 0.7152, 0.0722));
    // Scalp seen between fine hairs is warm, never grey.
    float grey = smoothstep(1.5, 1.1, c.r / max(c.b, 0.001)) * smoothstep(0.3, 0.16, light);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(1.06, 0.97, 0.9), grey);
    hairAmount = 1.0 - smoothstep(0.035, 0.11, light);
    skinAmount = smoothstep(1.17, 1.33, c.r / max(c.b, 0.001)) * (1.0 - hairAmount);
    // The build marks her eyes in the blue channel of the surface picture.
    eyeAmount = texture2D(roughnessMap, vRoughnessMapUv).b;
    ${
      // Above the neck there is no cloth: whatever is not skin is hair, shine and all.
      part === 'head'
        ? `
      float above = step(1.63, vPlace.y);
      skinAmount = mix(skinAmount, max(skinAmount, smoothstep(0.16, 0.28, light)), above);
      hairAmount = mix(hairAmount, 1.0 - skinAmount, above);`
        : ''
    }
    hairAmount *= 1.0 - eyeAmount;
    skinAmount *= 1.0 - eyeAmount;
    // Skin is never one flat colour.
    float mottle = noised(vPlace * 46.0).x * 0.6 + noised(vPlace * 130.0).x * 0.4 - 0.5;
    diffuseColor.rgb *= 1.0 + skinAmount * mottle * vec3(0.05, 0.085, 0.085);
  }
`;

const SURFACE = /* glsl */ `
  #include <roughnessmap_fragment>
  roughnessFactor = mix(0.92, clamp(roughnessFactor * 0.72, 0.36, 0.6), skinAmount);
  roughnessFactor = mix(roughnessFactor, 0.5, hairAmount);
  // Eyes are wet, so they carry a small, clear picture of the window.
  roughnessFactor = mix(roughnessFactor, 0.09, eyeAmount);
`;

/** Pores and fine lines, added only when the camera is close enough to see them. */
const PORES = /* glsl */ `
  #include <normal_fragment_maps>
  {
    float closeness = smoothstep(0.00062, 0.00016, uPixel) * skinAmount;
    if (closeness > 0.001) {
      vec4 fine = noised(vPlace * 1150.0);
      vec4 broad = noised(vPlace * vec3(420.0, 520.0, 420.0) + 7.0);
      // Pits, not bumps: only the low side of the noise presses into the skin.
      float pit = smoothstep(0.62, 0.12, fine.x);
      vec3 slope = fine.yzw * pit * 0.34 + broad.yzw * 0.13;
      slope = (viewMatrix * uTurn * vec4(slope, 0.0)).xyz;
      slope -= normal * dot(slope, normal);
      normal = normalize(normal - slope * closeness * 0.24 * faceDirection);
    }
  }
`;

/** Light sinks into skin and comes back redder, so its shadows are warm, soft and never deep. */
const LIGHTS = ShaderChunk.lights_fragment_begin.replace(
  /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \], ([^;]+) : 1\.0;/,
  (_match, rest: string) => /* glsl */ `
    {
      float lit = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], ${rest} : 1.0;
      float facing = dot( geometryNormal, directLight.direction );
      lit = mix( lit, 1.0, skinAmount * max( 0.42, smoothstep( 0.28, -0.05, facing ) ) );
      directLight.color *= mix( vec3( lit ), pow( vec3( lit ), vec3( 0.62, 1.0, 1.1 ) ), skinAmount );
    }`,
);
if (LIGHTS === ShaderChunk.lights_fragment_begin) throw new Error('The light chunk of three has changed.');

const PHYSICAL = ShaderChunk.lights_physical_pars_fragment.replace(
  'vec3 irradiance = dotNL * directLight.color;',
  /* glsl */ `
    vec3 soften = vec3( 0.45, 0.34, 0.31 ) * skinAmount;
    vec3 wrapped = saturate( ( dot( geometryNormal, directLight.direction ) + soften ) / ( 1.0 + soften ) );
    vec3 irradiance = wrapped * directLight.color;`,
);
if (PHYSICAL === ShaderChunk.lights_physical_pars_fragment) {
  throw new Error('The physical light chunk of three has changed.');
}

const CONTACT = /* glsl */ `
  {
    float open = vContact;
    // Skin folds are lit by the skin beside them, so they never go black.
    vec3 skinOpen = pow( vec3( mix( 0.3, 1.0, open ) ), vec3( 0.8, 1.08, 1.18 ) );
    vec3 tint = mix( vec3( open * mix( 1.0, open, hairAmount ) ), skinOpen, skinAmount );
    reflectedLight.indirectDiffuse *= tint;
    reflectedLight.indirectSpecular *= open * open;
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), tint, 0.35 );
    reflectedLight.directSpecular *= mix( 1.0, open, 0.6 );
    // Light on hair takes the colour of the hair.
    vec3 sheen = mix( vec3( 1.0 ), vec3( 0.64, 0.57, 0.5 ), hairAmount );
    reflectedLight.directSpecular *= sheen;
    reflectedLight.indirectSpecular *= sheen;
    // Seen exactly edge on, a surface would flash a single bright pixel.
    float edge = smoothstep( 0.0, 0.22, dot( geometryNormal, geometryViewDir ) );
    reflectedLight.directSpecular *= edge;
    reflectedLight.indirectSpecular *= mix( 0.35, 1.0, edge );
  }
`;

/** A fine ring laid on the skin around the place a procedure concerns, and a little light inside it. */
const MARK = /* glsl */ `
  if ( uMarkStrength > 0.001 ) {
    float away = distance( vPlace, uMark.xyz );
    float stroke = max( uPixel * 0.8, 0.0004 );
    float ring = 1.0 - smoothstep( stroke, stroke + uPixel * 1.4, abs( away - uMark.w ) );
    float inside = 1.0 - smoothstep( 0.0, uMark.w, away );
    outgoingLight *= 1.0 + 0.16 * inside * uMarkStrength * max( skinAmount, hairAmount );
    // Shell white on skin, the bronze of the logo on the pale garment.
    vec3 ink = mix( vec3( 0.32, 0.17, 0.05 ), vec3( 0.96, 0.94, 0.9 ), max( skinAmount, hairAmount ) );
    outgoingLight = mix( outgoingLight, ink, ring * 0.82 * uMarkStrength );
  }
  #include <opaque_fragment>
`;

/** Keeps texture lookups inside each triangle, so edges do not pick up stray pixels. */
const INSIDE = (chunk: string) => chunk.replaceAll('varying vec2', 'centroid varying vec2');

/** Skin, hair and cloth in one material, for the head or the body. */
export function createFigureMaterial(
  part: Part,
  maps: { color: Texture; normal: Texture; surface: Texture; face?: Texture | null },
  uniforms: { uLocal: { value: unknown }; uTurn: { value: unknown } },
) {
  const material = new MeshPhysicalMaterial({
    map: maps.color,
    normalMap: maps.normal,
    roughnessMap: maps.surface,
    metalness: 0,
    specularIntensity: 0.62,
  });
  material.customProgramCacheKey = () => `figure-${part}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, uniforms, { uFace: { value: maps.face } });
    shader.vertexShader =
      VERTEX_HEAD +
      shader.vertexShader
        .replace('#include <uv_pars_vertex>', INSIDE(ShaderChunk.uv_pars_vertex))
        .replace('#include <project_vertex>', `${VERTEX_PLACE}\n#include <project_vertex>`);
    shader.fragmentShader =
      `uniform mat4 uTurn;\nuniform sampler2D uFace;\n${FRAGMENT_HEAD}` +
      shader.fragmentShader
        .replace('#include <uv_pars_fragment>', INSIDE(ShaderChunk.uv_pars_fragment))
        .replace('#include <clipping_planes_fragment>', dissolve(part))
        .replace('#include <map_fragment>', classify(part))
        .replace('#include <roughnessmap_fragment>', SURFACE)
        .replace('#include <normal_fragment_maps>', PORES)
        .replace('#include <lights_physical_pars_fragment>', PHYSICAL)
        .replace('#include <lights_fragment_begin>', LIGHTS)
        .replace('#include <aomap_fragment>', CONTACT)
        .replace('#include <opaque_fragment>', MARK);
  };
  return material;
}

/** The shadow must dissolve with the surface that casts it. */
export function createDepthMaterial(part: Part, uniforms: { uLocal: { value: unknown } }) {
  const material = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  material.customProgramCacheKey = () => `figure-depth-${part}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uBody: shared.uBody }, uniforms);
    shader.vertexShader =
      VERTEX_HEAD +
      shader.vertexShader.replace('#include <project_vertex>', `${VERTEX_PLACE}\n#include <project_vertex>`);
    shader.fragmentShader =
      'uniform float uBody;\nvarying vec3 vPlace;\n' +
      shader.fragmentShader.replace('#include <clipping_planes_fragment>', dissolve(part));
  };
  return material;
}

/** Fades the lower part of a tall frame into the page, where the type stands. */
export const MIST_FRAGMENT = /* glsl */ `
  uniform float uMist;
  varying vec2 vUv;
  void main() {
    float fade = smoothstep(uMist, uMist - 0.2, vUv.y);
    gl_FragColor = linearToOutputTexel(vec4(0.823, 0.807, 0.768, fade * step(0.001, uMist)));
  }
`;

/** The picture of the room, filling the frame, a little out of focus. */
export const ROOM_FRAGMENT = /* glsl */ `
  uniform sampler2D uRoom;
  uniform vec2 uFocus;
  uniform vec2 uSpan;
  uniform float uBlur;
  uniform float uPhotoWidth;
  uniform vec3 uTint;
  uniform float uVeil;
  uniform float uPortrait;
  varying vec2 vUv;

  void main() {
    vec2 at = uFocus + (vUv - 0.5) * uSpan;
    vec3 color = vec3(0.0);
    float radius = uBlur * 0.05;
    float level = max(0.0, log2(max(1.0, radius * uPhotoWidth * 0.2)));
    float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    for (int i = 0; i < 18; i++) {
      float r = sqrt((float(i) + 0.5) / 18.0) * radius;
      float a = float(i) * 2.39996323 + turn * 0.25;
      vec2 near = at + vec2(cos(a), sin(a) * 1.7778) * r;
      // Past its edges the picture goes on as its own mirror image, and the floor simply goes on.
      if (near.y < 0.0) near.y *= -0.2;
      near = 1.0 - abs(1.0 - abs(near));
      color += textureLod(uRoom, clamp(near, 0.002, 0.998), level).rgb;
    }
    color = color / 18.0 * uTint;
    // Shell white, the same as the solid sections of the page.
    vec3 shell = vec3(0.823, 0.807, 0.768);
    float wide = smoothstep(0.74, 0.2, vUv.x);
    float tall = smoothstep(0.62, 0.3, vUv.y);
    // Behind type the wall is better lit first, so its light and shadow stay visible.
    float lit = uVeil * mix(wide, tall, uPortrait);
    color = mix(color * (1.0 + 0.34 * lit), shell, 0.5 * lit);
    gl_FragColor = linearToOutputTexel(vec4(color, 1.0));
    // Grain finer than one step of colour, so the smooth wall does not band.
    gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  }
`;
