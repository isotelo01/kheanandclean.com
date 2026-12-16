// Fewer, bigger pieces for the graphics chip.
//
// A truck is built out of hundreds of little parts (every lug nut, bolt and ladder rung is its own piece), and the chip has to be
// told about each one, every frame, twice (once for the picture, once for the shadows). A race had over 5,000 of those a frame.
// This joins the parts that never move against each other into a few big pieces, per group and per look, so the picture is the
// same but there is far less to send.
//
// It is safe by itself: nothing in the game has to say which parts move. Every part keeps its place in the truck (so everything
// that looks a part up or moves it still works) and is only switched off from being drawn while its joined copy is drawn instead.
// Each frame the parts are checked; the moment one moves, hides, or changes its material or shape, its joined piece is taken apart,
// that part is drawn on its own from then on, and the rest are joined again a moment later. New trucks need nothing special.
//
// Use: call bakeFrame(scene) once a frame, just before drawing that scene.
import * as THREE from "three";

const HIDE = 7;                                   // a layer no camera looks at: parts on it stay in the truck but aren't drawn
const SETTLE = 12;                                // frames a group is watched before its parts are joined (anything that moves is left out)
const scenes = new WeakMap();                     // scene -> { frame, roots, bakers }
const live = new WeakSet();                       // parts that have moved at least once: never joined
const lookMats = new Map();                       // "plain material look" -> the one shared material that draws all colors of it
const stockRender = THREE.Object3D.prototype.onBeforeRender, stockCompile = THREE.Material.prototype.onBeforeCompile;
export const bakeStats = { joined: 0, parts: 0, pending: 0, taken: 0, bytes: 0 };   // for testing: joined pieces being drawn, parts inside them, groups waiting, pieces taken apart so far, memory used

// Plain painted materials that differ only in color can all be drawn as one, with the color stored on the part instead.
// Anything fancier (a picture on it, see-through, custom) keeps its own material.
function lookKey(m) {
  if (m.type !== 'MeshStandardMaterial' || m.map || m.normalMap || m.bumpMap || m.alphaMap || m.emissiveMap || m.roughnessMap || m.metalnessMap || m.aoMap || m.lightMap || m.envMap || m.displacementMap) return null;
  if (m.transparent || m.opacity !== 1 || m.alphaTest || m.vertexColors || m.wireframe || !m.depthTest || !m.depthWrite || !m.colorWrite || m.polygonOffset || m.blending !== THREE.NormalBlending) return null;
  if (m.onBeforeCompile !== stockCompile) return null;
  for (const k in m.userData) return null;        // a material the game keeps notes on (muddy tires...) is one it changes: leave it alone
  return [m.roughness, m.metalness, m.side, m.flatShading ? 1 : 0, m.emissive.getHex(), m.emissiveIntensity, m.envMapIntensity, m.fog ? 1 : 0, m.toneMapped ? 1 : 0, m.shadowSide ?? -1, m.dithering ? 1 : 0].join('|');
}
function lookMat(key, m) {
  let u = lookMats.get(key);
  if (!u) { u = m.clone(); u.color.set('#ffffff'); u.vertexColors = true; u.name = 'baked'; u.userData = { baked: true }; lookMats.set(key, u); }
  return u;
}
// can this part be joined with others at all?
function plainPart(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.userData.baked || live.has(o)) return false;
  if (!o.visible || o.layers.mask !== 1 || o.renderOrder !== 0 || o.customDepthMaterial || o.customDistanceMaterial || o.onBeforeRender !== stockRender) return false;
  const m = o.material, g = o.geometry;
  if (!m || Array.isArray(m) || m.isShaderMaterial || m.transparent || !m.visible || m.onBeforeCompile !== stockCompile || m.aoMap || m.lightMap || m.displacementMap) return false;
  if (!g || !g.attributes.position || !g.attributes.normal || g.attributes.tangent || g.morphAttributes.position || g.morphAttributes.normal || g.attributes.position.count < 3) return false;
  if (o.morphTargetInfluences && o.morphTargetInfluences.length) return false;
  if (!(o.scale.x && o.scale.y && o.scale.z)) return false;   // squashed flat: can't be joined cleanly
  return true;
}
const snap = (r, o) => {   // remember exactly how a part is right now
  const p = o.position, q = o.quaternion, s = o.scale;
  r.px = p.x; r.py = p.y; r.pz = p.z; r.qx = q.x; r.qy = q.y; r.qz = q.z; r.qw = q.w; r.sx = s.x; r.sy = s.y; r.sz = s.z;
  r.mat = o.material; r.geo = o.geometry; r.ver = o.geometry.attributes.position.version; r.cast = o.castShadow; r.recv = o.receiveShadow; r.auto = o.matrixAutoUpdate;
  r.mx = r.auto ? null : o.matrix.elements.slice();
};
const moved = (r, o) => {  // has anything about it changed since?
  const p = o.position, q = o.quaternion, s = o.scale;
  if (p.x !== r.px || p.y !== r.py || p.z !== r.pz || q.x !== r.qx || q.y !== r.qy || q.z !== r.qz || q.w !== r.qw || s.x !== r.sx || s.y !== r.sy || s.z !== r.sz) return true;
  if (o.parent !== r.bucket.parent || !o.visible || o.material !== r.mat || o.geometry !== r.geo || o.castShadow !== r.cast || o.receiveShadow !== r.recv || o.matrixAutoUpdate !== r.auto) return true;
  if (r.geo.attributes.position.version !== r.ver) return true;
  if (r.mx) { const e = o.matrix.elements; for (let k = 0; k < 16; k++) if (e[k] !== r.mx[k]) return true; }
  return false;
};
const matSnap = m => [m.color.r, m.color.g, m.color.b, m.roughness, m.metalness, m.emissive.r, m.emissive.g, m.emissive.b, m.emissiveIntensity, m.opacity, m.transparent ? 1 : 0, m.visible ? 1 : 0, m.side, m.version, m.map ? 1 : 0, m.flatShading ? 1 : 0];
const matMoved = (a, m) => { const b = matSnap(m); for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return true; return false; };
const countKids = o => { let n = 1; for (const c of o.children) if (!c.userData.baked) n += countKids(c); return n; };   // how many things are in it (not counting the joined pieces made here)

