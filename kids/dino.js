// Dino: the red-orange cartoon dinosaur from Zay Zay's shirt, standing on the sidelines at the race stadium.
// He's just part of the show: he stays in his own corner (outside the track, never in the race), watches the
// trucks, and every so often turns, chomps one of his junk cars (never a bus), chews, swallows and roars.
// The eaten car pops back a while later so he always has something to chew on.
import * as THREE from "three";

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .05, ...extra });
const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 20, 16), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };

/* The dinosaur, about 4 units tall (a monster truck is about 3). Faces +z. Parts that move are kept in d.userData. */
export function buildDino() {
  // colors match the dinosaur printed on Zay Zay's shirt (body, belly and the blue-green spikes)
  const ORANGE = std('#f4561d'), SPIKE = std('#22b5a8', { flatShading: true }), BELLY = std('#ffb469'), WHITE = std('#ffffff', { roughness: .3 }),
        BLACK = std('#161616', { roughness: .3 }), MOUTH = std('#7a1d16'), TOOTH = std('#fffaf0', { roughness: .3 });
  const d = new THREE.Group(), body = new THREE.Group(); d.add(body);
  // chunky round body leaning forward a little, cream belly
  body.add(ball(1, ORANGE, 0, 2.05, 0, 1.25, 1.35, 1.55));
  body.add(ball(1, BELLY, 0, 1.95, .78, .98, 1.08, .9));
  // tail: a row of balls getting smaller, curving down and back (a group so it can sway)
  const tail = new THREE.Group(); tail.position.set(0, 1.95, -1.2); body.add(tail);
  const TAIL = [[.82, 0, -.2], [.66, -.28, -.85], [.5, -.55, -1.45], [.36, -.78, -1.95], [.24, -.95, -2.3]];
  TAIL.forEach(([r, y, z]) => tail.add(ball(r, ORANGE, 0, y, z)));
  // blue-green spikes down the back and tail. Each one sits on the skin and points straight out of it (they used to be sunk inside him,
  // so you could hardly see them); the tail's spikes belong to the tail, so they sway with it.
  const SPIKE_R = .34, SPIKE_H = .72, spike = new THREE.ConeGeometry(SPIKE_R, SPIKE_H, 4);
  const addSpike = (to, y, z, ny, nz, size) => {   // (y, z): a spot on the skin; (ny, nz): which way is "out" there
    const s = mesh(spike, SPIKE), n = Math.hypot(ny, nz), lift = (SPIKE_H / 2 - .1) * size;
    s.position.set(0, y + ny / n * lift, z + nz / n * lift); s.rotation.x = Math.atan2(nz, ny); s.scale.set(.5 * size, size, size); to.add(s);
  };
  [.15, .5, .85].forEach(a => addSpike(body, 2.05 + 1.35 * Math.cos(a), -1.55 * Math.sin(a), Math.cos(a) / 1.35, -Math.sin(a) / 1.55, 1));
  TAIL.forEach(([r, y, z], k) => addSpike(tail, y + .918 * r, z - .396 * r, .918, -.396, .86 - k * .14));
  // legs: thick thighs, stubby feet with three toes
  const legs = [];
  [1, -1].forEach(sd => {
    const leg = new THREE.Group(); leg.position.set(sd * .72, 1.55, -.05); body.add(leg);
    leg.add(ball(.62, ORANGE, 0, -.15, 0, 1, 1.15, 1.1));
    const shin = mesh(new THREE.CylinderGeometry(.34, .4, 1.1, 16), ORANGE); shin.position.set(0, -.85, .05); leg.add(shin);
    const foot = ball(.42, ORANGE, 0, -1.42, .25, 1.05, .55, 1.5); leg.add(foot);
    [-.2, 0, .2].forEach(x => leg.add(ball(.1, WHITE, x, -1.5, .82, 1, .8, 1.2)));
    legs.push(leg);
  });
  // little arms
  const arms = [];
  [1, -1].forEach(sd => {
    const arm = new THREE.Group(); arm.position.set(sd * .95, 2.45, .95); arm.rotation.x = .6; body.add(arm);
    const up = mesh(new THREE.CapsuleGeometry(.14, .42, 4, 10), ORANGE); up.position.set(0, -.25, .08); arm.add(up);
    [-.07, .07].forEach(x => arm.add(ball(.06, WHITE, x, -.55, .14)));
    arms.push(arm);
  });
  // neck and big round head; the jaw opens
  const neck = new THREE.Group(); neck.position.set(0, 3.0, .75); body.add(neck);
  neck.add(ball(.62, ORANGE, 0, .05, .05, 1, 1.05, 1));
  const head = new THREE.Group(); head.position.set(0, .55, .35); neck.add(head);
  head.add(ball(.82, ORANGE, 0, .15, .35, 1.05, .9, 1.25));                 // skull + top of the snout
  head.add(ball(.55, ORANGE, 0, -.02, 1.05, 1.15, .7, .9));                 // upper snout
  const eyes = [];
  [1, -1].forEach(sd => {                                                    // big friendly eyes
    head.add(ball(.24, WHITE, sd * .42, .5, .82));
    const pupil = ball(.12, BLACK, sd * .45, .52, 1.02); head.add(pupil); eyes.push(pupil);
    head.add(ball(.04, WHITE, sd * .41, .58, 1.1));
    head.add(ball(.05, BLACK, sd * .18, .12, 1.52));                          // nostrils
  });
  [-.36, -.12, .12, .36].forEach(x => { const t = mesh(new THREE.ConeGeometry(.07, .18, 6), TOOTH); t.position.set(x, -.3, 1.3); t.rotation.x = Math.PI; head.add(t); });
  const mouth = ball(.5, MOUTH, 0, -.32, .95, 1.05, .28, .9); head.add(mouth);   // inside of the mouth (shows when the jaw drops)
  const jaw = new THREE.Group(); jaw.position.set(0, -.25, .2); head.add(jaw);
  jaw.add(ball(.6, BELLY, 0, -.12, .75, 1.05, .45, 1.15));
  [-.3, 0, .3].forEach(x => { const t = mesh(new THREE.ConeGeometry(.06, .15, 6), TOOTH); t.position.set(x, .05, 1.2); jaw.add(t); });
  d.userData = { body, tail, legs, arms, neck, head, jaw, eyes };
  return d;
}

