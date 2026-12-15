// Diablo: an original low, wide pink supercar (its own design, no badges or names), built from scratch.
// Measured in inches (i = back from the nose, h = up from the ground), then scaled down. Front of the car points to +x.
// buildSupercar() returns a THREE.Group sitting on the ground with its wheels; later it can be lifted onto monster truck running gear.
import * as THREE from "three";

const IN = 1 / 40;                      // world units per inch
const LEN = 178, WID = 77, WB = 103;    // length, width, wheelbase
const FA = 40, RA = FA + WB;            // front and rear axle (inches back from the nose)
const WR = 13.2;                        // wheel radius (tire)

export function buildSupercar(opts = {}) {
  const color = opts.color || '#ff6fb5';
  const g = new THREE.Group();
  const std = (c, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, metalness: .1, ...x });
  const paint = std(color, { roughness: .28, metalness: .35 });
  const black = std('#141414', { roughness: .55 });
  const gloss = std('#0c0c0c', { roughness: .2, metalness: .5 });
  const glass = std('#1a2630', { roughness: .05, metalness: .6 });
  const X = i => (LEN / 2 - i) * IN, Y = h => h * IN;
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const shape = pts => { const s = new THREE.Shape(); pts.forEach(([i, h], k) => k ? s.lineTo(X(i), Y(h)) : s.moveTo(X(i), Y(h))); return s; };
  // how much narrower the car is at a spot: the sides lean in toward the roof, and the nose narrows to a point
  const taper = (x, y) => {
    const h = y / IN, i = LEN / 2 - x / IN;
    const up = Math.min(1, Math.max(0, (h - 18) / 30)), nose = Math.min(1, Math.max(0, (34 - i) / 34));
    return (1 - .26 * up * up) * (1 - .2 * nose * nose);
  };
  // side profile pushed out across the width (depth in inches), centered on z, optional rounded edges; everything follows the taper
  const ext = (sh, depthIn, mat, bevelIn = 0, z = 0) => {
    const d = depthIn * IN, b = bevelIn * IN;
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 16 });
    geo.computeVertexNormals();
    const pa = geo.attributes.position, na = geo.attributes.normal, side = [];
    for (let k = 0; k < pa.count; k++) { side.push(Math.abs(na.getZ(k)) > .99 ? Math.sign(na.getZ(k)) : 0); const zz = pa.getZ(k) - d / 2 + z * IN; pa.setZ(k, zz * taper(pa.getX(k), pa.getY(k))); }
    geo.computeVertexNormals();
    // smooth shading on the car's sides: the true slope of the tapered surface at each point (no streaks)
    const e = .01, v = new THREE.Vector3();
    for (let k = 0; k < pa.count; k++) { if (!side[k]) continue;
      const x = pa.getX(k), y = pa.getY(k), f = taper(x, y), z0 = pa.getZ(k) / f;
      const dzx = z0 * (taper(x + e, y) - taper(x - e, y)) / (2 * e), dzy = z0 * (taper(x, y + e) - taper(x, y - e)) / (2 * e);
      v.set(-dzx * side[k], -dzy * side[k], 1).multiplyScalar(side[k]).normalize(); na.setXYZ(k, v.x, v.y, v.z); }
    na.needsUpdate = true;
    const m = mesh(geo, mat); g.add(m); return m;
  };

  // ---- lower body: pointed nose, long low hood, flat waist, short high tail; arches cut for the wheels
  const body = shape([[1, 9], [0, 13], [2, 19], [20, 25], [46, 29.5], [60, 31], [118, 32.5], [150, 34.5], [174, 34], [178, 30], [178, 17], [174, 11], [168, 8]]);
  const arch = (ci, r) => { for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI; body.lineTo(X(ci) - r * IN * Math.cos(a), Y(WR) + r * IN * Math.sin(a)); } };
  body.lineTo(X(RA + 16), Y(8)); arch(RA, 15.5); body.lineTo(X(FA + 16), Y(8)); body.lineTo(X(FA + 16), Y(8)); arch(FA, 15.5); body.lineTo(X(8), Y(8)); body.lineTo(X(1), Y(9));
  ext(body, WID - 2, paint, .8);
  // dark wheel-well liners so you can't see through the body
  [FA, RA].forEach(ci => {
    const liner = mesh(new THREE.CylinderGeometry(15.4 * IN, 15.4 * IN, (WID - 6) * IN, 24, 1, true, -Math.PI / 2, Math.PI), std('#0e0e0e', { side: THREE.DoubleSide, roughness: .9 }));
    liner.rotation.x = Math.PI / 2; liner.position.set(X(ci), Y(WR), 0); g.add(liner);
  });

  // ---- cabin: set back, narrower than the body, steep sloped glass all round
  ext(shape([[56, 30.5], [66, 34], [90, 44.5], [112, 45], [130, 41], [154, 34.8], [154, 32], [56, 30.5]]), WID - 16, paint, 2.5);
  // glass: windshield, side windows, a small back window
  ext(shape([[65.3, 35.9], [89.2, 46.4], [89.1, 46.8], [65.1, 36.3]]), WID - 20, glass);   // windshield, just outside the cabin's front slope
  ext(shape([[69, 35], [89, 43.2], [110, 43.6], [126, 40], [134, 36], [69, 35]]), WID - 10.6, glass);
  ext(shape([[98, 35], [98, 43.5], [100, 43.5], [101, 35]]), WID - 10.4, paint);   // door pillar between the windows
  ext(shape([[136, 38.6], [152, 35], [152, 34], [136, 36.5]]), WID - 26, glass);    // back glass over the engine

  // ---- black parts: front intake, splitter, side skirts, side scoops, rear diffuser
  ext(shape([[-1.2, 9.5], [-1.6, 13], [-0.4, 15.5], [6, 15], [6, 9.5]]), WID - 16, gloss);               // front intake mouth
  ext(shape([[-1.5, 5.5], [10, 5.5], [10, 7], [-1, 7.5]]), WID - 6, black);                             // front splitter
  ext(shape([[FA + 15, 6.5], [RA - 16, 6.5], [RA - 16, 10.5], [FA + 15, 9.5]]), WID - 1, black);        // side skirts
  ext(shape([[114, 13], [RA - 16.5, 12], [RA - 16.5, 27], [122, 25]]), WID - 2.6, gloss);              // side scoops behind the doors
  ext(shape([[166, 6.5], [179.2, 8.5], [179.2, 16], [170, 12.8]]), WID - 10, black);                    // rear diffuser
  ext(shape([[170, 34.6], [179.3, 34], [179.5, 36.3], [171, 36]]), WID - 8, gloss);                     // ducktail spoiler lip
  // engine cover vents: black slats across the rear deck
  for (let k = 0; k < 5; k++) { const slat = mesh(new THREE.BoxGeometry(1.4 * IN, .5 * IN, (WID - 34) * IN), gloss); slat.position.set(X(158 + k * 3.4), Y(35.8), 0); slat.scale.z = taper(X(158), Y(35.8)); slat.rotation.z = -.02; g.add(slat); }

  // ---- headlights: thin angled slits at the front corners (no big glowing lights)
  const lens = std('#f4f8fb', { roughness: .1, metalness: .3, emissive: '#e8f0ff', emissiveIntensity: .35 });
  [1, -1].forEach(sd => {
    ext(shape([[2.4, 20.6], [16, 25.1], [16.5, 25.7], [2.8, 21.3]]), 12, lens, 0, sd * (WID / 2 - 11));
    // tail lights: a slim red strip at each rear corner
    ext(shape([[177, 27.6], [179.6, 27.9], [179.6, 30.4], [177, 30.6]]), 22, std('#c8102e', { roughness: .2, emissive: '#5a0010', emissiveIntensity: .6 }), 0, sd * (WID / 2 - 14));
    // mirrors on little black stalks
    const stalk = mesh(new THREE.BoxGeometry(3 * IN, 1 * IN, 5 * IN), black); stalk.position.set(X(66), Y(33.5), sd * (WID / 2 - 6) * IN * taper(X(66), Y(33.5))); g.add(stalk);
    const mir = mesh(new THREE.BoxGeometry(5 * IN, 3.4 * IN, 4 * IN), paint); mir.position.set(X(67), Y(35), sd * (WID / 2 - 2) * IN * taper(X(67), Y(35))); g.add(mir);
  });

  // ---- wheels: low-profile tires, black multi-spoke rims, pink brake calipers behind the spokes
  const wheels = [];
  [FA, RA].forEach(ci => [1, -1].forEach(sd => {
    const w = new THREE.Group(); w.position.set(X(ci), Y(WR), sd * (WID / 2 - 6.5) * IN); g.add(w); wheels.push(w);
    const tireW = (ci === RA ? 12.5 : 10.5) * IN;
    const tire = mesh(new THREE.CylinderGeometry(WR * IN, WR * IN, tireW, 40), std('#121212', { roughness: .85 })); tire.rotation.x = Math.PI / 2; w.add(tire);
    const face = sd * (tireW / 2 + .2 * IN);
    const rimR = 9.8 * IN;
    const barrel = mesh(new THREE.CylinderGeometry(rimR, rimR, .4 * IN, 40), gloss); barrel.rotation.x = Math.PI / 2; barrel.position.z = face; w.add(barrel);
    const lip = mesh(new THREE.TorusGeometry(rimR, .35 * IN, 8, 40), std('#2a2a2a', { metalness: .7, roughness: .3 })); lip.position.z = face + sd * .2 * IN; w.add(lip);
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
