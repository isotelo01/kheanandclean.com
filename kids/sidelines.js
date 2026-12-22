// The sidelines: what is going on around the trucks, so the stadium feels lived in.
//   Dino (from Zay Zay's shirt) with his two junk cars: he turns, chomps one, chews, swallows and roars, over and over.
//   Two monster trucks that aren't in the show right now, parked with their engines idling, watching.
//   A few friends on foot: Zay Zay, and Peaches, Biscuit and Bamboo from Molly's Wonderland. They turn to watch the truck, hop now and
//   then, and cheer when a trick lands.
//   A little pit corner next to the parked trucks: a stack of tires, two cones, a barrel and a toolbox.
//
// Two layouts:
//   'ring'  - the screen where you pick a truck and it drives laps. Everything stands well outside the ring, behind it as the camera
//             first looks at it.
//   'track' - the jump, the crush and the flips. Everything lines up along the far side of the dirt track, behind the dirt wall.
//   'off'   - the race, which has its own Dino, Zay Zay and parked trucks.
// Nothing here is ever in a truck's way, and nothing is built twice: every piece is made once and moved between the layouts.
//
// It must never make the game choppy. The pieces are added a few at a time after the game is on the screen, and the time each frame
// takes is watched: if a batch makes the game run clearly slower than it did before, things are taken away again, most costly first
// (the second parked truck, then the first, then the friends and the pit). Dino always stays. It is also all switched off while the
// race picker is open, so the picker has the graphics chip to itself.
// Add ?sides=0 to the address to switch all of it off (to compare).
import * as THREE from "three";
import { dinoCorner } from "./dino.js?v=5";
import { zayZayFan } from "./zay-zay3d.js?v=1";
import { makeKawaii } from "./kawaii-figures3d.js?v=8";

const FRIENDS = ['kitty', 'puppy', 'panda'];        // Peaches, Biscuit, Bamboo
const ZAY_TALL = 2.3, FRIEND_SIZE = .56;            // a friend figure is about 3.4 tall as built
// where everything stands: [x, z]. Trucks, friends and Dino all turn to face 'look' (the middle of the ring, or the track straight ahead).
const LAYOUT = {
  ring: {
    dino: [-13.6, -8.3], trucks: [[-6.7, -16.4], [-1.2, -17.6]], pit: [-2.4, -13.6],
    zay: [-7.4, -5.1], friends: [[-6.6, -7.1], [-4.2, -8], [-2.4, -9.4]], look: () => [0, 0]
  },
  track: {
    dino: [17.5, -15], trucks: [[-21, -13.8], [-14.6, -14.6]], pit: [-17.8, -11.2],
    zay: [-9.2, -10.9], friends: [[-7.1, -10.6], [7.9, -10.7], [10.1, -11]], look: (x, z) => [x * .85, 0]
  }
};
const turnTo = (from, to, k) => { let d = to - from; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return from + d * k; };

// round balls with fewer pieces: these figures are only ever seen from far away here
const lowBalls = new Map();
function lighten(root, w, h) {
  root.traverse(o => {
    const g = o.isMesh && o.geometry; if (!g || g.type !== 'SphereGeometry') return;
    const p = g.parameters; if (p.widthSegments <= w || p.phiLength < 6.28 || p.thetaLength < 3.14) return;
    const key = p.radius + '/' + w + '/' + h; let lg = lowBalls.get(key);
    if (!lg) lowBalls.set(key, lg = new THREE.SphereGeometry(p.radius, w, h));
    o.geometry = lg; g.dispose();
  });
}
const noCast = root => root.traverse(o => { if (o.isMesh) o.castShadow = false; });   // these get a soft round shadow on the ground instead

