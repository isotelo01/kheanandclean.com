// Diablo: the pink supercar built in Blender (models/diablo-body.glb + models/diablo-wheel.glb),
// with the V10 sitting in its engine bay under the clear rear glass.
// loadDiablo() resolves to a THREE.Group on the ground, front of the car toward +x.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { buildEngine } from "./supercar-engine.js?v=1";

const IN = 1 / 40;
const LEN = 178, WID = 80, FA = 42, RA = 158, WR = 14.2;
const X = i => (LEN / 2 - i) * IN, Y = h => h * IN;
const base = new URL('./models/', import.meta.url).href;
let cache = null;

export async function loadDiablo({ color = '#ff6fb5' } = {}) {
  if (!cache) {
    const loader = new GLTFLoader();
    cache = Promise.all([loader.loadAsync(base + 'diablo-body.glb?v=4'), loader.loadAsync(base + 'diablo-wheel.glb?v=1')]);
  }
  const [body, wheel] = await cache;
  const g = new THREE.Group();

  const b = body.scene.clone(true);
  b.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material = o.material.clone();
    const m = o.material, n = m.name;
    if (n === 'paint') m.color.set(color);
    if (n === 'eglass') { m.transparent = true; m.opacity = .2; m.depthWrite = false; o.castShadow = false; o.renderOrder = 2; }
    if (n === 'glass') { m.roughness = .05; m.metalness = .7; }
    if (n === 'led') { m.emissive.set('#ffffff'); m.emissiveIntensity = 1.2; }
    if (n === 'tail') { m.emissive.set('#ff1030'); m.emissiveIntensity = .9; }
  });
  g.add(b);

  // engine bay under the clear glass: dark floor and walls, so you see the engine and not the inside of the body
  const bayM = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: .85 });
  const box = (l, h, w, i, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l * IN, h * IN, w * IN), bayM); m.position.set(X(i), Y(y), z * IN); m.receiveShadow = true; g.add(m); };
  box(40, 1, 52, 143, 7.5, 0);
  [1, -1].forEach(sd => box(40, 26, 1, 143, 20, sd * 26));
  box(1, 28, 52, 123, 21, 0);
  box(1, 26, 52, 163, 20, 0);
  const engine = buildEngine({ accent: color }); engine.position.set(X(141), Y(8), 0); g.add(engine);

  // wheels: the right side as modelled, the left side mirrored so the spokes face out
  const wheels = [];
  [FA, RA].forEach(ci => [1, -1].forEach(sd => {
    const w = new THREE.Group(), m = wheel.scene.clone(true);
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.name === 'caliper') { o.material = o.material.clone(); o.material.color.set(color); } } });
    const k = WR / 13.2; m.scale.set(k, k, k * sd * (ci === RA ? 12.5 / 10.5 : 1));   // wheel model is built at a 13.2" radius
    w.add(m); w.position.set(X(ci), Y(WR), sd * (WID / 2 - (ci === RA ? 6.6 : 6.2)) * IN);
    g.add(w); wheels.push(w);
  }));
  g.userData.wheels = wheels;
  g.userData.size = { length: LEN * IN, width: WID * IN, wheelR: WR * IN, frontAxle: X(FA), rearAxle: X(RA) };
  return g;
}
