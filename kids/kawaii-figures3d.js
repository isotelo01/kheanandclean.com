// 3D figures for the playable characters (Peaches, Biscuit, Bamboo, Puddles, Cloudy) — big heads, tiny bodies.
import * as THREE from "three";
import { zayZayFigure } from "./zay-zay3d.js?v=2";

const mat = (c, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...x });
function ball(g, r, c, pos, sc = [1, 1, 1], rot) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), typeof c === 'string' ? mat(c) : c);
  m.position.set(...pos); m.scale.set(...sc); if (rot) m.rotation.set(...rot); m.castShadow = true; g.add(m); return m;
}
function stick(g, r, len, c, pos, rot) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat(c));
  m.position.set(...pos); if (rot) m.rotation.set(...rot); g.add(m); return m;
}
function smile(g, y, z) {  // little "w" mouth
  [-1, 1].forEach(sd => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(.07, .022, 8, 16, Math.PI), mat('#2b1d22'));
    t.rotation.z = Math.PI; t.position.set(sd * .07, y, z); g.add(t);
  });
}
// the shared chibi body: big round head, tiny body, arms, feet, eyes and rosy cheeks
function chibi(o) {
  const g = new THREE.Group();
  const fur = mat(o.fur), limb = o.limb ? mat(o.limb) : fur;
  ball(g, .62, fur, [0, .85, 0], [1, 1.02, .95]);                    // body
  if (o.belly) ball(g, .42, o.belly, [0, .8, .3], [1, 1, .55]);
  ball(g, .22, limb, [-.62, .95, .12], [.8, 1.15, .8], [0, 0, .5]);  // arms
  ball(g, .22, limb, [.62, .95, .12], [.8, 1.15, .8], [0, 0, -.5]);
  ball(g, .24, limb, [-.3, .14, .12], [1, .55, 1.3]);                // feet
  ball(g, .24, limb, [.3, .14, .12], [1, .55, 1.3]);
  const head = ball(g, 1.05, fur, [0, 2.25, 0], [1.2, 1, 1.05]);
  head.receiveShadow = true;
  [-1, 1].forEach(sd => {
    ball(g, .13, '#2b1d22', [sd * .4, 2.32, 1.0], [1, 1.25, .5]);     // eyes
    ball(g, .045, '#ffffff', [sd * .4 + .04, 2.39, 1.07]);            // shine
    ball(g, .17, '#ff9ec4', [sd * .68, 2.05, .86], [1, .6, .3], [0, sd * .5, 0]);   // cheeks
  });
  return g;
}

