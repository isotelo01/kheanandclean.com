// Mid-mounted V10 engine for the supercar (original design, no logos).
// buildEngine({ accent }) -> THREE.Group, origin at bottom center.
// Crankshaft along local X, +X = front of car. 1 inch = 1/40 world units.
// Fits inside 30" (X) x 40" (Z) x 22" (Y), y from 0 to 22.
import * as THREE from 'three';

const IN = 1 / 40;          // inches -> world units
const CRANK_Y = 7;          // crank centerline height (in)
const BANK = Math.PI / 4;   // 45 deg each side = 90 deg V
const CYL_X = [-8.4, -4.2, 0, 4.2, 8.4]; // cylinder centers along crank
const DECK = 8.5, HEAD_TOP = 12, COVER_TOP = 14.3, HEAD_HALF = 3.3;

let carbonTex = null;
function carbonTexture() {
  if (carbonTex || typeof document === 'undefined') return carbonTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const n = 8, s = 64 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const horiz = ((i + j) % 4) < 2;
    const grd = horiz ? g.createLinearGradient(i * s, 0, i * s + s, 0)
                      : g.createLinearGradient(0, j * s, 0, j * s + s);
    grd.addColorStop(0, '#26282d'); grd.addColorStop(0.5, '#70747d'); grd.addColorStop(1, '#26282d');
    g.fillStyle = grd; g.fillRect(i * s, j * s, s, s);
  }
  carbonTex = new THREE.CanvasTexture(c);
  carbonTex.wrapS = carbonTex.wrapT = THREE.RepeatWrapping;
  carbonTex.colorSpace = THREE.SRGBColorSpace;
  return carbonTex;
}

// Bank-local (x, along-bank y, across-bank z) -> engine coords (inches).
function toWorld(s, x, yl, zl) {
  const t = s * BANK, c = Math.cos(t), sn = Math.sin(t);
  return new THREE.Vector3(x, CRANK_Y + yl * c - zl * sn, yl * sn + zl * c);
}

function extrudeX(points, length, bevel = 0) {
  const shape = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length, steps: 1, curveSegments: 4,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1,
  });
  geo.translate(0, 0, -length / 2);
  geo.rotateY(Math.PI / 2);      // extrusion axis -> X (shape x -> -Z, symmetric shapes only)
  return geo;
}

function tube(points, radius, mat, segs = 24, radial = 8, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, radial, closed), mat);
}

function heatBluedTube(points, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const segs = 28, radial = 8;
  const geo = new THREE.TubeGeometry(curve, segs, radius, radial, false);
  const cols = [], c = new THREE.Color();
  const gold = new THREE.Color('#c9a46a'), blue = new THREE.Color('#5a64b8'),
        violet = new THREE.Color('#8a6aa8'), steel = new THREE.Color('#b8bcc4');
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    if (u < 0.18) c.copy(gold).lerp(violet, u / 0.18);
    else if (u < 0.45) c.copy(violet).lerp(blue, (u - 0.18) / 0.27);
    else c.copy(blue).lerp(steel, Math.min(1, (u - 0.45) / 0.4));
    for (let r = 0; r <= radial; r++) cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  return new THREE.Mesh(geo, mat);
}

function cylX(r1, r2, len, mat, seg = 20) {
  const g = new THREE.CylinderGeometry(r1, r2, len, seg);
  g.rotateZ(-Math.PI / 2); // axis -> X, r1 at +X end
  return new THREE.Mesh(g, mat);
}

