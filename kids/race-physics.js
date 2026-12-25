// Real physics for the race (Rapier). The trucks are actual vehicles now: a heavy body on four sprung wheels,
// driven by a little AI driver that steers around the oval, throttles, brakes and hits the nitro. Everything they
// touch is solid: the track walls, the ramps, the cars (which get shoved and crushed) and the school buses (heavy,
// they rock and slide). Crashes, rollovers and the driver heaving the truck back onto its wheels all come from the
// physics instead of being animated.
//
// The game (whistler-trucks-3d.html) still runs everything around it: the countdown, the race plan that keeps
// races close, nitro and the kids' tap boost, damage (wheels popping, T-Bone's tree), the finish, the winner's
// donuts and the camera. This file only moves things.
import RAPIER from "rapier";

let ready = null;
export function loadPhysics() { return ready || (ready = RAPIER.init().then(() => RAPIER)); }

// distance around the track (s) and lane (lat, + = outside) for any spot in the arena: the reverse of ovalAt
export function ovalProject(OV, x, z) {
  const { SL, R } = OV, h = SL / 2, arc = Math.PI * R;
  if (x >= -h && x <= h) {
    if (z >= 0) return { s: x + h, lat: z - R };
    return { s: SL + arc + (h - x), lat: -z - R };
  }
  if (x > h) { const th = Math.atan2(x - h, z); return { s: SL + Math.max(0, Math.min(Math.PI, th)) * R, lat: Math.hypot(x - h, z) - R }; }
  let th = Math.atan2(x + h, z); if (th <= 0) th += 2 * Math.PI;
  return { s: 2 * SL + arc + Math.max(0, Math.min(Math.PI, th - Math.PI)) * R, lat: Math.hypot(x + h, z) - R };
}

const TUNE = {
  G: 20, MASS: 6, COM_Y: .75,                           // a low center of mass: they lean and bounce, but don't roll over in every turn
  REST: .75, K: 26, DAMP_C: 3.2, DAMP_R: 4.2, TRAVEL: .6, // springs: sag about .2 at rest, soak up landings
  SLIP: 4, SIDE: 2.4,                                 // tire grip
  ENGINE: 30, BRAKE: 1.2, STEER: .55,                   // per wheel (all four drive); max steer angle
  LEVEL: .1, SLOPPY: .22,                               // how hard the driver levels the truck in the air (0 = not at all), and how often he blows it on a jump (a little chaos)
  CHASSIS: [2.05, .5, 1.05], CHASSIS_Y: 2.05,           // half sizes of the body box, and how high its middle sits
};