const BUILD = {
  chompers() {   // Chompers the beaver: brown, big round eyes, big black nose, buck teeth, tuft of hair, whiskers, flat paddle tail
    const g = chibi({ fur: '#a8703f', belly: '#e8c49a' });
    [-1, 1].forEach(sd => {
      ball(g, .3, '#ffffff', [sd * .42, 2.4, .96], [1, 1.05, .45]);                  // big round eyes (cover the small ones)
      ball(g, .12, '#2b1d22', [sd * .4, 2.38, 1.1], [1, 1, .5]); ball(g, .04, '#ffffff', [sd * .37, 2.43, 1.15]);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(.42, .09, .08), mat('#4a2c16')); brow.position.set(sd * .44, 2.8, .9); brow.rotation.set(-.3, 0, -sd * .12); g.add(brow);
      ball(g, .24, '#a8703f', [sd * 1.15, 2.85, -.05], [1, 1, .6]); ball(g, .12, '#d9a77a', [sd * 1.16, 2.85, .06], [1, 1, .4]);   // round ears
      [.0, .1, .2].forEach((dy, k) => stick(g, .012, .55, '#2b1d22', [sd * 1.18, 2.02 - dy, .78], [0, 0, Math.PI / 2 + sd * (k - 1) * .15]));   // whiskers
    });
    ball(g, .2, '#2b1d22', [0, 2.05, 1.12], [1.3, .9, .7]);                                   // big nose
    ball(g, .05, '#ffffff', [-.08, 2.1, 1.25]);
    [-1, 1].forEach(sd => { const t = new THREE.Mesh(new THREE.BoxGeometry(.13, .22, .06), mat('#ffffff', { roughness: .3 })); t.position.set(sd * .07, 1.68, 1.06); g.add(t); });   // buck teeth
    const sm = new THREE.Mesh(new THREE.TorusGeometry(.26, .025, 8, 20, Math.PI), mat('#2b1d22')); sm.rotation.z = Math.PI; sm.position.set(0, 1.88, 1.05); g.add(sm);
    [-.14, 0, .14].forEach((x, k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.1, .32, 10), mat('#a8703f')); c.position.set(x, 3.28 + (k === 1 ? .06 : 0), .2); c.rotation.z = -x * 1.5; g.add(c); });   // tuft
    const tail = ball(g, .5, '#6b4226', [0, .45, -.95], [.75, .16, 1.25], [-.5, 0, 0]);   // flat paddle tail
    return g;
  },
  buttons() {   // Buttons the bunny: one big round ball (head and body together), long ears, dot eyes, tiny smile, purple shirt (no pants) with gold buttons and a pocket
    const g = new THREE.Group(), W = mat('#ffffff'), P = mat('#5b3fc4'), gold = mat('#ffd34d', { metalness: .6, roughness: .25 });
    const CY = 1.45, R = 1.3, onBall = (x, y, out = 0) => Math.sqrt(Math.max(0, R * R - x * x - (y - CY) * (y - CY))) + out;   // z of the ball's front at (x, y)
    const body = ball(g, R, W, [0, CY, 0]); body.receiveShadow = true;
    const coat = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 40, 28, 0, Math.PI * 2, Math.PI * .56, Math.PI * .2), P); coat.position.y = CY; coat.castShadow = true; g.add(coat);   // a purple shirt band, white bunny below (no pants)
    [-1, 1].forEach(sd => {
      ball(g, .24, P, [sd * 1.28, 1.05, .15], [.8, 1.2, .8], [0, 0, sd * .5]); ball(g, .15, W, [sd * 1.42, .78, .25]);   // sleeves + paws
      ball(g, .26, W, [sd * .42, .14, .3], [1, .55, 1.3]);                                      // feet
      ball(g, .26, W, [sd * .42, 3.25, -.05], [.75, 2.6, .55], [0, 0, -sd * .15]); ball(g, .14, '#ffb3c8', [sd * .42, 3.25, .08], [.7, 2.4, .3], [0, 0, -sd * .15]);   // ears
      ball(g, .07, '#2b1d22', [sd * .4, 1.85, onBall(sd * .4, 1.85)], [1, 1, .5]); ball(g, .025, '#ffffff', [sd * .38, 1.88, onBall(sd * .38, 1.88, .04)]);   // dot eyes
      stick(g, .015, .16, '#2b1d22', [sd * .5, 1.9, onBall(sd * .5, 1.9)], [0, 0, sd * 1.1]);      // lash
      ball(g, .15, '#ff9ec4', [sd * .66, 1.62, onBall(sd * .66, 1.62, -.06)], [1, .55, .3], [0, sd * .5, 0]);   // cheeks
    });
    smile(g, 1.62, onBall(0, 1.62));
    for (let i = 0; i < 3; i++) { const y = 1.12 - i * .18; ball(g, .065, gold, [0, y, onBall(0, y, .03)], [1, 1, .6]); }   // gold buttons
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(.32, .26, .05), mat('#4a30a8')); pocket.position.set(-.55, .95, onBall(-.55, .95)); pocket.rotation.y = -.45; g.add(pocket);
    return g;
  },
  rosie() {   // Rosie: a little girl with big brown hair, lash eyes, rosy cheeks, a striped pink/green/lilac shirt and a pink heart skirt
    const g = new THREE.Group(), SK = '#ffc9a8';
    ball(g, .6, '#c9f0f5', [0, 1.05, 0], [1, .9, .9]);                                         // shirt
    [['#ff6fc0', 1.3, .53], ['#8fe07a', 1.12, .6], ['#d7a6f5', .92, .59]].forEach(([c, y, r]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .045, 8, 32), mat(c)); t.position.y = y; t.rotation.x = Math.PI / 2; t.scale.z = 1; g.add(t); });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.5, .78, .42, 28), mat('#ffd0e4')); skirt.position.y = .6; skirt.castShadow = true; g.add(skirt);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ball(g, .06, '#ff5a9a', [Math.sin(a) * .68, .58, Math.cos(a) * .68], [1, 1, .5], [0, a, 0]); }   // hearts (little pink dots)
    [-1, 1].forEach(sd => {
      ball(g, .2, SK, [sd * .66, 1.08, .1], [.75, 1.3, .75], [0, 0, sd * .7]);                    // arms
      stick(g, .1, .32, SK, [sd * .2, .3, .05]); ball(g, .16, '#ff7ab8', [sd * .2, .1, .14], [1, .6, 1.4]);   // legs + pink shoes
      ball(g, .13, '#2b1d22', [sd * .4, 2.32, 1.0], [1, 1.25, .5]); ball(g, .045, '#ffffff', [sd * .4 + .04, 2.39, 1.07]);   // eyes
      [0, 1].forEach(k => stick(g, .014, .16, '#2b1d22', [sd * (.52 + k * .05), 2.5 + k * .04, .96], [0, 0, sd * (.8 + k * .4)]));   // lashes
      ball(g, .17, '#ff7fae', [sd * .66, 2.05, .86], [1, .6, .3], [0, sd * .5, 0]);              // cheeks
    });
    const head = ball(g, 1.0, SK, [0, 2.3, 0], [1.08, 1, 1]); head.receiveShadow = true;
    ball(g, 1.12, '#7a5a48', [0, 2.45, -.28], [1.3, 1.12, .85]);                                  // big brown hair behind
    ball(g, .5, '#7a5a48', [-.95, 1.75, -.25], [1, 1.2, .8]); ball(g, .5, '#7a5a48', [.95, 1.75, -.25], [1, 1.2, .8]);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.13, 40, 24, 0, Math.PI * 2, 0, Math.PI * .5), mat('#7a5a48'));      // hair all over the top, down to her forehead
    cap.position.set(0, 2.42, -.04); cap.scale.set(1.1, 1.04, 1.03); cap.rotation.x = -.34; cap.castShadow = true; g.add(cap);
    [[-.78, 2.76, .72, -.75, .5], [-.42, 2.8, .93, -.4, .3], [0, 2.82, 1.0, 0, .12], [.42, 2.8, .93, .4, -.3], [.78, 2.76, .72, .75, -.5]].forEach(b => ball(g, .3, '#7a5a48', [b[0], b[1], b[2]], [.98, .78, .4], [-.3, b[3], b[4]]));   // bangs
    [-1, 1].forEach(sd => { ball(g, .3, '#7a5a48', [sd * 1.02, 2.35, .3], [.62, 1.7, .8]); ball(g, .28, '#7a5a48', [sd * 1.02, 1.72, .2], [.75, 1.3, .8]); });   // long hair down both sides
    smile(g, 2.0, 1.0);
    return g;
  },
  zayzay() {   // Zay Zay, the little boy in the dinosaur shirt: built in zay-zay3d.js (the same Zay Zay as at the Monster Trucks race). He blinks, cheers and karate chops.
    return zayZayFigure();
  },
  kitty() {
    const g = chibi({ fur: '#ffd7b5', belly: '#fff1e4' });
    [-1, 1].forEach(sd => {
      const e = new THREE.Mesh(new THREE.ConeGeometry(.34, .62, 24), mat('#ffd7b5')); e.position.set(sd * .7, 3.12, 0); e.rotation.z = -sd * .35; g.add(e);
      const i = new THREE.Mesh(new THREE.ConeGeometry(.2, .38, 24), mat('#ffb3c8')); i.position.set(sd * .7, 3.08, .16); i.rotation.z = -sd * .35; g.add(i);
      [.0, .1].forEach((dy, k) => stick(g, .012, .5, '#c98a5e', [sd * 1.15, 2.12 - dy, .8], [0, 0, Math.PI / 2 + sd * (k ? -.12 : .12)]));
    });
    [-.18, 0, .18].forEach(x => stick(g, .045, .28, '#f0a060', [x, 3.12, .72], [.6, 0, 0]));   // forehead stripes
    ball(g, .06, '#ff7aa8', [0, 2.15, 1.1], [1.3, .9, .8]); smile(g, 2.02, 1.08);
    const fl = new THREE.Group(); fl.position.set(.62, 3.0, .62); g.add(fl);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ball(fl, .12, '#8fd3ff', [Math.cos(a) * .14, Math.sin(a) * .14, 0], [1, 1, .5]); }
    ball(fl, .09, '#ffe27a', [0, 0, .04]);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(.4, .08, 10, 24, Math.PI * 1.2), mat('#ffd7b5')); tail.position.set(.35, 1.0, -.55); tail.rotation.set(0, Math.PI / 2, .6); g.add(tail);
    return g;
  },
  puppy() {
    const g = chibi({ fur: '#fff3df', belly: '#ffffff' });
    [-1, 1].forEach(sd => ball(g, .3, '#c98a5e', [sd * 1.22, 2.1, .05], [.75, 1.6, .5], [0, 0, sd * .2]));   // floppy ears
    ball(g, .26, '#e8c49a', [.4, 2.34, .92], [1, 1, .4]);                       // eye patch
    ball(g, .13, '#2b1d22', [.4, 2.32, 1.02], [1, 1.25, .5]);                   // redraw the eye on top
    ball(g, .045, '#ffffff', [.44, 2.39, 1.09]);
    ball(g, .12, '#2b1d22', [0, 2.1, 1.12], [1.3, .9, .8]); smile(g, 1.95, 1.09);
    ball(g, .06, '#ff7aa8', [0, 1.88, 1.07], [1, 1.3, .6]);                     // little tongue
    const collar = new THREE.Mesh(new THREE.TorusGeometry(.48, .07, 10, 32), mat('#4fb3ff')); collar.position.set(0, 1.38, 0); collar.rotation.x = Math.PI / 2; g.add(collar);
    ball(g, .1, mat('#ffd34d', { metalness: .6, roughness: .25 }), [0, 1.25, .5]);
    const tail = ball(g, .14, '#fff3df', [0, .9, -.65], [.8, .8, 1.6], [.6, 0, 0]);
    return g;
  },
  panda() {
    const g = chibi({ fur: '#ffffff', limb: '#3a3340' });
    [-1, 1].forEach(sd => {
      ball(g, .34, '#3a3340', [sd * .78, 3.05, -.1], [1, 1, .7]);              // ears
      ball(g, .27, '#3a3340', [sd * .4, 2.3, .9], [1, 1.3, .4], [0, 0, sd * .5]);   // eye patches
      ball(g, .11, '#ffffff', [sd * .4, 2.34, 1.0], [1, 1.2, .4]);             // white eye ring
      ball(g, .08, '#2b1d22', [sd * .4, 2.33, 1.05], [1, 1.2, .5]);
      ball(g, .03, '#ffffff', [sd * .4 + .03, 2.37, 1.09]);
    });
    ball(g, .1, '#2b1d22', [0, 2.08, 1.1], [1.3, .9, .8]); smile(g, 1.95, 1.08);
    const bam = new THREE.Group(); bam.position.set(.7, 1.05, .35); bam.rotation.z = -.3; g.add(bam);
    stick(bam, .06, 1.3, '#6cc96c', [0, .3, 0]);
    [0, .35, .7].forEach(y => stick(bam, .075, .04, '#4fa84f', [0, y, 0]));
    ball(bam, .16, '#8ee08e', [.14, .95, 0], [1.4, .35, .6], [0, 0, .6]);
    return g;
  },
  duck() {
    const g = chibi({ fur: '#ffe46b', belly: '#fff3b0', limb: '#ffd21f' });
    ball(g, .26, '#ff9a2e', [0, 2.0, 1.08], [1.25, .4, .7]);                    // beak
    [-1, 1].forEach(sd => ball(g, .28, '#ffd21f', [sd * .68, .95, 0], [.45, 1, .9], [0, 0, sd * .5]));   // wings
    [-.12, .1].forEach((x, i) => stick(g, .04, .35, '#f0c400', [x, 3.42, 0], [0, 0, i ? -.4 : .4]));     // tuft
    const hat = new THREE.Mesh(new THREE.SphereGeometry(.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#4fb3ff')); hat.position.set(0, 3.05, 0); g.add(hat);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(.62, .09, 10, 32), mat('#ffffff')); brim.position.set(0, 3.06, 0); brim.rotation.x = Math.PI / 2; g.add(brim);
    // orange feet instead of round ones
    g.children.filter(c => Math.abs(c.position.y - .14) < .01).forEach(f => f.material = mat('#ff9a2e'));
    return g;
  },
  lamb() {
    const g = chibi({ fur: '#fff1f4', limb: '#a9879a' });
    const wool = mat('#fffaf2', { roughness: .9 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ball(g, .32, wool, [Math.cos(a) * 1.05, 2.75 + Math.sin(a * 2) * .1 + (Math.sin(a) > 0 ? .25 : 0), Math.sin(a) * .7 - .1]); }
    [[0, 3.3, .2], [-.35, 3.2, .45], [.35, 3.2, .45], [0, 3.15, .65]].forEach(p => ball(g, .3, wool, p));
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ball(g, .28, wool, [Math.cos(a) * .48, .9 + Math.sin(i) * .15, Math.sin(a) * .42]); }
    [-1, 1].forEach(sd => ball(g, .2, '#fff1f4', [sd * 1.25, 2.3, 0], [1.4, .6, .6], [0, 0, -sd * .4]));   // ears
    ball(g, .07, '#ff7aa8', [0, 2.12, 1.1], [1.3, .9, .8]); smile(g, 2.0, 1.08);
    [-1, 1].forEach(sd => ball(g, .1, '#ff8fc8', [.45 + sd * .13, 3.38, .55], [1, .7, .5]));   // little bow
    ball(g, .06, '#ff6fb1', [.45, 3.38, .58]);
    return g;
  },
  alicorn() {   // Rainbow: white alicorn with Molly's face, rainbow mane and tail, gold horn, little wings
    const g = chibi({ fur: '#ffffff', belly: '#fbf6ff', limb: '#ffffff' });
    const RB = ['#ff8fc8', '#7fe0a0', '#7cc4ff'];   // pink, green and blue hair
    [-1, 1].forEach(sd => {                                                            // Molly's sparkly eyes over the plain ones
      ball(g, .15, mat('#2b1d22', { roughness: .15 }), [sd * .4, 2.32, 1.01], [1, 1.15, .55]);
      ball(g, .05, '#ffffff', [sd * .4 + .05, 2.4, 1.09], [1, 1, .5]);
      ball(g, .025, '#ffffff', [sd * .4 - .05, 2.25, 1.08], [1, 1, .5]);
      const e = new THREE.Mesh(new THREE.ConeGeometry(.26, .7, 24), mat('#ffffff')); e.position.set(sd * .66, 3.25, -.15); e.rotation.z = -sd * .3; g.add(e);   // ears
      const i = new THREE.Mesh(new THREE.ConeGeometry(.14, .44, 24), mat('#ffc6e0')); i.position.set(sd * .66, 3.2, -.02); i.rotation.z = -sd * .3; g.add(i);
      const w = new THREE.Group(); w.position.set(sd * .4, 1.2, -.5); w.rotation.set(0, sd * -.5, sd * -.35); g.add(w);   // wings
      [0, 1, 2].forEach(k => ball(w, .3 - k * .06, k ? '#f4ecff' : '#ffffff', [sd * (.25 + k * .22), .1 - k * .16, 0], [1.4, .5, .25], [0, 0, sd * (.3 + k * .25)]));
      g.children.filter(c => Math.abs(c.position.y - .14) < .01 && Math.abs(c.position.x - sd * .3) < .01).forEach(f => f.material = mat('#e2d4ff', { roughness: .3 }));   // pastel hooves
    });
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#8a2342', { roughness: .4 }));   // open smile
    mouth.position.set(0, 2.08, 1.07); mouth.scale.set(1.15, 1, .4); g.add(mouth);
    ball(g, .06, '#ff7fa8', [0, 2.0, 1.1], [1.3, .7, .4]);                               // tongue
    const gold = mat('#ffd23f', { metalness: .6, roughness: .25, emissive: '#ffb800', emissiveIntensity: .15 });
    const horn = new THREE.Group(); horn.position.set(0, 3.2, .45); horn.rotation.x = .35; g.add(horn);
    const hc = new THREE.Mesh(new THREE.ConeGeometry(.14, .75, 24), gold); hc.position.y = .37; horn.add(hc);
    [.12, .3, .48].forEach((y, k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.12 - k * .035, .022, 8, 20), gold); r.position.y = y; r.rotation.x = Math.PI / 2 - .25; horn.add(r); });
    for (let k = 0; k < 10; k++) {                                                      // rainbow mane from the top of her head down the back
      const t = 1.45 + k * .2;
      ball(g, .3 - k * .008, mat(RB[k % 3], { roughness: .7 }), [k % 2 ? .18 : -.18, 2.25 + 1.04 * Math.sin(t), 1.1 * Math.cos(t)]);
    }
    [[-.32, 3.12, .62, 0], [.32, 3.1, .62, 1], [-.6, 2.95, .55, 2]].forEach(([x, y, z, c]) => ball(g, .2, mat(RB[c], { roughness: .7 }), [x, y, z]));   // bangs around the horn
    for (let k = 0; k < 5; k++) ball(g, .18 - k * .015, mat(RB[k % 3], { roughness: .7 }), [0, .75 - k * .12, -.62 - k * .14]);   // rainbow tail
    return g;
  },
  lavender() {   // Lavender Sparkle (Isabel's plushie) as a toy-style pony: slim body on long legs, big round head, white muzzle, pink heart nose, sparkly purple horn, flowing hot pink mane and tail, rainbow bead necklace
    const g = new THREE.Group(), fur = mat('#c9a8f0'), hoofM = mat('#a585d6'), maneM = mat('#ff2f8f', { roughness: .6 });
    ball(g, .38, fur, [0, 1.25, -.12], [1, .95, 1.6]);                          // slim barrel body
    ball(g, .3, fur, [0, 1.17, -.58], [.85, 1.05, 1.05]);                       // round rump
    ball(g, .25, fur, [0, 1.22, .3], [.95, 1, 1]);                              // chest
    [[-.16, .32], [.16, .32], [-.16, -.6], [.16, -.6]].forEach(([x, z]) => {   // long slim legs tapering down to little hooves
      const l = new THREE.Mesh(new THREE.CylinderGeometry(.15, .105, 1.0, 16), fur); l.position.set(x, .6, z); g.add(l);
      ball(g, .15, fur, [x, 1.08, z]);   // rounded top of the leg
      const h = new THREE.Mesh(new THREE.CylinderGeometry(.105, .125, .11, 16), hoofM); h.position.set(x, .05, z); g.add(h);
    });
    const neck = ball(g, .17, fur, [0, 1.68, .4], [1, 2.3, 1.1]); neck.rotation.x = -.3;   // slim upright neck
    ball(g, .56, fur, [0, 2.25, .5], [1, .95, 1]);                              // big round head
    ball(g, .22, '#ffffff', [0, 2.02, .95], [.85, .8, 1.25]);                   // small white snout that pokes forward, like a toy pony's
    [-1, 1].forEach(sd => ball(g, .03, '#ff6fa8', [sd * .024, 2.1, 1.19], [1, 1, .6]));   // little heart nose on top of the snout (two bumps + point)
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.03, .05, 12), mat('#ff6fa8')); tip.position.set(0, 2.065, 1.2); tip.rotation.z = Math.PI; g.add(tip);
    [-1, 1].forEach(sd => ball(g, .032, '#7a2f5a', [sd * .11, 2.02, 1.185], [.7, 1.35, .4], [0, sd * .6, sd * .35]));   // nostrils out on the sides of the snout
    ball(g, .055, '#6a2348', [0, 1.89, 1.12], [1.3, .75, .5]); ball(g, .03, '#ff7aa8', [0, 1.875, 1.14], [1.2, .6, .4]);   // happy open mouth under the snout
    [-1, 1].forEach(sd => {
      ball(g, .2, '#ffffff', [sd * .27, 2.27, .93], [.85, 1.2, .35], [0, sd * .35, 0]);       // big eye whites, set wide on the sides of her face
      ball(g, .155, '#2b1d22', [sd * .275, 2.25, .985], [.85, 1.15, .3], [0, sd * .35, 0]);     // dark eye
      ball(g, .1, '#8a4fd8', [sd * .28, 2.22, 1.015], [.85, 1.1, .3], [0, sd * .35, 0]);        // purple sparkle
      ball(g, .045, '#ffffff', [sd * .24, 2.33, 1.04]); ball(g, .022, '#ffffff', [sd * .31, 2.17, 1.035]);   // shines
      [0, 1, 2].forEach(k => stick(g, .016, .11, '#2b1d22', [sd * (.4 + k * .025), 2.43 - k * .06, .88], [0, 0, -sd * (.6 + k * .4)]));   // lashes flicking out
      ball(g, .08, '#ff9ec4', [sd * .43, 2.0, .82], [1, .6, .3], [0, sd * .6, 0]);             // cheeks
      ball(g, .13, fur, [sd * .27, 2.72, .36], [.6, 1.6, .45], [-.2, 0, -sd * .2]);              // pony ears
      ball(g, .085, sd < 0 ? '#9fd3ff' : '#ffb3e0', [sd * .27, 2.72, .41], [.55, 1.45, .3], [-.2, 0, -sd * .2]);
    });
    const hornM = mat('#b38be8', { metalness: .45, roughness: .25, emissive: '#7a4fd0', emissiveIntensity: .12 });
    const horn = new THREE.Group(); horn.position.set(0, 2.72, .72); horn.rotation.set(.45, 0, 0); g.add(horn);
    const hc = new THREE.Mesh(new THREE.ConeGeometry(.09, .55, 24), hornM); hc.position.y = .27; horn.add(hc);
    [.08, .21, .34].forEach((y, k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.08 - k * .022, .014, 8, 20), mat('#e6d6ff')); r.position.y = y; r.rotation.x = Math.PI / 2; horn.add(r); });
    // smooth sculpted hair like a toy pony: tapered locks that flow and end in curls
    const maneHi = mat('#ff6fc2', { roughness: .35 }); maneM.roughness = .35;   // glossy, two-tone pink hair
    // each lock: a tapered tube along the curve with soft waves rippling down it, hung from its root so it can bounce
    const lock = (pts, r0, r1, o = {}) => {
      const base = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), N = 40, waves = o.waves || 3, amp = o.amp == null ? .05 : o.amp, wp = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, P = base.getPointAt(t), T = base.getTangentAt(t), side = new THREE.Vector3(1, 0, 0).cross(T).normalize();
        wp.push(P.add(side.multiplyScalar(Math.sin(t * Math.PI * waves) * amp * Math.min(1, t * 3))));
      }
      const c = new THREE.CatmullRomCurve3(wp), seg = 90, rs = 14, root = wp[0].clone();
      const geo = new THREE.TubeGeometry(c, seg, 1, rs, false), pos = geo.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i <= seg; i++) {
        const t = i / seg, P = c.getPointAt(t), r = r0 + (r1 - r0) * Math.pow(t, .8) + Math.sin(t * Math.PI) * (r0 - r1) * .25;
        for (let j = 0; j <= rs; j++) { const n = i * (rs + 1) + j; v.fromBufferAttribute(pos, n).sub(P).multiplyScalar(r).add(P).sub(root); pos.setXYZ(n, v.x, v.y, v.z); }
      }
      geo.computeVertexNormals();
      const m2 = o.hi ? maneHi : maneM, pivot = new THREE.Group(); pivot.position.copy(root); g.add(pivot);
      const m = new THREE.Mesh(geo, m2); m.castShadow = true; pivot.add(m);
      const tipB = ball(pivot, r1, m2, wp[N].clone().sub(root).toArray()); ball(g, r0, m2, root.toArray());
      // hair physics: each lock is a little spring. When she moves, jumps or turns, the hair lags behind, swings and bounces, then settles
      const ph = o.phase || 0, kick = (o.bounce == null ? .07 : o.bounce) * .5, H = { ax: 0, az: 0, vx: 0, vz: 0, last: null, lv: new THREE.Vector3(), t: 0 };
      const wpos = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3(), q = new THREE.Quaternion();
      m.onBeforeRender = () => {
        const now = performance.now() / 1000, dt = H.t ? Math.min(.05, Math.max(.001, now - H.t)) : .016; H.t = now;
        pivot.getWorldPosition(wpos);
        if (H.last) { vel.copy(wpos).sub(H.last).divideScalar(dt); acc.copy(vel).sub(H.lv).divideScalar(dt); H.lv.copy(vel); } else { H.last = new THREE.Vector3(); acc.set(0, 0, 0); }
        H.last.copy(wpos);
        g.getWorldQuaternion(q); acc.applyQuaternion(q.invert()).clampLength(0, 60);   // movement in her own frame
        const fx = acc.z * 1.2 + acc.y * .7, fz = -acc.x * 1.2;                  // hair swings opposite to how she speeds up
        H.vx += (fx - 70 * H.ax - 7 * H.vx) * dt; H.vz += (fz - 70 * H.az - 7 * H.vz) * dt;
        H.ax = Math.max(-.7, Math.min(.7, H.ax + H.vx * dt)); H.az = Math.max(-.5, Math.min(.5, H.az + H.vz * dt));
        pivot.rotation.x = H.ax + Math.sin(now * 2 + ph * 6) * kick * .3;          // plus a soft idle sway
        pivot.rotation.z = H.az + Math.sin(now * 1.6 + ph * 9) * kick * .2;
      };
    };
    lock([[.04, 2.84, .42], [-.08, 2.86, .74], [-.32, 2.64, .92], [-.46, 2.38, .88], [-.48, 2.14, .78], [-.38, 2.08, .72], [-.33, 2.18, .74]], .15, .045, { waves: 2, amp: .03, bounce: .05 });   // big swoopy forelock curling by her cheek
    lock([[.08, 2.84, .48], [.2, 2.8, .74], [.34, 2.64, .86], [.4, 2.46, .82], [.34, 2.38, .78]], .1, .035, { hi: 1, waves: 1.5, amp: .02, phase: .3, bounce: .05 });
    lock([[0, 2.82, .28], [0, 2.66, -.04], [-.04, 2.3, -.1], [-.06, 1.94, -.02], [-.08, 1.64, -.08], [-.1, 1.46, -.24], [-.08, 1.56, -.34], [-.06, 1.66, -.26]], .2, .05, { waves: 4, amp: .06, phase: .1 });   // thick wavy mane down her neck
    lock([[-.13, 2.76, .2], [-.18, 2.5, -.06], [-.24, 2.12, -.06], [-.26, 1.8, .04], [-.28, 1.56, .08], [-.22, 1.56, .18]], .15, .04, { hi: 1, waves: 3.5, amp: .05, phase: .25 });
    lock([[.12, 2.76, .22], [.15, 2.5, -.02], [.17, 2.16, -.04], [.18, 1.86, .04], [.16, 1.68, .1]], .13, .04, { waves: 3, amp: .05, phase: .4 });
    lock([[0, 1.34, -.78], [0, 1.5, -1.0], [0, 1.38, -1.24], [0, 1.0, -1.36], [0, .64, -1.26], [0, .42, -1.08], [0, .48, -.94], [0, .6, -.98]], .19, .05, { waves: 4, amp: .07, phase: .15, bounce: .1 });   // big glamorous wavy tail
    lock([[.08, 1.32, -.82], [.13, 1.42, -1.06], [.16, 1.2, -1.26], [.16, .86, -1.3], [.12, .62, -1.18], [.1, .58, -1.06]], .14, .04, { hi: 1, waves: 3.5, amp: .06, phase: .35, bounce: .1 });
    lock([[-.08, 1.32, -.82], [-.13, 1.44, -1.04], [-.16, 1.26, -1.26], [-.16, .92, -1.36], [-.13, .7, -1.3], [-.1, .66, -1.18]], .14, .04, { waves: 3.5, amp: .06, phase: .55, bounce: .1 });
    ball(g, .06, '#ffe27a', [.24, 2.7, .74]); ball(g, .028, '#ff9a2e', [.26, 2.71, .79]);   // little flower clip
    const cols = ['#ff5a7a', '#ffd93d', '#5fd068', '#4fb3ff', '#a66bff', '#ff8fc8'];
    // bead necklace that glows: each bead lights up and fades, one after another, snug at the base of her neck
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * (.05 + .9 * k / 15), m = mat(cols[k % 6], { roughness: .2, emissive: cols[k % 6], emissiveIntensity: .2 });
      const b = ball(g, .038, m, [-Math.cos(a) * .2, 1.52 - Math.sin(a) * .06, .38 + Math.sin(a) * .22]);
      b.onBeforeRender = () => { m.emissiveIntensity = .15 + .85 * Math.max(0, Math.sin(performance.now() / 300 - k * .5)); };
    }
    const cm = mat('#ffffff', { emissive: '#fff3a0', emissiveIntensity: .3 });
    const charm = ball(g, .065, cm, [0, 1.4, .62], [1, 1, .4]);
    charm.onBeforeRender = () => { cm.emissiveIntensity = .3 + .7 * (.5 + .5 * Math.sin(performance.now() / 350)); };
    ball(g, .03, '#ff8fc8', [0, 1.41, .65], [1.4, .6, .4]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ball(g, .03, cols[(k + 2) % 6], [.15 + Math.cos(a) * .095, .35, .32 + Math.sin(a) * .095]); }   // bead bracelet on her front leg
    return g;
  },
  shootingstar() {   // Shooting Star (drawn by Tevy): white unicorn, gold striped horn, extra-long blue/green/pink mane down one side, little wings, lashes
    const g = chibi({ fur: '#ffffff', belly: '#fbf1ff', limb: '#ffffff' });
    const MANE = ['#6ec3ff', '#7be07b', '#ff7ad1'];   // blue, green, pink
    [-1, 1].forEach(sd => {
      const e = new THREE.Mesh(new THREE.ConeGeometry(.26, .7, 24), mat('#ffffff')); e.position.set(sd * .66, 3.25, -.15); e.rotation.z = -sd * .3; g.add(e);   // ears
      const i = new THREE.Mesh(new THREE.ConeGeometry(.14, .44, 24), mat('#ffc2e0')); i.position.set(sd * .66, 3.2, -.02); i.rotation.z = -sd * .3; g.add(i);
      [0, 1].forEach(k => stick(g, .022, .2, '#3a2340', [sd * (.55 + k * .04), 2.5 + k * .08, .93], [0, 0, sd * (.7 + k * .4)]));   // little lashes
      const w = new THREE.Group(); w.position.set(sd * .4, 1.2, -.5); w.rotation.set(0, sd * -.5, sd * -.35); g.add(w);   // little wings
      [0, 1, 2].forEach(k => ball(w, .3 - k * .06, k ? '#d9e9ff' : '#ffffff', [sd * (.25 + k * .22), .1 - k * .16, 0], [1.4, .5, .25], [0, 0, sd * (.3 + k * .25)]));
    });
    smile(g, 2.02, 1.08);
    const gold = mat('#ffd34d', { metalness: .6, roughness: .25, emissive: '#ffb800', emissiveIntensity: .15 });
    const horn = new THREE.Group(); horn.position.set(0, 3.2, .45); horn.rotation.x = .35; g.add(horn);
    const hc = new THREE.Mesh(new THREE.ConeGeometry(.15, .9, 24), gold); hc.position.y = .45; horn.add(hc);
    [.15, .35, .55].forEach((y, k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.13 - k * .035, .022, 8, 20), mat('#e59a1e')); r.position.y = y; r.rotation.x = Math.PI / 2 - .25; horn.add(r); });   // stripes
    MANE.forEach((c, k) => {   // long mane: from the top of her head, over to one side, and all the way down
      const m = mat(c, { roughness: .7 }), N = 16;
      for (let j = 0; j < N; j++) {
        const t = j / (N - 1), z = -.1 - k * .22;
        const p = t < .5 ? (a => [1.32 * Math.sin(a), 2.25 + 1.15 * Math.cos(a), z])(t * 2 * Math.PI / 2)   // over the head
                         : [1.32 - (t - .5) * .7, 2.25 - (t - .5) * 3.4, z - (t - .5) * .5];             // hanging down the side
        ball(g, .26 - j * .007, m, p);
      }
    });
    [[.2, 3.28, .55], [.5, 3.12, .72], [.78, 2.85, .74]].forEach(p => ball(g, .2, mat('#ff7ad1', { roughness: .7 }), p));   // pink lock in front of the ear
    for (let k = 0; k < 6; k++) ball(g, .17 - k * .012, mat(MANE[k % 3], { roughness: .7 }), [0, .75 - k * .12, -.62 - k * .15]);   // tail
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(.12), gold); star.position.set(-1.3, 3.4, .3); g.add(star);   // a little sparkle
    return g;
  }
};