export function makeSidelines({ scene, trucks, makeCar, bump, suspKick, suspUpdate, onCrunch, onRoar }) {
  const group = new THREE.Group(); group.name = 'sidelines';
  if (/[?&]sides=0(&|$)/.test(location.search)) return { group, place() {}, update() {}, parked: () => [], level: () => null, ready: () => true, hurry() {} };

  let mode = 'ring', busy = [], clock = 0, wasExcited = false, hidden = false, moves = 0;   // moves: goes up each time things have to be put in their spots again
  // how much is shown in each layout: 0 everything, 1 only one parked truck, 2 no parked trucks, 3 just Dino. It only ever goes up.
  const level = { ring: 0, track: 0 }, pending = { ring: 0, track: 0 };
  const shows = need => !!LAYOUT[mode] && level[mode] <= need;
  const slotOn = k => shows(k ? 0 : 1);
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...extra });

  /* ---- soft round shadows (the sun's real shadows only reach as far as the truck in the middle) ---- */
  const blobTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    const gr = c.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(.6, 'rgba(0,0,0,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
  })();
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
  const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
  const blob = (w, l) => { const m = new THREE.Mesh(blobGeo, blobMat); m.scale.set(w, 1, l); m.position.y = .03; return m; };

  /* ---- Dino and his junk cars ---- */
  let corner = null; const dinoHold = new THREE.Group(), carBlobs = [blob(1, 1), blob(1, 1)];
  // the cars he eats come back, so the same few cars are used over and over (nothing new is built while the game sits open)
  const carPool = {};
  const junkCar = color => {
    const list = carPool[color] || (carPool[color] = []);
    let c = list.find(k => !k.parent);
    if (!c) { c = makeCar(color); noCast(c); list.push(c); }
    return c;
  };
  function buildDino() {
    corner = dinoCorner({ home: { x: 0, z: 0 }, face: 0, makeCar: junkCar, onCrunch, onRoar, rest: [5, 9] });
    const dino = corner.userData.dino;
    lighten(dino, 16, 12); noCast(dino);
    const sh = blob(3.4, 6); sh.position.z = -1; dino.add(sh);
    carBlobs.forEach(b => corner.add(b));
    dinoHold.add(corner); group.add(dinoHold);
  }

  /* ---- friends on foot ---- */
  const walkers = [];   // { obj, zay, yaw, wait, hops, hopT, shadow }
  function buildZay() {
    const w = { zay: true, obj: null, yaw: 0, shadow: blob(1.5, 1.5) };
    group.add(w.shadow); walkers.push(w);
  }
  // Zay Zay is the same Zay Zay as at the race: he is brought back here each time the race is over
  function seatZay(w) {
    const L = LAYOUT[mode]; if (!L) return;
    if (!shows(2)) { if (w.obj && w.obj.parent === group) group.remove(w.obj); return; }
    w.obj = zayZayFan({ home: { x: L.zay[0], z: L.zay[1] }, face: 0, height: ZAY_TALL });
    group.add(w.obj);
  }
  function buildFriend(k) {
    const f = makeKawaii(FRIENDS[k]).group; lighten(f, 14, 10); noCast(f);
    f.scale.setScalar(FRIEND_SIZE);
    const obj = new THREE.Group(); obj.add(f);
    const w = { zay: false, slot: k, obj, yaw: 0, wait: 2 + Math.random() * 5, hops: 0, hopT: 0, shadow: blob(1.7, 1.7) };
    group.add(obj, w.shadow); walkers.push(w);
  }

  /* ---- the pit corner ---- */
  let pit = null;
  function buildPit() {
    pit = new THREE.Group();
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); pit.add(m); return m; };
    const rubber = std('#1d1d1f', { roughness: .95 }), tire = new THREE.TorusGeometry(.42, .2, 8, 18); tire.rotateX(Math.PI / 2);
    [0, 1, 2].forEach(k => { const t = add(tire, rubber, 0, .2 + k * .4, 0); t.rotation.y = k * .9; t.position.x = (k % 2) * .05; });
    const lean = add(tire, rubber, .95, .5, .1); lean.rotation.z = 1.15;                                  // one more leaning on the stack
    const orange = std('#ff6a13'), white = std('#f4f4f4'), coneGeo = new THREE.ConeGeometry(.2, .62, 12), band = new THREE.CylinderGeometry(.105, .135, .11, 12), foot = new THREE.BoxGeometry(.46, .05, .46);
    [[1.9, .9], [2.6, -.3]].forEach(([x, z]) => { add(coneGeo, orange, x, .36, z); add(band, white, x, .4, z); add(foot, orange, x, .03, z); });
    const blue = std('#1e63d6', { roughness: .5, metalness: .2 }), hoop = std('#163f8a', { roughness: .5, metalness: .2 });
    add(new THREE.CylinderGeometry(.38, .38, 1, 16), blue, -1.25, .5, .35);
    [.2, .8].forEach(y => add(new THREE.CylinderGeometry(.4, .4, .06, 16), hoop, -1.25, y, .35));
    const red = std('#c62828', { roughness: .45, metalness: .25 }), steel = std('#b9bec6', { roughness: .4, metalness: .6 });
    add(new THREE.BoxGeometry(.9, .42, .44), red, -.2, .21, 1.25).rotation.y = .3;
    add(new THREE.BoxGeometry(.5, .05, .06), steel, -.2, .47, 1.25).rotation.y = .3;
    const sh = blob(5.4, 3.6); sh.position.set(.5, .03, .4); pit.add(sh);
    group.add(pit);
  }

  /* ---- the two parked trucks ---- */
  const parked = [null, null], truckBlobs = [blob(4.6, 6.2), blob(4.6, 6.2)];
  const canPark = [false, false];   // a slot is used once its turn has come (the pieces are added one at a time)
  truckBlobs.forEach(b => { b.visible = false; group.add(b); });
  // a parked truck is wanted in the show (or the race is starting): take it off the sidelines, back to the middle like a truck that was never parked
  function letGo(k) {
    const tr = trucks[parked[k]]; parked[k] = null; truckBlobs[k].visible = false; if (!tr) return;
    if (tr.parent === scene) scene.remove(tr);
    tr.position.set(0, 0, 0); tr.rotation.set(0, 0, 0); tr.visible = true; tr.userData.hopAt = 0;
  }
  function fillSlot(k) {
    if (!canPark[k] || parked[k] != null || !slotOn(k)) return;
    // a truck nobody is using, as far down the list from the one in the show as there is (so flipping through the trucks rarely needs it back)
    const n = trucks.length, cur = busy.length ? busy[0] : 0, far = i => { const d = Math.abs(i - cur); return Math.min(d, n - d); };
    const free = trucks.map((t, i) => i).filter(i => !busy.includes(i) && !parked.includes(i) && !trucks[i].parent).sort((a, b) => far(b) - far(a));
    if (!free.length) return;
    const ti = free[Math.floor(Math.random() * Math.min(3, free.length))];
    parked[k] = ti; trucks[ti].userData.drop = 1; scene.add(trucks[ti]); arrangeTruck(k);
  }
  function arrangeTruck(k) {
    const L = LAYOUT[mode], tr = trucks[parked[k]]; if (!L || !tr) return;
    const [x, z] = L.trucks[k], [lx, lz] = L.look(x, z);
    tr.position.set(x, 0, z); tr.rotation.set(0, Math.atan2(z - lz, lx - x) + (k ? .12 : -.1), 0);   // a truck's nose points along its own +x
    truckBlobs[k].position.set(x, .03, z); truckBlobs[k].rotation.y = tr.rotation.y + Math.PI / 2; truckBlobs[k].visible = true;
    tr.visible = !hidden;
  }

  /* ---- put everything where the layout says ---- */
  function arrange() {
    const L = LAYOUT[mode]; group.visible = !!L && !hidden; if (!L) return;
    parked.forEach((ti, k) => { if (ti != null && !slotOn(k)) letGo(k); });
    const face = (x, z) => { const [lx, lz] = L.look(x, z); return Math.atan2(lx - x, lz - z); };   // figures look along their own +z
    if (corner) { dinoHold.position.set(L.dino[0], 0, L.dino[1]); dinoHold.rotation.y = face(L.dino[0], L.dino[1]); }
    if (pit) { pit.position.set(L.pit[0], 0, L.pit[1]); pit.rotation.y = face(L.pit[0], L.pit[1]); pit.visible = shows(2); }
    walkers.forEach(w => {
      if (w.moves === moves) return;                   // already standing in its spot for this layout
      w.moves = moves; w.shadow.visible = shows(2);
      if (w.zay) seatZay(w); else w.obj.visible = shows(2);
      if (!w.obj) return;
      const [x, z] = w.zay ? L.zay : L.friends[w.slot];
      w.obj.position.set(x, 0, z); w.yaw = face(x, z); w.obj.rotation.y = w.yaw; w.shadow.position.set(x, .03, z); w.hops = 0;
    });
    parked.forEach((ti, k) => { if (ti != null) arrangeTruck(k); });
  }

  // the layout to use (null: stay in the one it's in), and which trucks (by number) are in the show and must not be parked here
  function place(m, list = []) {
    if (m && m !== mode) { mode = m; moves++; if (!booting) { skip = 60; win.length = 0; } }
    for (const k in pending) if (pending[k]) { level[k] = Math.min(3, level[k] + pending[k]); pending[k] = 0; moves++; }   // anything that was slowing the game down is left out from here on
    level.track = Math.max(level.track, level.ring);      // the tricks are more work than the ring: never more out there than at the ring
    busy = list;
    parked.forEach((ti, k) => { if (ti != null && (!LAYOUT[mode] || busy.includes(ti))) letGo(k); });
    arrange();
    parked.forEach((ti, k) => fillSlot(k));
  }

  /* ---- everything is added a piece at a time behind the loading screen, which stays up until ready() (so nothing pops in while you watch) ---- */
  // Each piece: [how far 'level' may go before it is left out, how to add it, and (at the end of a batch) the level to fall back to if
  // the game got slow with that batch in]. The ones wanted most come first.
  const BOOT = [[3, buildDino], [2, buildZay, 3],
                [1, () => { canPark[0] = true; fillSlot(0); }], [2, () => buildFriend(0)], [2, () => buildFriend(1)], [2, () => buildFriend(2)], [2, buildPit, 2],
                [0, () => { canPark[1] = true; fillSlot(1); }, 1]];
  let booting = true, base = null, skip = 20, fallback = 0; const win = [];
  function nextPiece() {
    while (BOOT.length) {
      const [need, add, back] = BOOT.shift();
      if (level.ring <= need) { add(); arrange(); }
      if (back) { fallback = back; skip = 20; return; }      // end of a batch: let it settle, then see how the game runs
      if (level.ring <= need) { skip = 2; fallback = 0; return; }
    }
    booting = false;
  }
  // the loading screen has waited long enough (a slow phone): put in Dino, Zay Zay and the friends right now and leave out the parked trucks
  function hurry() {
    if (!booting) return;
    level.ring = level.track = Math.max(2, level.ring);
    while (BOOT.length) { const [need, add] = BOOT.shift(); if (level.ring <= need) add(); }
    booting = false; fallback = 0; skip = 60; win.length = 0; arrange();
  }
  /* ---- keeping the game smooth: how long the frames take, before and after each batch ---- */
  const median = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
  function watch(dt) {
    if (dt >= .1) return;                                   // a stall (the page was in the background, something big loading): not the game being slow
    if (skip > 0) { skip--; return; }                       // the first frames after something new arrives are always bumpy
    if (booting && base != null && !fallback) { nextPiece(); return; }   // in the middle of a batch: just add the next piece
    win.push(dt); if (win.length < (base == null ? 30 : booting ? 24 : 90)) return;
    const med = median(win); win.length = 0;
    if (base == null) { base = med; nextPiece(); return; }  // how the game runs with nothing added
    const slow = med > Math.max(.024, base * 1.3);          // under about 40 frames a second, and clearly slower than it was
    if (booting) {
      if (slow && level.ring < 3) {                         // take the costly part of that batch away again, now, and look once more
        level.ring = level.track = Math.max(level.ring + 1, fallback); moves++; arrange(); skip = 30; fallback = 3; return;
      }
      nextPiece();
    } else if (slow && level[mode] < 3) pending[mode] = 1;  // later on: leave a bit more out the next time things are set up (nothing vanishes while you look at it)
  }

  function cheer() {
    walkers.forEach(w => {
      if (!w.obj || w.obj.parent !== group || !w.obj.visible) return;
      if (w.zay) { const z = w.obj.userData.zay; if (!z.busy()) z.play('cheer'); } else { w.hops = 3; w.hopT = -Math.random() * .25; }
    });
    parked.forEach(ti => { if (ti != null) trucks[ti].userData.hopAt = clock + .1 + Math.random() * .5; });
  }

  // focus: where the truck everyone is watching is right now; excited: a trick just landed (or a wheelie is up)
  // hide: something is covering the game (the race picker), so nothing here is drawn or moved for now
  function update(dt, focus, excited, hide = false) {
    if (!LAYOUT[mode]) return;
    if (hide !== hidden) { hidden = hide; if (!booting) { skip = 30; win.length = 0; } arrange(); parked.forEach(ti => { if (ti != null) trucks[ti].visible = !hidden; }); }
    if (hidden) return;
    watch(dt);
    clock += dt;
    if (excited && !wasExcited) cheer();
    wasExcited = !!excited;
    if (corner) {
      corner.userData.update(dt);
      const cars = corner.children.filter(c => c.userData.pop !== undefined);
      carBlobs.forEach((b, k) => { const c = cars[k]; b.visible = !!c; if (c) { b.position.set(c.position.x, .03, c.position.z); b.rotation.y = c.rotation.y; b.scale.set(3.5 * c.scale.x, 1, 2.2 * c.scale.x); } });
    }
    const turn = 1 - Math.exp(-dt * 3);
    walkers.forEach(w => {
      const o = w.obj; if (!o || o.parent !== group || !o.visible) return;
      if (focus) { w.yaw = turnTo(w.yaw, Math.atan2(focus.x - o.position.x, focus.z - o.position.z), turn); o.rotation.y = w.yaw; }
      if (w.zay) { o.userData.update(dt, !!excited); return; }
      // a friend: stands and sways, hops once or twice now and then, three quick hops when cheering
      if (w.hops) {
        w.hopT += dt / .34;
        if (w.hopT >= 1) { w.hopT = 0; w.hops--; }
        o.position.y = w.hops && w.hopT > 0 ? Math.sin(w.hopT * Math.PI) * .42 : 0;
      } else {
        o.position.y = 0; w.wait -= dt;
        if (w.wait <= 0) { w.hops = 1 + (Math.random() < .4 ? 1 : 0); w.hopT = 0; w.wait = 4 + Math.random() * 7; }
      }
      o.rotation.z = Math.sin(clock * 1.7 + w.slot * 2.1) * .035;
    });
    parked.forEach((ti, k) => {
      if (ti == null) return;
      const tr = trucks[ti], b = bump(clock + k * 1.7, false);            // engine idling
      tr.position.y = b.y; tr.rotation.x = b.rx; tr.rotation.z = b.rz;
      if (tr.userData.hopAt && clock > tr.userData.hopAt) { tr.userData.hopAt = 0; suspKick(tr, 4.5); }   // a happy bounce on its springs
      suspUpdate(tr, dt, false);
    });
  }

  return { group, place, update, ready: () => !booting, hurry, parked: () => parked.slice(), level: () => ({ ...level, booting, base }), dino: () => (corner && corner.parent && dinoHold.visible !== false ? corner : null) };   // dino: so a tap on him can make him breathe fire
}
