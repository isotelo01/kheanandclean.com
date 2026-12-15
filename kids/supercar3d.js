// Diablo: an original low, wide pink supercar (its own design, no badges or names), built from scratch.
// Measured in inches (i = back from the nose, h = up from the ground), then scaled down. Front of the car points to +x.
// The body is one smooth skin: cross-sections every inch along the car, joined into a single curved surface.
import * as THREE from "three";
import { buildWheel } from "./supercar-wheel.js?v=1";
import { buildEngine } from "./supercar-engine.js?v=1";

const IN = 1 / 40;                      // world units per inch
const LEN = 178, WID = 77, WB = 103;    // length, width, wheelbase
const FA = 40, RA = FA + WB;            // front and rear axle (inches back from the nose)
const WR = 13.2, AR = 15.2;             // wheel radius, wheel-arch radius

// smooth curve through key points [i, value]: monotone cubic, so it never bulges past the keys
function keys(k) {
  const n = k.length, d = [], m = [];
  for (let j = 0; j < n - 1; j++) d.push((k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]));
  m.push(d[0]); for (let j = 1; j < n - 1; j++) m.push(d[j - 1] * d[j] <= 0 ? 0 : (d[j - 1] + d[j]) / 2); m.push(d[n - 2]);
  for (let j = 0; j < n - 1; j++) { if (!d[j]) { m[j] = m[j + 1] = 0; continue; } const a = m[j] / d[j], b = m[j + 1] / d[j], h = a * a + b * b; if (h > 9) { const t = 3 / Math.sqrt(h); m[j] = t * a * d[j]; m[j + 1] = t * b * d[j]; } }
  return i => {
    if (i <= k[0][0]) return k[0][1]; if (i >= k[n - 1][0]) return k[n - 1][1];
    let j = 0; while (i > k[j + 1][0]) j++;
    const hh = k[j + 1][0] - k[j][0], t = (i - k[j][0]) / hh, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * k[j][1] + (t3 - 2 * t2 + t) * hh * m[j] + (-2 * t3 + 3 * t2) * k[j + 1][1] + (t3 - t2) * hh * m[j + 1];
  };
}
const ramp = (i, a, b) => { const t = Math.min(1, Math.max(0, (i - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- the shape of the car, as lines along its length
const shoulder = keys([[0, 16.5], [10, 21.5], [28, 28.6], [40, 30.6], [52, 30.3], [80, 29.6], [110, 30.6], [130, 33], [145, 34.4], [165, 34.2], [178, 33]]);
const halfW = keys([[0, 35], [16, 37.6], [40, 38.2], [70, 36.6], [100, 36.9], [132, 38.7], [156, 38.5], [178, 37]]);
const roof = keys([[56, 29.4], [66, 33.4], [80, 39.6], [94, 44.4], [106, 45], [118, 44], [134, 40.5], [152, 37], [166, 35.6], [178, 34.6]]);
const floorBase = keys([[0, 10], [6, 5.5], [160, 6], [172, 10], [178, 13]]);
const cabinK = i => ramp(i, 52, 62) * (1 - ramp(i, 160, 172));
function bottom(i) {   // underside, lifted into an arch over each wheel
  let b = floorBase(i);
  for (const ci of [FA, RA]) { const dx = i - ci; if (Math.abs(dx) < AR) b = Math.max(b, WR + Math.sqrt(AR * AR - dx * dx)); }
  return b;
}
const mix = (a, b, k) => a + (b - a) * k;

// one cross-section: points from the bottom middle, round the right side, to the top middle (z = out to the side, y = up)
// a crisp shoulder line, then either the hood dipping between the fenders, or the cabin glass leaning in to a narrow roof
function section(i) {
  const k = cabinK(i), s = shoulder(i), b = bottom(i);
  const w = halfW(i) * (1 - .26 * Math.pow(1 - Math.min(1, i / 22), 2));
  const hoodC = s - 1.8 + 2.4 * ramp(i, 140, 162), r = roof(i);
  const P5 = [mix(.74 * w, .8 * w, k), mix(s - .4, s + .9, k)], P6 = [mix(.5 * w, .55 * w, k), mix(hoodC + .3, r - 1.5, k)];
  const P7 = [mix(.25 * w, .27 * w, k), mix(hoodC, r - .2, k)], top = mix(hoodC, r, k);
  const fb = floorBase(i);   // the middle of the floor stays low; only the outer part lifts over the wheels
  return [[-.5 * w, fb], [0, fb], [.5 * w, fb], [.68 * w, b], [.99 * w, b + .45 * (Math.max(s, b + 2) - b)], [.975 * w, s], [.9 * w, s + .45], P5, P6, P7, [0, top], [-P7[0], P7[1]]];
}

export function buildSupercar(opts = {}) {
  const color = opts.color || '#ff6fb5';
  const g = new THREE.Group();
  const std = (c, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, metalness: .1, ...x });
  const paint = std(color, { roughness: .25, metalness: .3 });
  const black = std('#141414', { roughness: .55 });
  const gloss = std('#0c0c0c', { roughness: .2, metalness: .5 });
  const X = i => (LEN / 2 - i) * IN, Y = h => h * IN;
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };

  // ---- body skin
  const M = 144;                                  // points per half-section
  const stations = [];
  for (let n = 0; n <= 220; n++) { const t = n / 220, e = .5 - .5 * Math.cos(Math.PI * t); stations.push(LEN * (.35 * t + .65 * e)); }   // closer together at the nose and tail
  // headlights: a slim swept wedge on each front corner, pressed into the body as a real recess
  const hlC = i => 4.6 + (i - 2) * .02, hlW = i => .08 + .42 * Math.pow(Math.max(0, 1 - (i - 2) / 20), .75);
  const hlMask = (i, u) => (1 - ramp(Math.abs(u - hlC(i)) / hlW(i), .7, 1)) * ramp(i, 2, 3.2) * (1 - ramp(i, 19.5, 21));
  const pos = [], idx = [], hl = [];
  stations.forEach(i => {
    const pts = section(i).map(([z, y]) => new THREE.Vector3(z, y, 0));
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const half = [];
    for (let j = 0; j <= M; j++) { const p = cv.getPoint((1 + 9 * j / M) / 11); half.push([p.x, p.y]); }
    // round off the nose and tail in plan and in height so the skin closes
    const rn = 3.5, rt = 2.5;
    let f = 1; if (i < rn) f = Math.sqrt(1 - Math.pow((rn - i) / rn, 2)); if (i > LEN - rt) f = Math.sqrt(Math.max(0, 1 - Math.pow((i - (LEN - rt)) / rt, 2)));
    const ym = (half[0][1] + half[M][1]) / 2;
    const ring = [];
    // the side scoop ahead of each rear wheel is pressed into the body
    const scoop = j => { const u = 1 + 9 * j / M; return 2.6 * ramp(i, 106.5, 110.5) * (1 - ramp(i, 124, 127.5)) * ramp(u, 3.95, 4.25) * (1 - ramp(u, 5.55, 5.8)); };
    for (let j = 0; j < 2 * M; j++) { const jm = j <= M ? j : 2 * M - j, [z, y] = half[jm]; ring.push([(j <= M ? 1 : -1) * (z - scoop(jm)) * f, ym + (y - ym) * (.55 + .45 * f)]); }
    ring.forEach(([z, y], j) => { pos.push(X(i), Y(y), z * IN); hl.push(hlMask(i, 1 + 9 * (j <= M ? j : 2 * M - j) / M)); });
  });
  // glass, black trim and lights are painted onto the same skin, picked out by where each patch sits
  // u = which part of the section a patch is on (1 = bottom middle, 3-4 = lower side, 5 = shoulder line, 7-8 = cabin side, 8-10 = roof); i = inches back from the nose
  const partAt = (i, u) => {
    if ((u > 8.08 && i > 59.5 && i < 89) || (u > 7.12 && u < 7.93 && i > 62 && i < 127) ) return 1;   // glass
    if (u > 8.45 && i > 129 && i < 162) return 6;                                        // clear glass over the engine
    if (hlMask(i, u) > .02) return 4;                                                     // headlight recess (clear lens goes over it; the black is shaded in by vertex colour)
    if (i > 172 && u > 4.8 && u < 5.38) return 5;                                       // tail lights wrapping the rear corners
    if (i < 9 && u > 2.4 && u < 4.35) return 3;                                          // front intake
    if (i > 107 && i < 127 && u > 4 && u < 5.75) return 3;                          // side scoop
    if (i > 165 && u > 2.4 && u < 4.75) return 2;                                       // rear diffuser
    if (u < 3.05 || (u < 3.6 && i > FA + AR - 1 && i < RA - AR + 1)) return 2;         // underside and side skirts
    return 0;
  };
  // the doors are cut out of the same skin as their own pieces, so they can swing up
  const DF = 62, DB = 106;                                          // door front and back edge (inches from the nose)
  const doorAt = (i, u) => i > DF && i < DB && u > 3.6 && u < 8;
  const R = 2 * M, newParts = () => [[], [], [], [], [], [], []], parts = newParts(), doorParts = { 1: newParts(), '-1': newParts() };
  for (let n = 0; n < stations.length - 1; n++) for (let j = 0; j < R; j++) {
    const a = n * R + j, b = n * R + (j + 1) % R, c = (n + 1) * R + j, d = (n + 1) * R + (j + 1) % R;
    const jj = j + .5, u = 1 + 9 * (jj > M ? 2 * M - jj : jj) / M, i = (stations[n] + stations[n + 1]) / 2;
    (doorAt(i, u) ? doorParts[jj > M ? -1 : 1] : parts)[partAt(i, u)].push(a, b, c, b, d, c);
  }
  // press the headlight areas in along the surface normal; keep the original surface for the clear lens
  const pos0 = pos.slice();
  { const tmp = new THREE.BufferGeometry(); tmp.setAttribute('position', new THREE.Float32BufferAttribute(pos0, 3));
    tmp.setIndex([...parts.flat(), ...doorParts[1].flat(), ...doorParts[-1].flat()]); tmp.computeVertexNormals();
    const nm = tmp.attributes.normal;
    hl.forEach((m, v) => { if (m > 0) for (let a = 0; a < 3; a++) pos[v * 3 + a] -= nm.array[v * 3 + a] * 1.5 * IN * m; });
    g.userData._n0 = nm; }
  const skin = new THREE.BufferGeometry();
  skin.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); skin.setIndex(parts.slice(0, 6).flat());
  let at = 0; parts.slice(0, 6).forEach((p, k) => { skin.addGroup(at, p.length, k); at += p.length; });
  skin.computeVertexNormals();   // (door edges get their shading from the body, so the seams match)
  const full = new THREE.BufferGeometry(); full.setAttribute('position', skin.attributes.position);
  full.setIndex([...parts.flat(), ...doorParts[1].flat(), ...doorParts[-1].flat()]); full.computeVertexNormals();
  skin.setAttribute('normal', full.attributes.normal);
  // headlight housings fade to black inside the recess (smooth edge, no stair steps)
  const two = m => { m.side = THREE.DoubleSide; return m; };
  const mats = [two(paint.clone()), two(std('#121a22', { roughness: .06, metalness: .7 })), two(black.clone()), two(gloss.clone()),
    two(paint.clone()), two(std('#c8102e', { roughness: .2, emissive: '#7a0016', emissiveIntensity: .7 })),
    two(new THREE.MeshPhysicalMaterial({ color: '#c9d6e0', roughness: .05, metalness: 0, transparent: true, opacity: .22, depthWrite: false }))];
  g.add(mesh(skin, mats));
  // clear engine glass is its own piece so it lets light through to the engine (no shadow)
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', skin.attributes.position); eg.setAttribute('normal', skin.attributes.normal); eg.setIndex(parts[6]);
  const egm = new THREE.Mesh(eg, mats[6]); egm.renderOrder = 2; g.add(egm);
  // headlight lenses: the original body surface over each recess, clear glass
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos0, 3)); lg.setAttribute('normal', g.userData._n0); lg.setIndex(parts[4]);
  const lens = new THREE.Mesh(lg, new THREE.MeshPhysicalMaterial({ color: '#e8f2ff', roughness: .02, metalness: 0, transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide }));
  lens.renderOrder = 2; g.add(lens); delete g.userData._n0;
  // black housing at the back of each headlight recess (sits a hair above the recessed skin)
  { const hp = [], hi = []; const N = skin.attributes.normal;
    for (let v = 0; v < hl.length; v++) for (let a = 0; a < 3; a++) hp.push(pos[v * 3 + a] + N.array[v * 3 + a] * .06 * IN);
    hi.push(...parts[4]);
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute('normal', N); hg.setIndex(hi);
    hg.setAttribute('hm', new THREE.Float32BufferAttribute(hl, 1));
    // cut the housing's edge smoothly by the headlight outline (so it's a clean curve, not stair steps)
    const hm = two(std('#07080a', { roughness: .3, metalness: .6 }));
    hm.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute float hm;\nvarying float vHm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHm = hm;');
      sh.fragmentShader = 'varying float vHm;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\nif (vHm < .3) discard;');
    };
    g.add(mesh(hg, hm)); }
  // inside each headlight: two LED light bars following the sweep, and a round projector lens at the front
  const ledM = std('#ffffff', { emissive: '#dfeaff', emissiveIntensity: 1.3, roughness: .2 });
  const nrm = skin.attributes.normal;
  const surf = (i, u, sd, out) => {   // point on the recessed surface at (i, u), lifted off it by 'out' inches
    let n = 0; while (n < stations.length - 2 && stations[n + 1] < i) n++;
    const ti = Math.min(1, Math.max(0, (i - stations[n]) / (stations[n + 1] - stations[n]))), jf = (u - 1) * M / 9, j0 = Math.floor(jf), tj = jf - j0;
    const out3 = new THREE.Vector3(), tmpV = new THREE.Vector3();
    [[0, 0, (1 - ti) * (1 - tj)], [1, 0, ti * (1 - tj)], [0, 1, (1 - ti) * tj], [1, 1, ti * tj]].forEach(([dn, dj, w]) => {
      const j = j0 + dj, v = (n + dn) * R + (sd > 0 ? j : (2 * M - j) % R);
      tmpV.set(pos[v * 3] + nrm.getX(v) * out * IN, pos[v * 3 + 1] + nrm.getY(v) * out * IN, pos[v * 3 + 2] + nrm.getZ(v) * out * IN); out3.addScaledVector(tmpV, w); });
    return out3;
  };
  [1, -1].forEach(sd => {
    const bar = (from, to, du, r) => { const pts = []; for (let i = from; i <= to; i += 2) pts.push(surf(i, hlC(i) + du * hlW(i), sd, .45));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r * IN, 6), ledM)); };
    bar(5, 19, .35, .34);     // upper light bar, runs the whole length
    bar(8, 14, -.3, .26);     // shorter lower bar
    const pj = surf(4.8, hlC(4.8) - .2, sd, .7);
    const ring = new THREE.Mesh(new THREE.SphereGeometry(1.25 * IN, 16, 12), std('#c9d3dc', { metalness: .9, roughness: .15 })); ring.position.copy(pj); g.add(ring);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.8 * IN, 14, 10), std('#ffffff', { emissive: '#eaf2ff', emissiveIntensity: .8 })); eye.position.copy(pj).add(new THREE.Vector3(.35 * IN, 0, 0)); g.add(eye);
  });

  // each door hangs on a hinge at its front top corner and swings straight up
  const doors = [];
  [1, -1].forEach(sd => {
    const hy = shoulder(DF) + .5, hz = sd * halfW(DF) * .9;
    const hinge = new THREE.Group(); hinge.position.set(X(DF), Y(hy), hz * IN); g.add(hinge); doors.push(hinge);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', skin.attributes.position); geo.setAttribute('normal', skin.attributes.normal);
    const dp = doorParts[sd]; geo.setIndex(dp.flat()); let k0 = 0; dp.forEach((p, k) => { geo.addGroup(k0, p.length, k); k0 += p.length; });
    const panel = mesh(geo, mats); panel.position.set(-X(DF), -Y(hy), -hz * IN); hinge.add(panel);
    // inside of the door: a dark trim panel with a pink stripe
    const sec = section(84), zi = sec[5][0] - 3.2;
    const trim = mesh(new THREE.BoxGeometry((DB - DF - 6) * IN, 14 * IN, .8 * IN), std('#202226', { roughness: .8 })); trim.position.set(X(84) - X(DF), Y(21) - Y(hy), sd * zi * IN - hz * IN); hinge.add(trim);
    const strip = mesh(new THREE.BoxGeometry((DB - DF - 12) * IN, 1.2 * IN, .4 * IN), paint); strip.position.set(trim.position.x, trim.position.y + 3 * IN, trim.position.z - sd * .5 * IN); hinge.add(strip);
    // mirror rides on the door: pink pod on a slim black stalk
    const zb = section(66)[7][0], yb = section(66)[7][1];
    const stalk = mesh(new THREE.BoxGeometry(2.4 * IN, .9 * IN, 5 * IN), black); stalk.position.set(X(67) - X(DF), Y(yb + .8) - Y(hy), (sd * (zb + 2) - hz) * IN); hinge.add(stalk);
    const pod = mesh(new THREE.SphereGeometry(1, 20, 14), paint); pod.scale.set(3.2 * IN, 2 * IN, 3 * IN); pod.position.set(X(68) - X(DF), Y(yb + 1.6) - Y(hy), (sd * (zb + 5.2) - hz) * IN); hinge.add(pod);
  });
  g.userData.doors = doors;
  // openDoors(t): 0 = shut, 1 = all the way up
  g.userData.openDoors = t => doors.forEach(h => { h.rotation.z = -1.15 * t; });

  // ---- cabin inside: floor, bulkheads, dash, two bucket seats, steering wheel (driver on the left)
  const trimM = std('#1c1d21', { roughness: .85 }), seatM = std('#151515', { roughness: .7 });
  const box = (l, h, w, i, y, z, m, rz = 0) => { const b = mesh(new THREE.BoxGeometry(l * IN, h * IN, w * IN), m); b.position.set(X(i), Y(y), z * IN); b.rotation.z = rz; g.add(b); return b; };
  box(DB - DF + 22, 1, 60, (DF + DB + 22) / 2, 7.5, 0, trimM);                // floor
  box(1, 22, 54, DF + 1, 17, 0, trimM);                                       // front bulkhead
  box(1, 26, 50, 127, 19, 0, trimM);                                          // wall behind the seats
  // engine bay under the clear rear glass: dark floor and side walls (the engine itself sits on top of this floor)
  box(36, 1, 50, 146, 7.5, 0, trimM);
  [1, -1].forEach(sd => box(36, 24, 1, 146, 19, sd * 25, trimM));
  box(1, 24, 50, 164, 19, 0, trimM);
  box(10, 6, 50, DF + 10, 24, 0, std('#26282d', { roughness: .6 }));         // dash
  box(26, 7, 7, 92, 11.5, 0, trimM);                                          // center console
  [1, -1].forEach(sd => {
    box(17, 4, 16, 106, 11.5, sd * 13, seatM);                                // seat cushion
    box(4, 21, 16, 116, 22, sd * 13, seatM, .32);                             // seat back, leaning back
    box(4.4, 14, 5, 116.2, 22, sd * 13, paint, .32);                          // pink stripe down the seat
    box(3, 6, 9, 119.5, 35, sd * 13, seatM, .32);                            // headrest
  });
  const wheelR = mesh(new THREE.TorusGeometry(7 * IN, .9 * IN, 10, 32), std('#111', { roughness: .5 })); wheelR.position.set(X(80), Y(26), -15 * IN); wheelR.rotation.y = Math.PI / 2; wheelR.rotation.x = -.35; g.add(wheelR);
  const col = mesh(new THREE.CylinderGeometry(1 * IN, 1.2 * IN, 10 * IN, 12), trimM); col.position.set(X(74), Y(26.5), -15 * IN); col.rotation.z = Math.PI / 2 + .35; g.add(col);

  // dark wheel-well liners so you can't see through the body
  [FA, RA].forEach(ci => [1, -1].forEach(sd => {
    const liner = mesh(new THREE.CylinderGeometry((AR - .2) * IN, (AR - .2) * IN, 15 * IN, 32, 1, true, -Math.PI / 2, Math.PI), std('#0e0e0e', { side: THREE.DoubleSide, roughness: .9 }));
    liner.rotation.x = Math.PI / 2; liner.position.set(X(ci), Y(WR), sd * (WID / 2 - 8) * IN); g.add(liner);
  }));

  // ---- wheels: low-profile tires, gloss black twin-spoke rims, drilled discs, pink calipers
  const wheels = [];
  [FA, RA].forEach(ci => [1, -1].forEach(sd => {
    const w = buildWheel({ radius: WR * IN, width: (ci === RA ? 12.5 : 10.5) * IN, side: sd, caliperColor: color });
    w.position.set(X(ci), Y(WR), sd * (WID / 2 - (ci === RA ? 6.6 : 6.2)) * IN); g.add(w); wheels.push(w);
  }));
  // ---- mid-mounted V10 under the clear rear glass
  const engine = buildEngine({ accent: color }); engine.position.set(X(146), Y(8), 0); g.add(engine);
  g.userData.wheels = wheels;
  g.userData.size = { length: LEN * IN, width: WID * IN, wheelR: WR * IN, frontAxle: X(FA), rearAxle: X(RA) };
  return g;
}
