// Shared material codes for TST (trial, ?materials=1, default off).
// The world says WHAT a surface is (a code), this table says how it is
// drawn, so the look can change without touching the geometry.
// Codes are the names mapmoor uses (src/materials.ts, only ever added,
// never renamed); the looks belong to TST. They are plain arithmetic on
// the colour the surface already has: no textures, no extra draw calls,
// nothing to download. Sizes are metres in the world.
// Without the flag sharedMaterial() returns the material untouched, so
// shaders and pixels stay as they were. Rollback: drop the flag, or
// this file and the codes in osm-road.js.
const ON = typeof location !== 'undefined'
  && new URLSearchParams(location.search).get('materials') === '1';

// smNoise: value noise. smPx: ground covered by one pixel, in metres.
// smKeep(size): 1 while a mark of that size is still wider than a
// pixel, 0 once it is not, so nothing shimmers in the distance.
const HELPERS = `
varying vec3 vSmWorld;
float smHash(vec2 p) { // small factors: the map is 1.2 km wide, large ones run out of digits
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float smNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(smHash(i), smHash(i + vec2(1, 0)), f.x),
    mix(smHash(i + vec2(0, 1)), smHash(i + vec2(1, 1)), f.x), f.y);
}
float smKeep(float size, float px) { return 1.0 - smoothstep(0.4, 1.2, px / size); }
`;

// Each look multiplies the colour `c` at the world position `w`.
export const LOOKS = {
  // worn patches, then stone grains close up
  asphalt: `
    c *= mix(0.84, 1.16, smNoise(w.xz * 0.22) * 0.6 + smNoise(w.xz * 1.1) * 0.4);
    vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * w.xz; // turned, so the noise grid never lines up with the street
    c *= 1.0 + 0.5 * smKeep(0.06, px) * (smNoise(q * 34.0) - 0.5) + 0.6 * smKeep(0.03, px) * smoothstep(0.7, 0.9, smNoise(q * 71.0));`,
  // 0.6 x 0.3 m pavers in running bond, each its own tone, dark joints
  paving_stones: `
    vec2 p = w.xz / vec2(0.6, 0.3);
    p.x += 0.5 * mod(floor(p.y), 2.0);
    vec2 e = (0.5 - abs(fract(p) - 0.5)) * vec2(0.6, 0.3);
    float joint = 1.0 - smoothstep(0.008, 0.008 + max(px, 0.006), min(e.x, e.y));
    c *= mix(1.0, mix(0.86, 1.12, smHash(floor(p))), smKeep(0.45, px)) * (1.0 - 0.45 * joint * smKeep(0.15, px));
    c *= mix(0.93, 1.07, smNoise(w.xz * 0.35));`,
  // cloudy pours and 3 m panels
  concrete: `
    c *= mix(0.88, 1.1, smNoise((w.xz + w.y) * 0.5) * 0.6 + smNoise((w.xz + w.y) * 2.3) * 0.4);
    vec2 e = abs(fract(w.xz / 3.0) - 0.5) * 3.0;
    c *= 1.0 - 0.3 * smoothstep(1.485 - px, 1.5, max(e.x, e.y)) * smKeep(0.15, px);`,
  // broad tones, tufts close up
  grass: `
    c *= mix(vec3(0.8, 0.86, 0.8), vec3(1.2, 1.14, 1.0), smNoise(w.xz * 0.18) * 0.55 + smNoise(w.xz * 0.9) * 0.45);
    c *= 1.0 + 0.55 * smKeep(0.07, px) * (smNoise(w.xz * vec2(16.0, 9.0)) - 0.5);`,
};

// Give a standard material the look of a code. A code without a look
// keeps its plain colour.
export function sharedMaterial(material, code) {
  if (!ON || !Object.hasOwn(LOOKS, code)) return material;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 vSmWorld;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vSmWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = HELPERS + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>\n  { vec3 c = diffuseColor.rgb, w = vSmWorld;
    float px = length(fwidth(w)) * 0.7;
    ${LOOKS[code]}\n  diffuseColor.rgb = c; }`);
  };
  material.customProgramCacheKey = () => `sm-${code}`;
  return material;
}
