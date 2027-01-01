// Shader warm-up for TST (trial, ?warmup=1, default off).
// renderer.compile() in onLoaded only sees what is in the scene at that
// moment: the buildings, the OSM roads and the sky lighting arrive
// later and are compiled in the frame that first shows them. This draws
// one example of each kind of thing into a single pixel, hidden and
// off-screen things included, in small slices between frames, each time
// a large part has arrived. Only what is new is drawn.
// Uses partmoor's warmup part (../vendor/partmoor/, MIT, pinned in
// VERSION; do not edit the copy). Without the flag that file is never
// loaded. A failed load or an error only means things compile when they
// are first seen, as before.
// Rollback: drop the flag, or this file, the vendor folder and the
// warmScene() calls in engine.js and osm-road.js.
import * as THREE from 'three';

const PART = new URL('../vendor/partmoor/warmup.js?v=0.36.0', import.meta.url).href;
const ON = new URLSearchParams(location.search).get('warmup') === '1';

let part = null, last = Promise.resolve(), lit = '';

export function warmScene({ renderer, scene, camera }) {
  if (!ON) return;
  last = last.then(async () => {
    const began = performance.now();
    if (!part) {
      await import(PART);
      part = globalThis.Partmoor.createWarmup(THREE, { renderer, scene, camera });
    }
    // Sky lighting and shadows are part of every shader: start over
    // when either has changed since the last time.
    const now = `${scene.environment?.uuid}|${renderer.shadowMap.enabled}`;
    if (now !== lit) { lit = now; part.reset(); }
    const done = await part.run();
    console.log('[warmup]', JSON.stringify({ ...done, ms: Math.round(performance.now() - began) }));
  }).catch((err) => console.warn('[warmup] skipped', err));
}
