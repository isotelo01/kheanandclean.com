// A detailed supercar wheel (original design, no badges or names): low-profile tire with tread grooves,
// gloss-black dished rim with 5 twin spokes, center cap, lug nuts, drilled brake disc and a big caliper.
// buildWheel({ radius, width, side, caliperColor }) -> THREE.Group centered on the axle, axle along local Z.
// side = +1: the outer face points to +Z.  side = -1: the outer face points to -Z.
// Shapes are drawn in "inches" of a 13.2-inch-radius wheel and scaled so the tire matches `radius`.
import * as THREE from "three";

const geoCache = new Map(), matCache = new Map();

function mats(caliperColor) {
  if (matCache.has(caliperColor)) return matCache.get(caliperColor);
  const m = {
    rubber: new THREE.MeshStandardMaterial({ color: '#202022', roughness: .92, metalness: 0, vertexColors: true }),
    rim: new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: .26, metalness: .6, side: THREE.DoubleSide }),
    spoke: new THREE.MeshStandardMaterial({ color: '#0e0e10', roughness: .22, metalness: .6 }),
    lip: new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: .18, metalness: .75, side: THREE.DoubleSide }),
    lug: new THREE.MeshStandardMaterial({ color: '#8c9096', roughness: .25, metalness: .9 }),
    disc: new THREE.MeshStandardMaterial({ color: '#a9adb2', roughness: .32, metalness: .8 }),
    shield: new THREE.MeshStandardMaterial({ color: '#1b1c1e', roughness: .8, metalness: .2 }),
    hat: new THREE.MeshStandardMaterial({ color: '#45484d', roughness: .45, metalness: .7 }),
    caliper: new THREE.MeshStandardMaterial({ color: caliperColor, roughness: .3, metalness: .15 }),
    cap: new THREE.MeshStandardMaterial({ color: caliperColor, roughness: .3, metalness: .2 }),
  };
  matCache.set(caliperColor, m);
  return m;
}

// lathe from [r, z] points (z = axle direction), turned so the axle runs along Z
function lathe(pts, segs) {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), segs);
  g.rotateX(Math.PI / 2);
  return g;
}

