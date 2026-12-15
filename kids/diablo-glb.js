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
    cache = Promise.all([loader.loadAsync(base + 'diablo-body.glb?v=36'), loader.loadAsync(base + 'diablo-wheel.glb?v=1')]);
  }
  const [body, wheel] = await cache;
  const g = new THREE.Group();

  const b = body.scene.clone(true);
  b.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material = o.material.clone();
    const m = o.material, n = m.name;
    m.side = THREE.DoubleSide;   // the body is a thin shell: show its inside when a door is open
    if (n === 'paint') { o.material = new THREE.MeshPhysicalMaterial({ name: 'paint', color, roughness: .22, metalness: .05, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide }); }   // glossy paint with a clear coat
    if (n === 'eglass') {   // engine glass: a see-through honeycomb screen over the V10, like the toy's textured back window
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      x.fillStyle = 'rgba(30,30,36,.35)'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(15,15,18,.95)'; x.lineWidth = 5;
      const R = 16, H = R * Math.sqrt(3);
      for (let row = -1; row < 6; row++) for (let col = -1; col < 6; col++) {
        const cx = col * R * 1.5, cy = row * H + (col % 2 ? H / 2 : 0); x.beginPath();
        for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; x.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); } x.closePath(); x.stroke(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
      o.material = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .4, metalness: .3, side: THREE.DoubleSide });
      // the glass has no texture coordinates of its own, so lay the honeycomb on from above
      const pa = o.geometry.attributes.position, uv = new Float32Array(pa.count * 2);
      for (let k = 0; k < pa.count; k++) { uv[k * 2] = pa.getX(k) * 9; uv[k * 2 + 1] = pa.getZ(k) * 9; }
      o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      o.castShadow = false; o.renderOrder = 2;
    }
    if (n === 'glass') { m.roughness = .05; m.metalness = .7; }
    if (n === 'led') { m.emissive.set('#ffffff'); m.emissiveIntensity = 1.2; }
    if (n === 'tail') { m.emissive.set('#ff1030'); m.emissiveIntensity = .9; }
  });
  g.add(b);

  // badge on the nose: a shield with a gold rim holding Tevy's rainbow unicorn drawing
  b.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), bodyMeshes = []; b.traverse(o => { if (o.isMesh) bodyMeshes.push(o); });
  const hitAt = (from, dir) => { ray.set(from, dir.normalize()); const h = ray.intersectObjects(bodyMeshes, false)[0]; return h || null; };
  const art = new Image(); art.crossOrigin = 'anonymous';
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 300;
  const badgeTex = new THREE.CanvasTexture(cv); badgeTex.colorSpace = THREE.SRGBColorSpace;
  const shield = c => { c.beginPath(); c.moveTo(20, 18); c.quadraticCurveTo(128, -4, 236, 18); c.lineTo(230, 170); c.quadraticCurveTo(212, 250, 128, 292); c.quadraticCurveTo(44, 250, 26, 170); c.closePath(); };
  const drawBadge = () => {
    const c = cv.getContext('2d'); c.clearRect(0, 0, 256, 300);
    shield(c); c.fillStyle = '#000'; c.fill();
    if (art.complete && art.naturalWidth) { c.save(); shield(c); c.clip(); c.drawImage(art, 18, 26, 220, 214); c.restore(); }
    shield(c); c.lineWidth = 14; c.strokeStyle = '#e8b923'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff4c2'; c.stroke();
    badgeTex.needsUpdate = true;
  };
  art.onload = drawBadge; art.src = new URL('./tevy-shooting-star-art.jpg', import.meta.url).href; drawBadge();
  // the badge sits on the pink front frame piece, between the hood tip and the air intake below (like the toy)
  const nose = hitAt(new THREE.Vector3(X(3.6), Y(80), 0), new THREE.Vector3(0, -1, 0));
  if (nose) {
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(3.4 * IN, 4.0 * IN), new THREE.MeshStandardMaterial({ map: badgeTex, transparent: true, roughness: .25, metalness: .2 }));
    const n = nose.face.normal.clone().transformDirection(nose.object.matrixWorld);
    badge.position.copy(nose.point).addScaledVector(n, .12 * IN);
    badge.up.set(X(30) - X(3.6), 0, 0).normalize();   // top of the shield points back toward the windshield
    badge.lookAt(badge.position.clone().add(n)); g.add(badge);
  }
  // creases on the hood: two soft pink ridges in the paint (not dark panel lines), running from the windshield toward the badge
  const lineM = new THREE.MeshPhysicalMaterial({ color, roughness: .22, metalness: .05, clearcoat: 1, clearcoatRoughness: .04 });
  [1, -1].forEach(sd => {
    const pts = [];
    for (let k = 0; k <= 24; k++) { const i = 36 - k * (30 / 24), y = sd * (10 - k * (6 / 24));
      const h = hitAt(new THREE.Vector3(X(i), Y(80), y * IN), new THREE.Vector3(0, -1, 0)); if (h) pts.push(h.point.clone().add(new THREE.Vector3(0, -.22 * IN, 0))); }
    if (pts.length > 3) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .36 * IN, 10), lineM));
  });

  // doors swing out on a hinge at their front edge; openDoors(0) = shut, openDoors(1) = wide open
  const doors = [b.getObjectByName('DoorA'), b.getObjectByName('DoorB')].filter(Boolean);
  g.userData.doors = doors;
  // on each door: a mirror on a slim black stalk at the front, and a recessed handle slot at the back
  const blackM = new THREE.MeshStandardMaterial({ color: '#111', roughness: .4, metalness: .4 });
  const paintM = new THREE.MeshPhysicalMaterial({ color, roughness: .22, metalness: .05, clearcoat: 1, clearcoatRoughness: .04 });
  doors.forEach(d => {
    const out = d.name === 'DoorA' ? -1 : 1;       // which way is outward for this door
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(3 * IN, 1 * IN, 4.5 * IN), blackM); stalk.position.set(-4 * IN, 6 * IN, out * 2 * IN); d.add(stalk);
    const pod = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), paintM); pod.scale.set(3.6 * IN, 2.2 * IN, 3.2 * IN); pod.position.set(-5 * IN, 7.2 * IN, out * 5 * IN); pod.castShadow = true; d.add(pod);
    const glassM = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshStandardMaterial({ color: '#cfd8e0', metalness: .9, roughness: .05 }));
    glassM.scale.set(2.4 * IN, 1.5 * IN, 1); glassM.position.set(-8.4 * IN, 7.2 * IN, out * 5 * IN); glassM.rotation.y = -Math.PI / 2; d.add(glassM);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(7 * IN, 1.1 * IN, .6 * IN), blackM); handle.position.set(-52 * IN, 3.5 * IN, out * .1 * IN); d.add(handle);
  });
  g.userData.openDoors = t => doors.forEach(d => { d.rotation.y = (d.name === 'DoorA' ? -1 : 1) * 1.15 * t; });

  // cabin: dark floor and walls, dash, two bucket seats with a pink stripe, steering wheel on the left
  const trimM = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: .85 }), seatM = new THREE.MeshStandardMaterial({ color: '#141414', roughness: .7 });
  const stripeM = new THREE.MeshStandardMaterial({ color, roughness: .4 });
  const part = (l, h, w, i, y, z, m, rz = 0) => { const p = new THREE.Mesh(new THREE.BoxGeometry(l * IN, h * IN, w * IN), m); p.position.set(X(i), Y(y), z * IN); p.rotation.z = rz; p.castShadow = p.receiveShadow = true; g.add(p); return p; };
  part(80, 1, 56, 84, 7.5, 0, trimM);                                  // floor
  part(1, 20, 56, 44, 17, 0, trimM);                                   // front wall
  part(12, 6, 54, 52, 25, 0, new THREE.MeshStandardMaterial({ color: '#26282d', roughness: .6 }));   // dash
  part(30, 6, 7, 78, 11, 0, trimM);                                    // center console
  [1, -1].forEach(sd => {
    part(17, 4, 16, 96, 11.5, sd * 13, seatM);                          // seat cushion
    part(4, 22, 16, 106, 21, sd * 13, seatM, .3);                       // seat back, leaning back
    part(4.4, 15, 5, 105.8, 21, sd * 13, stripeM, .3);                  // pink stripe
    part(3, 6, 10, 109.5, 34, sd * 13, seatM, .3);                      // headrest
  });
  const sw = new THREE.Mesh(new THREE.TorusGeometry(7 * IN, .9 * IN, 10, 32), new THREE.MeshStandardMaterial({ color: '#111', roughness: .5 }));
  sw.position.set(X(68), Y(25), -13 * IN); sw.rotation.y = Math.PI / 2; sw.rotation.x = -.35; g.add(sw);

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