const _nm = new THREE.Matrix3();
// join a bucket's parts into one piece of geometry, each part's place in its group cooked into the points
function join(bucket) {
  const parts = bucket.parts, look = bucket.look, uv = bucket.uv, col = bucket.col;
  let nv = 0, ni = 0;
  for (const r of parts) { const g = r.m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = uv ? new Float32Array(nv * 2) : null, C = look ? new Float32Array(nv * 3) : col ? new Float32Array(nv * col) : null;
  const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v0 = 0, i0 = 0;
  for (const r of parts) {
    const o = r.m, g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, n = pa.count;
    if (o.matrixAutoUpdate) o.updateMatrix();
    const e = o.matrix.elements, f = _nm.getNormalMatrix(o.matrix).elements, flip = o.matrix.determinant() < 0;
    for (let i = 0, a = v0 * 3; i < n; i++, a += 3) {
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      P[a] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[a + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = na.getX(i), ny = na.getY(i), nz = na.getZ(i);
      const X = f[0] * nx + f[3] * ny + f[6] * nz, Y = f[1] * nx + f[4] * ny + f[7] * nz, Z = f[2] * nx + f[5] * ny + f[8] * nz, L = Math.hypot(X, Y, Z) || 1;
      N[a] = X / L; N[a + 1] = Y / L; N[a + 2] = Z / L;
    }
    if (U) { const ua = g.attributes.uv; for (let i = 0, a = v0 * 2; i < n; i++, a += 2) { U[a] = ua.getX(i); U[a + 1] = ua.getY(i); } }
    if (look) { const c = o.material.color; for (let i = 0, a = v0 * 3; i < n; i++, a += 3) { C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b; } }
    else if (C) { const ca = g.attributes.color; for (let i = 0, a = v0 * col; i < n; i++, a += col) { C[a] = ca.getX(i); C[a + 1] = ca.getY(i); C[a + 2] = ca.getZ(i); if (col === 4) C[a + 3] = ca.getW(i); } }
    const ix = g.index, m = ix ? ix.count : n;
    for (let k = 0; k + 2 < m; k += 3) {   // a mirrored part's triangles are wound the other way round: turn them back so they still face out
      const a = ix ? ix.getX(k) : k, b = ix ? ix.getX(k + 1) : k + 1, c = ix ? ix.getX(k + 2) : k + 2;
      I[i0 + k] = v0 + a; I[i0 + k + 1] = v0 + (flip ? c : b); I[i0 + k + 2] = v0 + (flip ? b : c);
    }
    v0 += n; i0 += m - m % 3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (U) geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  if (C) geo.setAttribute('color', new THREE.BufferAttribute(C, look ? 3 : col));
  geo.setIndex(new THREE.BufferAttribute(i0 === I.length ? I : I.subarray(0, i0), 1));
  geo.userData.bytes = P.byteLength + N.byteLength + (U ? U.byteLength : 0) + (C ? C.byteLength : 0) + I.byteLength;
  const mesh = new THREE.Mesh(geo, bucket.mat);
  mesh.castShadow = bucket.cast; mesh.receiveShadow = bucket.recv; mesh.matrixAutoUpdate = false; mesh.userData.baked = true; mesh.name = 'baked';
  return mesh;
}

class Baker {
  constructor(root, S) { this.root = root; this.S = S; this.buckets = new Map(); this.parts = []; this.mats = new Map(); this.tracked = new WeakSet(); this.count = -1; this.id = ++S.ids; }
  // find the parts worth joining: plain parts under the same group, with the same look, that cast and take shadows the same way
  scan() {
    this.root.traverse(o => {
      if (o === this.root || !plainPart(o) || !o.parent || this.tracked.has(o)) return;
      const m = o.material, g = o.geometry, lk = lookKey(m);
      const uv = !lk && !!(m.map || m.normalMap || m.bumpMap || m.alphaMap || m.emissiveMap || m.roughnessMap || m.metalnessMap);
      if (uv && !g.attributes.uv) return;
      const col = !lk && m.vertexColors ? (g.attributes.color ? g.attributes.color.itemSize : -1) : 0; if (col < 0) return;
      const key = o.parent.uuid + '/' + (lk ? 'L' + lk : 'I' + m.uuid) + '/' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + (uv ? 'u' : '') + col;
      let b = this.buckets.get(key);
      if (!b) { b = { key, parent: o.parent, look: !!lk, mat: lk ? lookMat(lk, m) : m, cast: o.castShadow, recv: o.receiveShadow, uv, col, parts: [], mesh: null, readyAt: this.S.frame + SETTLE }; this.buckets.set(key, b); }
      else if (b.mesh) this.apart(b);                 // a new part for a group that's already joined: take it apart and join again with the new part in
      const r = { m: o, bucket: b, gone: false }; snap(r, o); b.parts.push(r); this.parts.push(r); this.tracked.add(o);
      if (lk && !this.mats.has(m)) this.mats.set(m, matSnap(m));
    });
    this.count = countKids(this.root);
  }
  // take a joined piece apart: its parts are drawn one by one again until they're re-joined
  apart(b) {
    if (b.mesh) { if (b.mesh.parent) b.mesh.parent.remove(b.mesh); bakeStats.bytes -= b.mesh.geometry.userData.bytes; b.mesh.geometry.dispose(); b.mesh = null; bakeStats.taken++; }
    for (const r of b.parts) r.m.layers.set(0);
    b.readyAt = this.S.frame + SETTLE;
  }
  drop(r, isLive) {                                   // stop tracking a part
    const b = r.bucket; if (b.mesh) this.apart(b);
    r.m.layers.set(0); if (isLive) live.add(r.m);
    b.parts.splice(b.parts.indexOf(r), 1); this.tracked.delete(r.m); r.gone = true;
  }
  check() {
    let gone = false;
    // a plain material the game has started changing (a color flash, fading out...) can't be shared any more: its parts go back to their own material
    for (const [m, s] of this.mats) if (matMoved(s, m)) {
      m.userData.bakeOwn = true; this.mats.delete(m);
      for (const r of this.parts) if (!r.gone && r.mat === m && r.bucket.look) { this.drop(r, false); gone = true; }
      this.count = -1;                                // look again next frame: those parts can be joined by their own material instead
    }
    for (const r of this.parts) if (!r.gone && moved(r, r.m)) { this.drop(r, true); gone = true; }
    if (gone) this.parts = this.parts.filter(r => !r.gone);
  }
  ready(list) { for (const b of this.buckets.values()) if (!b.mesh && b.parts.length > 1 && b.readyAt <= this.S.frame) list.push([this, b]); }
  merge(b) {
    // inside the joined piece the parts keep the order three.js would have drawn them in (by material, then by age),
    // so where two parts sit exactly on top of each other the same one still ends up showing
    b.parts.sort((x, y) => x.m.material.id - y.m.material.id || x.m.id - y.m.id);
    for (const r of b.parts) snap(r, r.m);
    b.mesh = join(b); b.parent.add(b.mesh); bakeStats.bytes += b.mesh.geometry.userData.bytes;
    // Where two things sit exactly on top of each other, three.js shows whichever it draws last, and it draws in the order the
    // materials were made. A piece of plain painted parts uses a new shared material, which would put it last (on top of a striped
    // post or a sticker it used to sit under). So plain pieces are drawn first instead, oldest paint first, like before.
    if (b.look) b.mesh.renderOrder = -1 + Math.min(1e6, b.parts[0].m.material.id) * 1e-7;
    for (const r of b.parts) r.m.layers.set(HIDE);
  }
  dispose() { for (const b of this.buckets.values()) this.apart(b); this.buckets.clear(); this.parts = []; this.mats.clear(); this.tracked = new WeakSet(); }
}

// Call once a frame, right before drawing the scene.
//   budget: milliseconds a frame it may spend joining parts (the rest waits for the next frames, drawn the normal way meanwhile)
//   keep(root): true for things that come back to the scene later (the trucks); anything else is cleaned up when it leaves
export function bakeFrame(scene, { budget = 5, keep = null } = {}) {
  let S = scenes.get(scene); if (!S) { S = { frame: 0, ids: 0, roots: new Set(), bakers: new WeakMap() }; scenes.set(scene, S); }
  S.frame++;
  const t0 = performance.now(), roots = new Set(), todo = [];
  for (const root of scene.children) {
    if (!root.children.length || root.isLight || root.isCamera || root.userData.noBake) continue;
    roots.add(root);
    let b = S.bakers.get(root); if (!b) { b = new Baker(root, S); S.bakers.set(root, b); }
    if (b.count < 0 || ((S.frame + b.id) % 30 === 0 && countKids(root) !== b.count)) b.scan();   // first time, and whenever something was added or taken out
    b.check(); b.ready(todo);
  }
  for (const root of S.roots) if (!roots.has(root) && !(keep && keep(root))) { const b = S.bakers.get(root); if (b) { b.dispose(); S.bakers.delete(root); } }
  S.roots = roots;
  if (todo.length) {
    todo.sort((a, b) => b[1].parts.length - a[1].parts.length);   // biggest savings first
    for (const [b, bucket] of todo) { b.merge(bucket); if (performance.now() - t0 > budget) break; }
  }
  if (S.frame % 30 === 0) {
    let joined = 0, parts = 0, pending = 0;
    for (const root of roots) for (const k of S.bakers.get(root).buckets.values()) { if (k.mesh) { joined++; parts += k.parts.length; } else if (k.parts.length > 1) pending++; }
    S.stats = { joined, parts, pending };
    if (scene.userData.bakeMain !== false) { bakeStats.joined = joined; bakeStats.parts = parts; bakeStats.pending = pending; }
  }
}
// take everything apart again (testing, or turning it off)
export function unbakeAll(scene) {
  const S = scenes.get(scene); if (!S) return;
  for (const root of scene.children) { const b = S.bakers.get(root); if (b) { b.dispose(); S.bakers.delete(root); } }
  S.roots = new Set();
}
