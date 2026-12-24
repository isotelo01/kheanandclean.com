// Zay Zay: the 3D cartoon little boy (royal blue dinosaur shirt, sage-green sweatpants, bare feet), built from simple shapes.
// One file so every game shows the same Zay Zay:
//   makeZayZay(opts)  the character. Returns { group, update(dt), play("cheer" | "chop"), busy(), state }.
//                     About 3.3 units tall, feet on the ground at y = 0, facing +z. Move / turn / scale "group" freely.
//                     opts.detail "low" = lighter version for busy scenes; opts.blink false = eyes never re-shape (stays in big joined pieces).
//   zayZayFan(...)    Zay Zay as a fan at the Monster Trucks race: stands in his own spot off the track, cheers and karate chops.
//   zayZayFigure()    Zay Zay on the figure stand in Molly's Wonderland: blinks and shows off his moves.
import * as THREE from "three";

export function makeZayZay(opts = {}) {
  const LOW = opts.detail === "low", BLINK = opts.blink !== false, ANISO = opts.anisotropy || 4;
  const seg = (n) => (LOW ? Math.max(4, Math.round(n * 0.5)) : n);   // fewer slices on round parts in the lighter version

  /* ---------- Materials ---------- */
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.68, metalness: 0, ...extra });
  function gradientTexture(horizontal) {           // white fading to black, used to fade edges out softly
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = horizontal ? g.createLinearGradient(0, 0, 64, 0) : g.createLinearGradient(0, 64, 0, 0);
    grad.addColorStop(0, '#fff'); grad.addColorStop(0.12, '#fff'); grad.addColorStop(0.45, '#999'); grad.addColorStop(1, '#000');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  function browTexture() {                         // soft feathered edges for the eyebrows
    const c = document.createElement('canvas');
    c.width = 128; c.height = 32;
    const g = c.getContext('2d');
    const along = g.createLinearGradient(0, 0, 128, 0);
    along.addColorStop(0, '#000'); along.addColorStop(0.14, '#ccc'); along.addColorStop(0.5, '#fff'); along.addColorStop(0.86, '#ccc'); along.addColorStop(1, '#000');
    g.fillStyle = along; g.fillRect(0, 0, 128, 32);
    g.globalCompositeOperation = 'multiply';
    const across = g.createLinearGradient(0, 0, 0, 32);
    across.addColorStop(0, '#000'); across.addColorStop(0.32, '#fff'); across.addColorStop(0.68, '#fff'); across.addColorStop(1, '#000');
    g.fillStyle = across; g.fillRect(0, 0, 128, 32);
    return new THREE.CanvasTexture(c);
  }
  function hairTexture() {                         // short dark strands running from the crown down
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#2c1c12'; g.fillRect(0, 0, 256, 256);
    let seed = 5;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 2600; i++) {
      const x = rand() * 256, y = rand() * 256, len = 10 + rand() * 22, lean = (rand() - 0.5) * 5;
      g.strokeStyle = rand() < 0.5 ? 'rgba(18,10,6,0.7)' : 'rgba(96,66,46,0.5)';
      g.lineWidth = 1 + rand() * 1.2;
      for (const dy of [0, -256]) { g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x + lean, y + dy + len); g.stroke(); }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 3);
    tex.anisotropy = ANISO;
    return tex;
  }
  const M = {
    skin: std(0xe2a36d, { roughness: 0.6 }),
    skinBoth: std(0xe2a36d, { roughness: 0.6, side: THREE.DoubleSide }),
    skinDeep: std(0xc98755, { roughness: 0.6 }),
    hair: std(0xffffff, { map: hairTexture(), roughness: 0.75 }),
    hairFade: std(0x2c1c12, { roughness: 0.8, alphaMap: gradientTexture(false), transparent: true, opacity: 0.8, depthWrite: false }),
    brow: std(0x47301f, { roughness: 0.7, alphaMap: browTexture(), transparent: true, opacity: 0.78, depthWrite: false }),
    shirt: std(0x2a3fc7),
    shirtBody: std(0x2a3fc7, { side: THREE.DoubleSide }),
    shirtTrim: std(0x2233ab),
    pants: std(0xb6d1a5),
    pantsTrim: std(0xa3c292),
    lash: std(0x2a170d),
    eyeWhite: std(0xffffff, { roughness: 0.4 }),
    irisRim: std(0x4d2a13, { roughness: 0.4 }),
    iris: std(0x8a5024, { roughness: 0.4 }),
    irisLight: std(0xc07c34, { roughness: 0.4 }),
    pupil: std(0x1c0e07, { roughness: 0.4 }),
    shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    lidShade: new THREE.MeshBasicMaterial({ color: 0x2a170d, transparent: true, opacity: 0.16, depthWrite: false }),
    mouthLine: std(0x7a3a2e),
    lipUpper: std(0xbf715a, { roughness: 0.5 }),
    lipLower: std(0xcd8068, { roughness: 0.45 }),
    nostril: std(0x9a5c3a, { roughness: 0.6 }),
    clog: std(0x35c46a, { roughness: 0.7 }),
    clogSole: std(0xd8ffe4, { roughness: 0.8 }),
    clogHole: std(0x1a6e3a),
    dinoBody: std(0xf4561d, { roughness: 0.5 }),
    dinoSpike: std(0x22b5a8),
  };

  function add(parent, geo, material, cast = true) {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /* ---------- Painted details that hug a curved surface (face paint, shirt print) ----------
     surface(x, y, out) gives the surface depth and normal at (x, y).
     fn(u, v, out) maps a 0..1 grid onto the shape to paint. */
  function decal(parent, surface, nu, nv, fn, lift, material) {
    if (LOW) { nu = Math.max(2, Math.round(nu * 0.5)); nv = Math.max(2, Math.round(nv * 0.5)); }
    const count = (nu + 1) * (nv + 1);
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const xy = [0, 0];
    const s = { z: 0, nx: 0, ny: 0, nz: 1 };
    function fill(f) {
      let k = 0, t = 0;
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          const u = i / nu, v = j / nv;
          f(u, v, xy);
          surface(xy[0], xy[1], s);
          pos[k] = xy[0] + s.nx * lift; pos[k + 1] = xy[1] + s.ny * lift; pos[k + 2] = s.z + s.nz * lift;
          nor[k] = s.nx; nor[k + 1] = s.ny; nor[k + 2] = s.nz;
          k += 3;
          uv[t++] = u; uv[t++] = v;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.normal.needsUpdate = true;
    }
    fill(fn);
    // Build triangles, then make sure they face the front.
    const idx = [];
    let area = 0;
    const X = (i) => pos[i * 3], Y = (i) => pos[i * 3 + 1];
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        idx.push(a, b, d, a, d, c);
        area += (X(b) - X(a)) * (Y(d) - Y(a)) - (X(d) - X(a)) * (Y(b) - Y(a));
        area += (X(d) - X(a)) * (Y(c) - Y(a)) - (X(c) - X(a)) * (Y(d) - Y(a));
      }
    }
    if (area < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, material);
    m.receiveShadow = true;
    m.userData.fill = fill;
    parent.add(m);
    return m;
  }
  const ellipse = (cx, cy, rx, ry) => (u, v, o) => {
    const a = v * Math.PI * 2;
    o[0] = cx + u * rx * Math.cos(a);
    o[1] = cy + u * ry * Math.sin(a);
  };

  /* ---------- Character ---------- */
  const RIG = 1.32;                               // overall size of the figure
  const rig = new THREE.Group();
  rig.scale.setScalar(RIG);
  const zay = new THREE.Group();
  rig.add(zay);

  /* --- Torso: royal blue long-sleeve shirt --- */
  const T0 = 0.74, T1 = 1.5, TZ = 0.8;             // hem height, neck height, front-to-back squash
  function torsoR(y) {
    const t = (y - T0) / (T1 - T0);
    const d = t < 0.2 ? (0.2 - t) / 0.6 : (t - 0.2) / 0.85;
    return 0.3 * Math.sqrt(Math.max(1 - d * d, 0));        // slim build
  }
  function torsoSurface(x, y, s) {
    const R = torsoR(y);
    const dR = (torsoR(y + 0.001) - torsoR(y - 0.001)) / 0.002;
    const zz = Math.sqrt(Math.max(R * R - x * x, 1e-5));
    const nx = x, ny = -R * dR, nz = zz / TZ;
    const l = Math.hypot(nx, ny, nz);
    s.z = TZ * zz; s.nx = nx / l; s.ny = ny / l; s.nz = nz / l;
  }
  {
    const pts = [];
    const TP = LOW ? 14 : 30;
    for (let i = 0; i <= TP; i++) { const y = T0 + (T1 - T0) * i / TP; pts.push(new THREE.Vector2(torsoR(y), y)); }
    const geo = new THREE.LatheGeometry(pts, seg(44));
    geo.scale(1, 1, TZ);
    add(zay, geo, M.shirtBody);
    // hem and crew-neck collar
    const hem = new THREE.TorusGeometry(torsoR(T0) - 0.005, 0.028, seg(10), seg(44));
    hem.rotateX(Math.PI / 2); hem.scale(1, 1, TZ); hem.translate(0, T0 + 0.01, 0);
    add(zay, hem, M.shirtTrim);
    const collar = new THREE.TorusGeometry(0.184, 0.02, seg(10), seg(40));
    collar.rotateX(Math.PI / 2); collar.scale(1, 1, TZ); collar.translate(0, 1.405, 0);
    add(zay, collar, M.shirtTrim);
    // short neck that widens smoothly into the shoulders
    const np = [];
    for (let i = 0; i <= 14; i++) {
      const y = 1.33 + 0.33 * i / 14;
      np.push(new THREE.Vector2(0.155 + 0.053 * Math.pow(Math.max((1.66 - y) / 0.33, 0), 2.2), y));
    }
    np.push(new THREE.Vector2(0.158, 1.6), new THREE.Vector2(0.175, 1.66), new THREE.Vector2(0.21, 1.73));   // widens into the skull base at the back of the head
    const neckSkin = new THREE.LatheGeometry(np, seg(28));
    neckSkin.scale(1, 1, TZ);
    add(zay, neckSkin, M.skinBoth);
  }

  /* --- Dinosaur print on the shirt front (drawn here, no image files) --- */
  function dinoTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    const body = '#f4561d', shade = '#d9431a', belly = '#ffb469', spike = '#22b5a8', leaf = '#3fb15c';
    const oval = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
    const tri = (x, y, w, h, rot) => {
      g.save(); g.translate(x, y); g.rotate(rot);
      g.beginPath(); g.moveTo(-w / 2, 6); g.lineTo(0, -h); g.lineTo(w / 2, 6); g.closePath(); g.fill();
      g.restore();
    };
    // back spikes
    g.fillStyle = spike;
    tri(212, 128, 46, 40, 0.25); tri(262, 172, 46, 40, 0.7); tri(312, 214, 48, 42, 0.3);
    tri(362, 236, 46, 40, 0.7); tri(412, 282, 42, 36, 0.95); tri(452, 322, 36, 30, 1.05);
    // tail
    g.fillStyle = body;
    g.beginPath(); g.moveTo(330, 236); g.quadraticCurveTo(452, 262, 498, 376);
    g.quadraticCurveTo(420, 368, 322, 384); g.closePath(); g.fill();
    // legs and feet
    g.fillStyle = shade;
    oval(346, 404, 30, 46); oval(330, 446, 40, 16);
    g.fillStyle = body;
    oval(262, 404, 32, 48); oval(244, 448, 42, 17);
    // body, neck, head
    oval(286, 304, 110, 94);
    oval(228, 236, 72, 76);
    oval(172, 186, 90, 68, -0.08);
    // belly
    g.fillStyle = belly;
    oval(248, 330, 50, 60, 0.15);
    // little arm
    g.fillStyle = shade;
    oval(206, 296, 32, 13, 0.55);
    // open mouth with teeth
    g.fillStyle = '#7a1420';
    g.beginPath(); g.moveTo(86, 196); g.quadraticCurveTo(140, 214, 192, 202);
    g.quadraticCurveTo(150, 266, 98, 238); g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const x = 104 + i * 22;
      g.beginPath(); g.moveTo(x - 9, 199 + i * 2.5); g.lineTo(x + 9, 201 + i * 2.5); g.lineTo(x, 219 + i * 2); g.closePath(); g.fill();
    }
    // eye and nostril
    oval(182, 158, 21, 21);
    g.fillStyle = '#1c1c22'; oval(176, 160, 10, 10); oval(100, 172, 4, 4);
    g.fillStyle = '#ffffff'; oval(172, 155, 4, 4);
    // grass
    g.fillStyle = leaf;
    oval(78, 432, 13, 40, -0.55); oval(108, 424, 14, 48, 0.05); oval(140, 436, 12, 36, 0.6);
    oval(424, 446, 10, 26, -0.4); oval(446, 448, 10, 24, 0.4);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = ANISO;
    return tex;
  }
  decal(zay, torsoSurface, 28, 28,
    (u, v, o) => { o[0] = -0.028 + (u - 0.5) * 0.45; o[1] = 1.03 + (v - 0.5) * 0.45; },
    0.006, std(0xffffff, { map: dinoTexture(), transparent: true, depthWrite: false }));

  /* --- Sweatpants, legs, bare feet --- */
  {
    const hips = new THREE.SphereGeometry(1, seg(32), seg(20));
    hips.scale(0.27, 0.18, 0.21); hips.translate(0, 0.82, 0);
    add(zay, hips, M.pants);
  }
  function buildLeg(s) {
    const hip = new THREE.Group();
    hip.position.set(s * 0.135, 0.8, 0);
    zay.add(hip);
    const leg = new THREE.CapsuleGeometry(0.13, 0.44, seg(8), seg(20));
    leg.translate(0, -0.25, 0);
    add(hip, leg, M.pants);
    const cuff = new THREE.TorusGeometry(0.11, 0.04, seg(10), seg(28));
    cuff.rotateX(Math.PI / 2); cuff.translate(0, -0.58, 0);
    add(hip, cuff, M.pantsTrim);
    const ankle = new THREE.CylinderGeometry(0.072, 0.08, 0.14, seg(18));
    ankle.translate(0, -0.65, 0);
    add(hip, ankle, M.skin);
    const foot = new THREE.Group();
    foot.position.set(0, -0.7, 0);
    foot.rotation.y = s * 0.24;
    hip.add(foot);
    // green foam clogs: a round shell, a pale sole, air holes, a heel strap, and a little dinosaur on top
    const shell = new THREE.SphereGeometry(1, seg(28), seg(18));
    shell.scale(0.142, 0.115, 0.225); shell.translate(0, 0.0, 0.08);
    add(foot, shell, M.clog);
    const sole = new THREE.CylinderGeometry(1, 0.96, 0.045, seg(30));
    sole.scale(0.15, 1, 0.235); sole.translate(0, -0.062, 0.08);
    add(foot, sole, M.clogSole);
    const strap = new THREE.TorusGeometry(0.108, 0.02, seg(8), seg(24), Math.PI);
    strap.rotateX(-Math.PI / 2 - 0.25); strap.translate(0, 0.045, 0.0);
    add(foot, strap, M.clog);
    const onTop = (x, z) => 0.115 * Math.sqrt(Math.max(1 - (x / 0.142) ** 2 - ((z - 0.08) / 0.225) ** 2, 0));
    [[-0.092, 0.13], [0.092, 0.13], [-0.075, 0.2], [0.075, 0.2], [0, 0.265]].forEach(([x, z]) => {
      const hole = new THREE.SphereGeometry(0.013, seg(10), seg(8)); hole.translate(x, onTop(x, z), z);
      add(foot, hole, M.clogHole, false);
    });
    const dy = onTop(0, 0.18) + 0.018, part = (r, x, y, z, sx, sy, sz, m) => { const g = new THREE.SphereGeometry(r, seg(16), seg(12)); g.scale(sx, sy, sz); g.translate(x, y, z); add(foot, g, m); };
    part(0.038, 0.006, dy, 0.17, 1.25, 0.9, 0.9, M.dinoBody);            // body
    part(0.027, -0.04, dy + 0.024, 0.185, 1.15, 0.95, 1, M.dinoBody);     // head
    part(0.022, 0.056, dy - 0.004, 0.165, 1.7, 0.6, 0.7, M.dinoBody);     // tail
    part(0.0065, -0.05, dy + 0.034, 0.208, 1, 1, 1, M.pupil);             // eye
    for (let i = 0; i < 3; i++) { const sp = new THREE.ConeGeometry(0.013, 0.03, 4); sp.translate(-0.012 + i * 0.024, dy + 0.042 - i * 0.007, 0.168); add(foot, sp, M.dinoSpike); }
    return { hip, s };
  }
  const legs = [buildLeg(-1), buildLeg(1)];

  /* --- Arms: sleeves to the wrist, hanging relaxed at his sides --- */
  function buildArm(s) {
    const L1 = 0.33, L2 = 0.27;
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.262, 1.26, 0);
    zay.add(shoulder);
    add(shoulder, new THREE.SphereGeometry(0.1, seg(18), seg(14)), M.shirt);
    const upper = new THREE.CapsuleGeometry(0.094, L1, seg(8), seg(18));
    upper.rotateZ(Math.PI / 2); upper.translate(s * L1 / 2, 0, 0);
    add(shoulder, upper, M.shirt);
    const elbow = new THREE.Group();
    elbow.position.set(s * L1, 0, 0);
    shoulder.add(elbow);
    const fore = new THREE.CapsuleGeometry(0.088, L2, seg(8), seg(18));
    fore.rotateZ(Math.PI / 2); fore.translate(s * L2 / 2, 0, 0);
    add(elbow, fore, M.shirt);
    const cuff = new THREE.CylinderGeometry(0.097, 0.097, 0.055, seg(22));
    cuff.rotateZ(Math.PI / 2); cuff.translate(s * (L2 + 0.025), 0, 0);
    add(elbow, cuff, M.shirtTrim);
    const hand = new THREE.SphereGeometry(0.108, seg(22), seg(16));      // relaxed hand, palm toward his leg
    hand.scale(1.15, 0.78, 1); hand.translate(s * (L2 + 0.13), 0, 0);
    add(elbow, hand, M.skin);
    const thumb = new THREE.SphereGeometry(0.041, seg(12), seg(10));
    thumb.scale(1.35, 0.9, 1); thumb.translate(s * (L2 + 0.098), 0, 0.096);
    add(elbow, thumb, M.skin);
    return { shoulder, elbow, s };
  }
  const arms = [buildArm(-1), buildArm(1)];

  /* --- Head: oval, taller than wide, and not a ball: the jaw line rises from the chin up toward the ears,
     the chin stands out a little, and the back of the skull is full up high then tucks in to the neck. --- */
  const rad = (d) => d * Math.PI / 180;
  const HA = 0.7, HB = 0.9, HBL = 0.96, HBK = 0.72, HCF = 0.74, HCB = 0.84;   // half-width, height above eye level, down to the chin, down to the skull base at the back, depth front / back
  const hb = (y) => (y >= 0 ? HB : HBL);
  const HEAD_SIZE = 0.56, NECK_Y = 1.45, HEAD_Y = 1.452 + HBL * HEAD_SIZE;     // head size next to the body; chin sits at 1.452
  const bump = (y, at, wide) => Math.exp(-(((y - at) / wide) ** 2));
  const ease01 = (a, b, x) => { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };
  const jaw = (y) => ease01(0, 1, -y / HBL);                                   // 0 at eye level, 1 at the chin
  const headA = (y) => HA * (1 + 0.03 * bump(y, -0.35, 0.4) - 0.09 * jaw(y));  // half-width at height y
  const headC = (y, front) => front
    ? HCF * (1 + 0.02 * bump(y, -0.35, 0.4) - 0.025 * bump(y, -0.56, 0.1) + 0.085 * bump(y, -0.77, 0.15))   // dip under the lip, then the chin
    : HCB * (1 + 0.05 * bump(y, 0.3, 0.45) - 0.14 * ease01(0.1, 0.9, -y / HBL));                              // fuller high at the back, tucking in lower down
  const underside = (cz) => HBK + (HBL - HBK) * ease01(-0.95, -0.2, cz);       // how far down the head reaches: level along the jaw, higher round the back by the neck
  function headNormal(x, y, z, s) {             // exact normal, valid on the front of the head (used for the painted face)
    const f = z >= 0, A = headA(y), C = headC(y, f);
    const dA = (headA(y + 0.002) - headA(y - 0.002)) / 0.004;
    const dC = (headC(y + 0.002, f) - headC(y - 0.002, f)) / 0.004;
    const nx = x / (A * A), nz = z / (C * C);
    const ny = y / (hb(y) * hb(y)) - (x * x) * dA / (A * A * A) - (z * z) * dC / (C * C * C);
    const l = Math.hypot(nx, ny, nz) || 1;
    s.nx = nx / l; s.ny = ny / l; s.nz = nz / l;
  }
  function headSurface(x, y, s) {               // front of the head: depth and normal at (x, y)
    const A = headA(y), C = headC(y, true);
    const q = 1 - (x * x) / (A * A) - (y * y) / (hb(y) * hb(y));
    s.z = C * Math.sqrt(Math.max(q, 0.0004));
    headNormal(x, y, s.z, s);
  }
  function headPos(dx, dy, dz, o) {             // where the head's surface is in a given direction
    const h = Math.hypot(dx, dz), cz = h > 1e-6 ? dz / h : 1;                  // cz: 1 = front, 0 = side, -1 = back
    const ye = (dy >= 0 ? HB : HBL) * dy;
    o.x = headA(ye) * dx;
    o.y = dy >= 0 ? ye : underside(cz) * dy;
    o.z = headC(ye, dz >= 0) * dz;
  }
  const hp = [{}, {}, {}, {}, {}];
  function headPoint(dx, dy, dz, thick, s) {     // point on the head in a given direction, lifted by "thick", with its normal
    const [p, a, b, c, d] = hp;
    headPos(dx, dy, dz, p);
    if (Math.hypot(dx, dz) < 1e-4) { s.nx = 0; s.ny = dy > 0 ? 1 : -1; s.nz = 0; }
    else {
      const th = Math.acos(Math.max(-1, Math.min(1, dy))), ph = Math.atan2(dx, dz), e = 0.004;
      const at = (t, f, o) => headPos(Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f), o);
      at(th + e, ph, a); at(th - e, ph, b); at(th, ph + e, c); at(th, ph - e, d);
      const ux = a.x - b.x, uy = a.y - b.y, uz = a.z - b.z, vx = c.x - d.x, vy = c.y - d.y, vz = c.z - d.z;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      s.nx = nx / l; s.ny = ny / l; s.nz = nz / l;
    }
    s.x = p.x + s.nx * thick; s.y = p.y + s.ny * thick; s.z = p.z + s.nz * thick;
  }
  const neck = new THREE.Group();              // pivot for head tilts
  neck.position.set(0, NECK_Y, 0);
  zay.add(neck);
  const head = new THREE.Group();
  head.position.set(0, HEAD_Y - NECK_Y, 0);
  head.scale.setScalar(HEAD_SIZE);
  neck.add(head);
  {
    const skull = new THREE.SphereGeometry(1, seg(64), seg(44));
    const p = skull.attributes.position, n = skull.attributes.normal, s = {};
    for (let i = 0; i < p.count; i++) {
      headPoint(p.getX(i), p.getY(i), p.getZ(i), 0, s);
      p.setXYZ(i, s.x, s.y, s.z); n.setXYZ(i, s.nx, s.ny, s.nz);
    }
    add(head, skull, M.skin);
    for (const sd of [-1, 1]) {
      // ears: big, sticking out a little, with an outer rim, inner fold, shaded hollow, lobe and front bump
      const side = headA(-0.06) * Math.sqrt(1 - (0.06 / HBL) ** 2);          // where the side of the head is at ear height
      const ear = new THREE.Group();
      ear.position.set(sd * (side + 0.03), -0.06, -0.05);
      ear.rotation.y = -sd * 0.55;
      head.add(ear);
      const flap = new THREE.SphereGeometry(0.21, seg(22), seg(16));
      flap.scale(0.26, 1, 0.72);
      add(ear, flap, M.skin);
      const hollow = new THREE.SphereGeometry(0.15, seg(18), seg(14));
      hollow.scale(0.22, 1, 0.7); hollow.translate(sd * 0.03, -0.005, 0.012);
      add(ear, hollow, M.skinDeep, false);
      const fold = (ry, rz, from, to, r, x, cy, cz) => {                   // a rounded ridge along part of an oval, sinking in at both ends
        const pts = [];
        for (let i = 0; i <= 16; i++) {
          const al = rad(from + (to - from) * i / 16);
          const dive = 0.05 * Math.pow(Math.abs(i / 8 - 1), 4);
          pts.push(new THREE.Vector3(sd * (x - dive), cy + ry * Math.sin(al), cz - rz * Math.cos(al)));
        }
        add(ear, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg(32), r, seg(8), false), M.skin, false);
      };
      fold(0.182, 0.128, -75, 155, 0.024, 0.045, 0, 0);                    // outer rim
      fold(0.105, 0.06, -50, 110, 0.017, 0.05, 0.012, -0.012);             // inner fold
      const lobe = new THREE.SphereGeometry(0.052, seg(12), seg(10));
      lobe.scale(0.55, 1, 0.9); lobe.translate(sd * 0.04, -0.165, 0.03);
      add(ear, lobe, M.skin, false);
      const bumpF = new THREE.SphereGeometry(0.03, seg(10), seg(8));
      bumpF.scale(0.7, 1, 1); bumpF.translate(sd * 0.05, -0.02, 0.1);
      add(ear, bumpF, M.skin, false);
    }
    // nose: soft low bridge, rounded tip, rounded wings, nostrils
    const piece = (r, sx, sy, sz, x, y, sink, material) => {
      headSurface(x, y, s);
      const g = new THREE.SphereGeometry(r, seg(20), seg(14));
      g.scale(sx, sy, sz); g.translate(x, y, s.z - sink);
      add(head, g, material, false);
    };
    piece(1, 0.05, 0.085, 0.024, 0, -0.125, 0.014, M.skin);                   // short soft bridge
    piece(0.062, 1.1, 0.8, 0.95, 0, -0.19, 0.014, M.skin);                    // tip
    for (const sd of [-1, 1]) {
      piece(0.041, 1.05, 0.8, 0.85, sd * 0.056, -0.207, 0.022, M.skin);       // wings
      piece(0.0125, 1.4, 0.62, 0.5, sd * 0.03, -0.232, -0.012, M.nostril);    // nostrils
    }
  }

  /* Everything painted on the face is drawn at one size and then scaled to fit the slimmer head. */
  const FS = 0.88;
  const face = (fn) => (u, v, o) => { fn(u, v, o); o[0] *= FS; o[1] *= FS; };

  /* Eyes: open, brown, with white shine spots. Almond-shaped: wider than tall, corners come to a soft point,
     the outer corner sits a touch higher, and the lids cover the top and bottom edge of the iris.
     The blink is the upper lid coming down. */
  const EYE = { x: 0.33, y: 0.0, rx: 0.178, up: 0.118, lo: 0.084, tilt: 0.02 };
  const eyeParts = [];
  for (const s of [-1, 1]) {
    const cx = s * EYE.x;
    const tOf = (x) => Math.min(Math.max((x - cx) / EYE.rx, -1), 1);      // -1 and 1 are the two corners
    const lens = (t, lean, p) => {                                        // lid curve: 0 at the corners, 1 at its high point
      const w = Math.min(Math.max(t + lean * (1 - t * t), -1), 1);
      return Math.pow(Math.max(1 - w * w, 0), p);
    };
    const lower = (x) => { const t = tOf(x); return EYE.y + s * t * EYE.tilt - EYE.lo * lens(t, -0.14 * s, 0.85); };
    const upperOpen = (x) => { const t = tOf(x); return EYE.y + s * t * EYE.tilt + EYE.up * lens(t, 0.14 * s, 0.72); };
    const upperAt = (open) => (x) => lower(x) + (upperOpen(x) - lower(x)) * open;
    const part = (nu, nv, lift, material, shape) => {       // shape(open) gives the outline for that much "open"
      const fit = (open) => face(shape(open));
      eyeParts.push({ mesh: decal(head, headSurface, nu, nv, fit(1), lift, material), shape: fit });
    };
    const inEye = (ix, iy, r, cap = 1) => (open) => {       // a round spot, trimmed by the eyelids
      const upper = upperAt(open);
      return (u, v, o) => {
        const a = v * Math.PI * 2;
        const x = Math.min(Math.max(cx + ix + u * r * Math.cos(a), cx - EYE.rx), cx + EYE.rx);
        const lo = lower(x), hi = Math.max(upper(x), lo);
        o[0] = x;
        o[1] = Math.min(Math.max(EYE.y + iy + u * r * Math.sin(a) * (Math.sin(a) > 0 ? cap : 1), lo), hi);
      };
    };
    part(36, 8, 0.006, M.eyeWhite, (open) => {
      const upper = upperAt(open);
      return (u, v, o) => { const x = cx + (2 * u - 1) * EYE.rx; o[0] = x; o[1] = lower(x) + (upper(x) - lower(x)) * v; };
    });
    part(6, 44, 0.008, M.irisRim, inEye(0, 0.02, 0.112));
    part(6, 44, 0.010, M.iris, inEye(0, 0.02, 0.094));
    part(5, 32, 0.012, M.irisLight, inEye(0, -0.022, 0.07, 0.25));
    part(5, 32, 0.014, M.pupil, inEye(0, 0.022, 0.047));
    part(4, 24, 0.016, M.shine, inEye(0.038, 0.05, 0.031));
    part(4, 16, 0.016, M.shine, inEye(-0.034, -0.03, 0.014));
    part(36, 3, 0.017, M.lidShade, (open) => {              // soft shadow just under the upper lid
      const upper = upperAt(open);
      return (u, v, o) => { const x = cx + (2 * u - 1) * EYE.rx; o[0] = x; o[1] = Math.max(upper(x) - v * 0.034 * lens(tOf(x), 0, 0.6), lower(x)); };
    });
    part(40, 3, 0.019, M.lash, (open) => {                  // upper lash line, with a tiny flick at the outer corner
      const upper = upperAt(open);
      return (u, v, o) => {
        const t = 2 * u - 1, out = Math.max(s * t, 0) ** 3;
        const x = cx + t * EYE.rx;
        o[0] = x + s * out * 0.014;
        o[1] = upper(x) - 0.005 + out * 0.006 + v * (0.005 + 0.016 * Math.sqrt(Math.max(1 - t * t, 0)));
      };
    });
    part(36, 2, 0.004, M.skinDeep, () => (u, v, o) => {    // soft lower lid line
      const x = cx + (2 * u - 1) * EYE.rx * 0.95; o[0] = x; o[1] = lower(x) + 0.002 - v * 0.006;
    });
    part(30, 2, 0.004, M.skinDeep, () => (u, v, o) => {    // eyelid crease above the eye
      const t = 2 * u - 1, x = cx + (t * 0.8 + 0.04 * s) * EYE.rx;
      o[0] = x; o[1] = upperOpen(x) + 0.03 + 0.008 * (1 - t * t) + v * 0.007 * Math.sqrt(Math.max(1 - t * t, 0));
    });
  }
  function setEyes(open) {                      // 1 = wide open, 0 = closed
    for (const p of eyeParts) p.mesh.userData.fill(p.shape(open));
  }

  /* Eyebrows */
  for (const s of [-1, 1]) {
    decal(head, headSurface, 22, 4, face((u, v, o) => {
      const t = 2 * u - 1;
      const thick = 0.03 * (1 - 0.3 * s * t) * Math.pow(Math.max(1 - t * t, 0), 0.22);   // thins toward the outer end
      o[0] = s * 0.33 + t * 0.145;
      o[1] = 0.212 + 0.024 * (1 - t * t) - s * t * 0.01 + (2 * v - 1) * thick;
    }), 0.005, M.brow);
  }

  /* Mouth: natural closed-lip smile. Upper lip with a small dip in the middle, fuller lower lip,
     a soft line between them that turns up at the corners, and faint smile lines. */
  const MW = 0.175, MY = -0.415, SMILE = 0.028;
  const lipLine = (x) => MY + SMILE * (x / MW) ** 2 - 0.006 * Math.exp(-((x / (MW * 0.2)) ** 2));
  const lipUp = (x) => { const t = x / MW; return 0.034 * Math.pow(Math.max(1 - t * t, 0), 0.75) * (1 - 0.2 * Math.exp(-((t / 0.16) ** 2))); };
  const lipLow = (x) => { const t = x / (MW * 0.88); return 0.044 * Math.pow(Math.max(1 - t * t, 0), 0.6); };
  decal(head, headSurface, 44, 5, face((u, v, o) => { const x = (2 * u - 1) * MW; o[0] = x; o[1] = lipLine(x) + v * lipUp(x); }), 0.005, M.lipUpper);
  decal(head, headSurface, 44, 5, face((u, v, o) => { const x = (2 * u - 1) * MW * 0.88; o[0] = x; o[1] = lipLine(x) - v * lipLow(x); }), 0.005, M.lipLower);
  decal(head, headSurface, 48, 2, face((u, v, o) => {
    const t = 2 * u - 1, x = t * (MW + 0.012);
    o[0] = x;
    o[1] = lipLine(Math.min(Math.max(x, -MW), MW)) + Math.max(Math.abs(x) - MW, 0) * 0.5 + (2 * v - 1) * 0.0055 * Math.pow(Math.max(1 - t * t, 0), 0.3);
  }), 0.009, M.mouthLine);
  for (const s of [-1, 1]) {
    decal(head, headSurface, 14, 2, face((u, v, o) => {                    // smile lines at the corners
      const a = (u - 0.5) * 1.4;
      const r = 0.05 + (2 * v - 1) * 0.005 * Math.sqrt(Math.max(1 - (2 * u - 1) ** 2, 0));
      o[0] = s * (MW - 0.005 + r * Math.cos(a));
      o[1] = MY + SMILE + r * Math.sin(a);
    }), 0.004, M.skinDeep);
  }

  /* Hair: short dark crop. Short choppy bangs with a small point in the middle, square corners at the temples,
     short around the ears and neck. */
  {
    const rad = (d) => d * Math.PI / 180;
    const ease = (a, b, x) => { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };
    const tri = (x) => 2 * Math.abs(2 * (x - Math.floor(x + 0.5))) - 1;         // zig-zag between -1 and 1
    const front = (phi) => 1 - ease(50, 57, Math.abs(phi));                    // 1 across the bangs
    const crisp = (phi) => 1 - ease(63, 72, Math.abs(phi));                    // 1 where the edge is cut sharp (bangs and temples), 0 where it fades (sides, neck)
    // Hair edge as points: [direction in degrees (0 = front, 90 = side, 180 = back), degrees down from the crown]
    const LINE = [[56, 69.5], [58.5, 72], [60.5, 82], [62, 91], [65, 95], [74, 96], [79, 93], [84, 87], [88, 82], [91, 80], [94, 81.5], [97, 85],
      [101, 92], [105, 100], [110, 106], [115, 110], [125, 113], [135, 114], [180, 116]];
    function hairEdge(phi) {
      const a = Math.abs(phi);
      let edge;
      if (a <= 56) {
        edge = 70 - 0.5 * (a / 56) ** 2                                          // bangs: straight across, low on the forehead
             + 2.3 * Math.pow(Math.max(1 - a / 9, 0), 1.3);                       // a small kid's point in the middle
      } else {                                                                   // temples: straight down at a square corner, then back over the ear
        let i = 1;
        while (i < LINE.length - 1 && a > LINE[i][0]) i++;
        const [x0, y0] = LINE[i - 1], [x1, y1] = LINE[i];
        edge = y0 + (y1 - y0) * (a - x0) / (x1 - x0);
      }
      const choppy = 1.7 * tri(phi / 8.5 + 0.3) + 0.8 * tri(phi / 3.7 + 0.15);   // uneven little points along the fringe
      return edge + choppy * front(phi);
    }
    // rows: list of [how far from crown (0) to hair edge (1) or past it, thickness function]
    function shell(nu, rows, material) {
      const nv = rows.length - 1;
      const count = (nu + 1) * (nv + 1);
      const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2);
      const s = {};
      let k = 0, t = 0;
      for (let j = 0; j <= nv; j++) {
        const [f, thick] = rows[j];
        for (let i = 0; i <= nu; i++) {
          const phi = -180 + 360 * i / nu;
          const edge = hairEdge(phi);
          const th = rad(f <= 1 ? edge * f : edge + (f - 1) * 5 * (1 - crisp(phi)));
          headPoint(Math.sin(th) * Math.sin(rad(phi)), Math.cos(th), Math.sin(th) * Math.cos(rad(phi)), thick(f, phi), s);
          pos[k] = s.x; pos[k + 1] = s.y; pos[k + 2] = s.z;
          nor[k] = s.nx; nor[k + 1] = s.ny; nor[k + 2] = s.nz;
          k += 3;
          uv[t++] = i / nu; uv[t++] = j / nv;
        }
      }
      const idx = [];
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        idx.push(a, c, d, a, d, b);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setIndex(idx);
      return add(head, geo, material, false);
    }
    // the hair itself: a little fuller on top and in the bangs, cropped close at the sides and back
    const body = (f, phi) => 0.01 + 0.028 * (crisp(phi) + (1 - crisp(phi)) * (1 - ease(0.45, 1, f)));
    const hairRows = [];
    const HR = LOW ? 10 : 30;
    for (let j = 0; j <= HR; j++) hairRows.push([0.985 * j / HR, body]);
    hairRows.push([1, () => 0.002]);                                             // edge tucks down onto the skin
    shell(LOW ? 96 : 360, hairRows, M.hair);
    // soft faded edge at the sides and back of the neck
    const fadeRows = [];
    const FR = LOW ? 3 : 6;
    for (let j = 0; j <= FR; j++) fadeRows.push([0.9 + 1.1 * j / FR, () => 0.006]);
    shell(LOW ? 72 : 180, fadeRows, M.hairFade);
  }

  /* ---------- Animation ---------- */
  const smooth = (k) => { k = Math.min(Math.max(k, 0), 1); return k * k * (3 - 2 * k); };
  function track(frames, t) {                     // value at time t from a list of [time, value] points
    if (!frames) return 0;
    if (t <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i++) {
      if (t <= frames[i][0]) {
        const [ta, va] = frames[i - 1], [tb, vb] = frames[i];
        return va + (vb - va) * smooth((t - ta) / (tb - ta));
      }
    }
    return frames[frames.length - 1][1];
  }
  const REST = { lift: -1.3, swing: -0.07, forward: 0.32 };        // arms hanging at his sides (radians)

  /* Each move lists what changes over time (in seconds) from the resting pose.
     Arm tracks: lift = raise the arm, yaw = bring it round to the front, bend = elbow,
     straight = 1 takes out the resting elbow bend, forward = extra elbow bend to the front, swing = arm back. */
  const cheerArm = {
    lift:     [[0, 0], [0.2, -0.06], [0.4, 2.04], [0.9, 2.04], [1.0, 1.77], [1.12, 2.08], [1.24, 1.77], [1.36, 2.06], [1.5, 1.82], [1.9, 0]],
    bend:     [[0, 0], [0.4, 0.15], [0.9, 0.15], [1.0, 0.48], [1.12, 0.12], [1.24, 0.48], [1.36, 0.12], [1.5, 0.3], [1.9, 0]],
    yaw:      [[0, 0], [0.2, 0], [0.4, 0.38], [1.5, 0.38], [1.9, 0]],
    straight: [[0, 0], [0.2, 0], [0.4, 1], [1.5, 1], [1.9, 0]],
    swing:    [[0, 0], [0.2, 0.4], [0.4, 0], [1.9, 0]],
  };
  const MOVES = {
    cheer: {
      length: 1.9,
      air: { takeoff: 0.26, landing: 0.92, height: 0.85 },
      squash: [[0, 0], [0.2, -0.07], [0.3, 0.05], [0.56, 0.02], [0.9, 0.04], [0.99, -0.08], [1.16, 0.03], [1.32, 0]],
      spread: [[0, 0], [0.26, 0], [0.46, 0.3], [0.74, 0.3], [0.92, 0], [1.9, 0]],
      nod:    [[0, 0], [0.2, 0.08], [0.42, -0.12], [0.85, -0.06], [1.0, 0.06], [1.2, 0], [1.9, 0]],
      right: cheerArm, left: cheerArm,
    },
    chop: {                                        // wind up with his right hand, chop down in front, hold, relax
      length: 1.6,
      squash: [[0, 0], [0.48, 0], [0.6, -0.035], [0.8, 0], [1.6, 0]],
      spread: [[0, 0], [0.3, 0.14], [1.1, 0.14], [1.5, 0]],
      nod:    [[0, 0], [0.4, -0.06], [0.58, 0.1], [1.05, 0.06], [1.5, 0]],
      lean:   [[0, 0], [0.42, -0.06], [0.58, 0.12], [1.05, 0.09], [1.5, 0]],
      twist:  [[0, 0], [0.42, -0.28], [0.58, 0.22], [1.05, 0.18], [1.5, 0]],
      right: {
        yaw:      [[0, 0], [0.3, 1.3], [1.05, 1.3], [1.5, 0]],
        lift:     [[0, 0], [0.38, 2.55], [0.46, 2.6], [0.56, 1.0], [0.64, 1.12], [1.05, 1.1], [1.5, 0]],
        bend:     [[0, 0], [0.38, 0.5], [0.46, 0.55], [0.56, 0.02], [1.05, 0.05], [1.5, 0]],
        straight: [[0, 0], [0.3, 1], [1.05, 1], [1.5, 0]],
      },
      left: {                                      // other hand pulls back to his hip
        lift:    [[0, 0], [0.4, 0.22], [1.05, 0.22], [1.5, 0]],
        forward: [[0, 0], [0.4, 1.15], [1.05, 1.15], [1.5, 0]],
        swing:   [[0, 0], [0.4, 0.25], [1.05, 0.25], [1.5, 0]],
      },
    },
  };

  let now = 0, move = null, moveStart = 0;
  let nextBlink = 2.2, blinkStart = -1, eyesOpen = 1;
  const state = { y: 0, air: 0, squash: 0 };            // for the page: how high he is off the ground, 0-1 through the jump, squash amount
  const play = (name) => { if (move || !MOVES[name]) return false; move = MOVES[name]; moveStart = now; return true; };

  function update(dt) {
    now += dt;
    const t = now;

    // blink every few seconds
    if (BLINK) {
      let open = 1;
      if (blinkStart < 0 && t >= nextBlink) blinkStart = t;
      if (blinkStart >= 0) {
        const b = (t - blinkStart) / 0.17;
        if (b >= 1) { blinkStart = -1; nextBlink = t + 2.4 + Math.random() * 2.8; }
        else open = Math.pow(Math.abs(1 - 2 * b), 1.5);
      }
      if (open !== eyesOpen) { setEyes(open); eyesOpen = open; }
    }

    // the move that is playing, if any
    let mt = -1, idle = 1, y = 0;
    if (move) {
      mt = t - moveStart;
      if (mt >= move.length) { move = null; mt = -1; }
      else {
        idle = 1 - Math.min(smooth(mt / 0.12), 1 - smooth((mt - (move.length - 0.3)) / 0.3));
        if (move.air && mt > move.air.takeoff && mt < move.air.landing) {
          const p = (mt - move.air.takeoff) / (move.air.landing - move.air.takeoff);
          y = move.air.height * 4 * p * (1 - p);
        }
      }
    }
    const m = move || {};
    const squash = track(m.squash, mt);

    // calm idle: he stands still, arms swaying a touch, head steady
    const w = Math.PI * 2 / 3.2;
    zay.position.y = y / RIG;
    zay.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5);
    zay.rotation.set(track(m.lean, mt), track(m.twist, mt), 0);
    for (const a of arms) {
      const k = a.s < 0 ? m.right : m.left;       // his right arm is the one at -x
      const straight = k ? track(k.straight, mt) : 0;
      a.shoulder.rotation.x = REST.swing * (1 - straight) + (k ? track(k.swing, mt) : 0) + idle * 0.035 * Math.sin(w * t + a.s * 0.7);
      a.shoulder.rotation.y = -a.s * (k ? track(k.yaw, mt) : 0);
      a.shoulder.rotation.z = a.s * (REST.lift + (k ? track(k.lift, mt) : 0) + idle * 0.012 * Math.sin(w * t));
      a.elbow.rotation.y = -a.s * (REST.forward * (1 - straight) + (k ? track(k.forward, mt) : 0));
      a.elbow.rotation.z = a.s * (k ? track(k.bend, mt) : 0);
    }
    const spread = track(m.spread, mt);
    for (const l of legs) l.hip.rotation.z = l.s * spread;
    neck.rotation.set(track(m.nod, mt), 0, idle * 0.01 * Math.sin(w * t * 0.5));

    state.y = y; state.squash = squash; state.air = move && move.air ? y / move.air.height : 0;
  }
  update(0);

  const group = new THREE.Group();                      // the handle the games move around; the size inside stays as built
  group.add(rig);
  return { group, update, play, busy: () => !!move, state, height: 3.3 };
}