/* ---------- Tevy's and Isabel's newer friends: Star, Sparkle, Tiny Frost, Pumpkin, Gobbles, Heartie, Cakey, Sparkle Star, Puffy ----------
   Built from their drawings in kawaii-friends.js. on(x, y) takes the drawing's own x/y, so faces land where they do in the picture. */
const GOLD = () => mat('#ffd23f', { metalness: .5, roughness: .28, emissive: '#ffb800', emissiveIntensity: .15 });
const DARK = '#2b1d22';
function flat(g, shape, c, s, pos, depth = .16) {   // a puffy cut-out shape (heart, star, triangle)
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 3 }); geo.center();
  const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c); m.scale.setScalar(s); m.position.set(...pos); m.castShadow = true; g.add(m); return m;
}
const HEART_S = (() => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.15, -.35, -.6, -.1, -.6, .2); s.bezierCurveTo(-.6, .5, -.25, .62, 0, .35); s.bezierCurveTo(.25, .62, .6, .5, .6, .2); s.bezierCurveTo(.6, -.1, .15, -.35, 0, -.5); return s; })();
const pts = a => { const s = new THREE.Shape(); a.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
const starS = (n, r) => pts(Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : .5; return [Math.cos(a) * q, Math.sin(a) * q]; }));
const STAR5 = starS(5, .23), STAR4 = starS(4, .17), FLAKE = starS(8, .24), TRI = pts([[-.5, -.42], [.5, -.42], [0, .5]]);
function tube(g, points, r, c) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 32, r, 10), typeof c === 'string' ? mat(c) : c); m.castShadow = true; g.add(m); return m; }
function arc(g, r, t, c, pos, up) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 20, Math.PI), mat(c)); m.position.set(...pos); if (!up) m.rotation.z = Math.PI; g.add(m); return m; }

