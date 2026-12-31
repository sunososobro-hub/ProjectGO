// 81-warmup: build every shader before the first frame (trial).
// Uses partmoor's warmup part (../vendor/partmoor/, MIT, pinned in
// VERSION; do not edit the copy). It draws one example of each kind
// of thing in small slices, hidden things included, so the first real
// frame does not stop to compile.
// Off by default: ?warmup=1 turns it on. Without the flag the start
// callback runs at once and the vendored file is never loaded.
// The game always starts: a failed load, an error or MAX_WAIT_MS only
// means the first frame compiles as before.
// Rollback: drop the flag, or this file, the vendor folder and the
// warmThenStart() call in 40-gfx.
const PART = '../vendor/partmoor/warmup.js?v=0.36.0';
const MAX_WAIT_MS = 6000;

export function warmupOn() {
  return typeof location !== 'undefined'
    && new URLSearchParams(location.search).get('warmup') === '1';
}

// offscreen: true when the game draws the scene into a render target
// (depth of field on). Shaders built for the screen do not fit a
// render target, but its size does not matter: 1x1 keeps it cheap.
export async function warmThenStart(THREE, { renderer, scene, camera, offscreen }, start) {
  if (!warmupOn()) { start(); return; }
  const began = performance.now();
  const target = offscreen ? new THREE.WebGLRenderTarget(1, 1) : null;
  const draw = () => {
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
  };
  let timer;
  try {
    const run = import(PART)
      .then(() => globalThis.Partmoor.createWarmup(THREE, { renderer, scene, camera, draw }).run())
      .finally(() => { if (target) target.dispose(); });
    const result = await Promise.race([
      run, new Promise((ok) => { timer = setTimeout(ok, MAX_WAIT_MS, null); }),
    ]);
    console.info('[townplace] warmup', result || 'timed out', Math.round(performance.now() - began) + 'ms');
  } catch (err) {
    console.warn('[townplace] warmup skipped', err);
  } finally {
    clearTimeout(timer);
  }
  start();
}