/* Zay Zay at the Monster Trucks race. He stands in his own spot outside the track (never on it), watches, and every few seconds
   jumps and cheers or does a karate chop. When there is a winner he cheers more. Built once and reused for every race.
   home: where he stands. face: the turn that looks at the track. height: how tall he is next to the trucks. */
let fan = null;
export function zayZayFan({ home, face = 0, height = 2.4 }) {
  if (!fan) {
    const z = makeZayZay({ detail: "low", blink: false });
    const g = new THREE.Group();
    g.add(z.group);
    let wait = 4;
    g.userData.zay = z;
    g.userData.rest = () => { wait = 2.5 + Math.random() * 3; };
    g.userData.update = (dt, excited) => {
      z.update(Math.min(dt, 0.1));
      if (z.busy()) return;
      wait -= dt * (excited ? 2.5 : 1);
      if (wait <= 0) { z.play(excited || Math.random() < 0.65 ? "cheer" : "chop"); wait = 4 + Math.random() * 5; }
    };
    fan = g;
  }
  fan.userData.zay.group.scale.setScalar(height / fan.userData.zay.height);
  fan.position.set(home.x, 0, home.z);
  fan.rotation.y = face;
  fan.userData.rest();
  return fan;
}

/* Zay Zay as a figure for Molly's Wonderland (the spin-around stand). He blinks and takes turns cheering and karate chopping.
   group.userData.tick(dt) has to be called every frame by the page. */
export function zayZayFigure() {
  const z = makeZayZay();
  let wait = 2.5, turn = 0;
  z.group.userData.tick = (dt) => {
    z.update(Math.min(dt, 0.1));
    if (z.busy()) return;
    wait -= dt;
    if (wait <= 0) { z.play(turn++ % 2 ? "chop" : "cheer"); wait = 3.5; }
  };
  return z.group;
}