function friend(o) {   // body, head and ears; gives back on() for putting things on the face
  const g = new THREE.Group(), fur = mat(o.fur), limb = o.limb ? mat(o.limb) : fur;
  const rx = (o.hrx || 80) * .0157, ry = (o.hry || 68) * .0155, rz = 1.1;
  ball(g, .62, fur, [0, .85, 0], [1, 1.02, .95]); ball(g, .42, o.belly || '#ffffff', [0, .8, .4], [1, 1, .55]);
  [-1, 1].forEach(sd => {
    ball(g, .22, limb, [sd * .62, .95, .12], [.8, 1.15, .8], [0, 0, -sd * .5]);
    ball(g, .24, limb, [sd * .3, .14, .12], [1, .55, 1.3]);
    if (!o.noEars) {
      const top = 2.25 + ry * .83, e = new THREE.Mesh(new THREE.ConeGeometry(.24, .62, 24), fur); e.position.set(sd * rx * .56, top + .16, -.05); e.rotation.z = -sd * .28; e.castShadow = true; g.add(e);
      const i = new THREE.Mesh(new THREE.ConeGeometry(.13, .4, 24), mat(o.earIn || '#ffc2e0')); i.position.set(sd * rx * .56, top + .12, .09); i.rotation.z = -sd * .28; g.add(i);
    }
  });
  const head = ball(g, 1, fur, [0, 2.25, 0], [rx, ry, rz]); head.receiveShadow = true;
  const on = (x, y, lift = 0) => {   // a little holder sitting on the head, facing outward
    const X = (x - 100) * .0157, Y = -(y - 118) * .0155, Z = rz * Math.sqrt(Math.max(.02, 1 - (X / rx) ** 2 - (Y / ry) ** 2));
    const n = new THREE.Vector3(X / rx ** 2, Y / ry ** 2, Z / rz ** 2).normalize(), h = new THREE.Group();
    h.position.set(X, 2.25 + Y, Z).addScaledVector(n, lift); h.lookAt(h.position.clone().add(n)); g.add(h); return h;
  };
  return { g, on, rx, ry, rz, top: 2.25 + ry, fur };
}
const cheeks = (f, c = '#ff9ec4') => [50, 150].forEach(x => ball(f.on(x, 150), .17, c, [0, 0, 0], [1, .6, .25]));
function eyePair(f, r, draw, xs = [70, 130], y = 126) { xs.forEach((x, k) => { const h = f.on(x, y); ball(h, r, mat(DARK, { roughness: .15 }), [0, 0, 0], [1, 1.1, .4]); draw && draw(h, k ? 1 : -1); }); }
const openSmile = (f, y = 152) => { const h = f.on(100, y, .01); ball(h, .15, '#8a2342', [0, 0, 0], [1.25, .85, .3]); ball(h, .08, '#ff7fa8', [0, -.06, .03], [1.2, .7, .35]); };
const tinySmile = (f, y = 150, r = .12) => arc(f.on(100, y, .02), r, .024, DARK, [0, .05, 0]);
function catMouth(f, y) { const h = f.on(100, y, .03); [-1, 1].forEach(sd => arc(h, .075, .022, DARK, [sd * .075, .02, 0])); ball(h, .065, '#ff7f9a', [0, -.09, 0], [1, 1.25, .5]); }