/* Dino's corner: him plus two junk cars, one on each side of him (so turning to bite one never swings his tail into the other).
   home: where he stands; face: the yaw that looks at the track. makeCar: the game's car builder.
   rest: how many seconds he waits between meals, shortest and longest (the race leaves it at 10 to 20). */
export function dinoCorner({ home, face, makeCar, onCrunch, onRoar, rest = [10, 20] }) {
  const g = new THREE.Group(), dino = buildDino(), U = dino.userData;
  dino.position.set(home.x, 0, home.z); dino.rotation.y = face; g.add(dino);
  const CAR_D = 4.6, JUNK = ['#7a5a3a', '#6b7280', '#8b3a2a', '#556b2f', '#9a8a6a'];
  const sideDir = s => new THREE.Vector3(Math.cos(face) * s, 0, -Math.sin(face) * s);   // his right / left
  const cars = [1, -1].map(s => {
    const p = sideDir(s).multiplyScalar(CAR_D).add(new THREE.Vector3(home.x, 0, home.z));
    const slot = { pos: p, yaw: face, car: null, eatenAt: -99 };
    slot.spawn = () => {
      if (slot.car) g.remove(slot.car);
      slot.color = JUNK[Math.floor(Math.random() * JUNK.length)]; const c = makeCar(slot.color);
      c.position.copy(p); c.rotation.set((Math.random() - .5) * .08, face + Math.PI / 2 + (Math.random() - .5) * .3, (Math.random() - .5) * .08);   // long side toward him, a bit crooked
      c.scale.setScalar(.001); c.userData.pop = 0; g.add(c); slot.car = c;
    };
    slot.spawn(); slot.car.scale.setScalar(1); slot.car.userData.pop = 1;
    return slot;
  });
  const bits = [], bitGeo = new THREE.BoxGeometry(.18, .1, .14);
  const spray = (at, color) => { for (let i = 0; i < 10; i++) { const m = mesh(bitGeo, std(color)); m.position.copy(at); g.add(m);
    bits.push({ m, v: new THREE.Vector3((Math.random() - .5) * 4, 2 + Math.random() * 3, (Math.random() - .5) * 4), life: 1.4 }); } };

  // fire breath (tap on Dino): glowing puffs that pour out of his mouth, grow, go from yellow to orange to red and fade away
  const FIRE_COLS = ['#ffe066', '#ffb020', '#ff7a10', '#f04a0c', '#b8240a'], flames = [], flameGeo = new THREE.SphereGeometry(.22, 10, 8);
  const flameMats = FIRE_COLS.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }));
  const mouthAt = new THREE.Vector3(), aim = new THREE.Vector3(), q = new THREE.Quaternion();
  const puff = () => {
    U.head.updateWorldMatrix(true, false);
    mouthAt.set(0, -.25, 1.45); U.head.localToWorld(mouthAt); g.worldToLocal(mouthAt);
    U.head.getWorldQuaternion(q); aim.set((Math.random() - .5) * .25, -.05 + (Math.random() - .5) * .2, 1).applyQuaternion(q).normalize();
    const m = new THREE.Mesh(flameGeo, flameMats[0]); m.position.copy(mouthAt); g.add(m);
    flames.push({ m, v: aim.clone().multiplyScalar(10 + Math.random() * 4), age: 0, life: .7 + Math.random() * .3 });
  };
  const fireTick = dt => {
    for (let i = flames.length - 1; i >= 0; i--) {
      const f = flames[i]; f.age += dt; const k = f.age / f.life;
      if (k >= 1) { g.remove(f.m); flames.splice(i, 1); continue; }
      f.v.y += 2.5 * dt; f.v.multiplyScalar(1 - dt * 1.5); f.m.position.addScaledVector(f.v, dt);   // slows down and floats up as it burns out
      f.m.scale.setScalar(1 + k * 4); f.m.material = flameMats[Math.min(FIRE_COLS.length - 1, Math.floor(k * FIRE_COLS.length))];
    }
  };
  let t = 0, state = 'idle', st = 0, next = Math.min(6, rest[0]) + Math.random() * 5, target = null, yaw = face, blinkAt = 2;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const turnTo = (a, k) => { let dlt = a - yaw; while (dlt > Math.PI) dlt -= Math.PI * 2; while (dlt < -Math.PI) dlt += Math.PI * 2; yaw += dlt * k; };
  const pose = (lunge, jaw, step, walk) => {   // lunge 0-1: head down and forward; jaw 0-1 open; step: how far forward he has walked
    U.neck.rotation.x = lunge * .95; U.head.rotation.x = lunge * .25; U.body.rotation.x = lunge * .22; U.body.position.y = -lunge * .25;
    U.jaw.rotation.x = jaw * .75;
    U.legs[0].rotation.x = Math.sin(walk) * .45; U.legs[1].rotation.x = -Math.sin(walk) * .45;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    dino.position.set(home.x + fx * step, Math.abs(Math.sin(walk)) * .08, home.z + fz * step); dino.rotation.y = yaw;
  };
  let step = 0, lunge = 0, jaw = 0, walk = 0;

  function update(dt) {
    t += dt; st += dt;
    // idle life: breathing, tail swish, arms wiggle, blinking
    U.body.scale.set(1, 1 + Math.sin(t * 2.2) * .015, 1);
    U.tail.rotation.y = Math.sin(t * 1.3) * .25; U.tail.rotation.x = Math.sin(t * .9) * .05;
    U.arms.forEach((a, k) => a.rotation.z = Math.sin(t * 3 + k * 2) * .15);
    if (t > blinkAt) { const shut = t < blinkAt + .12; U.eyes.forEach(e => e.scale.y = shut ? .1 : 1); if (!shut) blinkAt = t + 2 + Math.random() * 3; }
    // eaten cars come back after a while (pop up out of the dirt)
    cars.forEach(s => { if (!s.car && t - s.eatenAt > 9 && state === 'idle') s.spawn();
      const c = s.car; if (c && c.userData.pop < 1) { c.userData.pop = Math.min(1, c.userData.pop + dt * 2.2); const k = c.userData.pop; c.scale.setScalar(k < 1 ? k * (1 + Math.sin(k * Math.PI) * .25) : 1); } });
    bits.forEach(b => { b.life -= dt; b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt); if (b.m.position.y < .05) { b.m.position.y = .05; b.v.set(0, 0, 0); } b.m.rotation.x += dt * 6; if (b.life < 0) g.remove(b.m); });
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life < 0) bits.splice(i, 1);
    fireTick(dt);

    if (state === 'idle') {
      turnTo(face, Math.min(1, dt * 2)); step += (0 - step) * Math.min(1, dt * 3); walk += step > .05 ? dt * 7 : 0;
      lunge += (Math.sin(t * .7) * .08 - lunge) * Math.min(1, dt * 3); jaw += (0 - jaw) * Math.min(1, dt * 6);
      if (t > next) {
        const ready = cars.filter(s => s.car && s.car.userData.pop >= 1);
        if (ready.length) { target = ready[Math.floor(Math.random() * ready.length)]; state = 'turn'; st = 0; }
        else next = t + 3;
      }
    } else if (state === 'turn') {        // turn to face the car
      const a = Math.atan2(target.pos.x - home.x, target.pos.z - home.z); turnTo(a, Math.min(1, dt * 5)); walk += dt * 6;
      if (st > .7) { state = 'step'; st = 0; }
    } else if (state === 'step') {        // one big step toward it
      step = ease(st / .6) * 1.7; walk += dt * 8; if (st > .6) { state = 'open'; st = 0; }
    } else if (state === 'open') {        // rear back, mouth wide open
      lunge = -.35 * ease(st / .35); jaw = ease(st / .35); if (st > .45) { state = 'bite'; st = 0; }
    } else if (state === 'bite') {        // CHOMP
      lunge = -.35 + 1.35 * ease(st / .18); jaw = 1 - ease(st / .14);
      if (st > .18 && !target.bit) { target.bit = true; const c = target.car; c.scale.y = .55; c.rotation.z += .15;
        spray(new THREE.Vector3(c.position.x, 1, c.position.z), target.color); if (onCrunch) onCrunch(); }
      if (st > .35) { state = 'chew'; st = 0; }
    } else if (state === 'chew') {        // chew chew chew - the car shrinks each bite
      lunge = 1 - ease(st / .25) * .4; jaw = Math.abs(Math.sin(st * 9)) * .7;
      const c = target.car; if (c) { const k = Math.max(0, 1 - st / 1.4); c.scale.set(k, .55 * k, k); if (Math.random() < dt * 4) spray(new THREE.Vector3(c.position.x, .8, c.position.z), target.color); }
      if (st > 1.5) { if (target.car) g.remove(target.car); target.car = null; target.bit = false; target.eatenAt = t; state = 'back'; st = 0; }
    } else if (state === 'back') {        // gulp, step back
      lunge += (0 - lunge) * Math.min(1, dt * 5); jaw = 0; step = 1.7 * (1 - ease(st / .6)); walk += dt * 8;
      if (st > .6) { state = 'roar'; st = 0; }
    } else if (state === 'roar') {        // face the crowd, head up, big roar
      turnTo(face, Math.min(1, dt * 5)); lunge = -.5 * Math.sin(Math.min(1, st / 1.3) * Math.PI); jaw = Math.sin(Math.min(1, st / 1.3) * Math.PI);
      if (st > .25 && !target.roared) { target.roared = true; if (onRoar) onRoar(); }
      if (st > 1.4) { target.roared = false; state = 'idle'; st = 0; next = t + rest[0] + Math.random() * (rest[1] - rest[0]); }
    } else if (state === 'fire') {        // tapped: rear back, then breathe fire out toward the track for a couple of seconds
      turnTo(face, Math.min(1, dt * 5)); step += (0 - step) * Math.min(1, dt * 3);
      if (st < .35) { lunge = -.4 * ease(st / .35); jaw = ease(st / .35); }
      else { lunge = -.4 + .5 * ease((st - .35) / .3) + Math.sin(st * 20) * .03; jaw = 1; if (st < 2.3) for (let n = 0; n < 3; n++) puff(); }
      if (st > 2.6) { state = 'idle'; st = 0; next = Math.max(next, t + 4); }
    }
    pose(lunge, jaw, step, walk);
  }
  // a tap on Dino: he breathes fire (only while he's just standing there, so he never drops a car mid-chomp)
  g.userData.breathe = () => { if (state !== 'idle') return false; state = 'fire'; st = 0; if (onRoar) onRoar(); return true; };
  g.userData.update = update;
  g.userData.dino = dino; g.userData.state = () => state;
  return g;
}
