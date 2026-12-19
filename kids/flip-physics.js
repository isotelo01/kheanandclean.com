/* Backflip ramp: real-time 2D rigid-body physics for a monster truck (side view, truck drives toward +x).
   The truck is one solid body with a weight (mass), a center of gravity and a spin inertia. Each tire is a spring
   pushing off the ground, the engine pushes through the tires that touch, and the roof and bumpers can hit the dirt too.
   Nothing is scripted: the curved kicker pushes the front up first, then the rear wheels push the back up off the lip,
   and that is what starts the flip. In the air the driver can gas (spinning the tires tips the nose up, more flip)
   or brake (nose down, less flip), like real monster truck drivers. Whether it lands on its wheels is up to the physics. */

export const FG = 18;                       // gravity
const MU = 1.1, WHEEL_X = 1.2;
export let AIR_TQ = 4.2;   // how hard gas/brake in the air twists the truck
export function setAirTq(v) { AIR_TQ = v; }

// the course: flat run-up, a curved kicker ending steep, a gap, then a landing ramp that slopes down
export const COURSE = (() => {
  const R = 5.2, A = 60 * Math.PI / 180, lipX = R * Math.sin(A), lipY = R * (1 - Math.cos(A));
  const L0 = lipX + 6, LH = 6, B = 24 * Math.PI / 180, L1 = L0 + LH / Math.tan(B);
  return { R, A, lipX, lipY, L0, LH, B, L1, startX: -34, endX: L1 + 26 };
})();
export function ground(x) {
  const C = COURSE;
  if (x <= 0) return { y: 0, s: 0 };
  if (x <= C.lipX) { const p = Math.asin(Math.min(1, x / C.R)); return { y: C.R * (1 - Math.cos(p)), s: p }; }
  if (x < C.L0) return { y: 0, s: 0 };
  if (x < C.L1) return { y: C.LH - (x - C.L0) * Math.tan(C.B), s: -C.B };
  return { y: 0, s: 0 };
}

// each truck's build: weight in tons, where the center of gravity sits (cx: + toward the front, cy: height),
// how hard the spin is (k2, size of the truck), engine power
export const BUILDS = {
  'Flame Fang':   { m: 4.5, cx: 0,    cy: 1.85, k2: 1.9, pow: 1.0 },
  'Bone Crusher': { m: 5.0, cx: -.08, cy: 1.8,  k2: 1.9, pow: 1.05 },
  'Thunder Bolt': { m: 4.3, cx: .04,  cy: 1.85, k2: 1.9, pow: 1.15 },
  'Dragon Roar':  { m: 4.9, cx: 0,    cy: 1.95, k2: 2.0, pow: 1.0 },
  'Tyda Mad':     { m: 5.4, cx: .06,  cy: 1.9,  k2: 2.1, pow: 1.05 },
  'Rainbow':      { m: 4.0, cx: -.05, cy: 1.9,  k2: 1.85, pow: 1.0 },
  'Five Alarm':   { m: 6.5, cx: -.2,  cy: 2.1,  k2: 2.3, pow: 1.2, air: 1.4, boost: 1.1 },   // he hits the nitro on the run-up   // heavy and tall, ladder weight at the back, huge tires twist it hard in the air
  'Stinger':      { m: 5.8, cx: .14,  cy: 1.85, k2: 2.2, pow: 1.15, air: 1.2 },   // loader bucket up front makes him nose-heavy
  'Big Tow':      { m: 6.0, cx: -.15, cy: 1.85, k2: 2.1, pow: 1.1 },
  'Diablo':       { m: 4.2, cx: -.02, cy: 1.75, k2: 1.85, pow: 1.15 },   // light and low, sports car body
  'T-Rex':        { m: 5.2, cx: -.05, cy: 2.0,  k2: 2.1, pow: 1.05 },   // the dino rides up high and his long tail hangs off the back
  'Rotorhead':    { m: 4.8, cx: -.1,  cy: 2.05, k2: 2.2, pow: 1.1, air: 1.15 },   // light helicopter body up high, long tail boom; floats a little in the air
  'Khean & Clean': { m: 5.6, cx: -.05, cy: 2.1,  k2: 2.2, pow: 1.1 },   // tall work van, the extractor and water tank sit in the back
  'Rumble Shaker':   { m: 4.7, cx: .06,  cy: 1.85, k2: 1.9, pow: 1.1 }    // big engine up front makes him a little nose-heavy
};