function horn(f, c, ring = '#e6c95a', len = .85) {
  const h = new THREE.Group(), m = typeof c === 'string' ? mat(c, { roughness: .3, metalness: .15 }) : c; h.position.set(0, f.top - .08, .3); h.rotation.x = .2; f.g.add(h);
  const k = new THREE.Mesh(new THREE.ConeGeometry(.15, len, 24), m); k.position.y = len / 2; k.castShadow = true; h.add(k);
  if (ring) [.22, .45, .66].forEach(t => { const r = new THREE.Mesh(new THREE.TorusGeometry(.15 * (1 - t) + .008, .02, 8, 20), mat(ring)); r.position.y = t * len; r.rotation.x = Math.PI / 2 - .25; h.add(r); });
  return h;
}
// spots all around the edge and back of her head where fluffy hair goes; put(x, y, z, size, side) draws each one
function maneSpots(f, put) {
  const n = 13;
  for (let i = 0; i < n; i++) { const a = -.95 + i / (n - 1) * (Math.PI + 1.9); if (Math.abs(a - Math.PI / 2) < .3) continue;
    const x = Math.cos(a) * (f.rx + .06), y = 2.25 + Math.sin(a) * (f.ry + .02); put(x, y, -.22, 1, x); }
  for (let r = 0; r < 4; r++) for (let k = -3; k <= 3; k++) {   // the back of her head
    const u = k * .4, v = .85 - r * .5; put(Math.sin(u) * f.rx * .95 * Math.cos(v), 2.25 + Math.sin(v) * f.ry, -Math.cos(u) * f.rz * Math.cos(v) * .98 - .04, 1.05, k || .1); }
}
function fluffyHair(f, L, R, bang = L) {
  const l = mat(L, { roughness: .75 }), r = mat(R, { roughness: .75 }), b = mat(bang, { roughness: .75 });
  maneSpots(f, (x, y, z, s, sd) => ball(f.g, .3 * s, sd < 0 ? l : r, [x, y, z]));
  [[-.34, -.1], [-.13, 0], [.13, 0], [.34, -.1]].forEach(([x, dy]) => ball(f.g, .2, b, [x, f.top + dy - .02, .42]));
  for (let k = 0; k < 5; k++) ball(f.g, .19 - k * .015, k % 2 ? r : l, [0, .78 - k * .12, -.62 - k * .13]);   // tail
}
function wings(f, draw) { [-1, 1].forEach(sd => { const w = new THREE.Group(); w.position.set(sd * .55, 1.1, -.3); w.scale.set(sd * 1.35, 1.35, 1.35); w.rotation.y = -sd * .3; f.g.add(w); draw(w); }); }
const featherWing = (c1, c2, dots) => w => {   // rows of long feathers
  for (let k = 0; k < 5; k++) { const a = .75 - k * .3, L = .95 - k * .09; ball(w, .5, k % 2 ? c2 : c1, [Math.cos(a) * L * .55, Math.sin(a) * L * .55, -k * .015], [L * 1.05, .24, .14], [0, 0, a]); }
  for (let k = 0; k < 3; k++) { const a = .6 - k * .4; ball(w, .3, c1, [Math.cos(a) * .26, Math.sin(a) * .26, .06], [1, .42, .25], [0, 0, a]); }
  if (dots) [[.45, .38], [.72, .5], [.66, .16], [.36, .1], [.6, -.12]].forEach(([x, y]) => ball(w, .035, dots, [x, y, .1]));
};
const cloudWing = w => [[.2, 0, .24], [.45, .16, .26], [.74, .2, .24], [.92, .02, .2], [.68, -.12, .22], [.42, -.14, .2]].forEach(([x, y, r]) => ball(w, r, '#f4f6ff', [x, y, 0], [1, 1, .55]));