// one spoke: a tapered, crowned bar swept from the hub (t=0) out to the lip (t=1)
function spokeGeo(path, N) {
  // path(t) -> { p: Vector3 (center of the top face), w, d }
  const sec = [[-.5, -1], [-.5, -.3], [-.44, -.08], [-.3, 0], [.3, 0], [.44, -.08], [.5, -.3], [.5, -1]];
  const S = sec.length, pos = [], idx = [];
  const T = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = path(t), b = path(Math.min(1, t + .01)), c = path(Math.max(0, t - .01));
    T.subVectors(b.p, c.p).normalize();
    side.set(-a.p.y, a.p.x, 0).normalize();           // around-the-wheel direction
    up.crossVectors(T, side).normalize(); if (up.z < 0) up.negate();
    side.crossVectors(up, T).normalize();
    for (const [sx, sy] of sec) pos.push(
      a.p.x + side.x * sx * a.w + up.x * sy * a.d,
      a.p.y + side.y * sx * a.w + up.y * sy * a.d,
      a.p.z + side.z * sx * a.w + up.z * sy * a.d);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S - 1; j++) {
    const a = i * S + j, b = a + S;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  // end caps
  for (const i of [0, N]) {
    const base = i * S;
    for (let j = 1; j < S - 1; j++) i ? idx.push(base, base + j, base + j + 1) : idx.push(base, base + j + 1, base + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function buildGeos(hIn) {
  const G = {};
  // ---- tire: real low-profile cross-section, traced from the inner bead over the tread to the outer bead
  const R = 13.2, zs = hIn;                    // outer radius, half the section width
  const half = [                               // inner side (z < 0), bead to tread edge
    [9.75, -(zs - .55)], [10.05, -(zs - .3)], [10.35, -(zs - .12)], [10.6, -(zs - .1)], [10.75, -(zs - .02)],
    [11.3, -zs], [11.9, -(zs - .03)], [12.4, -(zs - .14)], [12.8, -(zs - .36)], [13.05, -(zs - .68)],
    [13.17, -(zs - 1.05)], [13.2, -(zs - 1.45)],
  ];
  const tread = [];
  const grooves = [-.5, -.17, .17, .5].map(f => f * (zs - 1.45));
  for (const gz of grooves) {
    tread.push([R, gz - .32, 1], [R - .12, gz - .2, .2], [R - .16, gz, .1], [R - .12, gz + .2, .2], [R, gz + .32, 1]);
  }
  const profile = [];
  half.forEach(p => profile.push([p[0], p[1], .9]));
  tread.forEach(p => profile.push(p));
  half.slice().reverse().forEach(p => profile.push([p[0], -p[1], .9]));
  profile[0][2] = profile[profile.length - 1][2] = .6;
  // vertex shade: tread 1, sidewall .9, groove bottoms dark
  const segs = 52;
  G.tire = lathe(profile.map(p => [p[0], p[1]]), segs);
  const col = [], P = profile.length;
  for (let i = 0; i <= segs; i++) for (let j = 0; j < P; j++) { const v = profile[j][2]; col.push(v, v, v); }
  G.tire.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));

  // ---- rim: barrel and lip (one lathe). zF = plane of the outer lip.
  const zF = zs - .55;
  G.zF = zF;
  G.rim = lathe([
    [9.35, -(zs - .7)], [9.35, -(zs - 1.1)], [9.0, -(zs - 1.6)], [9.0, zF - 2.2], [9.25, zF - 1.6],
    [9.25, zF - .75], [9.15, zF - .45], [9.2, zF - .3], [9.5, zF - .12],
  ], 60);
  G.lip = lathe([[9.5, zF - .12], [9.85, zF - .02], [10.12, zF - .06], [10.28, zF - .22], [10.32, zF - .5], [10.1, zF - .75]], 60);
  // inner ring that the spoke ends land on
  G.ring = lathe([[8.4, zF - .9], [8.5, zF - .45], [8.9, zF - .38], [9.2, zF - .4]], 60);

  // ---- spokes: 5 twin pairs, dished toward the hub
  const rH = 3.0, rL = 9.05, dish = 2.0;
  const zTop = r => zF - .38 - dish * Math.pow(Math.min(1, Math.max(0, 1 - (r - rH) / (rL - rH))), 1.6);
  G.zHub = zTop(rH);
  G.spokes = [];
  for (const s of [-1, 1]) {
    G.spokes.push(spokeGeo(t => {
      const r = rH - .3 + (rL - rH + .45) * t;
      const gap = .45 + 1.25 * Math.pow(t, 1.2);           // half gap between the twins, in inches
      const a = s * gap / r + s * .04 * Math.sin(t * Math.PI); // slight outward bow
      const w = 1.4 - .28 * Math.sin(t * Math.PI * .85) + .4 * Math.pow(t, 5);
      const d = 1.0 - .3 * t;
      const rr = Math.max(r, rH);
      return { p: new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, zTop(rr)), w, d };
    }, 18));
  }

  // ---- hub: domed center with a recess for the cap
  const zh = G.zHub;
  G.hub = lathe([[0.01, zh - 1.0], [3.5, zh - 1.0], [3.5, zh - .6], [3.35, zh - .12], [3.0, zh + .1],
    [2.3, zh + .18], [1.55, zh + .1], [1.3, zh - .02], [1.25, zh - .15]], 40);
  G.cap = lathe([[1.22, zh - .25], [1.2, zh - .05], [.85, zh - .02], [.8, zh + .06], [0.01, zh + .08]], 32);
  G.lug = new THREE.CylinderGeometry(.34, .38, .55, 6); G.lug.rotateX(Math.PI / 2);
  G.lugTip = new THREE.SphereGeometry(.22, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2); G.lugTip.rotateX(Math.PI / 2);

  // ---- brake disc: drilled ring, set behind the spokes
  const circ = (path, r, n, cw) => { for (let i = 0; i < n; i++) { const a = (cw ? -1 : 1) * i * Math.PI * 2 / n; path[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } };
  const disc = new THREE.Shape(); circ(disc, 7.4, 64, false);
  const hole = new THREE.Path(); circ(hole, 3.9, 32, true); disc.holes.push(hole);
  const nH = 24;
  for (let k = 0; k < nH; k++) for (let row = 0; row < 3; row++) {
    const r = 4.95 + row * .78, a = (k + row * .33) * Math.PI * 2 / nH;
    const h = new THREE.Path(); const cx = Math.cos(a) * r, cy = Math.sin(a) * r; for (let i = 0; i < 6; i++) { const b = -i * Math.PI / 3; h[i ? 'lineTo' : 'moveTo'](cx + Math.cos(b) * .17, cy + Math.sin(b) * .17); } disc.holes.push(h);
  }
  const discT = 1.1;
  G.disc = new THREE.ExtrudeGeometry(disc, { depth: discT, bevelEnabled: false, curveSegments: 32 });
  G.disc.translate(0, 0, -discT / 2);
  G.zDisc = zh - 1.75;
  G.shield = new THREE.CircleGeometry(8.95, 40); G.shield.translate(0, 0, G.zDisc - 1.9);
  G.hat = lathe([[3.2, G.zDisc - .5], [4.0, G.zDisc - .5], [4.0, G.zDisc + .4], [3.5, zh - .9], [0.01, zh - .9]], 32);

  // ---- caliper: a fat curved block that wraps the outer edge of the disc
  const a0 = -.5, a1 = .5, r0 = 5.3, r1 = 8.45;
  const cs = new THREE.Shape();
  cs.absarc(0, 0, r1, a0, a1, false);
  cs.lineTo(Math.cos(a1) * r0, Math.sin(a1) * r0);
  cs.absarc(0, 0, r0, a1, a0, true);
  cs.closePath();
  const cDepth = 2.4;
  G.caliper = new THREE.ExtrudeGeometry(cs, { depth: cDepth, bevelEnabled: true, bevelThickness: .3, bevelSize: .3, bevelSegments: 2, curveSegments: 10 });
  G.caliper.translate(0, 0, -cDepth / 2);
  // raised pad on the outer face (bridge) and two bolt heads
  const ps = new THREE.Shape();
  ps.absarc(0, 0, r1 - .7, a0 + .12, a1 - .12, false);
  ps.absarc(0, 0, r0 + .7, a1 - .12, a0 + .12, true);
  ps.closePath();
  G.calPad = new THREE.ExtrudeGeometry(ps, { depth: .25, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 1, curveSegments: 8 });
  G.bolt = new THREE.CylinderGeometry(.28, .28, .3, 8); G.bolt.rotateX(Math.PI / 2);
  G.cal = { cDepth };
  return G;
}

export function buildWheel({ radius = 13.2 / 40, width = 10.5 / 40, side = 1, caliperColor = '#ff6fb5' } = {}) {
  const k = radius / 13.2;                     // world units per "inch" of this wheel
  const hIn = Math.round(width / 2 / k * 100) / 100;
  const key = hIn;
  if (!geoCache.has(key)) geoCache.set(key, buildGeos(hIn));
  const G = geoCache.get(key), M = mats(caliperColor);

  const root = new THREE.Group();
  const w = new THREE.Group(); w.scale.set(k, k, k * (side < 0 ? -1 : 1)); root.add(w);
  const add = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; w.add(m); return m;
  };

  add(G.tire, M.rubber);
  add(G.rim, M.rim);
  add(G.lip, M.lip);
  add(G.ring, M.rim);
  for (let j = 0; j < 5; j++) {
    const a = Math.PI / 2 + j * Math.PI * 2 / 5;
    for (const sg of G.spokes) add(sg, M.spoke).rotation.z = a;
  }
  add(G.hub, M.spoke);
  add(G.cap, M.cap);
  for (let j = 0; j < 5; j++) {               // lug nuts sit between the spoke pairs
    const a = Math.PI / 2 + (j + .5) * Math.PI * 2 / 5, r = 2.3;
    add(G.lug, M.lug, Math.cos(a) * r, Math.sin(a) * r, G.zHub + .1);
    add(G.lugTip, M.lug, Math.cos(a) * r, Math.sin(a) * r, G.zHub + .35);
  }
  add(G.disc, M.disc, 0, 0, G.zDisc);
  add(G.hat, M.hat);
  add(G.shield, M.shield);
  // caliper at about 9:30 as seen from the outside
  const cal = new THREE.Group(); cal.rotation.z = Math.PI * 165 / 180; cal.position.z = G.zDisc; w.add(cal);
  const cm = new THREE.Mesh(G.caliper, M.caliper); cm.castShadow = cm.receiveShadow = true; cal.add(cm);
  const pad = new THREE.Mesh(G.calPad, M.caliper); pad.position.z = G.cal.cDepth / 2 + .3; pad.castShadow = pad.receiveShadow = true; cal.add(pad);
  for (const ba of [-.34, .34]) {
    const b = new THREE.Mesh(G.bolt, M.lug); b.position.set(Math.cos(ba) * 6.9, Math.sin(ba) * 6.9, G.cal.cDepth / 2 + .35);
    b.castShadow = b.receiveShadow = true; cal.add(b);
  }
  return root;
}