export function createPhysicsRace(opts) {
  const { THREE, OV, ovalAt, racers, cars, buses, tireR } = opts, parked = opts.parked || [];
  const R = RAPIER, world = new R.World({ x: 0, y: -TUNE.G, z: 0 });
  world.timestep = 1 / 60;
  const events = new R.EventQueue(true);
  const fixed = (desc, col) => world.createCollider(col, world.createRigidBody(desc));
  const yawQ = yaw => { const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw); return { x: q.x, y: q.y, z: q.z, w: q.w }; };

  // ground and the walls along both edges of the track (invisible: the dirt banks and the arena wall are already drawn)
  fixed(R.RigidBodyDesc.fixed().setTranslation(0, -.5, 0), R.ColliderDesc.cuboid(90, .5, 90).setFriction(1.1));
  // no barriers along the track: on both sides the trucks can run off it (bumping over the dirt bank), into the grass in the middle or into the
  // trucks parked on the sidelines; the stadium's own round wall (radius 40) stops them, so nobody drives into the stands
  const ARENA = 38.6, EX = OV.EX || 0, fromMid = p => Math.hypot(Math.max(0, Math.abs(p.x) - EX), p.z);   // EX: how far each round end of the stadium is moved out
  for (let k = 0; k < 96; k++) { const a0 = k / 96 * Math.PI * 2, a1 = (k + 1) / 96 * Math.PI * 2, mx = ARENA * Math.cos((a0 + a1) / 2), mz = ARENA * Math.sin((a0 + a1) / 2);
    fixed(R.RigidBodyDesc.fixed().setTranslation(mx + Math.sign(mx) * EX, 1, mz).setRotation(yawQ(-(a0 + a1) / 2 + Math.PI / 2)), R.ColliderDesc.cuboid(ARENA * Math.PI / 96 + .2, 1.4, .3).setFriction(.3).setRestitution(.2)); }
  if (EX) [1, -1].forEach(sd => fixed(R.RigidBodyDesc.fixed().setTranslation(0, 1, sd * ARENA), R.ColliderDesc.cuboid(EX + .3, 1.4, .3).setFriction(.3).setRestitution(.2)));   // the straight walls down both long sides
  // the two jumps: wedges the full width of the track
  const wedge = (s0, s1, H) => {
    const pts = [];
    [[s0, 0], [s1, 0], [s1, H]].forEach(([s, y]) => [-OV.W / 2, OV.W / 2].forEach(lat => { const p = ovalAt(s, lat); pts.push(p.x, y, p.z); }));
    fixed(R.RigidBodyDesc.fixed(), R.ColliderDesc.convexHull(new Float32Array(pts)).setFriction(1));
  };
  wedge(OV.FR_S0, OV.FR_S1, OV.FR_H); wedge(OV.RAMP_S0, OV.RAMP_S1, OV.RAMP_H);
  // the dirt banks along both edges: low rounded humps the trucks bounce over
  for (const lat of [OV.W / 2 + 1, -OV.W / 2 - .9]) for (let s = 0; s < OV.P; s += lat > 0 ? 1.6 : 2.6) { const a = ovalAt(s, lat); fixed(R.RigidBodyDesc.fixed().setTranslation(a.x, -.25, a.z), R.ColliderDesc.ball(.6).setFriction(.8)); }

  // cars and buses: real boxes the size of the models
  const box = new THREE.Box3(), props = [];
  const addProp = (m, density, kind) => {
    const q = m.quaternion.clone(); m.quaternion.identity(); m.updateMatrixWorld(true); box.setFromObject(m); m.quaternion.copy(q); m.updateMatrixWorld(true);
    const hx = (box.max.x - box.min.x) / 2, hz = (box.max.z - box.min.z) / 2, hy = kind === 'car' ? Math.min(.32, (box.max.y - box.min.y) / 2) : (box.max.y - box.min.y) / 2;   // cars: a low box the monster tires can climb (they get flattened anyway)
    const off = new THREE.Vector3((box.max.x + box.min.x) / 2 - m.position.x, hy, (box.max.z + box.min.z) / 2 - m.position.z);
    const body = world.createRigidBody((kind === 'bus' ? R.RigidBodyDesc.fixed() : R.RigidBodyDesc.dynamic()).setTranslation(m.position.x, m.position.y, m.position.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setLinearDamping(.6).setAngularDamping(.8));
    const col = world.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(off.x, off.y, off.z).setDensity(density).setFriction(.8).setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(40), body);
    const p = { m, body, col, kind, hx, hy, hz, off, crushed: false }; props.push(p); return p;
  };
  cars.forEach(c => addProp(c, .25, 'car'));
  buses.forEach(b => addProp(b, 1.2, 'bus'));
  parked.forEach(m => addProp(m, .9, 'parked'));   // trucks watching from the sidelines: heavy, but a hit shoves them

  // the trucks: a heavy body box on four raycast wheels (all-wheel drive, all-wheel steer like a real monster truck)
  const trucks = racers.map(r => {
    const T = r.truck; T.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(T.matrixWorld).invert(), wl = T.userData.wheels.map(w => w.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv));
    const q = T.quaternion;
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(T.position.x, T.position.y + .05, T.position.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
      .setLinearDamping(.05).setAngularDamping(.6).setCcdEnabled(true).setCanSleep(false));   // never asleep: a truck that dozed off on the grid stored up its throttle and exploded off the line at "GO" (flew 10 high, flipped, over the wall)
    const C = TUNE.CHASSIS, mass = TUNE.MASS * (r.heavy ? 1.6 : 1);
    const col = world.createCollider(R.ColliderDesc.cuboid(C[0], C[1], C[2]).setTranslation(0, TUNE.CHASSIS_Y, 0).setMass(mass * .3).setFriction(.4).setRestitution(.25)
      .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(25), body);
    // tires are solid too (a ball at each wheel, slightly smaller than the tire) so trucks bump wheel to wheel and land on cars
    const balls = wl.map(p => world.createCollider(R.ColliderDesc.ball(tireR * .8).setTranslation(p.x, TUNE.REST + tireR * .2, p.z).setMass(.01).setFriction(.2).setRestitution(.1)
      .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(25), body));
    const m7 = mass * .7; body.setAdditionalMassProperties(m7, { x: 0, y: TUNE.COM_Y, z: 0 }, { x: m7 * .6, y: m7 * 1.8, z: m7 * 1.5 }, { x: 0, y: 0, z: 0, w: 1 }, true);   // most of the weight sits low (engine, axles)
    const v = world.createVehicleController(body);
    v.indexUpAxis = 1; v.setIndexForwardAxis = 0;
    wl.forEach((p, i) => {
      v.addWheel({ x: p.x, y: tireR + TUNE.REST - .2, z: p.z }, { x: 0, y: -1, z: 0 }, { x: 0, y: 0, z: -1 }, TUNE.REST, tireR);
      v.setWheelSuspensionStiffness(i, TUNE.K); v.setWheelSuspensionCompression(i, TUNE.DAMP_C); v.setWheelSuspensionRelaxation(i, TUNE.DAMP_R);
      v.setWheelMaxSuspensionTravel(i, TUNE.TRAVEL); v.setWheelFrictionSlip(i, TUNE.SLIP); v.setWheelSideFrictionStiffness(i, TUNE.SIDE);
    });
    const front = wl.map(p => p.x > 0);
    return { r, body, col, balls, v, front, wl, raw: null, airT: 0, upsideT: 0, lastVy: 0, comp: [0, 0], kin: false, bestS: -1e9, bestT: 0 };
  });
  const byCol = new Map(); trucks.forEach(t => { byCol.set(t.col.handle, t); t.balls.forEach(c => byCol.set(c.handle, t)); }); props.forEach(p => byCol.set(p.col.handle, p));

  const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _f = new THREE.Vector3(); let t0 = 0;
  let lastH = null;   // the race's own settings from the last step (respawnNow needs them)
  const yawOf = q => { _f.set(1, 0, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)); return Math.atan2(-_f.z, _f.x); };
  const upY = q => _v.set(0, 1, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)).y;

  // how far each truck has gone around the track (keeps counting laps)
  function progress(t) {
    const p = t.body.translation(), o = ovalProject(OV, p.x, p.z);
    if (t.raw === null) { t.raw = o.s; t.sAt = t.r.s; }
    let d = o.s - t.raw; d -= Math.round(d / OV.P) * OV.P;
    // no shortcuts: cutting across the grass doesn't count. It has to come back to where it left the track (its driver steers for that spot)
    const moved = t.pp ? Math.hypot(p.x - t.pp.x, p.z - t.pp.z) : 0; t.pp = { x: p.x, z: p.z };
    if (Math.abs(d) > moved * 2.6 + .4) return { s: t.sAt, lat: o.lat };
    t.raw = o.s;
    return { s: t.sAt += d, lat: o.lat };
  }

  // drive: vDes from the game's race plan; steer for a spot ahead in the truck's own lane
  function drive(t, dt, h) {
    const { r } = t, b = t.body, q = b.rotation(), lv = b.linvel(), yaw = yawOf(q);
    const fwd = Math.cos(yaw) * lv.x - Math.sin(yaw) * lv.z;
    // stuck: swing wide off the racing line (other side of the track, a bit past it), then it drifts back in on its own
    if (t.detour) { t.detour.k -= dt; if (t.detour.k <= 0) t.detour = null; }
    const look = 5 + Math.max(0, fwd) * .35, tgt = ovalAt(h.s0 + r.s + look, t.detour ? t.detour.lat : r.latT), p = b.translation();
    let err = Math.atan2(-(tgt.z - p.z), tgt.x - p.x) - yaw; err = Math.atan2(Math.sin(err), Math.cos(err));
    // turned around (or pointing well off the track): no boosting until it's facing the right way again, and slow, so it can turn tight
    const wrongBy = ovalAt(h.s0 + r.s, 0).yaw - yaw; r.wrong = h.going && (Math.cos(wrongBy) < .45 || Math.cos(err) < .3);
    const steer = Math.max(-TUNE.STEER, Math.min(TUNE.STEER, err * 1.5 + (r.wob || 0)));
    // slow for the turns, so they don't fly into the wall (a boost still goes a bit faster than is safe)
    const sm = ((h.s0 + r.s) % OV.P + OV.P) % OV.P, inTurn = (sm > OV.SL - (r.lateBrake ? 1 : 4) && sm < OV.SL + Math.PI * OV.R + 2) || sm > 2 * OV.SL + Math.PI * OV.R - 4;
    let vDes = r.vDes; if (inTurn) vDes = Math.min(vDes, (r.boost > 0 ? 21 : r.nitro > 0 ? 18.5 : 16.5) * (r.lateBrake ? 1.06 : 1) * Math.sqrt(Math.max(.5, (OV.R + r.lat) / OV.R)));
    if (r.wrong) vDes = Math.min(vDes, 7);
    const pow = r.wrong ? 1 : r.boost > 0 ? 2.3 : r.nitro > 0 ? 1.8 : 1, e = vDes - fwd;
    let force = e > 0 ? Math.min(1, e * .5) * TUNE.ENGINE * pow * (r.extra || 1) * (r.launch && fwd < 10 ? r.launch : 1) : 0, brake = e < -1 ? Math.min(1, -e * .25) * TUNE.BRAKE * (r.lateBrake ? 1.6 : 1) : 0, st = steer;
    // stuck (nose in the wall, wedged against another truck): back up with the wheels turned the other way, then go again
    const inCars = sm > 1 && sm < OV.SL;   // on the front straight's car pile: no backing up (it drives over them)
    if (h.going && !r.done && vDes > 3 && fwd < 1 && !t.revT && !inCars) { t.stillT = (t.stillT || 0) + dt; if (t.stillT > 1.2) { t.stillT = 0; t.revT = 1.1; } } else t.stillT = 0;
    if (t.revT) { t.revT = Math.max(0, t.revT - dt); force = -TUNE.ENGINE * .8; brake = 0; st = -steer || TUNE.STEER;
      if (t.revT === 0) { const side = r.lat > 0 ? -1 : 1; t.detour = { lat: side * (OV.W / 2 - 1.2), k: 2.4 }; } }   // done backing up: go around, the other way
    r.braking = fwd > 3 ? Math.min(1, brake / TUNE.BRAKE) : 0;   // (the brakes glow when they work hard)
    for (let i = 0; i < 4; i++) {
      t.v.setWheelSteering(i, t.front[i] ? st : -st * .55);
      t.v.setWheelEngineForce(i, -force * (r.heavy ? 1.6 : 1));   // (minus: this axle setup drives forward with negative force)
      t.v.setWheelBrake(i, brake + (r.done && fwd < 1 ? .5 : 0));
    }
    return fwd;
  }

  return {
    world, trucks, props, TUNE,
    // one frame of the race. h = { going, s0, onHit(truck, otherTruckOrNull, strength), onLand(truck, strength), onCrush(prop) }
    step(dt, h) { lastH = h;
      // AI first (uses last frame's position), then the physics in fixed steps
      trucks.forEach(t => {
        const { r } = t;
        if (r.vic) {                                    // the winner doing donuts: the game moves it; physics just follows (others bump into it)
          if (!t.kin) { t.kin = true; t.body.setBodyType(R.RigidBodyType.KinematicPositionBased, true); }
          const T = r.truck; t.body.setNextKinematicTranslation({ x: T.position.x, y: T.position.y, z: T.position.z });
          T.quaternion.setFromEuler(T.rotation); t.body.setNextKinematicRotation({ x: T.quaternion.x, y: T.quaternion.y, z: T.quaternion.z, w: T.quaternion.w });
          return;
        }
        if (t.heave || t.spawn) return; t.driving = true;
      });
      const n = Math.max(1, Math.min(8, Math.round(dt / world.timestep)));   // keeps up even on a phone running at 15 frames a second
      for (let k = 0; k < n; k++) {
        // trucks that end up tangled or jammed together push apart (sideways too, even off the track), so they never stay stuck to each other
        for (let i = 0; i < trucks.length; i++) for (let j = i + 1; j < trucks.length; j++) {
          const A = trucks[i], B = trucks[j]; if (A.kin || B.kin || A.heave || B.heave || A.spawn || B.spawn) continue;
          const pa = A.body.translation(), pb = B.body.translation(), dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz);
          if (d > 3.6 || d < .01 || Math.abs(pb.y - pa.y) > 2.5) continue;
          const k = (3.6 - d) * 9 * world.timestep, nx = dx / d * k, nz = dz / d * k, va = A.body.linvel(), vb = B.body.linvel();
          A.body.setLinvel({ x: va.x - nx, y: va.y, z: va.z - nz }, true); B.body.setLinvel({ x: vb.x + nx, y: vb.y, z: vb.z + nz }, true);
        }
        t0 += world.timestep;
        // stuck against a car or a school bus: it climbs up and over (slowly, pushing), crushing it on the way, instead of sitting there
        trucks.forEach(t => {
          if (t.kin || t.heave || t.spawn || t.roll || !h.going || t.r.done || !(t0 - (t.propAt || -9) < .35) || (t.fwd || 0) > 5) return;
          const b = t.body, lv = b.linvel(), q = b.rotation(); _f.set(1, 0, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w));
          const up = Math.min(3.2, lv.y + 9 * world.timestep), push = 6 * world.timestep;
          b.setLinvel({ x: lv.x + _f.x * push, y: Math.max(lv.y, up), z: lv.z + _f.z * push }, true);
        });
        trucks.forEach(t => { if (!t.kin && !t.heave && !t.spawn) { t.fwd = drive(t, world.timestep, h); t.v.updateVehicle(world.timestep); } });   // the drivers react every physics step, not just every frame (slow phones drive as well as fast ones)
        world.step(events);
        trucks.forEach(t => { if (!t.kin && !t.heave && !t.spawn) { launch(t); if (t.roll) rollBack(t, world.timestep); else levelOut(t); } });
        events.drainContactForceEvents(e => {
          const a = byCol.get(e.collider1()), b = byCol.get(e.collider2()), f = e.totalForceMagnitude();
          [[a, b], [b, a]].forEach(([x, y]) => {
            if (x && x.r && y && y.r && f > 700) x.bumpAt = t0;
            if (x && x.r && h.onHit) h.onHit(x.r, y && y.r ? y.r : null, f);
            if (x && x.kind && x.kind !== 'parked' && y && y.r) { y.propAt = t0; y.prop = x; if (!x.crushed) checkCrush(x, y, h); }   // (propAt: it's pushing on a car or bus)
          });
        });
      }
      // read everything back
      trucks.forEach(t => {
        const { r } = t, b = t.body;
        if (t.kin) return;
        if (t.spawn) {   // respawned: sits on the track flashing (a ghost nobody can hit), then takes off
          t.spawn.k -= dt; r.v = 0; r.air = false; r.flipped = false;
          r.truck.visible = t.spawn.k <= 0 || Math.floor(t.spawn.k * 7) % 2 === 0;
          if (t.spawn.k <= 0) { t.spawn = null; r.truck.visible = true; b.setBodyType(R.RigidBodyType.Dynamic, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); t.col.setEnabled(true); t.balls.forEach(c => c.setEnabled(true)); t.bestT = 0; t.bestS = r.s; }
          return;
        }
        if (t.heave) {
          const H = t.heave; H.k = Math.min(1, H.k + dt / .8); const e = H.k * H.k * (3 - 2 * H.k), qq = H.q0.clone().slerp(H.q1, e);
          const y = Math.max(0, H.p0.y * (1 - e)) + Math.sin(H.k * Math.PI) * 1.4;
          b.setNextKinematicTranslation({ x: H.p0.x, y, z: H.p0.z }); b.setNextKinematicRotation({ x: qq.x, y: qq.y, z: qq.z, w: qq.w });
          r.truck.position.set(H.p0.x, y, H.p0.z); r.truck.quaternion.copy(qq); r.v = 0; r.flipped = H.k < .6;
          if (H.k >= 1) { t.heave = null; b.setBodyType(R.RigidBodyType.Dynamic, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); if (h.onLand) h.onLand(r, 4); }
          return;
        }
        const p = b.translation(), q = b.rotation(), lv = b.linvel();
        r.truck.position.set(p.x, p.y, p.z); r.truck.quaternion.set(q.x, q.y, q.z, q.w);
        const pr = progress(t); r.s = pr.s; r.lat = pr.lat; r.v = Math.max(0, t.fwd || 0); r.y = p.y;
        let touching = 0; for (let i = 0; i < 4; i++) if (t.v.wheelIsInContact(i)) touching++;
        const air = touching === 0; r.air = air && p.y > .4;
        if (air) t.airT += dt;
        else { if (t.airT > .25 && h.onLand) h.onLand(r, Math.max(0, -t.lastVy)); t.airT = 0; }
        t.lastVy = lv.y;
        // springs: feed the truck's own spring animation from the real suspension (so wings, ladders, the tree all react)
        const su = r.truck.userData.susp;
        if (su) {
          let cF = 0, cR = 0; for (let i = 0; i < 4; i++) { const c = (TUNE.REST - (t.v.wheelSuspensionLength(i) || TUNE.REST)) / 2; if (t.front[i]) cF += c; else cR += c; }
          const kick = (cF - t.comp[0]) / dt * .25, kickR = (cR - t.comp[1]) / dt * .25; t.comp = [cF, cR];
          if (Number.isFinite(kick) && Number.isFinite(kickR)) { su.vF += kick; su.vR += kickR; }
        }
        // on its side or roof and barely moving: the driver guns it and rocks it back onto its wheels
        const up = upY(q);
        if (up < .45 && (Math.hypot(lv.x, lv.z) < 3 || t.upsideT > 0 || up < 0)) t.upsideT += dt; else t.upsideT = 0;   // on its roof: heave even if it's still sliding
        r.flipped = up < .45;
        // the rollover: it stays where it is, still in the race, and the driver rolls it back over (rollBack below)
        if (t.upsideT > .5 && !t.roll) { t.roll = { t: 0, side: 0 }; if (h.onRoll) h.onRoll(r); }
        r.rolling = !!t.roll;
        // way out past the sidelines, or off the track for a long time (lost): respawn. A quick trip off the track is fine, they drive back on
        const out = Math.abs(pr.lat) > OV.W / 2 + 1.2, far = fromMid(p) > ARENA + 1;
        t.offT = far && h.going ? (t.offT || 0) + dt : 0; t.lostT = out && h.going ? (t.lostT || 0) + dt : 0; if (t.lostT > 7) t.offT = 2;
        // two trucks clipped into each other and hooked together (they can rock each other forever without the stuck timer running):
        // after a moment the one behind respawns
        let hook = null; trucks.forEach(o => { if (o === t || o.spawn) return; const q2 = o.body.translation(); if (Math.hypot(q2.x - p.x, q2.y - p.y, q2.z - p.z) < 2.4) hook = o; });
        t.hookT = hook && h.going && !r.done ? (t.hookT || 0) + dt : 0;
        const unhook = t.hookT > 1.5 && hook && r.s <= hook.r.s;
        if ((unhook || t.upsideT > 11 || t.offT > 1 || t.bestT > 5 || p.y < -5 || !Number.isFinite(p.x)) && h.going && !r.done) { respawn(t, h); return; }   // crashed: stays a moment, then respawns
        if (r.s > t.bestS + .5) { t.bestS = r.s; t.bestT = 0; } else if (h.going && !r.done && !t.heave && !t.roll && !r.flipped) t.bestT += dt;   // (rolling back over isn't being stuck)
      });
      props.forEach(pp => { const p = pp.body.translation(), q = pp.body.rotation(); pp.m.position.set(p.x, p.y, p.z); if (!pp.crushed || pp.kind === 'bus') pp.m.quaternion.set(q.x, q.y, q.z, q.w); });
    },
    // a bite: knocks another truck sideways, on top of however it's already moving
    bite(r, other, v) { const a = trucks.find(x => x.r === r), t = trucks.find(x => x.r === other); if (!a || !t || t.spawn || t.kin || t.roll) return; const p = a.body.translation(), q = t.body.translation(), l = t.body.linvel(), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
      t.body.setLinvel({ x: l.x + dx / d * v, y: l.y + 1, z: l.z + dz / d * v }, true); },
    // a sneeze: hops up and lurches to one side, on top of however it's already moving
    hop(r, up, side) {
      const t = trucks.find(x => x.r === r); if (!t || t.spawn || t.kin || t.roll) return;
      const l = t.body.linvel(), yaw = yawOf(t.body.rotation()); t.body.setLinvel({ x: l.x * .75 + Math.sin(yaw) * side, y: Math.max(l.y, up), z: l.z * .75 + Math.cos(yaw) * side }, true);
    },
    // knock a truck back (it ran into a character on the sidelines): sends it bouncing off the way it came
    shove(r, dx, dz, v) { const t = trucks.find(x => x.r === r); if (!t || t.spawn || t.kin) return; const lv = t.body.linvel(); t.body.setLinvel({ x: dx * v, y: Math.max(lv.y, 2.2), z: dz * v }, true); },
    // a wheel came off: the truck lurches onto that side (side: +1 / -1, its own left and right)
    tip(r, side) { const t = trucks.find(x => x.r === r); if (!t || t.spawn || t.kin || t.heave) return; const y = yawOf(t.body.rotation()), a = t.body.angvel(), l = t.body.linvel(), k = 1.8 * side;
      t.body.setAngvel({ x: a.x + Math.cos(y) * k, y: a.y, z: a.z - Math.sin(y) * k }, true); t.body.setLinvel({ x: l.x * .6, y: l.y, z: l.z * .6 }, true); },
    // put it back on the track now (after it lost a wheel); shorter flashing than after a crash, so a lost wheel doesn't lose the race
    respawnNow(r) { const t = trucks.find(x => x.r === r); if (t && lastH && !t.spawn && !t.kin) { respawn(t, lastH); t.spawn.k = 1.5; } else if (lastH && lastH.onHeave) lastH.onHeave(r); },
    wheelSpin(r) { const t = trucks.find(x => x.r === r); return t ? t.v.wheelRotation(0) : 0; },
    dispose() { try { world.free(); } catch (e) {} },
  };

  // a truck on top of a car or bus squashes it (then it's flatter, so the box gets lower too)
  function checkCrush(p, t, h) {
    const tp = t.body.translation(), lv = t.body.linvel(), fast = Math.hypot(lv.x, lv.z) > 3;
    // buses only crush from above (land on them off the jump); a car also gets flattened when a monster truck drives into it
    if (p.kind === 'bus' ? tp.y < p.m.position.y + p.hy * .75 : !(fast || tp.y > p.m.position.y + p.hy * .6)) return;   // a truck up on it (landed or climbed) flattens it
    p.crushed = true;
    const keep = p.kind === 'bus' ? .35 : .6, ny = p.hy * keep;   // a smashed bus is flat enough to drive across
    world.removeCollider(p.col, false);
    p.col = world.createCollider(R.ColliderDesc.cuboid(p.hx, ny, p.hz).setTranslation(p.off.x, ny, p.off.z).setDensity(p.kind === 'bus' ? 1.2 : .25).setFriction(.8), p.body);
    if (h.onCrush) h.onCrush(p.m, p.kind);
  }
  // off the end of a jump: a real launch (like the old game: enough to clear the buses after the back-straight jump). Checked every physics step.
  function launch(t) {
    const b = t.body, p = b.translation(), o = ovalProject(OV, p.x, p.z), sm = o.s, r = t.r;
    if (t.prevSm !== undefined && p.y > .3) [[OV.RAMP_S1, 12, 6.5], [OV.FR_S1, 12, 5.5]].forEach(([s1, vMin, vy]) => {
      if (t.prevSm < s1 && sm >= s1 && sm < s1 + 3 && (t.fwd || 0) > 5) {
        t.sloppy = Math.random() < TUNE.SLOPPY * (r.steady ? .25 : r.lucky ? .45 : r.bouncy ? 1.3 : 1);
        const yaw = yawOf(b.rotation()), lv = b.linvel(), vf = Math.max(vMin, t.fwd) * (r.lift || 1) ** .5;
        b.setLinvel({ x: Math.cos(yaw) * vf, y: Math.max(lv.y, vy * (r.lift || 1)), z: -Math.sin(yaw) * vf }, true);
      }
    });
    t.prevSm = sm;
  }
  // in the air the driver works the gas and the brake to bring the truck level, like real monster truck drivers, so it lands on all four and
  // bounces instead of coming down on its back tires and going over. It's a nudge, not magic: a truck that just got hit in the air, or
  // is already most of the way over, tumbles.
  function levelOut(t) {
    const b = t.body, p = b.translation(); if (p.y < .5 || t.sloppy || t0 - (t.bumpAt || -9) < .6) return;
    for (let i = 0; i < 4; i++) if (t.v.wheelIsInContact(i)) return;
    const q = b.rotation(); _v.set(0, 1, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)); if (_v.y < .35) return;
    const av = b.angvel(), k = TUNE.LEVEL;
    b.setAngvel({ x: av.x + (-_v.z * 3.2 - av.x) * k, y: av.y * .98, z: av.z + (_v.x * 3.2 - av.z) * k }, true);
  }
  // rolling back over (like real drivers do, spinning the tires): first it rocks side to side, more and more, then it swings all the way over
  // onto its wheels. Now and then the first try doesn't quite make it: it tips up, hangs there, and falls back before the one that does.
  // It is a real push on a real truck: other trucks, cars and walls can still bump it, and then it just keeps trying.
  function rollBack(t, dt) {
    const b = t.body, q = b.rotation(), L = t.roll; L.t += dt;
    _q.set(q.x, q.y, q.z, q.w); _v.set(0, 1, 0).applyQuaternion(_q); _f.set(1, 0, 0).applyQuaternion(_q);
    const up = _v.y, av = b.angvel(), lv = b.linvel();
    if (up > .8) { b.setAngvel({ x: av.x * .6, y: av.y * .6, z: av.z * .6 }, true); if ((L.okT = (L.okT || 0) + dt) > .12) { t.roll = null; t.upsideT = 0; t.stillT = 0; t.revT = 0; t.bestT = 0; } return; }
    L.okT = 0;
    let ax = -_v.z, az = _v.x; const m = Math.hypot(ax, az);                       // the shortest way back up is a turn around this line
    if (!L.side) L.side = Math.sign(ax * _f.x + az * _f.z) || 1;
    let w, wx, wy, wz;
    if (!L.rock) { L.rock = 1 + Math.random() * .8; L.tease = !L.tries && Math.random() < .35; }
    if (L.t < L.rock) { w = Math.sin(L.t / .62 * Math.PI * 2) * (1.2 + 2 * L.t / L.rock) * L.side; wx = _f.x * w; wy = _f.y * w; wz = _f.z * w; }   // rocking
    else {
      if (!L.go) { L.go = true; b.setLinvel({ x: lv.x * .6, y: Math.max(lv.y, 3.2), z: lv.z * .6 }, true); }
      if (L.tease && L.t > L.rock + .42) { L.t = .35; L.rock = .95; L.go = false; L.tease = false; L.tries = 1; return; }   // so close... it falls back
      if (m > .35) { w = 1.2 + 3.6 * Math.min(1, (1 - up) / 1.2); wx = ax / m * w; wy = av.y * .9; wz = az / m * w; }
      else { w = 4.8 * L.side; wx = _f.x * w; wy = _f.y * w; wz = _f.z * w; }     // flat on its roof: over its long side
      if (L.t > L.rock + 1.9) { L.t = 0; L.go = false; L.side = 0; L.rock = 0; L.tries = 1; }                          // didn't make it: rock and go again
    }
    const k = .3; b.setAngvel({ x: av.x + (wx - av.x) * k, y: av.y + (wy - av.y) * k, z: av.z + (wz - av.z) * k }, true);
  }
  // respawn: back on the track where it crashed (past the buses if it got hung up on them), facing the right way,
  // flashing for 3 seconds as a ghost, then it drives off. (Replaces the old hop/pop and the heave.)
  function respawn(t, h) {
    const r = t.r; let s = r.s;
    const sm = ((h.s0 + s) % OV.P + OV.P) % OV.P, busEnd = busEndS();
    if (sm > OV.RAMP_S0 - 2 && sm < busEnd) s += busEnd - sm;   // crashed on the jump or the buses: comes back on the far side
    r.s = s; t.sAt = s; t.raw = null; t.bestS = s; t.bestT = 0; t.upsideT = 0; t.offT = 0; t.lostT = 0; t.revT = 0; t.stillT = 0; t.detour = null; t.roll = null; r.rolling = false; r.wrong = false; t.pp = null;
    // a clear spot: never on top of another truck (two that crashed together used to come back together, still stuck)
    let a = null;
    for (const ds of [0, 7, -7, 14]) { for (const lat of [r.latT || 0, -4.5, 4.5, -1.5, 1.5]) {
      const c = ovalAt(h.s0 + s + ds, lat), clear = trucks.every(o => { if (o === t) return true; const op = o.body.translation(); return Math.hypot(op.x - c.x, op.z - c.z) > 5.5; });
      if (clear) { a = c; s += ds; r.s = s; t.sAt = s; t.bestS = s; break; } } if (a) break; }
    if (!a) a = ovalAt(h.s0 + s, r.latT || 0);
    const q = yawQ(a.yaw), b = t.body;
    b.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
    b.setTranslation({ x: a.x, y: .05, z: a.z }, true); b.setRotation(q, true); b.setNextKinematicTranslation({ x: a.x, y: .05, z: a.z }); b.setNextKinematicRotation(q);
    t.col.setEnabled(false); t.balls.forEach(c => c.setEnabled(false));
    r.truck.position.set(a.x, .05, a.z); r.truck.quaternion.set(q.x, q.y, q.z, q.w);
    t.spawn = { k: 3 }; if (h.onHeave) h.onHeave(r);
  }
  function busEndS() {   // just past the last school bus after the back jump
    if (busEndS.memo) return busEndS.memo;
    let e = OV.RAMP_S1 + 2; props.forEach(p => { if (p.kind !== 'bus') return; const o = ovalProject(OV, p.m.position.x, p.m.position.z).s; if (o > OV.RAMP_S1 - 2 && o < OV.RAMP_S1 + 30) e = Math.max(e, o + Math.max(p.hx, p.hz) + 2.5); });
    return busEndS.memo = e;
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// The big jump (stunt screen) on real physics: the same trucks as the race (heavy body on four sprung wheels), driven
// flat out down their lane, up the ramp, over the row of school buses (solid: come up short and you hit them) and down
// the landing ramp. Nothing is scripted: how far it flies, how it lands and whether it noses over all come from the physics.
// opts: { THREE, tireR, ramps: [{ x0, x1, h, z, w, down }], buses: [meshes], trucks: [{ truck, z, delay }], vTop }
export function createPhysicsJump(opts) {
  const { THREE, tireR } = opts, R = RAPIER, world = new R.World({ x: 0, y: -TUNE.G, z: 0 });
  world.timestep = 1 / 60;
  const fixed = (desc, col) => world.createCollider(col, world.createRigidBody(desc));
  fixed(R.RigidBodyDesc.fixed().setTranslation(0, -.5, 0), R.ColliderDesc.cuboid(90, .5, 90).setFriction(1.1));
  opts.ramps.forEach(({ x0, x1, h, z, w, down }) => {   // wedges: up ramp rises toward x1, landing ramp falls toward x1
    const pts = []; [[x0, down ? h : 0], [x1, down ? 0 : h], [x0, 0], [x1, 0]].forEach(([x, y]) => [z - w / 2, z + w / 2].forEach(zz => pts.push(x, y, zz)));
    fixed(R.RigidBodyDesc.fixed(), R.ColliderDesc.convexHull(new Float32Array(pts)).setFriction(1));
  });
  const box = new THREE.Box3();
  opts.buses.forEach(m => { m.updateMatrixWorld(true); box.setFromObject(m); const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    fixed(R.RigidBodyDesc.fixed().setTranslation(c.x, c.y, c.z), R.ColliderDesc.cuboid(s.x / 2, s.y / 2, s.z / 2).setFriction(.6)); });
  const trucks = opts.trucks.map(o => {
    const T = o.truck; T.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(T.matrixWorld).invert(), wl = T.userData.wheels.map(w => w.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv));
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(T.position.x, T.position.y + .05, T.position.z).setLinearDamping(.05).setAngularDamping(.6).setCcdEnabled(true).setCanSleep(false));
    const C = TUNE.CHASSIS, mass = TUNE.MASS;
    world.createCollider(R.ColliderDesc.cuboid(C[0], C[1], C[2]).setTranslation(0, TUNE.CHASSIS_Y, 0).setMass(mass * .3).setFriction(.4).setRestitution(.25), body);
    wl.forEach(p => world.createCollider(R.ColliderDesc.ball(tireR * .8).setTranslation(p.x, TUNE.REST + tireR * .2, p.z).setMass(.01).setFriction(.2).setRestitution(.1), body));
    const m7 = mass * .7; body.setAdditionalMassProperties(m7, { x: 0, y: TUNE.COM_Y, z: 0 }, { x: m7 * .6, y: m7 * 1.8, z: m7 * 1.5 }, { x: 0, y: 0, z: 0, w: 1 }, true);
    const v = world.createVehicleController(body);
    v.indexUpAxis = 1; v.setIndexForwardAxis = 0;
    wl.forEach((p, i) => {
      v.addWheel({ x: p.x, y: tireR + TUNE.REST - .2, z: p.z }, { x: 0, y: -1, z: 0 }, { x: 0, y: 0, z: -1 }, TUNE.REST, tireR);
      v.setWheelSuspensionStiffness(i, TUNE.K); v.setWheelSuspensionCompression(i, TUNE.DAMP_C); v.setWheelSuspensionRelaxation(i, TUNE.DAMP_R);
      v.setWheelMaxSuspensionTravel(i, TUNE.TRAVEL); v.setWheelFrictionSlip(i, TUNE.SLIP); v.setWheelSideFrictionStiffness(i, TUNE.SIDE);
    });
    return { o, T, body, v, front: wl.map(p => p.x > 0), fwd: 0, airT: 0, maxAir: 0, landed: 0, lastVy: 0 };
  });
  const _q = new THREE.Quaternion(), _f = new THREE.Vector3(), _v = new THREE.Vector3();
  const yawOf = q => { _f.set(1, 0, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)); return Math.atan2(-_f.z, _f.x); };
  let acc = 0, t = 0;
  return {
    trucks,
    // one frame. h = { go: seconds since the green light, stopX: where they should be stopped by, onLand(truck, strength) }
    step(dt, h) {
      acc += Math.min(dt, .1);
      while (acc >= world.timestep) {
        acc -= world.timestep; t += world.timestep;
        trucks.forEach(k => {
          const b = k.body, q = b.rotation(), lv = b.linvel(), p = b.translation(), yaw = yawOf(q);
          k.fwd = Math.cos(yaw) * lv.x - Math.sin(yaw) * lv.z;
          const going = h.go - (k.o.delay || 0) > 0, past = p.x > h.stopX - 10;
          const vDes = !going ? 0 : past ? 0 : opts.vTop;
          const e = vDes - k.fwd, force = e > 0 ? Math.min(1, e * .6) * TUNE.ENGINE * 1.7 : 0, brake = past ? .22 : e < -1 ? .15 : 0;   // gentle: a hard stop tipped them onto their nose
          let err = -yaw * 2 + (k.o.z - p.z) * .25; const st = Math.max(-TUNE.STEER, Math.min(TUNE.STEER, err));   // hold the lane, nose straight
          for (let i = 0; i < 4; i++) { k.v.setWheelSteering(i, k.front[i] ? st : -st * .55); k.v.setWheelEngineForce(i, -force); k.v.setWheelBrake(i, brake); }
          k.v.updateVehicle(world.timestep);
          // in the air the driver works the throttle and brake to hold the nose at the landing ramp's angle (like real drivers do)
          let touching = 0; for (let i = 0; i < 4; i++) if (k.v.wheelIsInContact(i)) touching++;
          if (!touching && p.y > .6 && opts.airPitch != null) {
            _f.set(1, 0, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)); const pitch = Math.asin(Math.max(-1, Math.min(1, _f.y))), av = b.angvel();
            const want = Math.max(-2.5, Math.min(2.5, (opts.airPitch - pitch) * 3)); b.setAngvel({ x: av.x * .9, y: av.y * .9, z: av.z + (want - av.z) * .08 }, true);
          }
          // tipped over and stuck: the crew sets it back on its wheels where it is
          const up = _v.set(0, 1, 0).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)).y;
          k.upT = up < .3 && Math.hypot(lv.x, lv.y, lv.z) < 2 ? (k.upT || 0) + world.timestep : 0;
          if (k.upT > 1.5) { k.upT = 0; b.setTranslation({ x: p.x, y: p.y + 1.2, z: k.o.z }, true); b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); }
        });
        world.step();
      }
      trucks.forEach(k => {
        const b = k.body, p = b.translation(), q = b.rotation(), lv = b.linvel();
        k.T.position.set(p.x, p.y, p.z); k.T.quaternion.set(q.x, q.y, q.z, q.w);
        let touching = 0; for (let i = 0; i < 4; i++) if (k.v.wheelIsInContact(i)) touching++;
        if (touching === 0 && p.y > .4) { k.airT += dt; k.maxAir = Math.max(k.maxAir, k.airT); }
        else { if (k.airT > .25) { k.landed++; if (h.onLand) h.onLand(k, Math.max(0, -k.lastVy)); } k.airT = 0; }
        k.lastVy = lv.y;
      });
    },
    dispose() { try { world.free(); } catch (e) {} },
  };
}