const NEWER = {
  izzy() {   // a little girl (a cartoon of her photos): dark ponytail with a pink bow and white ribbon, navy dress with white flowers, fluffy white collar
    const g = new THREE.Group(), SK = '#f6c79a', H = mat('#2b1d18', { roughness: .45 }), NV = '#2b3a69';
    const dress = new THREE.Mesh(new THREE.LatheGeometry([[.3, 1.42], [.42, 1.2], [.46, 1.0], [.6, .72], [.86, .42], [.84, .38], [0, .4]].map(p => new THREE.Vector2(...p)), 36), mat(NV, { side: THREE.DoubleSide, roughness: .85 })); dress.castShadow = true; g.add(dress);
    for (let i = 0; i < 46; i++) {   // little flowers printed all over it
      const a = i * 2.39996, y = .47 + Math.pow(i / 46, 1.35) * .72, r = y > 1 ? .46 : y > .72 ? .46 + (1 - y) * .5 : .6 + (.72 - y) * .87, f = new THREE.Group(); f.position.set(Math.sin(a) * r, y, Math.cos(a) * r); f.rotation.y = a; g.add(f);
      for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; ball(f, .026, i % 3 ? '#ffffff' : '#a9c4ee', [Math.cos(b) * .036, Math.sin(b) * .036, 0], [1, 1, .5]); } ball(f, .02, '#ffd34d', [0, 0, .008]);
    }
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; ball(g, .135, '#fffaf0', [Math.sin(a) * .44, 1.4 + Math.cos(a) * -.05 + (i % 2) * .025, Math.cos(a) * .44]); }   // fluffy collar
    [-1, 1].forEach(sd => {
      ball(g, .2, NV, [sd * .56, 1.14, .08], [.8, 1.35, .85], [0, 0, sd * .55]); ball(g, .11, SK, [sd * .72, .88, .14]);   // puffy sleeves, hands
      stick(g, .1, .34, '#fdfbff', [sd * .2, .28, .04]); ball(g, .16, NV, [sd * .2, .1, .13], [1, .6, 1.4]);              // white tights, navy shoes
      ball(g, .19, SK, [sd * 1.06, 2.2, -.02], [.5, 1, .8]);                                                              // ears
      ball(g, .17, '#ffffff', [sd * .38, 2.28, .905], [1.15, 1.05, .42], [0, sd * .36, 0]); ball(g, .125, '#2f1c14', [sd * .385, 2.27, .955], [1, 1.08, .42], [0, sd * .36, 0]); ball(g, .04, '#ffffff', [sd * .385 + .04, 2.33, 1.01]);   // big dark eyes
      const lid = new THREE.Mesh(new THREE.TorusGeometry(.18, .02, 8, 20, Math.PI * .84), mat('#2a170d')); lid.position.set(sd * .38, 2.27, .945); lid.rotation.set(0, sd * .36, Math.PI * .08); g.add(lid);
      [0, 1].forEach(k => stick(g, .014, .12, '#2a170d', [sd * (.565 + k * -.05), 2.4 + k * .06, .9], [0, 0, -sd * (.95 - k * .35)]));   // lashes
      const br = new THREE.Mesh(new THREE.TorusGeometry(.2, .028, 8, 16, Math.PI * .6), H); br.position.set(sd * .38, 2.42, .9); br.rotation.set(-.15, sd * .36, Math.PI * .2); g.add(br);
      ball(g, .15, '#f29a86', [sd * .6, 2.02, .8], [1, .6, .25], [0, sd * .6, 0]);
    });
    ball(g, 1, SK, [0, 2.25, 0], [1.04, .98, .96]);
    ball(g, .07, '#d99a68', [0, 2.12, .97], [1.1, .8, .7]);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.17, .024, 8, 20, Math.PI * .8), mat('#a8503f')); lip.position.set(0, 2.02, .945); lip.rotation.z = Math.PI * 1.1; g.add(lip);
    // hair combed straight back, then up into a ponytail that swings behind her
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.06, 40, 28, 0, Math.PI * 2, 0, Math.PI * .56), H); cap.scale.set(1.04, 1, 1); cap.position.set(0, 2.26, -.05); cap.rotation.x = -.62; cap.castShadow = true; g.add(cap);
    ball(g, .3, H, [.18, 3.26, -.42]); const tail = [[.42, 3.42, -.5, .3], [.78, 3.4, -.6, .33], [1.1, 3.18, -.68, .33], [1.3, 2.84, -.7, .3], [1.38, 2.48, -.66, .26], [1.36, 2.14, -.58, .2], [1.28, 1.88, -.5, .13]]; tail.forEach(([x, y, z, r]) => ball(g, r, H, [x, y, z], [1, 1.2, .9]));
    const bow = new THREE.Group(); bow.position.set(.2, 3.42, -.3); bow.rotation.set(-.3, .1, -.15); g.add(bow);
    [-1, 1].forEach(sd => ball(bow, .24, '#ff9ec7', [sd * .25, .02, 0], [1.15, .8, .5], [0, 0, sd * .35])); ball(bow, .11, '#ff6fa8', [0, 0, .07]);
    [-1, 1].forEach(sd => { const r = new THREE.Mesh(new THREE.BoxGeometry(.12, .62, .03), mat('#ffffff')); r.position.set(sd * .2 + .06, -.3, -.12); r.rotation.set(-.35, 0, sd * .35); g.add(r); bow.add(r); });
    return g;
  },
  tevy() {   // Tevy, a cartoon little girl: long dark wavy hair swept to one side, dark eyes, big smile, a shirt with a heart in lots of colors, jeans, sneakers with hearts
    const g = new THREE.Group(), SK = '#edb98f', H = mat('#241813', { roughness: .45 }), J = '#4a78c2', RAIN = ['#ff4f6d', '#ff9a3c', '#ffd93d', '#4fcf70', '#3fa9f5', '#a05ce0'];
    const hs = new THREE.Shape(); hs.moveTo(0, -.7); hs.bezierCurveTo(-1.1, .15, -.85, .8, -.42, .8); hs.bezierCurveTo(-.15, .8, 0, .6, 0, .42); hs.bezierCurveTo(0, .6, .15, .8, .42, .8); hs.bezierCurveTo(.85, .8, 1.1, .15, 0, -.7);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: .06, bevelEnabled: false, curveSegments: 14 }), heart = (p, c, s, pos, rot = [0, 0, 0]) => { const m = new THREE.Mesh(hg, mat(c)); m.scale.set(s, s, .5); m.position.set(...pos); m.rotation.set(...rot); p.add(m); return m; };
    ball(g, .56, '#fff7fb', [0, 1.12, 0], [1, .96, .86]); ball(g, .47, J, [0, .74, 0], [1.06, .62, .9]);                 // shirt, jeans
    RAIN.forEach((c, i) => heart(g, c, .27 - i * .042, [0, 1.12 + i * .004, .475 + i * .012], [-.05, 0, 0]));               // the big heart, a color inside a color
    [[-.33, 1.32, 4], [.33, 1.32, 3], [-.36, .98, 2], [.36, .98, 1]].forEach(([x, y, i]) => heart(g, RAIN[i], .07, [x, y, .375], [0, x * 1.7, 0]));
    [-1, 1].forEach(sd => {
      ball(g, .19, '#fff7fb', [sd * .57, 1.14, .08], [.8, 1.35, .85], [0, 0, sd * .55]); ball(g, .11, SK, [sd * .73, .88, .14]);
      stick(g, .15, .4, J, [sd * .22, .38, .03]); ball(g, .19, '#fff0f7', [sd * .23, .14, .14], [1, .72, 1.45]); ball(g, .195, '#ffffff', [sd * .23, .06, .14], [1.04, .34, 1.48]); heart(g, '#ff3f7f', .1, [sd * .23, .27, .24], [-1.05, 0, 0]);   // sneakers with hearts
      ball(g, .17, '#ffffff', [sd * .38, 2.28, .905], [1.15, 1.02, .42], [0, sd * .36, 0]); ball(g, .125, '#2f1c14', [sd * .385, 2.27, .955], [1, 1.08, .42], [0, sd * .36, 0]); ball(g, .04, '#ffffff', [sd * .385 + .04, 2.33, 1.01]);
      const lid = new THREE.Mesh(new THREE.TorusGeometry(.18, .02, 8, 20, Math.PI * .84), mat('#2a170d')); lid.position.set(sd * .38, 2.27, .945); lid.rotation.set(0, sd * .36, Math.PI * .08); g.add(lid);
      const br = new THREE.Mesh(new THREE.TorusGeometry(.2, .032, 8, 16, Math.PI * .6), H); br.position.set(sd * .38, 2.41, .9); br.rotation.set(-.15, sd * .36, Math.PI * .2); g.add(br);
      ball(g, .15, '#f0957f', [sd * .6, 2.02, .8], [1, .6, .25], [0, sd * .6, 0]);
    });
    ball(g, 1, SK, [0, 2.25, 0], [1.04, .98, .96]); ball(g, .07, '#cf8f63', [0, 2.12, .97], [1.1, .8, .7]);
    const sm = new THREE.Shape(); sm.moveTo(-.25, .08); sm.quadraticCurveTo(0, -.02, .25, .08); sm.quadraticCurveTo(.2, -.18, 0, -.18); sm.quadraticCurveTo(-.2, -.18, -.25, .08);
    const mo = new THREE.Mesh(new THREE.ExtrudeGeometry(sm, { depth: .03, bevelEnabled: false }), mat('#8c3036')); mo.position.set(0, 1.93, .9); mo.rotation.x = .28; g.add(mo);
    const tt = new THREE.Shape(); tt.moveTo(-.21, .065); tt.quadraticCurveTo(0, -.03, .21, .065); tt.quadraticCurveTo(.17, -.05, 0, -.065); tt.quadraticCurveTo(-.17, -.05, -.21, .065);
    const te = new THREE.Mesh(new THREE.ExtrudeGeometry(tt, { depth: .03, bevelEnabled: false }), mat('#ffffff', { roughness: .3 })); te.position.set(0, 1.93, .92); te.rotation.x = .28; g.add(te);   // big smile
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.07, 40, 28, 0, Math.PI * 2, 0, Math.PI * .56), H); cap.scale.set(1.05, 1.02, 1.02); cap.position.set(0, 2.26, -.05); cap.rotation.set(-.6, 0, .1); cap.castShadow = true; g.add(cap);
    const wave = (L, r, flat = 1) => { const c = new THREE.CatmullRomCurve3(L.map(p => new THREE.Vector3(...p))), n = 40, t = new THREE.TubeGeometry(c, n, r, 14), P = t.attributes.position;   // one long wavy lock, thinner at the end
      for (let i = 0; i <= n; i++) { const m = c.getPointAt(i / n), u = i / n, k = u < .18 ? Math.sqrt(1 - (1 - u / .18) ** 2) : u < .6 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - .6) / .4) ** 2)); for (let j = 0; j <= 14; j++) { const q = i * 15 + j; P.setXYZ(q, m.x + (P.getX(q) - m.x) * k, m.y + (P.getY(q) - m.y) * k, m.z + (P.getZ(q) - m.z) * k * flat); } }
      t.computeVertexNormals(); const o = new THREE.Mesh(t, H); o.castShadow = true; g.add(o); };
    wave([[.1, 3.12, .42], [.62, 3.0, .5], [.98, 2.6, .42], [1.04, 2.2, .36], [.94, 1.8, .4], [1.06, 1.4, .36], [.94, .95, .34]], .3, .8);          // swept over to one side
    wave([[-.5, 3.02, .2], [-.98, 2.7, .16], [-1.08, 2.25, .06], [-.98, 1.85, .1], [-1.08, 1.42, .06], [-.96, 1.0, .1]], .27, .8);
    [-.82, -.42, 0, .42, .82].forEach((x, i) => { const w = i % 2 ? .1 : -.1; wave([[x * .7, 3.0, -.55], [x, 2.4, -.82], [x * 1.05 + w, 1.9, -.76], [x - w, 1.45, -.7], [x + w, .92, -.6]], .4, .75); });
    return g;
  },
  star() {   // Star, by Tevy: white, green hair on one side and blue on the other, cloud wings, big lash eyes, star wand
    const f = friend({ fur: '#ffffff', hrx: 86, hry: 66 }), g = f.g; fluffyHair(f, '#5fd068', '#3fc1c9', '#5fd068'); wings(f, cloudWing); cheeks(f, '#ffb3d0');
    eyePair(f, .27, (h, sd) => {
      ball(h, .16, '#a8486f', [0, -.08, .075], [1, 1, .3]); ball(h, .1, '#ffffff', [.09, .12, .1], [1, 1, .4]); ball(h, .045, '#ffffff', [-.08, -.13, .13], [1, 1, .4]);
      [0, 1].forEach(k => stick(h, .025, .2, DARK, [sd * (.28 - k * .07), .2 + k * .1, .02], [0, 0, -sd * (.95 - k * .4)]));
    }, [68, 132]);
    openSmile(f, 153);
    const h = horn(f, '#fff6c9'); flat(h, STAR5, GOLD(), .32, [0, .95, 0]);
    stick(g, .04, .85, '#d6b84a', [.86, 1.25, .35], [0, 0, -.35]); flat(g, STAR5, GOLD(), .62, [1.06, 1.78, .38]).rotation.z = -.2;
    const out = new THREE.Group(); g.scale.setScalar(.9); out.add(g); return out;   // a touch smaller so the star on her horn fits in the picture
  },
  sparkle() {   // Sparkle, by Tevy: Star's sister, all green hair, stars in her eyes, feather wings, little "oh!" mouth
    const f = friend({ fur: '#ffffff', hrx: 74, hry: 73 }), g = f.g; fluffyHair(f, '#7ddf6a', '#7ddf6a'); wings(f, featherWing('#ffffff', '#ebeef9'));
    const glow = mat('#fff6a0', { emissive: '#ffe95a', emissiveIntensity: .5 });
    eyePair(f, .25, h => flat(h, STAR4, glow, .4, [0, 0, .11], .06), [72, 128], 124);
    ball(f.on(100, 154), .1, '#8a2342', [0, 0, 0], [.9, 1.1, .4]);
    [50, 150].forEach(x => flat(f.on(x, 153, .03), STAR4, GOLD(), .2, [0, 0, 0], .06));
    horn(f, '#fff6a0');
    [[-1.35, 3.35, .2, '#ffd23f'], [1.35, 3.4, .1, '#9fe6ff'], [1.5, .5, .4, '#ffd23f'], [-1.45, .6, .4, '#9fe6ff'], [-1.5, 1.95, .3, '#c9a0ff']].forEach(([x, y, z, c]) => { const s = flat(g, STAR4, mat(c, { emissive: c, emissiveIntensity: .35 }), .26, [x, y, z]); s.onBeforeRender = () => { s.rotation.y = performance.now() / 700 + x; }; });
    return g;
  },
  tinyfrost() {   // Tiny Frost, by Tevy: the Christmas unicorn. Icy blue, Santa hat, happy closed eyes, scarf, candy cane, ice wings. She really is tiny
    const f = friend({ fur: '#dcf0ff', hrx: 76, hry: 62, earIn: '#bfe0f7' }), g = f.g, white = mat('#ffffff', { roughness: .9 }), red = mat('#e53935');
    fluffyHair(f, '#ffffff', '#bfe6ff');
    wings(f, w => { const ice = mat('#d3efff', { roughness: .1, metalness: .1, transparent: true, opacity: .85 }); [[.8, .95], [.4, .85], [0, .75], [-.4, .55]].forEach(([a, L]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.15, L, 4), ice); c.position.set(Math.cos(a) * (L / 2 + .1), Math.sin(a) * (L / 2 + .1), 0); c.rotation.z = a - Math.PI / 2; c.scale.z = .5; w.add(c); }); });
    [70, 130].forEach(x => arc(f.on(x, 126, .02), .2, .035, DARK, [0, -.08, 0], true));
    cheeks(f, '#9fd3ff'); tinySmile(f, 150, .1);
    const hat = new THREE.Group(); hat.position.set(.1, f.top - .2, .1); hat.rotation.z = -.2; g.add(hat);   // Santa hat
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.7, .16, 14, 40), white); rim.rotation.x = Math.PI / 2; hat.add(rim);
    [[0, .1, .7], [.05, .32, .58], [.14, .54, .44], [.28, .72, .3], [.46, .82, .2]].forEach(([x, y, r]) => ball(hat, r, red, [x, y, 0], [1, .75, 1])); ball(hat, .17, white, [.68, .82, 0]);
    const sc = new THREE.Mesh(new THREE.TorusGeometry(.5, .13, 12, 36), red); sc.rotation.x = Math.PI / 2; sc.position.y = 1.4; g.add(sc);   // scarf
    const end = new THREE.Mesh(new THREE.BoxGeometry(.22, .5, .08), red); end.position.set(.25, 1.1, .6); end.rotation.set(-.15, 0, .12); g.add(end);
    [-.13, -.2].forEach(y => { const s = new THREE.Mesh(new THREE.BoxGeometry(.225, .035, .085), white); s.position.set(0, y, 0); end.add(s); });
    const cane = [[.86, .45, .4], [.86, .85, .4], [.86, 1.25, .4], [.92, 1.45, .4], [1.08, 1.5, .4], [1.2, 1.38, .4]], cc = new THREE.CatmullRomCurve3(cane.map(p => new THREE.Vector3(...p)));   // candy cane
    for (let k = 0; k < 26; k++) ball(g, .075, k % 4 < 2 ? red : white, cc.getPointAt(k / 25).toArray());
    [[-1.3, .7, .4, .5], [1.45, .75, .2, .3], [-1.45, 3.1, 0, .32]].forEach(([x, y, z, s]) => { const m = flat(g, FLAKE, mat('#ffffff', { emissive: '#bfe6ff', emissiveIntensity: .3 }), s, [x, y, z], .06); m.onBeforeRender = () => { m.rotation.z = performance.now() / 1500; }; });
    const out = new THREE.Group(); g.scale.setScalar(.84); out.add(g); return out;
  },
  pumpkin() {   // Pumpkin, by Tevy: the Halloween unicorn. Ridged pumpkin head, jack-o'-lantern face, candy corn horn, bat wings, candy bucket
    const f = friend({ fur: '#ff9a3c', hrx: 88, hry: 60, earIn: '#ffc27a' }), g = f.g, black = mat('#3b1a05');
    const head = g.children.find(m => m.position.y === 2.25), geo = head.geometry, p = geo.attributes.position;   // press the pumpkin ridges into her head
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - .05 * Math.pow(Math.abs(Math.cos(Math.atan2(x, z) * 4 + Math.PI / 2)), 6) * (1 - Math.abs(y)); p.setXYZ(i, x * k, y, z * k); }
    geo.computeVertexNormals();
    for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4, P = []; for (let j = 0; j <= 10; j++) { const v = -1.2 + j * .24; P.push([Math.sin(a) * Math.cos(v) * f.rx * .985, 2.25 + Math.sin(v) * f.ry * .995, Math.cos(a) * Math.cos(v) * f.rz * .985]); } tube(g, P, .022, '#e07a24'); }
    wings(f, w => flat(w, pts([[0, -.12], [.12, .5], [.32, .22], [.55, .72], [.68, .28], [1.12, .55], [1.0, .02], [.78, .08], [.6, -.16], [.4, .0], [.22, -.22]]), '#5b2a86', 1, [.55, .2, 0], .05));
    const glow = mat('#ffd23f', { emissive: '#ffb800', emissiveIntensity: .7 });
    [70, 130].forEach(x => { const h = f.on(x, 124, .02); flat(h, TRI, black, .42, [0, 0, 0], .08); ball(h, .06, glow, [0, -.03, .06], [1, 1, .5]); });
    [[78, 152], [89, 157], [100, 159], [111, 157], [122, 152]].forEach(([x, y], k) => { const t = flat(f.on(x, y, .02), TRI, black, .24, [0, 0, 0], .06); t.rotation.z = Math.PI + (k - 2) * .16; });   // zigzag grin
    tube(g, [74, 82, 91, 100, 109, 118, 126].map((x, k) => f.on(x, [147, 150, 152, 153, 152, 150, 147][k], .02).position.toArray()), .045, black);
    const h = new THREE.Group(); h.position.set(0, f.top - .06, .3); h.rotation.x = .2; g.add(h);   // candy corn horn
    [['#ffc21a', .19, .125, 0], ['#ff8a2a', .125, .06, .3], ['#ffffff', .06, 0, .6]].forEach(([c, a, b, y]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, .3, 24), mat(c, { roughness: .35 })); m.position.y = y + .15; h.add(m); });
    tube(g, [[.05, f.top - .08, -.1], [.08, f.top + .15, -.12], [.2, f.top + .3, -.1]], .075, '#3f8f2e'); ball(g, .2, '#5fd068', [.42, f.top + .22, -.05], [1.2, .3, .7], [0, 0, .25]);
    const b = new THREE.Group(); b.position.set(.98, .75, .45); g.add(b); ball(b, .33, '#ff8a2a', [0, 0, 0], [1, .85, 1]); arc(b, .27, .025, '#3b1a05', [0, .18, 0], true);   // candy bucket
    [-.11, .11].forEach(x => flat(b, TRI, black, .12, [x, .05, .31], .05)); arc(b, .12, .02, '#3b1a05', [0, -.05, .32]);
    [['#ff5a7a', -.14], ['#5fd068', .02], ['#a66bff', .16]].forEach(([c, x]) => ball(b, .085, c, [x, .27, .06]));
    ball(g, .12, '#5fd068', [0, .75, -.68], [.7, .7, 1.8], [.5, 0, 0]);
    return g;
  },
  gobbles() {   // Gobbles, by Tevy: the Thanksgiving unicorn who looks like a turkey. Feather fan, pilgrim hat, one big eye and one small, holding a pie
    const f = friend({ fur: '#c08048', hrx: 72, hry: 66, limb: '#ffb02e', earIn: '#e0ab78' }), g = f.g, cols = ['#e53935', '#ff8a2a', '#ffc21a', '#8d5a2b', '#ff8a2a', '#e53935', '#ffc21a', '#8d5a2b', '#ffc21a', '#ff8a2a', '#e53935'];
    cols.forEach((c, i) => { const a = -.12 + i / 10 * (Math.PI + .24); ball(g, .62, c, [Math.cos(a) * 1.3, 1.85 + Math.sin(a) * 1.3, -.72 - (i % 2) * .07], [1.15, .5, .16], [0, 0, a]); });   // big fan
    cols.slice(1, 10).forEach((c, i) => { const a = .15 + i / 8 * (Math.PI - .3); ball(g, .4, cols[(i + 5) % 11], [Math.cos(a) * .85, 1.85 + Math.sin(a) * .85, -.95], [1.2, .5, .16], [0, 0, a]); });   // second row, seen from behind
    [[68, .3, .15, 122], [134, .21, .11, 126]].forEach(([x, r, q, y], k) => { const h = f.on(x, y); ball(h, r + .03, DARK, [0, 0, -.02], [1, 1, .4]); ball(h, r, '#ffffff', [0, 0, .02], [1, 1, .42]); ball(h, q, DARK, [k ? -.05 : .06, -.04, r * .4], [1, 1, .4]); ball(h, q * .33, '#ffffff', [k ? -.02 : .1, .02, r * .4 + q * .36]); });
    const bk = new THREE.Mesh(new THREE.ConeGeometry(.17, .38, 20), mat('#ffb02e')); bk.rotation.x = Math.PI / 2 + .15; bk.position.copy(f.on(100, 146, .12).position); g.add(bk);
    const w = f.on(108, 160, .06); ball(w, .1, '#e53935', [0, 0, 0], [.75, 1.3, .6]); ball(w, .09, '#e53935', [.03, -.17, .02], [.9, 1.3, .7]);   // wattle
    const hat = new THREE.Group(); hat.position.set(0, f.top - .1, .1); hat.rotation.z = .12; g.add(hat); const blk = mat('#2b2b2b', { roughness: .7 });   // pilgrim hat
    [[.72, .72, .08, 0, blk], [.36, .46, .72, .38, blk], [.45, .465, .16, .13, mat('#8d5a2b')]].forEach(([a, b, h, y, m]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 36), m); c.position.y = y; c.castShadow = true; hat.add(c); });
    [[0, .09, .26, .04], [0, -.09, .26, .04], [-.12, 0, .04, .2], [.12, 0, .04, .2]].forEach(([x, y, a, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, .05), GOLD()); m.position.set(x, .14 + y, .47); hat.add(m); });
    const pie = new THREE.Group(); pie.position.set(.86, .85, .55); g.add(pie); const cr = new THREE.Mesh(new THREE.CylinderGeometry(.36, .26, .16, 32), mat('#f2d3a0')); pie.add(cr);
    ball(pie, .31, '#e07a24', [0, .07, 0], [1, .3, 1]); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; ball(pie, .065, '#e3b878', [Math.cos(a) * .34, .09, Math.sin(a) * .34]); } ball(pie, .1, '#ffffff', [0, .2, 0]); ball(pie, .06, '#ffffff', [0, .3, 0]);
    return g;
  },
  heartie() {   // Heartie, by Tevy: the Valentine's unicorn. Hair made of hearts, heart eyes, heart wings, a heart balloon and a love letter
    const f = friend({ fur: '#ffe1ee', hrx: 78, hry: 70 }), g = f.g, H = ['#ff4f8b', '#ff8fb8', '#e91e63'].map(c => mat(c, { roughness: .35 })); let i = 0;
    maneSpots(f, (x, y, z, s) => { const m = flat(g, HEART_S, H[i++ % 3], .56, [x, y, z], .3); m.rotation.y = z < -.3 ? Math.atan2(x, z) : 0; if (z > -.3) m.rotation.z = -x * .2; });
    [[-.36, -.12], [-.13, 0], [.13, 0], [.36, -.12]].forEach(([x, dy], k) => flat(g, HEART_S, H[k % 3], .34, [x, f.top + dy, .5], .3).rotation.x = -.35);
    wings(f, w => { flat(w, HEART_S, H[1], .95, [.5, .08, 0], .15).rotation.z = -.15; flat(w, HEART_S, H[0], .5, [.5, .09, .1], .15).rotation.z = -.15; });
    [70, 130].forEach(x => { const h = f.on(x, 126, .03); flat(h, HEART_S, H[2], .48, [0, 0, 0], .16); ball(h, .045, '#ffffff', [-.12, .1, .08]); });
    [52, 148].forEach(x => flat(f.on(x, 152, .02), HEART_S, H[1], .22, [0, 0, 0], .12));
    const m = f.on(100, 153, .03); [.045, -.045].forEach(y => { const t = arc(m, .045, .02, DARK, [0, y, 0]); t.rotation.z = -Math.PI / 2; });   // little kiss
    horn(f, '#ffd1e3');
    tube(g, [[.72, .95, .3], [.9, 1.5, .4], [1.25, 2.2, .45]], .014, '#c2185b'); const b = flat(g, HEART_S, mat('#ff2f6d', { roughness: .15 }), .8, [1.3, 2.62, .45], .4); b.onBeforeRender = () => { b.position.y = 2.62 + Math.sin(performance.now() / 500) * .04; };
    const L = new THREE.Group(); L.position.set(-.72, .85, .5); L.rotation.y = -.3; g.add(L);   // love letter
    const e = new THREE.Mesh(new THREE.BoxGeometry(.52, .36, .05), mat('#ffffff')); L.add(e); tube(L, [[-.25, .17, .03], [0, -.02, .035], [.25, .17, .03]], .012, '#f29bbf'); flat(L, HEART_S, H[2], .14, [0, -.02, .05]);
    for (let k = 0; k < 4; k++) flat(g, HEART_S, H[k % 3], .32 - k * .03, [0, .8 - k * .15, -.68 - k * .13], .3);
    return g;
  },
  cakey() {   // Cakey, by Tevy: the birthday unicorn who looks like a puppy. Floppy ears, a cake with candles on her head, a balloon
    const f = friend({ fur: '#f6dcb8', hrx: 74, hry: 64, noEars: true }), g = f.g;
    [-1, 1].forEach(sd => ball(g, .32, '#b9784a', [sd * (f.rx + .04), 2.15, .05], [.7, 2.05, .75], [0, 0, sd * .24]));
    ball(f.on(131, 125, -.03), .4, '#c9915f', [0, 0, 0], [1, .95, .14]);   // brown patch
    eyePair(f, .2, h => { ball(h, .07, '#ffffff', [.06, .08, .075], [1, 1, .4]); ball(h, .03, '#ffffff', [-.06, -.08, .08], [1, 1, .4]); }, [70, 130], 128);
    [70, 130].forEach(x => { const b = arc(f.on(x, 104, .02), .13, .03, '#8a5326', [0, 0, 0], true); b.scale.y = .45; });
    ball(f.on(100, 141, .03), .12, '#3b2418', [0, 0, 0], [1.2, .85, .6]); catMouth(f, 151); cheeks(f, '#ffa9c4');
    const c = new THREE.Group(); c.position.set(0, f.top - .1, .05); g.add(c);   // birthday cake
    const lay = (r, h, y, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), mat(col)); m.position.y = y; m.castShadow = true; c.add(m); };
    lay(.6, .38, .19, '#ffb3d1'); lay(.4, .32, .54, '#fff4d6');
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; ball(c, .085, '#ffffff', [Math.cos(a) * .57, .36 - (k % 2) * .05, Math.sin(a) * .57]); if (k % 3 === 0) ball(c, .035, ['#5fd068', '#4fb3ff', '#ffd93d'][(k / 3) % 3], [Math.cos(a) * .6, .14, Math.sin(a) * .6]); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ball(c, .06, '#ff8fb8', [Math.cos(a) * .37, .7, Math.sin(a) * .37]); }
    [['#4fb3ff', -.2], ['#ff5a7a', 0], ['#a66bff', .2]].forEach(([col, x], k) => { stick(c, .04, .3, col, [x, .84, k === 1 ? .1 : -.05]); const fl = ball(c, .055, mat('#ffb02e', { emissive: '#ff8a00', emissiveIntensity: .9 }), [x, 1.05, k === 1 ? .1 : -.05], [1, 1.6, 1]); fl.onBeforeRender = () => { fl.scale.y = 1.5 + Math.sin(performance.now() / 90 + k * 2) * .2; }; });
    tube(g, [[.72, .95, .3], [.95, 1.5, .4], [1.4, 2.25, .3]], .014, '#777777'); const b = ball(g, .4, mat('#4fb3ff', { roughness: .15 }), [1.48, 2.72, .3], [1, 1.2, 1]); b.onBeforeRender = () => { b.position.y = 2.72 + Math.sin(performance.now() / 500) * .04; };
    ball(g, .15, '#b9784a', [0, .85, -.68], [.75, .75, 1.7], [.7, 0, 0]);
    return g;
  },
  sparklestar() {   // Sparkle Star, by Isabel: purple, night-sky hair full of twinkling stars, gold star on her forehead, gold eyes and horn, glittery wings
    const f = friend({ fur: '#a77bf0', belly: '#d9c2f7', hrx: 80, hry: 70, earIn: '#d9c2f7' }), g = f.g; fluffyHair(f, '#3b2a8c', '#3b2a8c'); wings(f, featherWing('#f6f0ff', '#dcc8fa', '#ffd23f'));
    const hair = mat('#3b2a8c', { roughness: .8 }); [[100, 74, .27], [84, 76, .28], [116, 76, .28], [69, 82, .28], [131, 82, .28], [55, 92, .27], [145, 92, .27], [44, 105, .25], [156, 105, .25], [36, 120, .23], [164, 120, .23], [92, 63, .27], [108, 63, .27], [76, 67, .27], [124, 67, .27], [60, 77, .27], [140, 77, .27], [45, 90, .27], [155, 90, .27], [35, 106, .26], [165, 106, .26]]
      .forEach(([x, y, r]) => ball(f.on(x, y, -.04), r, hair, [0, 0, 0], [1, 1, .75]));   // fluffy bangs low on her forehead, joined to her mane all the way around
    [-1, 1].forEach(sd => [[.28, .15], [.28, .5], [.0, .32], [.52, .3], [.5, .62], [.8, .62]].forEach(([v, z]) =>   // and full down the sides, so no bare patch shows when she turns
      ball(g, .27, hair, [sd * f.rx * Math.cos(v) * Math.sqrt(1 - (z / f.rz) ** 2 * .9), 2.25 + f.ry * Math.sin(v), z])));
    let i = 0; maneSpots(f, (x, y, z) => { if (i++ % 2) return; const c = i % 4 === 1 ? '#ffe27a' : '#ffffff', m = mat(c, { emissive: c, emissiveIntensity: .6 }), n = new THREE.Vector3(x, y - 2.25, z > -.3 ? .6 : z).normalize();   // stars twinkling in her hair
      const s = flat(g, STAR4, m, .2, [x + n.x * .3, y + n.y * .3, z + n.z * .32], .06), ph = i; s.lookAt(s.position.clone().add(n)); s.onBeforeRender = () => { m.emissiveIntensity = .4 + .6 * Math.abs(Math.sin(performance.now() / 600 + ph)); }; });
    eyePair(f, .26, h => { ball(h, .205, '#e09a1c', [0, -.03, .055], [1, 1.08, .3]); ball(h, .15, DARK, [0, -.01, .085], [1, 1.1, .3]); ball(h, .062, '#ffffff', [.075, .09, .125], [1, 1, .5]); ball(h, .032, '#ffffff', [-.07, -.1, .125], [1, 1, .5]); });   // big soft pupils with a warm gold rim
    cheeks(f, '#ff8fd0'); tinySmile(f, 150, .14); flat(f.on(100, 103, .03), STAR4, GOLD(), .26, [0, 0, 0], .1); horn(f, GOLD());
    const t = flat(g, STAR4, '#ff4fb0', .3, [.38, .62, .5], .06); t.rotation.y = .6;   // star on her hip
    return g;
  },
  puffy() {   // Puffy, by Tevy: one big fluffy white ball with kitty ears, short arms and feet, puff tail, red collar with a gold bone tag
    const g = new THREE.Group(), w = mat('#ffffff', { roughness: .95 }), R = [1.3, 1.5, 1.12], cy = 1.72;
    ball(g, 1, w, [0, cy, 0], R);
    const N = 230, puffs = new THREE.InstancedMesh(PUFF, w, N), M = new THREE.Matrix4(); let used = 0;
    for (let k = 0; k < N; k++) {   // fluffy bumps all over, smooth where his face is
      const y = 1 - 2 * (k + .5) / N, r = Math.sqrt(1 - y * y), a = k * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > .35 && y > -.32 && y < .62 && Math.abs(x) < .78) continue;
      if (Math.abs(y + .36) < .1) continue;   // leave a path for his collar
      puffs.setMatrixAt(used++, M.makeScale(.2, .2, .2).setPosition(x * R[0] * .97, cy + y * R[1] * .97, z * R[2] * .97));
    }
    puffs.count = used; puffs.castShadow = true; g.add(puffs);
    const at = (x, y, lift = 0) => { const X = (x - 100) * .0151, Y = (152 - y) * .015, Z = R[2] * Math.sqrt(Math.max(.02, 1 - (X / R[0]) ** 2 - (Y / R[1]) ** 2)), n = new THREE.Vector3(X / R[0] ** 2, Y / R[1] ** 2, Z / R[2] ** 2).normalize(), h = new THREE.Group(); h.position.set(X, cy + Y, Z).addScaledVector(n, lift); h.lookAt(h.position.clone().add(n)); g.add(h); return h; };
    const F = { on: at };
    [-1, 1].forEach(sd => {
      const e = new THREE.Mesh(new THREE.ConeGeometry(.36, .85, 24), w); e.position.set(sd * .72, 3.15, 0); e.rotation.z = -sd * .3; e.scale.z = .6; e.castShadow = true; g.add(e);
      const i = new THREE.Mesh(new THREE.ConeGeometry(.21, .56, 24), mat('#ffb3c8')); i.position.set(sd * .73, 3.13, .14); i.rotation.z = -sd * .3; i.scale.z = .5; g.add(i);
      ball(g, .24, w, [sd * 1.22, 1.2, .45], [.8, 1.25, .8], [0, 0, sd * .5]);
      ball(g, .3, w, [sd * .45, .16, .42], [1, .6, 1.35]); [-1, 0, 1].forEach(k => ball(g, .045, '#ffc6d6', [sd * .45 + k * .11, .16 + (k ? .03 : 0), .82], [1, 1, .5]));
    });
    eyePair(F, .17, h => { ball(h, .06, '#ffffff', [.055, .07, .065], [1, 1, .4]); ball(h, .03, '#ffffff', [-.055, -.07, .065], [1, 1, .4]); }, [70, 130], 128);
    [50, 150].forEach(x => ball(at(x, 150), .18, '#ff8fb8', [0, 0, 0], [1, .6, .25])); ball(at(100, 143, .03), .12, DARK, [0, 0, 0], [1.25, .85, .6]); catMouth(F, 154);
    const k = -.36, rr = Math.sqrt(1 - k * k) * 1.1, col = new THREE.Mesh(new THREE.TorusGeometry(1, .095, 12, 64), mat('#e53935')); col.rotation.x = Math.PI / 2; col.scale.set(R[0] * rr, R[2] * rr, 1.3); col.position.y = cy + k * R[1]; g.add(col);
    const b = new THREE.Group(), gold = GOLD(); b.position.set(0, cy + k * R[1] - .2, R[2] * rr + .1); g.add(b);   // bone tag
    stick(b, .055, .24, '#ffd34d', [0, 0, 0], [0, 0, Math.PI / 2]).material = gold; [-1, 1].forEach(x => [-1, 1].forEach(y => ball(b, .075, gold, [x * .14, y * .055, 0], [1, 1, .7])));
    [[0, 0, 0, .3], [.16, .12, -.05, .2], [-.16, .1, -.05, .2], [0, .2, .02, .2], [.02, -.02, -.2, .2]].forEach(([x, y, z, r]) => ball(g, r, w, [x, 1.0 + y, -1.28 + z]));   // puff tail
    return g;
  }
};
const PUFF = new THREE.SphereGeometry(1, 12, 10);

export function makeKawaii(id) {
  const make = BUILD[id] || NEWER[id], group = make ? make() : new THREE.Group();
  return { group, spinners: [], floaters: [] };
}
export const KAWAII_IDS = Object.keys(BUILD);   // Monster Trucks seats everyone on this list in its crowd
export const FIGURE_IDS = KAWAII_IDS.concat(Object.keys(NEWER));   // everyone with a 3D figure
