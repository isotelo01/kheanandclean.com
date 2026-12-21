// 3D figures for the playable characters (Peaches, Biscuit, Bamboo, Puddles, Cloudy) — big heads, tiny bodies.
import * as THREE from "three";
import { zayZayFigure } from "./zay-zay3d.js?v=1";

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
    ball(g, .7, '#7a5a48', [0, 3.05, -.05], [1.35, .55, 1]);                                       // top of the hair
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

export function makeKawaii(id) {
  const group = BUILD[id] ? BUILD[id]() : new THREE.Group();
  return { group, spinners: [], floaters: [] };
}
export const KAWAII_IDS = Object.keys(BUILD);
