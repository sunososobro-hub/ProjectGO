// 82-shared-props: put shared GLB models into Townplace (trial).
// Models are in metres with the origin on the ground; Townplace is a
// miniature, so everything goes through UNITS_PER_METRE. A model keeps
// its shape and vertex colours but is drawn with the game's own
// paper() material: toon steps, flat facets and planet bend included.
// All copies of one model are one InstancedMesh: one draw call.
// To swap a model, change its line in MODELS; placements stay.
// Off by default: ?props=1 turns it on. Without the flag neither the
// GLTF loader nor a model is downloaded. A model that cannot load is
// left out and the game goes on. Rollback: drop the flag, or this
// file, ../vendor/meshmoor/ and the addSharedProps() call in 40-gfx.
const LOADER = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
const UNITS_PER_METRE = 0.2;

// Stand-in: meshmoor's low-poly Taiwanese street lamp (CC0), until the
// urban-fantasy street furniture set exists.
const MODELS = {
  street_lamp: new URL('../vendor/meshmoor/street_lamp.glb', import.meta.url).href,
};

export function sharedPropsOn() {
  return typeof location !== 'undefined'
    && new URLSearchParams(location.search).get('props') === '1';
}

// places: { modelName: [{ x, y, z, turn }] }, turn in radians.
export async function addSharedProps(THREE, { scene, paper, places }) {
  if (!sharedPropsOn()) return;
  let loader;
  try {
    const { GLTFLoader } = await import(LOADER);
    loader = new GLTFLoader();
  } catch (err) {
    console.warn('[townplace] shared props skipped: no loader', err);
    return;
  }
  for (const [name, spots] of Object.entries(places)) {
    try {
      const { scene: model } = await loader.loadAsync(MODELS[name]);
      model.updateMatrixWorld(true);
      model.traverse((part) => { if (part.isMesh) scene.add(instances(THREE, part, spots, paper)); });
    } catch (err) {
      console.warn(`[townplace] shared prop "${name}" skipped`, err);
    }
  }
}

function instances(THREE, part, spots, paper) {
  const geometry = part.geometry.clone().applyMatrix4(part.matrixWorld);
  // paper() derives normals in the shader and samples no texture
  geometry.deleteAttribute('normal');
  geometry.deleteAttribute('uv');
  const material = paper(0xffffff);
  material.color.copy(part.material.color);
  material.vertexColors = !!geometry.attributes.color;
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
  mesh.name = 'shared-prop';
  const place = new THREE.Object3D();
  place.scale.setScalar(UNITS_PER_METRE);
  spots.forEach(({ x, y, z, turn = 0 }, i) => {
    place.position.set(x, y, z);
    place.rotation.y = turn;
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
  });
  mesh.computeBoundingSphere();
  mesh.raycast = () => {}; // decoration: never catches a click
  return mesh;
}
