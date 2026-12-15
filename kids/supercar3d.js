// Diablo: an original low, wide pink supercar (its own design, no badges or names), built from scratch.
// Measured in inches (i = back from the nose, h = up from the ground), then scaled down. Front of the car points to +x.
// The body is one smooth skin: cross-sections every inch along the car, joined into a single curved surface.
import * as THREE from "three";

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
  const M = 72;                                   // points per half-section
  const stations = [];
  for (let n = 0; n <= 220; n++) { const t = n / 220, e = .5 - .5 * Math.cos(Math.PI * t); stations.push(LEN * (.35 * t + .65 * e)); }   // closer together at the nose and tail
  const pos = [], idx = [];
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
    ring.forEach(([z, y]) => pos.push(X(i), Y(y), z * IN));
  });
  // glass, black trim and lights are painted onto the same skin, picked out by where each patch sits
  // u = which part of the section a patch is on (1 = bottom middle, 3-4 = lower side, 5 = shoulder line, 7-8 = cabin side, 8-10 = roof); i = inches back from the nose
  const partAt = (i, u) => {
    if ((u > 8.08 && i > 59.5 && i < 89) || (u > 7.12 && u < 7.93 && i > 62 && i < 127) || (u > 9.05 && i > 129 && i < 151)) return 1;   // glass
    if (i > 3 && i < 17 && Math.abs(u - (5.25 + (i - 3) * .045)) < .2) return 4;      // slim headlights on the front corners
    if (i > 172 && u > 4.8 && u < 5.38) return 5;                                       // tail lights wrapping the rear corners
    if (i < 9 && u > 2.4 && u < 4.35) return 3;                                          // front intake
    if (i > 107 && i < 127 && u > 4 && u < 5.75) return 3;                          // side scoop
    if (i > 165 && u > 2.4 && u < 4.75) return 2;                                       // rear diffuser
    if (u < 3.05 || (u < 3.6 && i > FA + AR - 1 && i < RA - AR + 1)) return 2;         // underside and side skirts
    return 0;
  };
  const R = 2 * M, parts = [[], [], [], [], [], []];
  for (let n = 0; n < stations.length - 1; n++) for (let j = 0; j < R; j++) {
    const a = n * R + j, b = n * R + (j + 1) % R, c = (n + 1) * R + j, d = (n + 1) * R + (j + 1) % R;
    const jj = j + .5, u = 1 + 9 * (jj > M ? 2 * M - jj : jj) / M, i = (stations[n] + stations[n + 1]) / 2;
    parts[partAt(i, u)].push(a, c, b, b, c, d);
  }
  const skin = new THREE.BufferGeometry();
  skin.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); skin.setIndex(parts.flat());
  let at = 0; parts.forEach((p, k) => { skin.addGroup(at, p.length, k); at += p.length; });
  skin.computeVertexNormals();
  const two = m => { m.side = THREE.DoubleSide; return m; };
  g.add(mesh(skin, [two(paint.clone()), two(std('#121a22', { roughness: .06, metalness: .7 })), two(black.clone()), two(gloss.clone()),
    two(std('#f4f8fb', { roughness: .1, metalness: .3, emissive: '#e8f0ff', emissiveIntensity: .45 })), two(std('#c8102e', { roughness: .2, emissive: '#7a0016', emissiveIntensity: .7 }))]));

  // mirrors: pink pods on slim black stalks, at the front corner of each side window
  [1, -1].forEach(sd => {
    const sec = section(66), zb = sec[7][0], yb = sec[7][1];
    const stalk = mesh(new THREE.BoxGeometry(2.4 * IN, .9 * IN, 5 * IN), black); stalk.position.set(X(67), Y(yb + .8), sd * (zb + 2) * IN); g.add(stalk);
    const pod = mesh(new THREE.SphereGeometry(1, 20, 14), paint); pod.scale.set(3.2 * IN, 2 * IN, 3 * IN); pod.position.set(X(68), Y(yb + 1.6), sd * (zb + 5.2) * IN); g.add(pod);
  });

  // dark wheel-well liners so you can't see through the body
  [FA, RA].forEach(ci => [1, -1].forEach(sd => {
    const liner = mesh(new THREE.CylinderGeometry((AR - .2) * IN, (AR - .2) * IN, 15 * IN, 32, 1, true, -Math.PI / 2, Math.PI), std('#0e0e0e', { side: THREE.DoubleSide, roughness: .9 }));
    liner.rotation.x = Math.PI / 2; liner.position.set(X(ci), Y(WR), sd * (WID / 2 - 8) * IN); g.add(liner);
  }));

  // ---- wheels: low-profile tires, black multi-spoke rims, pink brake calipers behind the spokes
  const wheels = [];
  [FA, RA].forEach(ci => [1, -1].forEach(sd => {
    const w = new THREE.Group(); w.position.set(X(ci), Y(WR), sd * (WID / 2 - (ci === RA ? 6.6 : 6.2)) * IN); g.add(w); wheels.push(w);
    const tireW = (ci === RA ? 12.5 : 10.5) * IN;
    const tire = mesh(new THREE.CylinderGeometry(WR * IN, WR * IN, tireW, 48), std('#121212', { roughness: .85 })); tire.rotation.x = Math.PI / 2; w.add(tire);
    const face = sd * (tireW / 2 + .2 * IN);
    const rimR = 9.8 * IN;
    const barrel = mesh(new THREE.CylinderGeometry(rimR, rimR, .4 * IN, 48), gloss); barrel.rotation.x = Math.PI / 2; barrel.position.z = face; w.add(barrel);
    const lip = mesh(new THREE.TorusGeometry(rimR, .35 * IN, 8, 48), std('#2a2a2a', { metalness: .7, roughness: .3 })); lip.position.z = face + sd * .2 * IN; w.add(lip);
    const disc = mesh(new THREE.CylinderGeometry(7.2 * IN, 7.2 * IN, .3 * IN, 32), std('#8a8d90', { metalness: .8, roughness: .35 })); disc.rotation.x = Math.PI / 2; disc.position.z = face - sd * .5 * IN; w.add(disc);
    const cal = mesh(new THREE.BoxGeometry(3 * IN, 5 * IN, 1.4 * IN), std(color, { roughness: .3 })); cal.position.set(-5.2 * IN, 2.2 * IN, face - sd * .3 * IN); cal.rotation.z = .5; w.add(cal);
    for (let k = 0; k < 10; k++) {   // 5 double spokes
      const a = Math.floor(k / 2) * Math.PI * 2 / 5 + (k % 2 ? .13 : -.13), sp = mesh(new THREE.BoxGeometry(8 * IN, 1 * IN, .8 * IN), gloss);
      sp.position.set(Math.cos(a) * 4.4 * IN, Math.sin(a) * 4.4 * IN, face + sd * .45 * IN); sp.rotation.z = a; w.add(sp);
    }
    const hub = mesh(new THREE.CylinderGeometry(1.8 * IN, 1.8 * IN, 1 * IN, 16), std('#3a3a3a', { metalness: .6 })); hub.rotation.x = Math.PI / 2; hub.position.z = face + sd * .6 * IN; w.add(hub);
  }));
  g.userData.wheels = wheels;
  g.userData.size = { length: LEN * IN, width: WID * IN, wheelR: WR * IN, frontAxle: X(FA), rearAxle: X(RA) };
  return g;
}