export function buildEngine({ accent = '#ff6fb5' } = {}) {
  const root = new THREE.Group();
  root.name = 'V10Engine';
  const E = new THREE.Group();     // built in inches, then scaled
  E.scale.setScalar(IN);
  root.add(E);

  const accentCol = new THREE.Color(accent);
  const M = {
    block: new THREE.MeshStandardMaterial({ color: 0x9a9ea5, metalness: 0.35, roughness: 0.55 }),
    head: new THREE.MeshStandardMaterial({ color: 0xb3b7be, metalness: 0.4, roughness: 0.45 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x3a3d44, metalness: 0.3, roughness: 0.6 }),
    black: new THREE.MeshStandardMaterial({ color: 0x151518, metalness: 0.2, roughness: 0.6 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.0, roughness: 0.85 }),
    cover: new THREE.MeshStandardMaterial({ color: accentCol, metalness: 0.35, roughness: 0.32 }),
    rib: new THREE.MeshStandardMaterial({ color: accentCol.clone().lerp(new THREE.Color(0xffffff), 0.35), metalness: 0.5, roughness: 0.22 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e5ea, metalness: 0.75, roughness: 0.22 }),
    header: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.55, roughness: 0.3 }),
    brushed: new THREE.MeshStandardMaterial({ color: 0xc4c8cf, metalness: 0.6, roughness: 0.35 }),
    carbon: new THREE.MeshStandardMaterial({ color: 0xb0b3ba, metalness: 0.25, roughness: 0.3 }),
    filter: new THREE.MeshStandardMaterial({ color: 0x33353b, metalness: 0.2, roughness: 0.8 }),
  };
  const tex = carbonTexture();
  M.carbonLid = M.carbon.clone();
  if (tex) {
    M.carbon.map = tex;
    const lidTex = tex.clone(); lidTex.repeat.set(0.3, 0.3); lidTex.needsUpdate = true;
    M.carbonLid.map = lidTex;
  } else { M.carbon.color.set(0x3a3d44); M.carbonLid.color.set(0x3a3d44); }

  const add = (mesh, x = 0, y = 0, z = 0, parent = E) => {
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };

  // ---- Block (V-shaped cross-section) and oil pan ----
  const d1 = toWorld(1, 0, DECK, HEAD_HALF), d2 = toWorld(1, 0, DECK, -HEAD_HALF);
  const blockProfile = [
    [-7, 3], [7, 3], [7, 8], [d1.z, d1.y], [d2.z, d2.y], [0, 12.2],
    [-d2.z, d2.y], [-d1.z, d1.y], [-7, 8],
  ];
  add(new THREE.Mesh(extrudeX(blockProfile, 22, 0.25), M.block));
  // cast ribs on crankcase sides
  for (const s of [-1, 1]) for (const x of [-8.4, -4.2, 0, 4.2, 8.4]) {
    add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.4, 0.5), M.block), x, 5.6, s * 7.2);
  }
  add(new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.4, 13.2), M.dark), 0, 3.0, 0); // pan flange
  add(new THREE.Mesh(extrudeX([[-6, 0.25], [6, 0.25], [6.3, 2.9], [-6.3, 2.9]], 20, 0.2), M.dark));
  // rear bell flange
  const bell = cylX(6.8, 6.8, 1.0, M.block, 28); add(bell, -11.4, 7, 0);

  // ---- Timing / front cover ----
  const h1 = toWorld(1, 0, HEAD_TOP, HEAD_HALF), h2 = toWorld(1, 0, HEAD_TOP, -HEAD_HALF);
  const frontProfile = [
    [-7, 3.2], [7, 3.2], [7, 8], [d1.z, d1.y], [h1.z, h1.y], [h2.z, h2.y], [0, 13.6],
    [-h2.z, h2.y], [-h1.z, h1.y], [-d1.z, d1.y], [-7, 8],
  ];
  add(new THREE.Mesh(extrudeX(frontProfile, 1.2, 0.2), M.dark), 11.6, 0, 0);

  // ---- Cylinder banks ----
  for (const s of [-1, 1]) {
    const bank = new THREE.Group();
    bank.position.y = CRANK_Y;
    bank.rotation.x = s * BANK;
    E.add(bank);
    // head gasket line + head
    add(new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, HEAD_HALF * 2 + 0.2), M.dark), 0, DECK + 0.15, 0, bank);
    add(new THREE.Mesh(new THREE.BoxGeometry(22, HEAD_TOP - DECK - 0.3, HEAD_HALF * 2), M.head), 0, (DECK + 0.3 + HEAD_TOP) / 2, 0, bank);
    // rear cam caps
    for (const zc of [-1.6, 1.6]) add(cylX(1.1, 1.1, 0.8, M.head, 16), -11.3, 10.8, zc, bank);
    // exhaust flange plate on outer face
    add(new THREE.Mesh(new THREE.BoxGeometry(21, 1.9, 0.45), M.head), 0, 10.2, s * (HEAD_HALF + 0.2), bank);
    // valve cover (accent)
    const cw = HEAD_HALF, ct = 2.2;
    const coverGeo = extrudeX([[-cw, HEAD_TOP], [cw, HEAD_TOP], [cw, 13.2], [ct, COVER_TOP], [-ct, COVER_TOP], [-cw, 13.2]], 21, 0.18);
    add(new THREE.Mesh(coverGeo, M.cover), 0, 0, 0, bank);
    // raised ribs: two long ribs + transverse ribs between coils + slope fins
    for (const zr of [-1.75, 1.75]) add(new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.45, 0.45), M.rib), 0, COVER_TOP + 0.35, zr, bank);
    for (const xr of [-10.1, -6.3, -2.1, 2.1, 6.3, 10.1]) {
      add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 4.0), M.rib), xr, COVER_TOP + 0.3, 0, bank);
      for (const sz of [-1, 1]) {
        const fin = add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 1.5), M.rib), xr, 13.85, sz * 2.85, bank);
        fin.rotation.x = sz * -0.785;
      }
    }
    // coil packs, 5 per head
    for (const x of CYL_X) {
      add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 2.3), M.black), x, COVER_TOP + 0.85, 0, bank);
      add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.9), M.dark), x, COVER_TOP + 1.8, -s * 0.6, bank);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 10), M.chrome), x + 0.55, COVER_TOP + 1.7, s * 0.65, bank);
    }
    // coil wiring loom along the inner side
    const loom = CYL_X.map((x) => new THREE.Vector3(x, COVER_TOP + 2.1, -s * 0.6));
    loom.unshift(new THREE.Vector3(-10.4, COVER_TOP + 0.4, -s * 1.0));
    loom.push(new THREE.Vector3(10.4, COVER_TOP + 0.4, -s * 1.0));
    add(tube(loom, 0.17, M.rubber, 40, 6), 0, 0, 0, bank);
  }

  // ---- Intake plenum, runners, throttle bodies ----
  const PL_Y0 = 16.6, PL_Y1 = 19.6, PL_W = 3.0;
  add(new THREE.Mesh(extrudeX([[-PL_W, PL_Y0], [PL_W, PL_Y0], [PL_W + 0.4, PL_Y1 - 0.8], [PL_W - 0.6, PL_Y1], [-PL_W + 0.6, PL_Y1], [-PL_W - 0.4, PL_Y1 - 0.8]], 19, 0.35), M.brushed));
  const lid = add(new THREE.Mesh(extrudeX([[-2.4, 0], [2.4, 0], [2.0, 0.5], [-2.0, 0.5]], 17.5, 0.12), M.carbonLid), 0, PL_Y1 + 0.2, 0);
  // carbon runners (curved, short)
  for (const s of [-1, 1]) for (const x of CYL_X) {
    const port = toWorld(s, x, 10.6, -s * (HEAD_HALF + 0.1));
    const pre = toWorld(s, x, 10.6, -s * (HEAD_HALF + 1.4));
    const pts = [
      new THREE.Vector3(x, PL_Y1 - 0.9, s * 2.2),
      new THREE.Vector3(x, PL_Y1 + 0.1, s * 3.9),
      pre, port,
    ];
    add(tube(pts, 0.85, M.carbon, 14, 10));
    const flange = add(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.35, 12), M.brushed), port.x, port.y, port.z);
    flange.rotation.x = -s * (Math.PI / 2 - BANK); // flange faces along runner direction
    flange.position.add(new THREE.Vector3(0, 0.1, -s * 0.1));
  }
  // throttle bodies + air filters at the front
  for (const zs of [-1.75, 1.75]) {
    add(cylX(1.35, 1.35, 2.0, M.brushed, 20), 10.6, 18.3, zs);
    add(cylX(1.55, 1.55, 0.3, M.chrome, 20), 11.7, 18.3, zs);
    const fg = new THREE.CylinderGeometry(1.7, 1.7, 2.4, 32, 1);
    const p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vz = p.getZ(i), r = Math.hypot(vx, vz);
      if (r > 1.6) { const a = Math.atan2(vz, vx), k = 1 + 0.07 * Math.cos(a * 16); p.setX(i, vx * k); p.setZ(i, vz * k); }
    }
    fg.computeVertexNormals();
    fg.rotateZ(-Math.PI / 2);
    add(new THREE.Mesh(fg, M.filter), 13.1, 18.3, zs);
    add(cylX(1.8, 1.8, 0.3, M.chrome, 24), 14.45, 18.3, zs);
  }

  // ---- Exhaust headers (5-into-1 per bank) ----
  for (const s of [-1, 1]) {
    const cz = s * 15.2, cy = 7.6;
    CYL_X.forEach((x, i) => {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      const by = cy + Math.sin(a) * 1.55, bz = cz + s * Math.cos(a) * 1.55;
      const ey = cy + Math.sin(a) * 0.75, ez = cz + s * Math.cos(a) * 0.75;
      const pts = [
        toWorld(s, x, 10.2, s * (HEAD_HALF + 0.3)),
        toWorld(s, x, 10.0, s * (HEAD_HALF + 2.2)),
        new THREE.Vector3(x - 1.0, by + 2.4, s * 14.2 + (bz - cz) * 0.6),
      ];
      if (x - 3 > -9) {
        pts.push(new THREE.Vector3(x - 3.0, by, bz));
        pts.push(new THREE.Vector3(-9.2, by, bz));
      } else {
        pts.push(new THREE.Vector3(-9.6, by + 0.3, bz));
      }
      pts.push(new THREE.Vector3(-11.4, ey, ez));
      add(heatBluedTube(pts, 0.68, M.header));
      // port flange bolts plate
      const pf = add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.35), M.brushed), 0, 0, 0);
      pf.position.copy(toWorld(s, x, 10.2, s * (HEAD_HALF + 0.55)));
      pf.rotation.x = s * BANK;
    });
    add(cylX(2.35, 1.05, 2.6, M.brushed, 20), -12.0, cy, cz);  // collector cone
    add(cylX(1.05, 1.05, 2.0, M.brushed, 16), -14.0, cy, cz);  // outlet stub
    add(cylX(1.25, 1.25, 0.4, M.chrome, 16), -14.8, cy, cz);   // outlet flange
  }

  // ---- Front accessory drive: pulleys + belt ----
  const BX = 13.6;
  const pulleys = [
    { z: 0, y: 6.6, r: 3.1 },      // crank
    { z: 0, y: 11.8, r: 1.9 },     // water pump
    { z: -7.2, y: 12.0, r: 1.4 },  // alternator
    { z: 7.4, y: 5.2, r: 1.8 },    // A/C compressor
    { z: 5.6, y: 11.2, r: 1.0 },   // idler
    { z: -6.4, y: 6.2, r: 1.1 },   // tensioner
  ];
  for (const p of pulleys) {
    add(cylX(p.r, p.r, 1.1, M.brushed, 24), BX, p.y, p.z);
    add(cylX(p.r * 0.45, p.r * 0.45, 0.4, M.chrome, 14), BX + 0.7, p.y, p.z);
    add(cylX(p.r * 0.6, p.r * 0.6, 1.4, M.dark, 14), BX - 1.1, p.y, p.z);
  }
  // alternator / compressor bodies (behind their pulleys)
  add(cylX(2.1, 2.1, 0.9, M.head, 18), 12.6, 12.0, -7.2);
  add(cylX(2.2, 2.2, 0.9, M.head, 18), 12.6, 5.2, 7.4);
  // belt: convex hull around the pulleys
  const hullPts = [];
  for (const p of pulleys) for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    hullPts.push([p.z + Math.cos(a) * (p.r + 0.2), p.y + Math.sin(a) * (p.r + 0.2)]);
  }
  hullPts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const pt of hullPts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0) lower.pop(); lower.push(pt); }
  for (let i = hullPts.length - 1; i >= 0; i--) { const pt = hullPts[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0) upper.pop(); upper.push(pt); }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  const belt = tube(hull.map(([z, y]) => new THREE.Vector3(0, y, z)), 0.22, M.rubber, 140, 4, true);
  belt.scale.x = 3.0;
  add(belt, BX, 0, 0);

  // ---- Hoses ----
  add(tube([ // thermostat neck to front-left
    new THREE.Vector3(11.2, 14.6, 0), new THREE.Vector3(12.6, 15.6, -2.2),
    new THREE.Vector3(13.6, 15.0, -5.6), new THREE.Vector3(13.9, 13.2, -10.2), new THREE.Vector3(13.6, 10.8, -12.4),
  ], 0.6, M.rubber, 24, 8));
  add(tube([ // rear coolant crossover arching over the valley
    toWorld(-1, -10.8, 10.8, 1.0).setX(-11.9), new THREE.Vector3(-12.4, 15.8, -3.0),
    new THREE.Vector3(-12.4, 15.8, 3.0), toWorld(1, -10.8, 10.8, -1.0).setX(-11.9),
  ], 0.5, M.rubber, 24, 8));
  for (const s of [-1, 1]) { // crankcase breathers from valve covers to plenum rear
    const a = toWorld(s, -9.6, COVER_TOP + 0.3, -s * 1.0);
    add(tube([a, a.clone().add(new THREE.Vector3(-0.6, 1.2, -s * 1.2)),
      new THREE.Vector3(-10.4, PL_Y1 - 0.4, s * 2.4), new THREE.Vector3(-9.8, PL_Y1 - 0.9, s * 1.2)], 0.28, M.rubber, 18, 6));
  }
  // thermostat housing
  add(cylX(1.0, 1.0, 1.0, M.head, 14), 11.0, 14.4, 0);

  // ---- Strut brace across the top (carbon), A-frame bolted to the head ends ----
  const SB_X = -12.3, SB_Y = 20.7;
  const strut = (a, b, w, h, mat) => { // box from point a to b (in the YZ plane at SB_X)
    const len = Math.hypot(b.y - a.y, b.z - a.z);
    const g = new THREE.BoxGeometry(w, h, len);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 4);
    const m = new THREE.Mesh(g, mat);
    m.position.set(SB_X, (a.y + b.y) / 2, (a.z + b.z) / 2);
    m.rotation.x = -Math.atan2(b.y - a.y, b.z - a.z);
    return add(m, m.position.x, m.position.y, m.position.z);
  };
  const BAR_HALF = 12.5;
  strut({ y: SB_Y, z: -BAR_HALF }, { y: SB_Y, z: BAR_HALF }, 1.9, 0.7, M.carbon);
  add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, 3.2), M.chrome), SB_X, SB_Y, 0);
  for (const s of [-1, 1]) {
    const foot = toWorld(s, -11, 11.4, s * 2.2);
    strut({ y: SB_Y, z: s * BAR_HALF }, { y: foot.y, z: foot.z }, 1.9, 0.7, M.carbon);
    const cap = add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.2, 1.6), M.black), SB_X, SB_Y, s * (BAR_HALF + 0.1));
    cap.rotation.x = s * -0.2;
    const plate = add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.8, 4.4), M.black), -11.6, 0, 0);
    plate.position.copy(foot).setX(-11.6);
    plate.rotation.x = s * BANK;
    for (const bz of [-1.2, 1.2]) {
      const bolt = add(cylX(0.32, 0.32, 0.4, M.chrome, 8), -12.2, 0, 0);
      bolt.position.copy(toWorld(s, -12.2, 11.4, s * 2.2 + bz)).setX(-12.2);
    }
  }

  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}