// box = the truck body's outline in model space (origin on the ground between the wheels): {x0, x1, y0, y1}
// real = true: no made-up air twist. In the air the only control is the tires: gas spins them faster (the truck rotates back),
// brake stops them (the nose drops), using the real weight of the tires and real engine and brake strength
// opts (for other courses, like the title screen): ground(x) → {y, s}, startX, speed, cruise (just keep driving: no flip, no driver)
export function makeFlipper(build, box, rnd = Math.random, real = false, opts = {}) {
  const G = opts.ground || ground;
  const b = build, m = b.m, I = m * b.k2;
  const kW = m * FG / .26, cW = m * 6.5;    // tire springs and dampers (sized to the weight)
  const rel = (x, y) => [x - b.cx, y - b.cy];
  const wheels = [rel(-WHEEL_X, 1), rel(WHEEL_X, 1)];
  const hull = [rel(box.x0, box.y1), rel(box.x1, box.y1), rel(box.x0, box.y0 + .2), rel(box.x1, box.y0 + .2), rel(0, box.y1)];
  const speed = opts.speed ?? 22 * Math.sqrt(b.pow) * (1 - (m - 4.5) * .025) * (b.boost || 1) + (rnd() - .5) * 2.2;   // run-up speed: every try is a little different
  const skill = .75 + rnd() * .35;          // how well the driver times the gas in the air
  const S = {
    x: (opts.startX ?? COURSE.startX) + b.cx, y: b.cy, vx: opts.cruise ? speed : 0, vy: 0, th: 0, om: 0, m, I, b,
    phase: 'run', air: 0, wasAir: false, airTime: 0, turned: 0, contacts: 0, roofHit: false,
    wheelSpin: 0, ww: 0, real, u: 0, speed, skill, miss: (rnd() - .5) * 1.1, impact: 0, landed: false, result: null, t: 0, settle: 0
  };
  const tmp = { c: 0, s: 0 };
  function world(r) { const c = Math.cos(S.th), s = Math.sin(S.th); return [S.x + r[0] * c - r[1] * s, S.y + r[0] * s + r[1] * c]; }
  function step(h) {
    let fx = 0, fy = -m * FG, tq = 0, nWheel = 0, nHull = 0;
    const c = Math.cos(S.th), s = Math.sin(S.th);
    // tires
    const touch = [];
    for (const r of wheels) {
      const rx = r[0] * c - r[1] * s, ry = r[0] * s + r[1] * c, px = S.x + rx, py = S.y + ry;
      const g = G(px), cs = Math.cos(g.s), sn = Math.sin(g.s);
      const d = 1 - (py - g.y) * cs;        // how far the tire is squashed into the dirt
      if (d > 0) touch.push({ rx, ry, g, cs, sn, d: Math.min(d, .55) });
    }
    const driving = S.phase === 'run' || S.phase === 'land';
    for (const w of touch) {
      nWheel++;
      const nx = -w.sn, ny = w.cs, tx = w.cs, ty = w.sn;
      const cx = w.rx - nx, cy = w.ry - ny;            // contact patch, relative to the center of gravity
      const vx = S.vx - S.om * cy, vy = S.vy + S.om * cx;
      const vn = vx * nx + vy * ny, vt = vx * tx + vy * ty;
      const N = Math.max(0, kW * w.d - cW * vn);
      let F = 0;
      if (driving) {
        const want = S.phase === 'run' ? S.speed : 0;
        const acc = Math.max(S.phase === 'run' ? -14 : -3.5, Math.min(b.boost && S.phase === 'run' && vt > 12 ? 14 : 9, 2.5 * (want - vt))) + FG * w.sn;   // after landing: ease off gently   // cruise control, plus enough push to climb
        F = Math.max(-MU * N, Math.min(MU * N, m * acc / touch.length));
      }
      F -= .02 * N * Math.sign(vt);                    // rolling drag
      const ffx = N * nx + F * tx, ffy = N * ny + F * ty;
      fx += ffx; fy += ffy; tq += cx * ffy - cy * ffx;
      if (N > m * FG * 2.2) S.impact = Math.max(S.impact, N / (m * FG));
    }
    // body hitting the dirt (roof, bumpers)
    for (const r of hull) {
      const rx = r[0] * c - r[1] * s, ry = r[0] * s + r[1] * c, px = S.x + rx, py = S.y + ry, g = G(px);
      const d = g.y - py; if (d <= 0) continue;
      nHull++;
      if (r === hull[0] || r === hull[1] || r === hull[4]) S.roofHit = true;
      const vx = S.vx - S.om * ry, vy = S.vy + S.om * rx;
      const N = Math.max(0, m * 300 * Math.min(d, .4) - m * 14 * vy), fr = -Math.sign(vx) * Math.min(.7 * N, m * 30 * Math.abs(vx));
      fx += fr; fy += N; tq += rx * N - ry * fr;
    }
    // in the air: spinning the tires (gas) or stopping them (brake) twists the truck the other way
    if (nWheel) S.ww = -(S.vx * c + S.vy * s);   // on the ground the tires roll with the truck (radius 1)
    else if (S.phase === 'air') {
      if (real) {
        const IW = m * .16, TE = m * 9 * b.pow, TB = m * 22;   // 4 big tires ~ 16% of the truck's spin weight; engine and brake torque at the tires
        let tw = 0;
        if (S.u > 0 && S.ww > -48) tw = -TE * S.u;                                   // gas: tires spin faster forward
        else if (S.u < 0 && S.ww < 0) tw = Math.min(-S.ww * IW / h, TB * -S.u);    // brake: tires slow toward stopped
        S.ww += tw / IW * h; tq -= tw;                                              // whatever twists the tires twists the truck the other way
      } else tq += S.u * AIR_TQ * 4.5 * b.k2 * b.pow * (b.air || 1);
    }
    S.vx += fx / m * h; S.vy += fy / m * h; S.om += tq / I * h;
    S.om *= 1 - .03 * h;
    S.x += S.vx * h; S.y += S.vy * h; S.th += S.om * h;
    S.contacts = nWheel; S.hullContacts = nHull;
  }
  // how far the truck will have turned when it comes down, if nothing changes
  function predict() {
    let x = S.x, y = S.y, vx = S.vx, vy = S.vy, t = 0;
    for (let i = 0; i < 200; i++) { t += .015; x += vx * .015; vy -= FG * .015; y += vy * .015; if (vy < 0 && y - ground(x).y <= b.cy + .35) break; }
    return { t, slope: ground(x).s };
  }
  function update(dt) {
    const n = Math.max(1, Math.ceil(dt / (1 / 900))), h = dt / n;
    for (let i = 0; i < n; i++) {
      step(h);
      if (!opts.cruise && S.phase === 'run' && S.contacts === 0 && S.x > COURSE.lipX - 2) { S.phase = 'air'; S.th0 = S.th; }
      if (S.phase === 'air') {
        S.airTime += h;
        if ((S.contacts > 0 || S.hullContacts > 0) && S.airTime > .25) { S.phase = 'land'; S.landed = true; }
      }
    }
    S.t += dt;
    S.turned = S.th;
    // the driver: aim to come down one full flip around, nose matching the landing slope
    if (S.phase === 'air') {
      S.think = (S.think || 0) - dt;
      if (S.think <= 0) {                  // the driver looks and decides a few times a second (not perfect)
        S.think = .12 + rnd() * .1;
        const p = predict(), aim = 2 * Math.PI + p.slope - .1 + S.miss, guess = S.th + S.om * p.t;
        S.u = Math.max(-1, Math.min(1, (aim - guess) / (1.1 * Math.max(.25, p.t)) * 2.2 * S.skill));
      }
      S.wheelSpin = S.u;
    } else S.u = 0;
    if (S.phase === 'land' && !S.result) {
      S.settle += dt;
      const up = Math.cos(S.th);
      if (S.roofHit && S.settle > .2) S.result = 'crash';
      else if (S.settle > .8) S.result = up > .8 ? (S.th > 4 ? 'flip' : 'nope') : 'crash';
    }
    return S;
  }
  return { S, update, world, wheels, hull };
}
