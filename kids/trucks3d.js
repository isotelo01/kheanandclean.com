// Shared 3D monster trucks, school bus and cars for Whistler's Monster Trucks.
// Used by whistler-trucks-3d.html (garage + stunts) and whistler-trucks.html (the game).
import * as THREE from "three";
import { makeKawaii, KAWAII_IDS } from "./kawaii-figures3d.js";
import { makeFigure } from "./molly-figures3d.js";
import { makeZayZay } from "./zay-zay3d.js?v=2";

// Same four trucks as the 2D game.
export const TRUCKS = [
  { name: 'Flame Fang',    body: '#d62828', accent: '#ff8c1a', rim: '#ffd60a', deco: 'flames' },
  { name: 'Bone Crusher', body: '#2b2b2b', accent: '#9be564', rim: '#9be564', deco: 'skull' },
  { name: 'Thunder Bolt',  body: '#1565c0', accent: '#ffd60a', rim: '#c0c0c0', deco: 'bolt' },
  { name: 'Dragon Roar',   body: '#1d7a2e', accent: '#a0e426', rim: '#ff6f00', deco: 'dragon' },
  // shaped like a later (2007+) Avalanche: long crew cab, short bed, body-color sail panels, blunt front, no gray trim
  { name: 'Tyda Mad',      body: '#c9a66b', accent: '#d62828', rim: '#c0c0c0', rimStyle: 'split', deco: 'mad', shape: 'avalanche', real: 'avalanche' },  // 2.0: realistic body
  // Rainbow the alicorn from Molly's Wonderland as a truck: white, pink/green/blue mane, gold horn, happy face
  { name: 'Rainbow',       body: '#ffffff', accent: '#ffffff', rim: '#ff6fb1', tire: '#f4f4f4', mud: true, deco: 'rainbow', face: 'happy',
    btn: 'linear-gradient(90deg, #ff6fb1, #3fbf73, #3f9be0)' },  // white body, so her button gets her mane colors
  // Five Alarm: a friendly ladder fire engine on monster truck running gear, flashing siren lights
  { name: 'Five Alarm',    body: '#d62828', accent: '#f2c94c', rim: '#d62828', deco: 'fire', real: 'firetruck' },
  // Stinger: a Case-yellow backhoe monster truck: springy front loader bucket, backhoe arm folded over the bed
  { name: 'Stinger',       body: '#f2a900', accent: '#1a1a1a', rim: '#1a1a1a', deco: 'backhoe', face: 'mouth', wsEyes: true },   // his eyes are in the windshield, his grin is on the grille
  // Lavender Sparkle (Isabel's unicorn) as a truck: lavender paint, glowing rainbow bead stripe, purple horn with a hot pink tuft, stars, lavender wheels
  { name: 'Lavender Sparkle', body: '#c9a8f0', accent: '#ff2f8f', rim: '#b48cf0', deco: 'lavender', face: 'happy',
    btn: 'linear-gradient(90deg, #c9a8f0, #ff8fc8)' },
  // Diablo: a low, wide pink sports car body on monster truck wheels (the monster-truck version of the pink sports car in Molly's Wonderland)
  { name: 'Diablo', body: '#ff6fb5', accent: '#1b1b1b', rim: '#1b1b1b', rimStyle: 'ystar', deco: 'pinkrocket', shape: 'sports', face: 'happy', real: 'diablo' },
  // T-Rex: a red and yellow pickup with a big T-rex riding through it: head and roaring jaws out over the hood, tail swinging off the back
  { name: 'T-Rex', body: '#e8401c', accent: '#ffc21a', rim: '#ff2a12', deco: 'trex', face: 'none' },
  // Rotorhead: a stealth helicopter monster truck - flat black faceted body, tinted cockpit, tail boom with a fan, spinning main rotor
  { name: 'Rotorhead', body: '#3a4048', accent: '#5b636e', rim: '#6a717a', deco: 'heli', real: 'heli' },
  // Khean & Clean: Israel's white work van (Chevy Express style cargo van) lifted onto monster truck wheels, lettered just like the real one
  { name: 'Khean & Clean', body: '#f3f3f1', accent: '#1f2a44', rim: '#c9cdd1', deco: 'van', real: 'van', btn: '#2b3a5c' },
  // T-Bone (a Model T hot rod, so T-Bone): a candy red hot rod on monster truck legs: open trussed frame, engine out front with a tall chrome blower, little chopped coupe cab
  { name: 'T-Bone', body: '#2a1038', accent: '#161616', rim: '#1b1b1b', tireInk: '#1f8f3c', deco: 'hotrod', real: 'hotrod' },
  // Man Man: a round fantail goldfish with googly eyes, flapping side fins, a swimming tail, and snorkels that blow bubbles
  { name: 'Man Man', body: '#ff7a1a', accent: '#ffd27a', rim: '#ff9a2e', deco: 'goldfish', real: 'goldfish', btn: 'linear-gradient(90deg, #f0560e, #ffa62b)' },
  // Wise Man: a rhythm and blues pickup: tilted fedora, gold-rimmed shades, a neat blue goatee, a vintage mic and thumping speakers; music notes for exhaust
  { name: 'Wise Man', body: '#5f3fd0', accent: '#f2c14e', rim: '#f2c14e', deco: 'wise', face: 'none', wsEyes: true, btn: 'linear-gradient(90deg, #5f3fd0, #2f7dff)' }
];
// Big Tow: a good-guy tow truck monster truck (boom, hook, light bar). Not pickable yet; he watches races from the infield
export const BIG_TOW = { name: 'Big Tow', body: '#f28c28', accent: '#111111', rim: '#c0c0c0', deco: 'tow' };
// side outline for each body shape (2D drawing coordinates; front is on the right)
export const SHAPES = {
  sports:    { body: [[26,100],[26,70],[36,64],[98,58],[124,38],[158,36],[188,54],[214,60],[222,66],[222,100]],   // low wedge: long hood, sloped glass, short tail
               windows: [[[106,56],[127,41],[150,40],[150,56]], [[154,56],[154,40],[164,40],[182,55]]], ws: [[164, 40], [186, 54]], stackX: 40, faceTop: 66 },
  pickup:    { body: [[30,100],[30,62],[40,52],[112,52],[124,22],[178,22],[189,30],[196,52],[214,56],[222,68],[222,100]],
               windows: [[[128,50],[120,50],[128,28],[174,28],[182,50]]], stackX: 105 },
  avalanche: { body: [[30,100],[30,56],[34,51],[52,51],[100,24],[110,22],[170,22],[182,27],[194,50],[219,51],[222,54],[222,100]],
               windows: [[[104,50],[110,28],[138,28],[138,50]], [[142,50],[142,28],[173,28],[181,50]]], ws: [[182, 29], [193, 49]], stackX: 40,
               faceTop: 54, face: 'chevy' }
};

/* ---------- helpers ---------- */
export const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .1, ...extra });
export const BLACK = std('#1b1b1b', { roughness: .9 });
export function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
// convert the 2D drawing's coordinates (SVG) to 3D units
export const P = (x, y) => new THREE.Vector2((x - 126) / 60, (100 - y) / 60);

let texScale = 1;   // the picker's little trucks (a 200-point picture) get small pictures on them: smallPics(true) while they're being built
export const smallPics = on => { texScale = on ? .3 : 1; };
export function svgTexture(svg, w, h) {
  w = Math.round(w * texScale); h = Math.round(h * texScale);
  const img = new Image(), cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // iPhone (Safari) can say the picture is loaded before it has really finished drawing it, so a truck came out with no lettering or
  // graphics on it: wait until it is fully ready, draw it, check that something really landed, and try again a few times if it came out blank
  let tries = 0, alt = false;
  const blank = c => { try { const d = c.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length; i += 4 * 61) if (d[i]) return false; return true; } catch (e) { return false; } };
  const paint = () => {
    const c = cv.getContext('2d'); if (!c) return;
    c.clearRect(0, 0, w, h); c.drawImage(img, 0, 0, w, h); tex.needsUpdate = true;
    if (++tries < 6 && blank(c)) setTimeout(paint, 250 * tries);
  };
  img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(paint);
  img.onerror = () => { if (alt) return; alt = true; img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); };   // second way of handing it the picture
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return tex;
}

// side paint, drawn from the same artwork as the 2D trucks
export function decoSVG(t) {
  let d = '';
  if (t.deco === 'flames') d = `
    <path d="M36 98 C52 90 58 72 52 58 C66 70 76 66 80 56 C88 70 100 74 106 60 C112 74 128 78 138 66 C140 80 158 86 188 88 L188 98 Z" fill="${t.accent}" stroke="#111" stroke-width="2.5"/>
    <path d="M44 98 C58 92 62 82 60 72 C70 80 80 78 84 70 C90 82 104 84 110 74 C116 84 130 88 140 80 C144 90 160 92 186 94 L186 98 Z" fill="#ffd60a"/>`;
  else if (t.deco === 'skull') d = `
    <path d="M72 58 L128 98 M128 58 L72 98" stroke="#111" stroke-width="11" stroke-linecap="round"/>
    <path d="M72 58 L128 98 M128 58 L72 98" stroke="#f5f5f5" stroke-width="6" stroke-linecap="round"/>
    <rect x="89" y="80" width="22" height="14" rx="3" fill="#f5f5f5" stroke="#111" stroke-width="3"/>
    <circle cx="100" cy="72" r="16" fill="#f5f5f5" stroke="#111" stroke-width="3"/>
    <circle cx="94" cy="71" r="5" fill="#111"/><circle cx="106" cy="71" r="5" fill="#111"/>
    <path d="M100 76 l-3 5 h6 z" fill="#111"/><path d="M95 84 v8 M100 84 v8 M105 84 v8" stroke="#111" stroke-width="2"/>
    <path d="M140 64 h40 M146 76 h34 M152 88 h28" stroke="${t.accent}" stroke-width="5" stroke-linecap="round"/>`;
  else if (t.deco === 'bolt') d = `
    <path d="M58 57 L108 57 L90 74 L128 74 L66 99 L84 82 L50 82 Z" fill="${t.accent}" stroke="#111" stroke-width="3" stroke-linejoin="round"/>
    <path d="M142 60 L170 60 L160 72 L182 72 L146 96 L156 82 L136 82 Z" fill="${t.accent}" stroke="#111" stroke-width="3" stroke-linejoin="round"/>`;
  else if (t.deco === 'dragon') {
    for (let row = 0; row < 3; row++) for (let x = 42 + (row % 2) * 8; x < 186; x += 16)
      d += `<path d="M${x - 8} ${66 + row * 12} a8 8 0 0 0 16 0" fill="${t.accent}" stroke="#111" stroke-width="1.5"/>`;
  }
  else if (t.deco === 'pinkrocket') d = `<rect x="30" y="90" width="160" height="8" fill="#1b1b1b"/>
    <path d="M158 72 C151 63 138 68 145 77 L158 88 L171 77 C178 68 165 63 158 72 Z" fill="#fff" stroke="#111" stroke-width="2.5"/>
    <text x="92" y="80" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="13" fill="#fff" stroke="#111" stroke-width="2.5" paint-order="stroke">DIABLO</text>`;
  else if (t.deco === 'mad') d = madDeco(t);
  else if (t.deco === 'rainbow') d = rainbowDeco();
  else if (t.deco === 'lavender') d = lavenderDeco();
  else if (t.deco === 'trex') d = `
    <path d="M30 98 L30 76 C38 70 42 84 50 74 C56 66 60 82 68 72 C74 62 80 80 88 70 C94 62 100 78 108 70 C114 62 120 80 128 70 C134 62 140 78 148 70 C154 62 160 80 168 72 C174 64 180 78 190 72 L190 98 Z" fill="${t.accent}" stroke="#7a1000" stroke-width="2"/>
    <text x="110" y="92" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="14" fill="#e8401c" stroke="#fff" stroke-width="2.5" paint-order="stroke" letter-spacing="1">T-REX</text>`;
  else if (t.deco === 'wise') {   // a vinyl record, music notes and piano keys, with his name
    let k = ''; for (let i = 0; i < 27; i++) { k += `<rect x="${31 + i * 5.9}" y="90" width="5.5" height="9" fill="#fff8e6"/>`; if (![2, 6].includes(i % 7)) k += `<rect x="${35.2 + i * 5.9}" y="90" width="3" height="5" fill="#15131d"/>`; }
    const note = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})" fill="#f2c14e"><ellipse cx="0" cy="12" rx="4.4" ry="3.2" transform="rotate(-20 0 12)"/><path d="M3 12 V-3 q6 2 6 8 q-2 -4 -4.200 -4 V12 Z"/></g>`;
    d = `<circle cx="176" cy="70" r="13" fill="#15131d"/><circle cx="176" cy="70" r="10.500" fill="none" stroke="#4b4660" stroke-width=".8"/><circle cx="176" cy="70" r="8" fill="none" stroke="#4b4660" stroke-width=".8"/><circle cx="176" cy="70" r="5" fill="#2f7dff"/><circle cx="176" cy="70" r="1.200" fill="#fff"/>` + note(38, 62, .95) + note(153, 60, .8) +
      `<text x="98" y="80" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="900" font-size="21" fill="#ffe9b0" stroke="#15131d" stroke-width="3" paint-order="stroke">Wise Man</text>` + k;
  }
  else if (t.deco === 'backhoe') d = `<rect x="34" y="66" width="156" height="7" fill="#1a1a1a"/><text x="110" y="92" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="14" fill="#1a1a1a" stroke="#f2a900" stroke-width="2" paint-order="stroke" letter-spacing="1">STINGER</text>`;
  else if (t.deco === 'hotrod') {   // two white racing stripes, a checker band and the name
    let ch = ''; for (let i = 0; i < 39; i++) for (let r = 0; r < 2; r++) ch += `<rect x="${34 + i * 4}" y="${90 + r * 4}" width="4" height="4" fill="${(i + r) % 2 ? '#fff' : '#111'}"/>`;
    d = `<rect x="34" y="60" width="156" height="4" fill="#f5f5f5"/><rect x="34" y="67" width="156" height="2" fill="#f5f5f5"/>` + ch + `<text x="110" y="84" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="13" fill="#f5f5f5" stroke="#111" stroke-width="2.5" paint-order="stroke" letter-spacing="1">T-BONE</text>`;
  }
  else if (t.deco === 'tow') {   // black and white checker stripe and the name
    let ch = ''; for (let i = 0; i < 39; i++) for (let r = 0; r < 2; r++) ch += `<rect x="${34 + i * 4}" y="${66 + r * 4}" width="4" height="4" fill="${(i + r) % 2 ? '#fff' : '#111'}"/>`;
    d = ch + `<text x="110" y="92" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="13" fill="#111" stroke="#fff" stroke-width="2.5" paint-order="stroke" letter-spacing="1">BIG TOW</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 52 160 48" width="1280" height="384">${d}</svg>`;
}

// Rainbow: her pink, green and blue mane flowing down the side, with her name
export function rainbowDeco() {
  const band = (dy, c) => `<path d="M34 ${60 + dy} C70 ${50 + dy} 100 ${72 + dy} 140 ${58 + dy} S180 ${56 + dy} 188 ${62 + dy} L188 ${71 + dy} C172 ${65 + dy} 152 ${67 + dy} 140 ${68 + dy} C100 ${82 + dy} 70 ${60 + dy} 34 ${70 + dy} Z" fill="${c}" stroke="#111" stroke-width="2"/>`;
  return band(0, '#ff8fc8') + band(10, '#7fe0a0') + band(20, '#7cc4ff') +
    `<text x="112" y="97" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="12" fill="#fff" stroke="#ff4f9a" stroke-width="3" paint-order="stroke" letter-spacing="1">RAINBOW</text>`;
}

// Lavender Sparkle: a rainbow bead stripe down the side (the beads glow in 3D), little stars, and her name
export function lavenderDeco() {
  const cols = ['#ff5a7a', '#ffd93d', '#5fd068', '#4fb3ff', '#a66bff', '#ff8fc8'];
  let d = '';
  for (let i = 0, x = 38; x < 188; x += 9, i++) d += `<circle cx="${x}" cy="66" r="4" fill="${cols[i % 6]}" stroke="#fff" stroke-width="1"/>`;
  const star = (x, y, r, c) => `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3} Z" fill="${c}"/>`;
  d += star(46, 80, 6, '#fff6b0') + star(176, 79, 5, '#fff') + star(160, 90, 3.5, '#ffe27a') + star(58, 92, 3.5, '#fff');
  return d + `<text x="34" y="60.5" textLength="156" lengthAdjust="spacingAndGlyphs" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="10" fill="#fff" stroke="#a24bd1" stroke-width="3" paint-order="stroke">LAVENDER SPARKLE</text>`;   // her name runs the whole length of the side, front to back, above the bead stripe where the wheels don't hide it
}

// happy face for Rainbow: big sparkly eyes, rosy cheeks, open smile
// grille grin only (for a truck whose eyes are up in the windshield)
export function mouthSVG() {
  let teeth = '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 104" width="800" height="416">
    <path d="M22 40 Q100 118 178 40 Q100 66 22 40 Z" fill="#7a1f2b" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
    <path d="M30 43 Q100 64 170 43 L166 52 Q100 70 34 52 Z" fill="#fff"/>
    <ellipse cx="100" cy="82" rx="26" ry="10" fill="#ff7f9a"/>
  </svg>`;   // big happy grin
}
// Stinger's eyes in the windshield: big cartoon eyes on dark glass, heavy yellow lids for a tough, happy look
const _wsEyes = {};   // one for each paint color
function wsEyesTex(body) {
  if (_wsEyes[body]) return _wsEyes[body];
  // googly eyes: two big round white eyes on the dark windshield; the black pupils are separate pieces that wobble (see googlyPhysics)
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#11161c'; c.fillRect(0, 0, 1024, 256);
  c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(60, 0); c.lineTo(150, 0); c.lineTo(60, 256); c.lineTo(-30, 256); c.fill();
  [340, 684].forEach(cx => { c.fillStyle = '#ffffff'; c.strokeStyle = '#222'; c.lineWidth = 8; c.beginPath(); c.arc(cx, 128, 112, 0, Math.PI * 2); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.arc(cx, 128, 116, 0, Math.PI * 2); c.clip();   // happy cheeks pushing up under each eye: smiling eyes
    c.fillStyle = body; c.strokeStyle = '#222'; c.lineWidth = 8; c.beginPath(); c.moveTo(cx - 130, 260); c.lineTo(cx - 130, 214); c.quadraticCurveTo(cx, 150, cx + 130, 214); c.lineTo(cx + 130, 260); c.closePath(); c.fill(); c.stroke(); c.restore(); });
  const tx = _wsEyes[body] = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
export function happyFaceSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 104" width="800" height="416">
    <ellipse cx="52" cy="32" rx="17" ry="20" fill="#2b1d22"/><ellipse cx="148" cy="32" rx="17" ry="20" fill="#2b1d22"/>
    <circle cx="58" cy="24" r="6" fill="#fff"/><circle cx="154" cy="24" r="6" fill="#fff"/><circle cx="46" cy="40" r="3" fill="#fff"/><circle cx="142" cy="40" r="3" fill="#fff"/>
    <ellipse cx="22" cy="62" rx="14" ry="8" fill="#ff9ec4"/><ellipse cx="178" cy="62" rx="14" ry="8" fill="#ff9ec4"/>
    <path d="M62 56 Q100 100 138 56 Z" fill="#8a2342" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="100" cy="80" rx="14" ry="8" fill="#ff7fa8"/>
  </svg>`;
}

// Tyda Mad: name in big letters with cartoon "mad" marks
export function madDeco(t) {
  const mark = (x, y) => `<path d="M${x - 7} ${y - 3} q5 3 0 6 M${x + 7} ${y - 3} q-5 3 0 6 M${x - 3} ${y - 7} q3 5 6 0 M${x - 3} ${y + 7} q3 -5 6 0" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M${x - 7} ${y - 3} q5 3 0 6 M${x + 7} ${y - 3} q-5 3 0 6 M${x - 3} ${y - 7} q3 5 6 0 M${x - 3} ${y + 7} q3 -5 6 0" stroke="#ff3b30" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `${mark(43, 66)}${mark(181, 64)}
    <text x="112" y="78" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="17"
      fill="${t.accent}" stroke="#111" stroke-width="3" paint-order="stroke" letter-spacing="1">TYDA MAD</text>`;
}

// Chevy-style front (Tyda Mad): headlights as angry eyes, upper grille between them, the wide chrome
// bar across the middle (no logo), toothy lower grille, bumper
export function chevyFaceSVG() {
  let teeth = '';
  for (let x = 18; x < 180; x += 16) teeth += `<path d="M${x} 60 l8 12 l8 -12 z M${x} 88 l8 -11 l8 11 z" fill="#fff"/>`;
  const slats = [16, 24, 32].map(y => `<path d="M72 ${y} H128" stroke="#555" stroke-width="3"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 104" width="800" height="416">
    <path d="M6 12 L62 22 L60 42 L8 38 Z M194 12 L138 22 L140 42 L192 38 Z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="40" cy="30" r="7" fill="#111"/><circle cx="160" cy="30" r="7" fill="#111"/>
    <path d="M2 4 L66 18 M198 4 L134 18" stroke="#111" stroke-width="9" stroke-linecap="round"/>
    <rect x="68" y="8" width="64" height="36" rx="3" fill="#111" stroke="#cfcfcf" stroke-width="4"/>${slats}
    <rect x="3" y="46" width="194" height="10" rx="2" fill="#dcdcdc" stroke="#111" stroke-width="3"/>
    <rect x="14" y="58" width="172" height="31" rx="4" fill="#111"/>${teeth}
    <rect x="1" y="91" width="198" height="12" rx="3" fill="#8a8a8a" stroke="#111" stroke-width="3"/>
  </svg>`;
}

// angry face for the front grille
export function faceSVG() {
  let teeth = '';
  for (let x = 14; x < 186; x += 17) teeth += `<path d="M${x} 66 l8.5 16 l8.5 -16 z M${x} 100 l8.5 -14 l8.5 14 z" fill="#fff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 104" width="800" height="416">
    <path d="M18 18 L80 30 L76 50 L22 46 Z M182 18 L120 30 L124 50 L178 46 Z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="58" cy="38" r="8" fill="#111"/><circle cx="142" cy="38" r="8" fill="#111"/>
    <path d="M10 8 L88 26 M190 8 L112 26" stroke="#111" stroke-width="10" stroke-linecap="round"/>
    <rect x="10" y="64" width="180" height="38" rx="6" fill="#111"/>${teeth}
  </svg>`;
}

// muddy tires: the more a truck drives, the more its (white) tires turn mud brown
const MUD = new THREE.Color('#3b2713');   // wet mud: darker than the dirt on the track, so the tires stand out
export function muddy(obj, dist) {
  const ws = obj && obj.userData.wheels, w0 = ws && ws[0];
  if (!w0 || !w0.userData.mudMats) return;
  const m = w0.userData.mud = Math.min(.85, (w0.userData.mud || 0) + Math.abs(dist) * .012);
  ws.forEach(w => w.userData.mudMats.forEach(mt => mt.color.copy(mt.userData.base).lerp(MUD, m)));
  if (obj.userData.dirtMats) obj.userData.dirtMats.forEach(mt => { mt.opacity = Math.min(.95, m * 1.25); mt.visible = m > .02; });   // mud splatter builds up on the body
}
// mud splatter for the lower body: thick at the bottom, flecks higher up
let _splat = null;
function splatTex() {
  if (_splat) return _splat;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d');
  const cols = ['#5a3b1f', '#6b4a2b', '#4a2f17', '#7a5532'];
  for (let i = 0; i < 1400; i++) {
    const y = 256 - Math.pow(Math.random(), 1.8) * 256, x = Math.random() * 1024, r = (1 + Math.random() * 7) * (.4 + y / 256);
    c.fillStyle = cols[i % 4]; c.globalAlpha = .55 + Math.random() * .45;
    c.beginPath(); c.ellipse(x, y, r * (1 + Math.random()), r, Math.random() * 3, 0, 7); c.fill();
    if (Math.random() < .15) { c.fillRect(x, y, 1.5 + Math.random() * 2, 6 + Math.random() * 16); }   // drips
  }
  c.globalAlpha = .8; const g = c.createLinearGradient(0, 200, 0, 256); g.addColorStop(0, 'rgba(90,59,31,0)'); g.addColorStop(1, 'rgba(90,59,31,.9)'); c.fillStyle = g; c.fillRect(0, 200, 1024, 56);
  _splat = new THREE.CanvasTexture(cv); _splat.colorSpace = THREE.SRGBColorSpace; return _splat;
}

/* ---------- truck builder ---------- */
export const W = 1.6;               // body width
export const TIRE_R = 1.0, TIRE_W = 0.85;
export const BODY_Y = 1.62;         // bottom of the body

let treadCache = null;
function treadGeo(ROUT, hw) {
  if (treadCache) return treadCache;
  const surf = z => { const e = Math.min(1, Math.abs(z / hw)); return ROUT - Math.pow(Math.max(0, (e - .6) / .4), 2.2) * .17; };
  const boxes = [];   // each: { w, h, l, m: Matrix4 }
  const n = new THREE.Vector3(), tdir = new THREE.Vector3(), d = new THREE.Vector3(), wv = new THREE.Vector3();
  function seg(phi, z, dz, dyArc, h, w, len) {
    // phi = angle around the tire, z = across the tire; (dz, dyArc) = direction of the bar on the surface
    const r = surf(z), dr = (surf(z + dz * .01) - r) / .01;
    n.set(Math.cos(phi), Math.sin(phi), 0); tdir.set(-Math.sin(phi), Math.cos(phi), 0);
    d.set(0, 0, 0).addScaledVector(new THREE.Vector3(0, 0, 1), dz).addScaledVector(tdir, dyArc).addScaledVector(n, dr * dz).normalize();
    const up = n.clone().addScaledVector(d, -n.dot(d)).normalize();
    wv.crossVectors(up, d).normalize();
    const m = new THREE.Matrix4().makeBasis(wv, up, d);
    m.setPosition(n.x * (r + h / 2 - .01), n.y * (r + h / 2 - .01), z);
    boxes.push({ w, h, l: len, m });
  }
  const BARS = 16, ANG = .62, SEGS = 6;                  // bars per side, sweep angle, pieces per bar (so it hugs the curve)
  for (let k = 0; k < BARS; k++) {
    [1, -1].forEach(side => {
      const a0 = (k + (side < 0 ? .5 : 0)) / BARS * Math.PI * 2;
      const z0 = -side * .05, z1 = side * hw * .97, L = Math.abs(z1 - z0);
      for (let i = 0; i < SEGS; i++) {
        const u = (i + .5) / SEGS, z = z0 + (z1 - z0) * u;
        const back = Math.abs(z - z0) * Math.tan(ANG);       // bars sweep back toward the shoulders
        const phi = a0 - back / ROUT;
        const depth = .14 - .07 * Math.min(1, Math.abs(z) / hw);   // deeper in the middle
        seg(phi, z, side, -Math.tan(ANG), depth, .15, L / SEGS / Math.cos(ANG) + .03);
      }
      // a block on the shoulder between bars
      const zb = side * hw * .96, phiB = a0 - (hw * .9 * Math.tan(ANG)) / ROUT - Math.PI / BARS;
      seg(phiB, zb, side, 0, .07, .16, .14);
    });
  }
  // merge every box into one shape
  const pos = [], nor = [], tmpN = new THREE.Matrix3();
  boxes.forEach(b => {
    const geo = new THREE.BoxGeometry(b.w, b.h, b.l).toNonIndexed();
    geo.applyMatrix4(b.m);
    pos.push(...geo.attributes.position.array); nor.push(...geo.attributes.normal.array);
    geo.dispose();
  });
  treadCache = new THREE.BufferGeometry();
  treadCache.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  treadCache.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return treadCache;
}
const swTex = {};
function sidewallTex(outerR, ink = '#ffffff') {
  if (swTex[ink]) return swTex[ink];
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d'), px = S / 2 / outerR;                      // pixels per unit (ring UVs span the outer circle)
  c.fillStyle = '#1c1c1c'; c.fillRect(0, 0, S, S);
  c.translate(S / 2, S / 2);
  c.strokeStyle = '#5a5a5a'; c.lineWidth = 4;
  [.47, outerR - .03].forEach(r => { c.beginPath(); c.arc(0, 0, r * px, 0, 7); c.stroke(); });
  const text = 'WHISTLER  ★  MONSTER TIRES  ★  WHISTLER  ★  MONSTER TIRES  ★  ';
  const rad = (.47 + outerR) / 2 * px;
  c.font = `900 ${Math.round(.15 * px)}px Arial Black, Arial, sans-serif`; c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  const total = [...text].reduce((w, ch) => w + c.measureText(ch).width, 0), squeeze = (Math.PI * 2 * rad) / total;
  let ang = -Math.PI / 2;
  [...text].forEach(ch => {
    const w = c.measureText(ch).width * squeeze, a = ang + w / 2 / rad;
    c.save(); c.rotate(a); c.translate(0, -rad); c.scale(squeeze > 1 ? 1 : squeeze, 1); c.fillText(ch, 0, 0); c.restore();
    ang += w / rad;
  });
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; swTex[ink] = tx;
  return swTex[ink];
}
// Diablo's brake rotor: steel disc with cross-drilled holes and a dark center hat (one texture shared by every wheel)
let _rotorMat = null;
function rotorMat() {
  if (_rotorMat) return _rotorMat;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#9aa0a6'; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill();
  x.strokeStyle = '#7d838a'; x.lineWidth = 3; for (let r = 70; r < 126; r += 9) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); }   // machined rings
  x.fillStyle = '#2a2d31'; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; [86, 104].forEach((r, j) => { const aa = a + j * .13; x.beginPath(); x.arc(128 + Math.cos(aa) * r, 128 + Math.sin(aa) * r, 4.5, 0, 7); x.fill(); }); }   // drilled holes
  x.fillStyle = '#3a3d42'; x.beginPath(); x.arc(128, 128, 62, 0, 7); x.fill();   // center hat
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return (_rotorMat = new THREE.MeshStandardMaterial({ map: tx, metalness: .25, roughness: .4 }));
}
export function tire(t) {
  const g = new THREE.Group();
  // rounded monster-truck tire body: smooth shoulders, slightly crowned tread
  const prof = [], hw = TIRE_W / 2, RIN = .5, ROUT = TIRE_R * .93;
  for (let i = 0; i <= 20; i++) {
    const u = i / 20, z = -hw + u * TIRE_W, e = Math.abs(z / hw);            // e: 0 at the middle, 1 at the edge
    const shoulder = Math.pow(Math.max(0, (e - .6) / .4), 2.2);             // rounds off the last 40% toward each side
    prof.push(new THREE.Vector2(ROUT - shoulder * .17, z));
  }
  prof.unshift(new THREE.Vector2(RIN, -hw)); prof.push(new THREE.Vector2(RIN, hw));
  const rubberMat = std(t.tire || '#1c1c1c', { roughness: .85 });
  const rubber = mesh(new THREE.LatheGeometry(prof, 56), rubberMat);
  rubber.rotation.x = Math.PI / 2; g.add(rubber);
  // white "WHISTLER" lettering around both sidewalls
  const SW_OUT = ROUT - .17, swGeo = new THREE.RingGeometry(.44, SW_OUT, 64), swMat = new THREE.MeshStandardMaterial({ map: sidewallTex(SW_OUT, t.tireInk), roughness: .85 });
  const YS = t.rimStyle === 'ystar';   // Diablo: black Y-spoke wheels with pink brake calipers, like the Diablo in Molly's Wonderland
  const SPLIT = t.rimStyle === 'split' || YS, RR = SPLIT ? SW_OUT : .42;   // Tyda Mad and Diablo: no lettering, the rim fills that space (low-profile look)
  if (!SPLIT) [1, -1].forEach(side => {
    const sw = new THREE.Mesh(swGeo, swMat);
    sw.position.z = side * (hw + .004); if (side < 0) sw.rotation.y = Math.PI;
    sw.userData.sidewall = side; g.add(sw);
  });
  // real monster-truck "V" tread: long slanted bars from each shoulder, left and right staggered and
  // overlapping a little in the middle; deeper in the center, lower on the shoulders, plus shoulder blocks
  const treadMat = std(t.tire ? '#e6e6e6' : '#141414', { roughness: .9 });
  g.add(mesh(treadGeo(ROUT, hw), treadMat));
  g.userData.mudMats = [rubberMat, treadMat].map(m => { m.userData.base = m.color.clone(); return m; });   // every truck's tires get muddy
  const rimMat = YS ? std('#141414', { metalness: .4, roughness: .4 }) : t.rimStyle === 'split' ? std('#b9bfc5', { metalness: .55, roughness: .18 }) : std(t.rim, { metalness: .5, roughness: .3 });   // Tyda Mad: chrome wheels
  if (YS) {   // Diablo: five dark gray Y spokes (each splits in two near the lip), a pink brake caliper peeking through, pink center cap
    const spokeM = std('#4a4a4a', { metalness: .6, roughness: .3 }), pink = std('#ff6fb1', { metalness: .3, roughness: .35 });
    const bar = (side, r0, a0, r1, a1, w, zf) => { const p0 = new THREE.Vector2(Math.cos(a0) * r0, Math.sin(a0) * r0), p1 = new THREE.Vector2(Math.cos(a1) * r1, Math.sin(a1) * r1);
      const b = mesh(new THREE.BoxGeometry(p0.distanceTo(p1), w, .04), spokeM); b.position.set((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, zf); b.rotation.z = Math.atan2(p1.y - p0.y, p1.x - p0.x); b.userData.sidewall = side; g.add(b); };
    [1, -1].forEach(side => {
      const zf = side * (TIRE_W / 2 + .06), mid = RR * .55;
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + Math.PI / 2;
        bar(side, .14, a, mid, a, .09, zf); bar(side, mid, a, RR - .05, a - .2, .065, zf); bar(side, mid, a, RR - .05, a + .2, .065, zf); }
      const lip = mesh(new THREE.TorusGeometry(RR - .03, .03, 8, 48), spokeM); lip.position.z = zf; lip.userData.sidewall = side; g.add(lip);
      // big brakes: a drilled rotor behind the spokes (it turns with the wheel), and a big pink caliper clamped on its edge that stays put
      const rot = new THREE.Mesh(new THREE.CircleGeometry(RR * .8, 40), rotorMat()); rot.position.z = side * (TIRE_W / 2 + .005); if (side < 0) rot.rotation.y = Math.PI; rot.userData.sidewall = side; g.add(rot);
      const cal = mesh(new THREE.TorusGeometry(RR * .7, .12, 8, 16, 1.05), pink); cal.scale.z = .3; cal.position.z = side * (TIRE_W / 2 + .015); cal.userData.sidewall = side; g.add(cal);   // flat, inside the wheel behind the spokes, gripping the disc
      cal.onBeforeRender = (r, sc, cam) => {   // undo the wheel's spin so the caliper holds still (it's bolted to the axle, not the wheel)
        cal.rotation.z = 1.9 - g.rotation.z; cal.updateMatrixWorld(); cal.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, cal.matrixWorld); cal.normalMatrix.getNormalMatrix(cal.modelViewMatrix); };
      const cap = mesh(new THREE.CylinderGeometry(.1, .1, .05, 20), pink); cap.rotation.x = Math.PI / 2; cap.position.z = zf + side * .05; cap.userData.sidewall = side; g.add(cap);
    });
  }
  if (t.rimStyle === 'split') {   // Tyda Mad: dark gray wheel, 6 split spokes with a machined silver face and a silver outer lip
    const silver = std('#f6f8fa', { metalness: .3, roughness: .1 });   // bright chrome spokes and lip
    [1, -1].forEach(side => {
      const zf = side * (TIRE_W / 2 + .06);
      const lipR = mesh(new THREE.TorusGeometry(RR - .03, .035, 8, 48), silver); lipR.position.z = zf; lipR.userData.sidewall = side; g.add(lipR);
      for (let k = 0; k < 6; k++) [-.2, .2].forEach(off => {   // each spoke splits into a V: together at the hub, apart at the lip
        const a = k / 6 * Math.PI * 2, p0 = new THREE.Vector2(Math.cos(a) * .2, Math.sin(a) * .2), p1 = new THREE.Vector2(Math.cos(a + off * .8) * (RR - .05), Math.sin(a + off * .8) * (RR - .05));
        const sp = mesh(new THREE.BoxGeometry(p0.distanceTo(p1), .075, .035), silver);
        sp.position.set((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, zf); sp.rotation.z = Math.atan2(p1.y - p0.y, p1.x - p0.x); sp.userData.sidewall = side; g.add(sp);
      });
    });
  }
  [1, -1].forEach(side => {
    const rim = mesh(new THREE.CylinderGeometry(RR, RR, .08, 40), rimMat);
    rim.rotation.x = Math.PI / 2; rim.position.z = side * (TIRE_W / 2 + (YS ? -.08 : .01)); if (SPLIT) rim.userData.sidewall = side; g.add(rim);   // (Diablo's is set deep inside the wheel so his brakes fit in front of it)   // Tyda Mad's big rim only shows on the outside
    if (SPLIT) { const back = mesh(new THREE.CylinderGeometry(RR, RR, .04, 40), std('#2a2b2d', { roughness: .6 })); back.rotation.x = Math.PI / 2; back.position.z = side * (TIRE_W / 2 - .02); g.add(back); }   // dark wheel back so the inside of the tire doesn't look hollow
    const hub = mesh(new THREE.CylinderGeometry(.13, .13, .14, 16), BLACK);
    hub.rotation.x = Math.PI / 2; hub.position.z = side * (TIRE_W / 2 + .03); hub.userData.sidewall = side; g.add(hub);   // hub + lug nuts: hidden on the inside of the tire
    const nLug = t.rimStyle === 'split' ? 6 : 5;
    if (YS) return;   // Diablo's pink center cap covers the hub and lug nuts
    for (let b = 0; b < nLug; b++) {
      const a = b / nLug * Math.PI * 2, bolt = mesh(new THREE.CylinderGeometry(.04, .04, .12, 8), BLACK);
      bolt.rotation.x = Math.PI / 2; bolt.position.set(Math.cos(a) * .27, Math.sin(a) * .27, side * (TIRE_W / 2 + .03)); bolt.userData.sidewall = side; g.add(bolt);
    }
  });
  return g;
}

export class Helix extends THREE.Curve {
  constructor(r, h, turns) { super(); this.r = r; this.h = h; this.turns = turns; }
  getPoint(u, out = new THREE.Vector3()) { const a = u * this.turns * Math.PI * 2; return out.set(Math.cos(a) * this.r, u * this.h, Math.sin(a) * this.r); }
}

/* ---------- 2.0 realistic body: 2004-05 Chevy Avalanche 1500, no cladding (body-color, Silverado-style front) ----------
   Real size: 221.6" long, 79.8" wide, 73.6" tall, 130" wheelbase, 39" front overhang.
   Measured in inches (i = back from the front bumper, h = up from the ground), scaled so the front axle
   sits on the monster truck's front axle. Big wheel wells, like a real monster truck body. */
const AV_IN = 3.6 / 221.6;   // world units per inch
function avalancheFrontSVG(t) {
  // from the real truck: big clear headlamps over the turn lamps at the corners, diamond-mesh grille split by a
  // full-width chrome bar (no badge), dark gray bumper cover, chrome bumper strip, fog lights and the black TYDA MAD plate
  const lamp = (x, flip) => `<g transform="${flip ? `translate(${2 * x + 58} 0) scale(-1 1)` : ''}">
      <path d="M${x} 5 H${x + 58} V31 H${x + 6} Q${x} 31 ${x} 25 Z" fill="#fff3c2" stroke="#3a3a3a" stroke-width="2"/>
      <ellipse cx="${x + 26}" cy="18" rx="20" ry="9" fill="#fffbe8"/>
      <path d="M${x} 40 H${x + 58} V56 H${x + 6} Q${x} 56 ${x} 50 Z" fill="#d9d4c4" stroke="#3a3a3a" stroke-width="2"/>
      <rect x="${x + 2}" y="42" width="9" height="12" rx="2" fill="#f0a020"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 266 100" width="1064" height="400">
    <defs>
      <pattern id="dm" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#1a1a1a"/><rect width="7" height="1.6" fill="#5a5a5a"/><rect width="1.6" height="7" fill="#5a5a5a"/></pattern>
      <linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#b9bec2"/><stop offset=".55" stop-color="#7b8287"/><stop offset="1" stop-color="#e8eaec"/></linearGradient>
    </defs>
    <rect width="266" height="100" fill="${t.body}"/>
    ${lamp(4, false)}${lamp(204, true)}
    <rect x="66" y="3" width="134" height="55" rx="4" fill="${t.body}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
    <rect x="72" y="7" width="122" height="22" rx="2" fill="url(#dm)"/>
    <rect x="76" y="40" width="114" height="15" rx="2" fill="url(#dm)"/>
    <rect x="2" y="30" width="262" height="8" rx="3" fill="url(#cr)" stroke="#6b7075" stroke-width=".8"/>
    <rect x="0" y="60" width="266" height="15" fill="#5b5f63"/>
    <rect x="76" y="66" width="50" height="7" rx="2" fill="#111"/><rect x="140" y="66" width="50" height="7" rx="2" fill="#111"/>
    <path d="M0 75 H100 L106 80 H160 L166 75 H266 V87 H0 Z" fill="url(#cr)" stroke="#6b7075" stroke-width=".8"/>
    <rect x="0" y="87" width="266" height="13" fill="#4d5155"/>
    <rect x="16" y="88" width="40" height="10" rx="2" fill="#fff6c8" stroke="#333" stroke-width="1.5"/><rect x="210" y="88" width="40" height="10" rx="2" fill="#fff6c8" stroke="#333" stroke-width="1.5"/>
    <rect x="68" y="89" width="28" height="9" rx="2" fill="#111"/><rect x="170" y="89" width="28" height="9" rx="2" fill="#111"/>
    <rect x="109" y="77" width="48" height="22" rx="2" fill="#0d0d0d" stroke="#888" stroke-width="1"/>
    <text x="133" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="5" letter-spacing=".8" fill="#e8c56a">CALIFORNIA</text>
    <text x="133" y="96" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="900" font-size="11" fill="#e8c56a">TYDA MAD</text>
  </svg>`;
}
function avalancheSideSVG(t, frontRight) {
  // door seams, handles, fuel door and the truck's name, on the lower body side (h 16-51)
  const u = i => frontRight ? 221.6 - i : i, v = h => 51 - h;
  const seam = (i, h0, h1) => `<path d="M${u(i)} ${v(h1)} V${v(h0)}" stroke="rgba(0,0,0,.45)" stroke-width=".5"/>`;
  const handle = i => `<rect x="${u(i) - 3.5}" y="${v(47.5)}" width="7" height="1.6" rx=".8" fill="${t.body}" stroke="rgba(0,0,0,.5)" stroke-width=".35"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 221.6 35" width="2216" height="350">
    ${seam(58, 38, 51)}${seam(113, 22, 51)}${seam(158, 20, 51)}${handle(104)}${handle(150)}
    <rect x="${u(178) - 3.5}" y="${v(45)}" width="7" height="6" rx="1" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".4"/>
    <path d="M${u(2)} ${v(34)} H${u(219)}" stroke="rgba(255,255,255,.18)" stroke-width=".6"/>
    <text x="${u(112)}" y="${v(24)}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="11.5"
      fill="${t.accent}" stroke="#111" stroke-width="1.6" paint-order="stroke" letter-spacing=".6">${t.name.toUpperCase()}</text>
  </svg>`;
}
function avalancheBody(truck, t) {
  const s = AV_IN, xF = 1.2 + 39 * s;                                  // front of the bumper (front axle at x = 1.2)
  const X = i => xF - i * s, Y = h => BODY_Y + .32 + (h - 16) * s;     // inches → world (body lifted up over the tires, like a real monster truck)
  const BW = 79.8 * s;
  const paint = std(t.body, { metalness: .55, roughness: .28 });
  const black = std('#151515', { roughness: .6 });
  const chrome = std('#e6e6e6', { metalness: .95, roughness: .12 });
  const glass = std('#1c2933', { metalness: .4, roughness: .06 });
  const ext = (shape, depth, mat, bevel = .02) => {
    const m = mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }), mat);
    m.position.z = -depth / 2; truck.add(m); return m;
  };
  const poly = list => { const sh = new THREE.Shape(); list.forEach(([i, h], k) => k ? sh.lineTo(X(i), Y(h)) : sh.moveTo(X(i), Y(h))); return sh; };

  // lower body: bumper, hood, beltline, covered bed; big wheel wells over the monster tires
  const lower = poly([[0, 16], [0, 46], [6, 48], [56, 51], [221.6, 51], [221.6, 22], [219, 16]]);
  const well = (ci, r) => { const cx = X(ci), cy = Y(16); for (let k = 0; k <= 18; k++) { const a = k / 18 * Math.PI; lower.lineTo(cx - r * Math.cos(a), cy + r * Math.sin(a)); } };
  well(186, .47); well(39, .47); lower.lineTo(X(0), Y(16));
  ext(lower, BW, paint);
  // hood: raised center section (like the real truck's) with a crease line down each side of it
  ext(poly([[3, 46.4], [55, 51], [55, 53], [8, 48.4]]), BW * .5, paint, .03);
  [1, -1].forEach(sd => { const cr = ext(poly([[5, 47], [55, 51.4], [55, 51.8], [6, 47.4]]), .025, std('#000', { transparent: true, opacity: .45 }), 0); cr.position.z = sd * (BW * .25 + .045) - .0125; });
  // inner wheel well liners: a black arch over each tire and a wall in the middle, so you can't see through the body
  const liner = std('#111', { roughness: .95, side: THREE.DoubleSide });
  [186, 39].forEach(ci => {
    const arch = mesh(new THREE.CylinderGeometry(.47, .47, BW + .02, 24, 1, true, -Math.PI / 2, Math.PI), liner, false);
    arch.rotation.x = Math.PI / 2; arch.position.set(X(ci), Y(16), 0); truck.add(arch);
    const wall = mesh(new THREE.CircleGeometry(.47, 24, 0, Math.PI), liner, false); wall.position.set(X(ci), Y(16), 0); truck.add(wall);
  });
  // cab + sail panels (the Avalanche's sloped "flying buttresses" from the roof down to the bed)
  ext(poly([[56, 51], [60, 52.5], [88, 71.2], [96, 73.6], [156, 73.6], [160, 72.8], [162, 51]]), BW * .9, paint, .035);
  // the Avalanche's sail panels: one on each side from the roof down to the bed, with the open triangle cut through them
  [1, -1].forEach(sd => {
    const sh = poly([[150, 73.6], [156, 73.6], [162, 72.6], [205, 51.5], [205, 51], [150, 51]]);
    const hole = new THREE.Path(); [[166, 66.5], [170, 66.5], [190, 55.5], [166, 55.5]].forEach(([i, h], k) => k ? hole.lineTo(X(i), Y(h)) : hole.moveTo(X(i), Y(h))); sh.holes.push(hole);
    const d = BW * .14, m = ext(sh, d, black, .02); m.position.z = sd * (BW * .45 - d / 2) - d / 2;   // black buttresses, one on each side
  });
  // back window in the cab's rear wall, a third brake light on the roof edge
  const rg = mesh(new THREE.BoxGeometry(.03, 14 * s, BW * .62), std('#4d6a7c', { metalness: .3, roughness: .08 }), false); rg.position.set(X(164), Y(63.5), 0); rg.rotation.z = -.09; truck.add(rg);
  const rgf = mesh(new THREE.BoxGeometry(.025, 16 * s, BW * .66), black, false); rgf.position.set(X(163.6), Y(63.5), 0); rgf.rotation.z = -.09; truck.add(rgf);
  const cbl = mesh(new THREE.BoxGeometry(.03, .035, .32), std('#c4161c', { emissive: '#7a0000', roughness: .25 })); cbl.position.set(X(157), Y(73.6) + .01, 0); truck.add(cbl);
  // window pillars: black A-pillar along the windshield, truck-color C-pillar behind the back door glass
  [1, -1].forEach(sd => { const ap = ext(poly([[58, 53.4], [63, 53], [89.6, 72], [86.4, 73]]), BW * .09, black, .012); ap.position.z = sd * (BW * .45 - BW * .045) - BW * .045; });
  ext(poly([[150, 53], [150, 71.6], [156, 71.6], [160.5, 53]]), BW * .9 + .09, paint, 0);   // C-pillar: truck color
  // side glass, B-pillar, windshield
  ext(poly([[64, 53.5], [89, 70.2], [111, 70.6], [111, 53.5]]), BW * .9 + .085, glass, 0);   // sits just outside the cab's rounded edge
  ext(poly([[116, 53.5], [116, 70.6], [150, 70.6], [150, 53.5]]), BW * .9 + .085, glass, 0);
  ext(poly([[111, 53], [111, 71.5], [116, 71.5], [116, 53]]), BW * .9 + .09, paint, 0);   // B-pillar: truck color
  const a = new THREE.Vector2(X(60.5), Y(53)), b = new THREE.Vector2(X(87.5), Y(70.8));
  const ws = mesh(new THREE.BoxGeometry(.02, a.distanceTo(b) * .94, BW * .8), glass, false);
  { const d = b.clone().sub(a).normalize(), n = new THREE.Vector2(d.y, -d.x);   // push the glass out along the slope's face so it sits on top of the paint, not inside it
    ws.position.set((a.x + b.x) / 2 + n.x * .06, (a.y + b.y) / 2 + n.y * .06, 0); }
  ws.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; truck.add(ws);
  // roof rails
  [1, -1].forEach(sd => { const r = mesh(new THREE.BoxGeometry(56 * s, .035, .04), black); r.position.set(X(126), Y(73.6) + .055, sd * BW * .36); truck.add(r); });
  // bed cover seam + rear "midgate" line
  const tonneau = std('#161616', { roughness: .7 });   // black bed cover
  const cover = mesh(new THREE.BoxGeometry(60 * s, .05, BW * .9), tonneau); cover.position.set(X(191.5), Y(51) + .02, 0); truck.add(cover);
  const lip = mesh(new THREE.BoxGeometry(3 * s, .07, BW * .9), black); lip.position.set(X(220), Y(51) + .03, 0); truck.add(lip);
  [180, 202].forEach(i => { const seam = mesh(new THREE.BoxGeometry(.012, .052, BW * .88), black); seam.position.set(X(i), Y(51) + .022, 0); truck.add(seam); });

  // front: headlamps, grille, bumper (drawn), with a little depth for the grille bar
  const fH = (46 - 16) * s, front = new THREE.Mesh(new THREE.PlaneGeometry(BW + .03, fH), new THREE.MeshStandardMaterial({ map: svgTexture(avalancheFrontSVG(t), 1064, 400), roughness: .35, metalness: .2 }));
  front.position.set(X(0) + .022, Y(31), 0); front.rotation.y = Math.PI / 2; truck.add(front);
  [1, -1].forEach(sd => {   // headlights and fog lights on
    const z = sd * (BW / 2 - .16), y = Y(41.5), x = X(0) + .035;
    const lens = mesh(new THREE.BoxGeometry(.02, .1, .2), LIT, false); lens.position.set(x, y, z); truck.add(lens);
    lampGlow(truck, x + .06, y, z, .6);
    const fz = sd * (BW / 2 - BW * 36 / 266), fy = Y(46 - 93 * .3);
    const fog = mesh(new THREE.BoxGeometry(.02, .045, .19), LIT, false); fog.position.set(x, fy, fz); truck.add(fog);
    lampGlow(truck, x + .05, fy, fz, .38);
  });
  const bar = mesh(new THREE.BoxGeometry(.035, 2.4 * s, BW + .02), chrome); bar.position.set(X(0) + .03, Y(46 - 34 * .3), 0); truck.add(bar);
  // sides: door seams, handles, name
  [1, -1].forEach(sd => {
    const tex = svgTexture(avalancheSideSVG(t, sd > 0), 2216, 350);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(221.6 * s, 35 * s), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .4, depthWrite: false }));
    p.position.set(X(110.8), Y(33.5), sd * (BW / 2 + .022)); if (sd < 0) p.rotation.y = Math.PI; truck.add(p);
    // mirrors
    const arm = mesh(new THREE.BoxGeometry(.05, .03, .08), black); arm.position.set(X(63), Y(54), sd * (BW * .45 + .04)); truck.add(arm);
    const mir = mesh(new THREE.BoxGeometry(.05, .13, .14), paint); mir.position.set(X(64), Y(55), sd * (BW * .45 + .13)); truck.add(mir);
    // taillights
    const red = std('#d0141b', { emissive: '#8a0000', emissiveIntensity: 1.2, roughness: .2, metalness: .1 }), clear = std('#f2f2f2', { emissive: '#666', roughness: .15 });
    const tl = mesh(new THREE.BoxGeometry(.04, 16 * s, .17), red); tl.position.set(X(221.6) - .012, Y(42), sd * (BW / 2 - .085)); truck.add(tl);
    const bu = mesh(new THREE.BoxGeometry(.04, 4 * s, .17), clear); bu.position.set(X(221.6) - .012, Y(32), sd * (BW / 2 - .085)); truck.add(bu);
    const wrap = mesh(new THREE.BoxGeometry(5 * s, 16 * s, .02), red); wrap.position.set(X(219.5), Y(42), sd * (BW / 2 + .01)); truck.add(wrap);
  });
  // rear bumper
  const rb = mesh(new THREE.BoxGeometry(.06, 6 * s, BW), chrome); rb.position.set(X(221.6) - .03, Y(19), 0); truck.add(rb);
  const plateTex = svgTexture(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 24" width="384" height="192"><rect width="48" height="24" rx="2" fill="#0d0d0d" stroke="#888"/><text x="24" y="7" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" letter-spacing=".8" fill="#e8c56a">CALIFORNIA</text><text x="24" y="19.5" text-anchor="middle" font-family="Arial Narrow, Arial" font-weight="900" font-size="11" textLength="40" lengthAdjust="spacingAndGlyphs" fill="#e8c56a">TYDA MAD</text></svg>`, 384, 192);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(12 * s, 6 * s), new THREE.MeshStandardMaterial({ map: plateTex, roughness: .4 }));
  plate.position.set(X(221.6) - .07, Y(25), 0); plate.rotation.y = -Math.PI / 2; truck.add(plate);

  // dual exhaust out the back, under the rear bumper
  const stacks = [];
  [1, -1].forEach(sd => {
    const ex = mesh(new THREE.CylinderGeometry(.055, .055, .3, 12), chrome);   // half-length pipes
    ex.rotation.z = Math.PI / 2; ex.position.set(X(221.6) - .2, Y(16) - .06, sd * BW * .3); truck.add(ex);
    const tip = new THREE.Object3D(); tip.position.set(ex.position.x - .17, ex.position.y, ex.position.z); truck.add(tip); stacks.push(tip);   // smoke comes out the pipe ends
  });
  return stacks;
}

/* ---------- Khean & Clean: the work van (1996-2002 Chevy Express / GMC Savana cargo van shape) on monster truck running gear ----------
   Laid out in inches like the Avalanche (same scale, same axle spots): front of the van toward +x. */
const KC_INK = '#0b0d10';
function vanSideSVG(frontRight) {
  // door seams, handles and the lettering from the real van, on the body side (h 16-81)
  const u = i => frontRight ? 218 - i : i, v = h => 81 - h, x0 = Math.min(u(123), u(213)), cx = u(168);
  const seam = (i, h0, h1) => `<path d="M${u(i)} ${v(h1)} V${v(h0)}" stroke="rgba(0,0,0,.4)" stroke-width=".45"/>`;
  const handle = (i, h) => `<rect x="${u(i) - 3}" y="${v(h)}" width="6" height="1.5" rx=".7" fill="#2a2a2a"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 218 65" width="2180" height="650">
    ${frontRight ? `<defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d8de"/><stop offset=".55" stop-color="#8fa4ad"/><stop offset="1" stop-color="#a9bcc4"/></linearGradient></defs>`
      + [[76, 95], [99, 118]].map(([a, b]) => `<rect x="${Math.min(u(a), u(b))}" y="${v(76)}" width="${b - a}" height="18" rx="1.6" fill="url(#gl)" stroke="#2a2a2a" stroke-width="1"/>`).join('') : ''}
    ${seam(73, 24, 79)}${seam(97, 22, 79)}${seam(121, 22, 79)}${handle(66, 52)}${handle(93, 52)}${handle(101, 52)}
    <path d="M${u(2)} ${v(30)} H${u(216)}" stroke="rgba(0,0,0,.12)" stroke-width=".5"/>
    <rect x="${x0}" y="${v(78.4)}" width="90" height="37" rx="3" fill="#ffffff" stroke="rgba(0,0,0,.3)" stroke-width=".5"/>
    <text x="${cx}" y="${v(67.6)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="12.6" textLength="84" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}" stroke="${KC_INK}" stroke-width=".35">Khean &amp; Clean</text>
    <text x="${cx}" y="${v(61.8)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="4.6" textLength="82" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}">PROFESSIONAL STEAM CLEANING LLC</text>
    <text x="${cx}" y="${v(49.8)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="13.8" textLength="84" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}" stroke="${KC_INK}" stroke-width=".35">916-767-2520</text>
    <text x="${cx}" y="${v(43.6)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="4.7" textLength="82" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}">CARPET • TILE • PET TREATMENT</text>
  </svg>`;
}
function vanFrontSVG(t) {
  // square headlamps with amber corner lamps, a dark grille with two silver bars, gray bumper and the front plate
  const lamp = (x, flip) => `<g transform="${flip ? `translate(${2 * x + 50} 0) scale(-1 1)` : ''}">
      <rect x="${x}" y="6" width="36" height="20" rx="2" fill="#fff6d6" stroke="#3a3a3a" stroke-width="1.6"/>
      <rect x="${x + 4}" y="10" width="14" height="12" rx="2" fill="#ffffff"/><rect x="${x + 20}" y="10" width="12" height="12" rx="2" fill="#f3f0e2"/>
      <rect x="${x + 36}" y="6" width="14" height="20" rx="2" fill="#f0a020" stroke="#3a3a3a" stroke-width="1.6"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 100" width="1040" height="400">
    <defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#a9afb4"/><stop offset="1" stop-color="#e2e5e8"/></linearGradient></defs>
    <rect width="260" height="100" fill="${t.body}"/>
    ${lamp(4, false)}${lamp(206, true)}
    <rect x="60" y="4" width="140" height="26" rx="3" fill="#202326" stroke="#3a3a3a" stroke-width="1.5"/>
    <rect x="64" y="10" width="132" height="4" rx="2" fill="url(#cr)"/><rect x="64" y="20" width="132" height="4" rx="2" fill="url(#cr)"/>
    <rect x="118" y="8" width="24" height="18" rx="3" fill="url(#cr)" stroke="#555" stroke-width=".8"/>
    <text x="130" y="21" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="11" fill="#1f2a44">KC</text>
    <rect x="0" y="36" width="260" height="10" fill="${t.body}"/>
    <rect x="0" y="48" width="260" height="30" rx="4" fill="#6a6e72"/>
    <rect x="0" y="50" width="260" height="5" fill="#7d8186"/>
    <rect x="18" y="58" width="30" height="10" rx="3" fill="#2c2f32"/><rect x="212" y="58" width="30" height="10" rx="3" fill="#2c2f32"/>
    <rect x="102" y="56" width="56" height="26" rx="2" fill="#ffffff" stroke="#888" stroke-width="1.2"/>
    <text x="130" y="64" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="6" fill="#c4161c">California</text>
    <text x="130" y="78" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="900" font-size="13" fill="#1a2a6c">KHEAN</text>
    <rect x="0" y="82" width="260" height="18" fill="#2a2c2e"/>
  </svg>`;
}
function vanBackSVG(t) {
  // two swing-out back doors: the split, handles, the business name and number, the back plate
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" width="960" height="720">
    <rect width="160" height="120" fill="${t.body}"/>
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d8de"/><stop offset=".55" stop-color="#8fa4ad"/><stop offset="1" stop-color="#a9bcc4"/></linearGradient></defs>
    <rect x="8" y="8" width="66" height="40" rx="3" fill="url(#bg)" stroke="#2a2a2a" stroke-width="1.4"/><rect x="86" y="8" width="66" height="40" rx="3" fill="url(#bg)" stroke="#2a2a2a" stroke-width="1.4"/>
    <path d="M80 2 V104" stroke="rgba(0,0,0,.45)" stroke-width=".8"/>
    <rect x="70" y="54" width="6" height="2" rx="1" fill="#2a2a2a"/><rect x="84" y="54" width="6" height="2" rx="1" fill="#2a2a2a"/>
    <text x="80" y="31" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="17.6" textLength="114" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}" stroke="#ffffff" stroke-linejoin="round" paint-order="stroke" stroke-width="5">Khean &amp; Clean</text>
    <text x="80" y="43.5" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="6.6" textLength="112" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}" stroke="#ffffff" stroke-linejoin="round" paint-order="stroke" stroke-width="3">PROFESSIONAL STEAM CLEANING</text>
    <text x="80" y="79" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="18.4" textLength="114" lengthAdjust="spacingAndGlyphs" fill="${KC_INK}" stroke="#ffffff" stroke-linejoin="round" paint-order="stroke" stroke-width="3">916-767-2520</text>
    <rect x="62" y="84" width="36" height="18" rx="2" fill="#ffffff" stroke="#888" stroke-width="1"/>
    <text x="80" y="89.5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4.2" fill="#c4161c">California</text>
    <text x="80" y="99" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="900" font-size="9" fill="#1a2a6c">KHEAN</text>
    <rect x="0" y="104" width="160" height="16" fill="#2a2c2e"/>
  </svg>`;
}
function vanBody(truck, t) {
  const s = AV_IN, xF = 1.2 + 39 * s;                                  // front of the bumper (front axle at x = 1.2, back axle 147.7 in behind it)
  const L = 218, X = i => xF - i * s, Y = h => BODY_Y + .32 + (h - 16) * s;
  const BW = 79.4 * s;
  const paint = std(t.body, { metalness: .35, roughness: .32 });
  const black = std('#151515', { roughness: .6 });
  const gray = std('#5d6166', { roughness: .7 });
  const glass = std('#8da2ab', { metalness: .45, roughness: .05 });   // clear glass, no dark tint
  const ext = (shape, depth, mat, bevel = .02) => {
    const m = mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }), mat);
    m.position.z = -depth / 2; truck.add(m); return m;
  };
  const poly = list => { const sh = new THREE.Shape(); list.forEach(([i, h], k) => k ? sh.lineTo(X(i), Y(h)) : sh.moveTo(X(i), Y(h))); return sh; };

  // the van's side outline: short sloped hood, big raked windshield, long flat roof, straight back; wheel wells cut out over the monster tires
  const body = poly([[0, 16], [0, 44], [3, 46.5], [31, 51], [35, 52], [57, 78.5], [62, 80.5], [213, 80.5], [217, 79], [218, 76], [218, 19], [216, 16]]);
  const well = (ci, r) => { const cx = X(ci), cy = Y(16); for (let k = 0; k <= 18; k++) { const a = k / 18 * Math.PI; body.lineTo(cx - r * Math.cos(a), cy + r * Math.sin(a)); } };
  well(186.7, .47); well(39, .47); body.lineTo(X(0), Y(16));
  ext(body, BW, paint, .035);
  // inner wheel well liners so you can't see through the body
  const liner = std('#111', { roughness: .95, side: THREE.DoubleSide });
  [186.7, 39].forEach(ci => {
    const arch = mesh(new THREE.CylinderGeometry(.47, .47, BW + .02, 24, 1, true, -Math.PI / 2, Math.PI), liner, false);
    arch.rotation.x = Math.PI / 2; arch.position.set(X(ci), Y(16), 0); truck.add(arch);
    const wall = mesh(new THREE.CircleGeometry(.47, 24, 0, Math.PI), liner, false); wall.position.set(X(ci), Y(16), 0); truck.add(wall);
  });
  // windshield (laid on the slope), door windows, black window frames
  const a = new THREE.Vector2(X(36.5), Y(53.5)), b = new THREE.Vector2(X(56), Y(77.2));
  const ws = mesh(new THREE.BoxGeometry(.02, a.distanceTo(b) * .95, BW * .84), glass, false);
  { const d = b.clone().sub(a).normalize(), n = new THREE.Vector2(d.y, -d.x); ws.position.set((a.x + b.x) / 2 + n.x * .045, (a.y + b.y) / 2 + n.y * .045, 0); }
  ws.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; truck.add(ws);
  ext(poly([[39, 56], [57.5, 77.5], [70, 77.5], [70, 56]]), BW + .13, glass, 0);   // front door glass, both sides
  ext(poly([[38, 55], [57, 78.5], [71, 78.5], [71, 55]]), BW + .11, black, 0);     // black frame around it
  // mirrors: big black van mirrors on arms
  [1, -1].forEach(sd => {
    const arm = mesh(new THREE.BoxGeometry(.05, .03, .16), black); arm.position.set(X(40), Y(58), sd * (BW / 2 + .08)); truck.add(arm);
    const mir = mesh(new THREE.BoxGeometry(.06, .26, .13), black); mir.position.set(X(41), Y(60), sd * (BW / 2 + .19)); truck.add(mir);
  });
  // front: lamps, grille, bumper (drawn) plus real lit lenses
  const fH = (46 - 16) * s, front = new THREE.Mesh(new THREE.PlaneGeometry(BW + .03, fH), new THREE.MeshStandardMaterial({ map: svgTexture(vanFrontSVG(t), 520, 200), roughness: .35, metalness: .15 }));
  front.position.set(X(0) + .05, Y(31), 0); front.rotation.y = Math.PI / 2; truck.add(front);
  [1, -1].forEach(sd => {
    const z = sd * (BW / 2 - BW * 22 / 260), y = Y(46 - 16 * .3), x = X(0) + .062;
    const lens = mesh(new THREE.BoxGeometry(.02, .08, .14), LIT, false); lens.position.set(x, y, z); truck.add(lens);
    lampGlow(truck, x + .06, y, z, .55);
  });
  // sides: seams, handles, lettering
  [1, -1].forEach(sd => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(L * s, 65 * s), new THREE.MeshStandardMaterial({ map: svgTexture(vanSideSVG(sd > 0), 1744, 520), transparent: true, roughness: .4, depthWrite: false }));
    p.position.set(X(L / 2), Y(48.5), sd * (BW / 2 + .04)); if (sd < 0) p.rotation.y = Math.PI; p.renderOrder = 1; truck.add(p);
    // tall taillights on the back corners
    const red = std('#d0141b', { emissive: '#8a0000', emissiveIntensity: 1.2, roughness: .2 }), amber = std('#f0a020', { emissive: '#7a4a00', roughness: .2 });
    const tl = mesh(new THREE.BoxGeometry(.06, 20 * s, .16), red); tl.position.set(X(L) - .06, Y(49), sd * (BW / 2 - .08)); truck.add(tl);   // (in front of the back-door picture now, so they show)
    const ta = mesh(new THREE.BoxGeometry(.06, 5 * s, .16), amber); ta.position.set(X(L) - .06, Y(36), sd * (BW / 2 - .08)); truck.add(ta);
    // a step bar under the side doors
    const step = mesh(new THREE.BoxGeometry(60 * s, .04, .12), black); step.position.set(X(100), Y(17.5), sd * (BW / 2 + .02)); truck.add(step);
  });
  // back doors
  const back = new THREE.Mesh(new THREE.PlaneGeometry(BW - .02, 60 * s), new THREE.MeshStandardMaterial({ map: svgTexture(vanBackSVG(t), 800, 600), roughness: .4 }));
  back.position.set(X(L) - .04, Y(19 + 60 / 2 - 3), 0); back.rotation.y = -Math.PI / 2; truck.add(back);
  const rb = mesh(new THREE.BoxGeometry(.08, 5 * s, BW + .04), gray); rb.position.set(X(L) - .03, Y(18.5), 0); truck.add(rb);
  // a ladder rack on the roof
  [1, -1].forEach(sd => { const r = mesh(new THREE.BoxGeometry(120 * s, .035, .04), black); r.position.set(X(140), Y(80.5) + .09, sd * BW * .38); truck.add(r); });
  [90, 140, 190].forEach(i => { const c = mesh(new THREE.BoxGeometry(.05, .035, BW * .8), black); c.position.set(X(i), Y(80.5) + .09, 0); truck.add(c);
    [1, -1].forEach(sd => { const leg = mesh(new THREE.BoxGeometry(.04, .09, .04), black); leg.position.set(X(i), Y(80.5) + .045, sd * BW * .38); truck.add(leg); }); });
  // exhaust out under the back, passenger side (where the smoke comes out)
  const ex = mesh(new THREE.CylinderGeometry(.05, .05, .3, 12), std('#9a9a9a', { metalness: .8, roughness: .3 }));
  ex.rotation.z = Math.PI / 2; ex.position.set(X(L) - .15, Y(16) - .06, -BW * .3); truck.add(ex);
  const tip = new THREE.Object3D(); tip.position.set(ex.position.x - .17, ex.position.y, ex.position.z); truck.add(tip);
  return [tip];
}

/* ---------- Five Alarm: a ladder fire engine body on monster truck running gear ----------
   Laid out from the 2D drawing (drawing units → world), front of the truck toward +x. */
function fireTex(draw, w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'));
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
/* ---------- Diablo 2.0: the Blender-built pink supercar body, cartoon (cel) shaded, bolted on top of the monster truck chassis ----------
   The model loads once (it's a 2 MB file) and every Diablo truck gets a copy. Until it arrives the truck shows just its chassis. */
let diabloGLB = null;
function loadDiabloGLB() {
  if (!diabloGLB) diabloGLB = import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js')
    .then(m => new m.GLTFLoader().loadAsync(new URL('./models/diablo-body.glb?v=36', import.meta.url).href));
  return diabloGLB;
}
let toonRamp = null;
function toon(color, emissive) {
  if (!toonRamp) {   // 3 flat light steps: shadow, mid, lit
    toonRamp = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1);
    toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter; toonRamp.needsUpdate = true;
  }
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp, side: THREE.DoubleSide });
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = .9; }
  return m;
}
let outlineMat = null;
function outline() {   // black cartoon outline: the back faces, pushed out a little along their normals
  if (!outlineMat) {
    outlineMat = new THREE.MeshBasicMaterial({ color: '#1a0d14', side: THREE.BackSide });
    outlineMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.03;'); };
  }
  return outlineMat;
}
function diabloBody(truck, t) {
  const holder = new THREE.Group(); truck.add(holder);
  const k = 2.4 / 2.9;                       // the car's axles are 116" (2.9 model units) apart, ours 2.4
  holder.scale.setScalar(k);
  holder.position.set(.275 * k, BODY_Y + .2, 0);   // centered between the axles; floor resting on the chassis posts
  loadDiabloGLB().then(g => {
    const car = g.scene.clone(true), extra = [];
    car.traverse(o => {
      if (!o.isMesh) return;
      const n = (o.material && o.material.name) || '', c = o.material && o.material.color ? '#' + o.material.color.getHexString() : '#222';
      o.material = n === 'paint' ? toon(t.body)
        : n === 'glass' || n === 'eglass' ? toon('#2a3140')
        : n === 'led' ? toon('#ffffff', '#ffffff')
        : n === 'tail' ? toon('#ff2a44', '#ff1030')
        : toon(c);
      o.castShadow = true; o.receiveShadow = true;
      if (n === 'paint' || n === 'glass' || n === 'eglass') extra.push(o);
    });
    extra.forEach(o => { const ln = new THREE.Mesh(o.geometry, outline()); ln.raycast = () => {}; o.add(ln); });
    holder.add(car);
  }).catch(() => {});
  // smoke comes out of the two pipes in the middle of the diffuser
  return [-.1, .1].map(z => { const tip = new THREE.Object3D(); tip.position.set(-1.64, 2.13, z); truck.add(tip); return tip; });
}
// Rotorhead: a stealth helicopter on monster truck running gear. Flat black and dark gray, sharp angled (faceted) panels,
// dark tinted cockpit, long angular tail boom with a fan in the tail, and a big main rotor that spins faster the faster he drives
function heliBody(truck, t) {
  const y0 = BODY_Y + .32;                                   // sits on the lift posts
  const flat = (c, extra = {}) => std(c, { flatShading: true, metalness: .45, roughness: .55, ...extra });
  const skin = flat(t.body), panel = flat(t.accent), black = flat('#15171a', { roughness: .7 });
  const glass = std('#1a2433', { metalness: .9, roughness: .06, emissive: '#0a1a2e', emissiveIntensity: .35 });   // dark tint with a little blue shine
  const extrude = (pts, depth, mat, bevel = .12) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 });
    g.translate(0, 0, -depth / 2); const m = mesh(g, mat); m.position.y = y0; truck.add(m); return m; };
  // fuselage: a sharp-nosed, faceted body that tapers into the tail boom
  extrude([[-1.35, .05], [1.15, 0], [1.78, .32], [1.62, .6], [1.05, 1.15], [.2, 1.36], [-.6, 1.26], [-1.4, .85]], 1.4, skin, .16);
  // dark tinted cockpit glass: windshield and side windows, split by a frame
  extrude([[.3, .72], [1.52, .62], [1.06, 1.12], [.22, 1.3]], 1.62, glass, .06);
  extrude([[.85, .66], [.95, .66], [.62, 1.22], [.52, 1.24]], 1.66, black, .04);   // window frame bar
  { // front windshield on the slanted nose, split down the middle by a frame bar
    const A = new THREE.Vector2(1.56, .68), B = new THREE.Vector2(1.1, 1.12), n = new THREE.Vector2(B.y - A.y, -(B.x - A.x)).normalize(), off = .19;
    const mid = A.clone().add(B).multiplyScalar(.5).addScaledVector(n, off), rz = Math.atan2(B.y - A.y, B.x - A.x) + Math.PI / 2;
    const ws = mesh(new THREE.BoxGeometry(.03, A.distanceTo(B) * .92, 1.3), glass, false); ws.position.set(mid.x, y0 + mid.y, 0); ws.rotation.z = rz; truck.add(ws);
    const bar = mesh(new THREE.BoxGeometry(.05, A.distanceTo(B) * .94, .06), black, false); bar.position.set(mid.x + n.x * .01, y0 + mid.y + n.y * .01, 0); bar.rotation.z = rz; truck.add(bar);
  }
  // panel lines and an angled engine hump on the roof
  extrude([[-.75, 1.2], [.35, 1.32], [.15, 1.55], [-.55, 1.48]], .8, panel, .08);
  // stub wings with nav lights (red on the left, green on the right)
  [1, -1].forEach(sd => {
    const wing = mesh(new THREE.BoxGeometry(.7, .06, .75), panel); wing.position.set(-.15, y0 + .42, sd * 1.05); wing.rotation.x = sd * -.08; truck.add(wing);
    const c = sd > 0 ? '#ff2a2a' : '#2aff6a', lamp = mesh(new THREE.SphereGeometry(.05, 10, 8), std(c, { emissive: c, emissiveIntensity: 2.2 }), false);
    lamp.position.set(-.15, y0 + .44, sd * 1.43); truck.add(lamp); lampGlow(truck, -.15, y0 + .44, sd * 1.43, .35, c);
  });
  // tail boom: a long angular (six-sided) boom, thick at the body and thin at the tail
  const boomLen = 2.5, boom = mesh(new THREE.CylinderGeometry(.13, .3, boomLen, 6), skin);
  boom.rotation.z = Math.PI / 2 + .06; boom.position.set(-1.35 - boomLen / 2 + .2, y0 + .88, 0); truck.add(boom);
  const tx = -1.35 - boomLen + .2, ty = y0 + .88 + .08;
  // tail fin (canted, like a stealth tail) with a fan inside a round shroud
  const fin = extrude([[0, -.35], [.45, -.2], [.25, .55], [-.35, .75], [-.3, -.3]], .16, skin, .05); fin.position.set(tx, ty, 0); fin.rotation.x = .12;
  const fanG = new THREE.Group(); fanG.position.set(tx + .02, ty + .12, 0); truck.add(fanG);
  [1, -1].forEach(sd => { const f2 = new THREE.Group(); f2.position.set(tx + .02, ty + .12, sd * .13); truck.add(f2); f2.add(mesh(new THREE.TorusGeometry(.24, .05, 8, 6), black)); });   // the fan's shroud shows on both sides of the fin
  fanG.position.z = .14;   // blades just outside the fin so you can see them spin
  const fan = new THREE.Group(); fanG.add(fan);
  for (let i = 0; i < 8; i++) { const b = mesh(new THREE.BoxGeometry(.04, .22, .03), panel, false); b.position.y = .11; const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 4; arm.add(b); fan.add(arm); }
  const stab = mesh(new THREE.BoxGeometry(.45, .05, 1.0), panel); stab.position.set(tx + .35, ty - .05, 0); truck.add(stab);   // little tail wings
  const beacon = mesh(new THREE.SphereGeometry(.06, 10, 8), std('#ff2020', { emissive: '#ff0000', emissiveIntensity: 2 }), false); beacon.position.set(tx - .25, ty + .78, 0); truck.add(beacon);
  // main rotor: mast, hub and five long flat blades
  const rotor = new THREE.Group(); rotor.position.set(-.1, y0 + 1.72, 0); truck.add(rotor);
  const mast = mesh(new THREE.CylinderGeometry(.07, .1, .35, 6), black); mast.position.set(-.1, y0 + 1.55, 0); truck.add(mast);
  const hub = mesh(new THREE.CylinderGeometry(.2, .2, .12, 6), black); rotor.add(hub);
  for (let i = 0; i < 5; i++) { const arm = new THREE.Group(); arm.rotation.y = i * Math.PI * 2 / 5; rotor.add(arm);
    const blade = mesh(new THREE.BoxGeometry(2.1, .035, .22), panel); blade.position.x = 1.15; arm.add(blade);
    const tip = mesh(new THREE.BoxGeometry(.12, .036, .22), std('#ffd60a'), false); tip.position.x = 2.2; arm.add(tip); }   // yellow tips so you can see it spin
  // spin: always turning, faster with speed; the tail fan spins fast; the beacon blinks
  const last = new THREE.Vector3(), wp = new THREE.Vector3(); let lt = 0, spd = 0, started = false;
  hub.onBeforeRender = () => {
    const now = performance.now() / 1000, dt = lt ? Math.min(.05, now - lt) : .016; lt = now;
    truck.getWorldPosition(wp); if (started) spd += (Math.min(30, wp.distanceTo(last) / Math.max(dt, .001)) - spd) * Math.min(1, dt * 4); last.copy(wp); started = true;
    rotor.rotation.y -= (5 + spd * 1.4) * dt; fan.rotation.z -= (18 + spd * 3) * dt;
    beacon.visible = (now % 1) < .15;
  };
  // engine exhausts on top, behind the rotor (where the smoke comes out)
  return [1, -1].map(z => { const p = mesh(new THREE.CylinderGeometry(.08, .1, .2, 6), black); p.rotation.z = Math.PI / 2; p.position.set(-.8, y0 + 1.4, z * .32); truck.add(p);
    const tip = new THREE.Object3D(); tip.position.set(-.92, y0 + 1.42, z * .32); truck.add(tip); return tip; });
}
function fireBody(truck, t) {
  const k = 2.4 / 280;                                       // drawing axles are 280 apart, ours 2.4
  const X = x => (x - 275) * k, Y = y => 2.12 + (150 - y) * k;
  const BW = 1.9;
  const red = std('#d62828', { metalness: .45, roughness: .3 }), dark = std('#c42222', { metalness: .3, roughness: .35 });
  const white = std('#ffffff', { roughness: .4 }), gold = std('#f2c94c', { metalness: .6, roughness: .3 });
  const chrome = std('#e6e6e6', { metalness: .95, roughness: .12 }), steel = std('#c9c9c9', { metalness: .8, roughness: .25 });
  const glass = std('#9fd8f5', { metalness: .3, roughness: .06 });
  const add = (geo, mat, x, y, z, cast = true) => { const m = mesh(geo, mat, cast); m.position.set(x, y, z); truck.add(m); return m; };
  const box = (x0, x1, y0, y1, d, mat, z = 0) => add(new THREE.BoxGeometry(Math.abs(X(x1) - X(x0)), Math.abs(Y(y1) - Y(y0)), d), mat, (X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, z);
  const poly = (pts, depth, mat, bevel = .03) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(X(x), Y(y)) : sh.moveTo(X(x), Y(y)));
    const m = mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }), mat);
    m.position.z = -depth / 2; truck.add(m); return m;
  };
  const sides = f => [1, -1].forEach(f);

  // rear equipment body and the cab
  poly([[36, 150], [36, 76], [42, 70], [338, 70], [338, 150]], BW, red);
  poly([[334, 150], [334, 42], [342, 34], [452, 34], [464, 38], [468, 46], [486, 100], [490, 108], [490, 150]], BW, red);
  // white stripe with gold pinstripes, both sides
  const L = X(488) - X(38), cxs = (X(488) + X(38)) / 2;
  sides(sd => {
    add(new THREE.BoxGeometry(L, 12 * k, .02), white, cxs, Y(98), sd * (BW / 2 + .04), false);
    [96.5 + 6, 96.5 - 6].forEach(y => add(new THREE.BoxGeometry(L, 2.5 * k, .025), gold, cxs, Y(y + 1.5), sd * (BW / 2 + .045), false));
  });
  // roll-up compartment doors and upper lockers with chrome handles
  sides(sd => {
    const z = sd * (BW / 2 + .03);
    [46, 116, 186, 256].forEach(x0 => {
      box(x0, x0 + 64, 120, 146, .04, dark, z);
      for (let r = 1; r < 4; r++) box(x0 + 3, x0 + 61, 120 + r * 6.5, 120.8 + r * 6.5, .05, std('#951818'), z);
      box(x0 + 24, x0 + 40, 141, 145, .07, chrome, z);
    });
    [46, 136].forEach(x0 => { box(x0, x0 + 84, 78, 90 + 0, .04, dark, z); });
    // hose reel and extinguisher
    const reel = add(new THREE.CylinderGeometry(17 * k, 17 * k, .12, 28), std('#555', { metalness: .5 }), X(268), Y(90), sd * (BW / 2 + .06)); reel.rotation.x = Math.PI / 2;
    [13, 9, 5].forEach(r => { const h = add(new THREE.TorusGeometry(r * k, 1.6 * k, 8, 28), gold, X(268), Y(90), sd * (BW / 2 + .125)); });
    const ext = add(new THREE.CylinderGeometry(7 * k, 7 * k, 30 * k, 16), std('#ff3b30', { metalness: .3, roughness: .3 }), X(309), Y(91), sd * (BW / 2 + .07));
    // cab doors, handles, gold shield
    [[344, 394], [398, 448]].forEach(([a, b]) => { box(a, b, 90, 146, .02, std('#c22020', { metalness: .4, roughness: .3 }), sd * (BW / 2 + .02)); box(b - 14, b - 4, 94, 98, .06, chrome, sd * (BW / 2 + .03)); });
    // grab rail
    add(new THREE.CylinderGeometry(.025, .025, Y(78) - Y(100), 10), chrome, X(330), (Y(78) + Y(100)) / 2, sd * (BW / 2 + .07));
  });
  // FIVE ALARM lettering and the shield, both sides
  const nameTex = fireTex(c => {
    c.font = '900 120px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 18; c.strokeStyle = '#111'; c.strokeText('FIVE ALARM', 512, 80); c.fillStyle = '#f2c94c'; c.fillText('FIVE ALARM', 512, 80);
  }, 1024, 160);
  const shieldTex = fireTex(c => {
    c.fillStyle = '#f2c94c'; c.strokeStyle = '#111'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(64, 120); c.quadraticCurveTo(12, 110, 12, 50); c.quadraticCurveTo(50, 44, 64, 10); c.quadraticCurveTo(78, 44, 116, 50); c.quadraticCurveTo(116, 110, 64, 120); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b71c1c'; c.font = '900 60px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('5', 64, 68);
  }, 128, 128);
  sides(sd => {
    const n = new THREE.Mesh(new THREE.PlaneGeometry(190 * k, 190 * k * 160 / 1024), new THREE.MeshStandardMaterial({ map: nameTex, transparent: true, roughness: .4 }));
    n.position.set(X(138), Y(84), sd * (BW / 2 + .07)); if (sd < 0) n.rotation.y = Math.PI; truck.add(n);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(26 * k, 26 * k), new THREE.MeshStandardMaterial({ map: shieldTex, transparent: true, roughness: .4 }));
    sh.position.set(X(421), Y(118), sd * (BW / 2 + .04)); if (sd < 0) sh.rotation.y = Math.PI; truck.add(sh);
  });
  // cab glass: side windows and the slanted windshield
  poly([[346, 84], [346, 44], [392, 44], [392, 84]], BW + .1, glass, 0);
  poly([[400, 84], [400, 44], [452, 44], [466, 84]], BW + .1, glass, 0);
  const a = new THREE.Vector2(X(466), Y(44)), b = new THREE.Vector2(X(484), Y(96));
  const ws = add(new THREE.BoxGeometry(.02, a.distanceTo(b), BW - .2), glass, (a.x + b.x) / 2 + .05, (a.y + b.y) / 2, 0, false);
  ws.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
  // friendly face on the front: big happy eyes and a smile (no cheek blush)
  const faceTex = fireTex(c => {
    [[150, 1], [362, -1]].forEach(([x]) => {
      c.fillStyle = '#2b1d22'; c.beginPath(); c.ellipse(x, 90, 46, 58, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 16, 66, 17, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x - 12, 112, 8, 0, Math.PI * 2); c.fill();
    });
    c.fillStyle = '#8a2342'; c.strokeStyle = '#111'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(176, 160); c.quadraticCurveTo(256, 290, 336, 160); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(186, 164, 140, 16);
    c.fillStyle = '#ff7fa8'; c.beginPath(); c.ellipse(256, 222, 34, 18, 0, 0, Math.PI * 2); c.fill();
  }, 512, 300);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(BW * .78, BW * .78 * 300 / 512), new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: .4 }));
  face.position.set(X(490) + .045, Y(124), 0); face.rotation.y = Math.PI / 2; truck.add(face);
  // chrome bumper, headlights, rear step, tail lights
  add(new THREE.BoxGeometry(.24, 14 * k, BW + .2), chrome, X(497), Y(149), 0);
  sides(sd => {
    add(new THREE.BoxGeometry(.06, .11, .2), std('#fff7c2', { emissive: '#fff2a0', emissiveIntensity: .6 }), X(490) + .03, Y(104), sd * (BW / 2 - .18));
    add(new THREE.BoxGeometry(.06, 14 * k, .16), std('#c4161c', { emissive: '#5a0000' }), X(36) - .03, Y(84), sd * (BW / 2 - .14));
  });
  add(new THREE.BoxGeometry(.22, .09, BW - .3), steel, X(30), Y(150), 0);
  // exhaust stack behind the cab
  const stacks = [];
  const ex = add(new THREE.CylinderGeometry(.06, .06, .9, 12), chrome, X(323), Y(70) + .2, -BW / 2 + .12);
  const tip = new THREE.Object3D(); tip.position.set(ex.position.x, ex.position.y + .47, ex.position.z); truck.add(tip); stacks.push(tip);

  // ===== the aerial ladder =====
  const turn = add(new THREE.CylinderGeometry(.42, .46, .14, 32), steel, X(104), Y(70) + .07, 0);
  const ped = add(new THREE.BoxGeometry(.42, .36, .62), red, X(104), Y(70) + .32, 0);
  const pivot = new THREE.Group(); pivot.position.set(X(104), Y(70) + .52, 0); pivot.rotation.z = .055; truck.add(pivot);   // ladder tipped up a little
  truck.userData.ladder = { g: pivot, base: .055, a: 0, v: 0, b: 0, bv: 0 };   // springy: it wiggles on bumps and jumps
  const ladder = (len, gap, rail, mat, x0, y0, rung) => {
    const g = new THREE.Group(); g.position.set(x0, y0, 0); pivot.add(g);
    [1, -1].forEach(sd => {
      [0, rail * 2.2].forEach(dy => { const r = mesh(new THREE.BoxGeometry(len, rail, rail), mat); r.position.set(len / 2, dy, sd * gap / 2); g.add(r); });
      for (let x = .12; x < len - .05; x += .32) { const p = mesh(new THREE.BoxGeometry(.025, rail * 2.2, .025), mat); p.position.set(x, rail * 1.1, sd * gap / 2); g.add(p); }   // side truss
    });
    for (let x = .1; x < len - .05; x += .16) { const r = mesh(new THREE.CylinderGeometry(.018, .018, gap, 8), rung); r.rotation.x = Math.PI / 2; r.position.set(x, 0, 0); g.add(r); }
    return g;
  };
  ladder(3.35, .78, .07, steel, -.25, 0, std('#9a9a9a', { metalness: .7 }));        // base section
  ladder(2.0, .6, .055, chrome, 1.75, .05, std('#b5b5b5', { metalness: .7 }));      // fly section sliding out the front
  // lift cylinder from the turntable up to the ladder
  const c0 = new THREE.Vector3(X(118), Y(70) + .3, 0), c1 = new THREE.Vector3(X(196), Y(70) + .62, 0);
  const cyl = add(new THREE.CylinderGeometry(.06, .06, c0.distanceTo(c1), 12), chrome, (c0.x + c1.x) / 2, (c0.y + c1.y) / 2, 0);
  cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c1.clone().sub(c0).normalize());
  // ladder rest over the cab
  add(new THREE.BoxGeometry(.08, .2, .9), std('#888', { metalness: .6 }), X(384), Y(34) + .1, 0);

  // ===== siren lights: they flash on their own =====
  const flash = [];
  const lamp = (geo, color, x, y, z, phase) => {
    const m = std(color, { emissive: color, emissiveIntensity: .1, roughness: .3 });
    const l = add(geo, m, x, y, z); flash.push({ m, phase, base: m.color.clone() }); return l;
  };
  const roofY = Y(34) + .07;
  add(new THREE.BoxGeometry(.32, .06, BW - .3), BLACK, X(432), roofY - .02, 0);
  [-.65, -.33, 0, .33, .65].forEach((z, i) => lamp(new THREE.BoxGeometry(.28, .12, .26), i % 2 ? '#ffffff' : '#ff2020', X(432), roofY + .07, z, i % 2));
  sides(sd => {
    lamp(new THREE.BoxGeometry(.05, .12, .14), '#ff2020', X(490) + .03, Y(140), sd * (BW / 2 - .1), sd > 0 ? 0 : 1);   // grille flashers
    lamp(new THREE.BoxGeometry(.12, .14, .05), '#ff2020', X(332), Y(76), sd * (BW / 2 + .03), sd > 0 ? 1 : 0);         // side corner lights
    lamp(new THREE.BoxGeometry(.05, .14, .14), '#ffb300', X(36) - .03, Y(110), sd * (BW / 2 - .14), sd > 0 ? 0 : 1);    // rear ambers
  });
  const tick = () => {
    const on = Math.floor(performance.now() / 180) % 2;
    flash.forEach(f => { const lit = on === f.phase; f.m.emissiveIntensity = lit ? 2.6 : 0; f.m.color.copy(f.base).multiplyScalar(lit ? 1 : .28); });
  };
  const ticker = mesh(new THREE.BoxGeometry(.001, .001, .001), BLACK, false); ticker.onBeforeRender = tick; ticker.frustumCulled = false; truck.add(ticker);
  return stacks;
}

// lights that are on: a soft glow around the lamp and a faint beam of light shining forward
let glowTexC = null;
function glowTex() {
  if (glowTexC) return glowTexC;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,240,180,.75)'); g.addColorStop(1, 'rgba(255,220,120,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); glowTexC = new THREE.CanvasTexture(cv); return glowTexC;
}
const _gp = new THREE.Vector3(), _gf = new THREE.Vector3(), _gq = new THREE.Quaternion();
function lampGlow(parent, x, y, z, size = .7, color = '#fff2b0', directional = true) {
  const mat = new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const sp = new THREE.Sprite(mat); sp.position.set(x, y, z); sp.scale.set(size, size, 1); parent.add(sp);
  if (directional) sp.onBeforeRender = (r, sc, cam) => {   // the lamp only shines forward: bright from the front, fades out to the side, dark from behind
    sp.getWorldPosition(_gp); sp.getWorldQuaternion(_gq); _gf.set(1, 0, 0).applyQuaternion(_gq);
    const d = _gf.dot(_gp.sub(cam.position).negate().normalize());
    mat.opacity = Math.max(0, Math.min(1, d * 1.6));
  };
  return sp;
}
function lampBeam(parent, x, y, z, len = 3.2, r = .9, tilt = .12, width = 1) {
  const geo = new THREE.ConeGeometry(r, len, 24, 1, true); geo.translate(0, -len / 2, 0);   // tip at the lamp
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.z = Math.PI / 2 - tilt; m.scale.z = width; parent.add(m); return m;   // point forward (+x), a little down
}
function underglowTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const c = cv.getContext('2d');
  const g = c.createRadialGradient(128, 96, 10, 128, 96, 120); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 256, 192); return new THREE.CanvasTexture(cv);
}
// name lettering for the tailgate, styled to each truck
const TAILGATE_STYLE = {
  flames:  { font: 'italic 900 150px Futura, "Arial Black", sans-serif', fill: ['#ffd60a', '#ff6a00'], stroke: '#111' },
  skull:   { font: '400 150px Chalkduster, "Chalkboard SE", "Comic Sans MS", cursive', fill: ['#f5f5f0', '#cfd8c8'], stroke: '#000', glow: '#9be564' },
  bolt:    { font: 'italic 900 150px "Futura-CondensedExtraBold", Impact, "Arial Black", sans-serif', fill: ['#fff7a0', '#ffd60a'], stroke: '#0b2d6b', glow: '#bde8ff' },
  dragon:  { font: '700 140px Papyrus, Copperplate, Georgia, serif', fill: ['#d6ff6a', '#3aa13a'], stroke: '#0e3d14' },
  mad:     { font: '900 150px "Marker Felt", Impact, "Arial Black", sans-serif', fill: ['#ff3b30', '#b00000'], stroke: '#111', shake: true },
  rainbow: { font: '900 140px "Arial Rounded MT Bold", "Chalkboard SE", sans-serif', rainbow: true, stroke: '#fff' },
  lavender: { font: '900 120px "Arial Rounded MT Bold", "Chalkboard SE", sans-serif', rainbow: true, stroke: '#7a3fb5' },
  fire:    { font: '700 120px Copperplate, Georgia, serif', fill: ['#f6d365', '#e0a020'], stroke: '#7a0000' },
  backhoe: { font: '900 130px "Arial Black", sans-serif', fill: ['#1a1a1a', '#1a1a1a'], stroke: '#f2a900', plate: '#f2a900' },
  tow:     { font: '700 130px "American Typewriter", "Courier New", monospace', fill: ['#111', '#111'], stroke: '#f2c94c', plate: '#f2c94c' },
  wise:    { font: 'italic 900 130px Georgia, serif', fill: ['#ffe9b0', '#f2c14e'], stroke: '#15131d' },
  heli:    { font: '900 130px "Arial Black", Impact, sans-serif', fill: ['#cfd6de', '#8a939e'], stroke: '#000' },
  trex:    { font: '900 150px "Arial Black", Impact, sans-serif', fill: ['#ffd60a', '#ff8c1a'], stroke: '#7a1000' },
  hotrod:  { font: 'italic 900 140px Futura, "Arial Black", sans-serif', fill: ['#ffffff', '#d9d9d9'], stroke: '#111' }
};
function tailgateTex(t) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d');
  const st = TAILGATE_STYLE[t.deco] || { font: '900 140px "Arial Black", sans-serif', fill: ['#fff', '#ddd'], stroke: '#111' };
  if (st.plate) { c.fillStyle = st.plate; c.beginPath(); c.roundRect(40, 30, 944, 196, 26); c.fill(); c.lineWidth = 10; c.strokeStyle = '#111'; c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const name = t.name.toUpperCase(); let size = parseInt(st.font.match(/(\d+)px/)[1], 10);
  c.font = st.font; while (c.measureText(name).width > 900 && size > 40) { size -= 6; c.font = st.font.replace(/\d+px/, size + 'px'); }   // shrink to fit
  if (st.glow) { c.shadowColor = st.glow; c.shadowBlur = 24; }
  c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = st.stroke;
  if (st.rainbow) {   // every letter a different mane color
    const cols = ['#ff6fb1', '#ff9f43', '#ffd23f', '#3fbf73', '#3f9be0', '#9b6cff'], w = c.measureText(name).width; let x = 512 - w / 2;
    c.textAlign = 'left'; [...name].forEach((ch, i) => { c.strokeText(ch, x, 132); c.fillStyle = cols[i % cols.length]; c.fillText(ch, x, 132); x += c.measureText(ch).width; });
  } else if (st.shake) {   // mad: letters jumping around
    const w = c.measureText(name).width; let x = 512 - w / 2; c.textAlign = 'left';
    [...name].forEach((ch, i) => { const dy = (i % 2 ? -1 : 1) * 10, r = (i % 3 - 1) * .08; c.save(); c.translate(x, 132 + dy); c.rotate(r); c.strokeText(ch, 0, 0); const g = c.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, st.fill[0]); g.addColorStop(1, st.fill[1]); c.fillStyle = g; c.fillText(ch, 0, 0); c.restore(); x += c.measureText(ch).width; });
  } else {
    c.strokeText(name, 512, 132);
    const g = c.createLinearGradient(0, 60, 0, 200); g.addColorStop(0, st.fill[0]); g.addColorStop(1, st.fill[1]); c.fillStyle = g; c.fillText(name, 512, 132);
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
const LIT = std('#fff6c8', { emissive: '#ffe48a', emissiveIntensity: 2.2 });

// Rumble Shaker: a hot rod on monster truck legs (taken from the toy's layout): a long trussed tube frame, the engine sitting out
// in the open up front with a tall chrome blower, a little chopped coupe cab over the back wheels, a tall box on the very back
let _fFlame = null;
function fenderFlameTex() {   // classic hot rod flames: one connected flame, solid at the front of the fender, splitting into curling tongues, yellow to red, black pinstripe edge
  if (_fFlame) return _fFlame;
  const outer = 'M0 4 C 110 0 190 8 300 10 C 236 22 214 34 258 44 C 330 50 400 54 450 64 C 372 74 310 82 272 88 C 306 98 338 108 352 122 C 250 126 120 126 0 124 Z';
  const inner = 'M0 34 C 80 30 140 34 190 40 C 160 50 160 60 200 66 C 160 74 150 84 170 94 C 110 96 60 96 0 94 Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 128" width="1024" height="256"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#ffd23a"/><stop offset=".45" stop-color="#ff7a14"/><stop offset="1" stop-color="#d81414"/></linearGradient></defs>` +
    `<path d="${outer}" fill="url(#g)" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="${inner}" fill="#fff27a" opacity=".85"/></svg>`;
  return (_fFlame = svgTexture(svg, 1024, 256));
}
function hotrodBody(truck, t) {
  const y0 = BODY_Y + .32;                                     // top of the lift posts
  const paint = std(t.body, { metalness: .45, roughness: .3 }), frameM = std(t.accent, { metalness: .5, roughness: .35 });
  const chrome = std('#e6e6e6', { metalness: .95, roughness: .12 }), black = std('#151515', { metalness: .3, roughness: .5 });
  const glass = std('#11161c', { metalness: .6, roughness: .08 });
  const box = (w, h, d, m, x, y, z, rz = 0) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.z = rz; truck.add(b); return b; };
  const tube = (a, b, r, m) => { const g = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), m); g.position.copy(a).add(b).multiplyScalar(.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); truck.add(g); return g; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // the frame: a lower and an upper rail down each side, zig-zag truss tubes between them, cross bars across
  const X0 = -2.05, X1 = 2.15, top = y0 + .42;
  [1, -1].forEach(sd => {   // solid red body sides over the frame (no bare rails), rounded at the front, with a chrome trim strip
    const sh = new THREE.Shape(); sh.moveTo(X0, 0); sh.lineTo(1.55, 0); sh.quadraticCurveTo(1.85, 0, 1.85, .2); sh.lineTo(1.85, .25); sh.quadraticCurveTo(1.85, .42, 1.6, .42); sh.lineTo(X0, .42); sh.closePath();
    const panel = mesh(new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 12 }), paint);
    panel.position.set(0, y0, sd * .54 - .04); truck.add(panel);
    box(1.85 - X0 - .3, .03, .02, chrome, (X0 + 1.55) / 2, y0 + .3, sd * .61);
  });
  box(X1 - X0, .1, .9, frameM, (X0 + X1) / 2, y0 + .02, 0);   // floor under it all
  [X0 + .05, -.9, .3, 1.2, X1 - .05].forEach(x => box(.08, .08, 1.1, frameM, x, y0 + .06, 0));
  // engine, out in the open over the front axle: block, chrome valve covers, a tall ribbed chrome blower, a scoop on top
  const engStart = truck.children.length;
  const ex = 1.15, eb = y0 + .12;
  box(.9, .26, .42, black, ex, eb + .13, 0);                                                    // oil pan / lower block
  [1, -1].forEach(sd => {                                                                          // the V: two cylinder banks leaning out
    const bank = box(.86, .3, .26, chrome, ex, eb + .36, sd * .2); bank.rotation.x = sd * .55;
    const cover = box(.9, .07, .2, std('#b3121f', { metalness: .6, roughness: .3 }), ex, eb + .48, sd * .3); cover.rotation.x = sd * .55;   // red valve covers
    for (let k = 0; k < 4; k++) { const plug = mesh(new THREE.CylinderGeometry(.025, .025, .12, 6), black); plug.position.set(ex - .3 + k * .2, eb + .4, sd * .4); plug.rotation.x = sd * .9; truck.add(plug); }
  });
  box(.7, .12, .36, chrome, ex, eb + .52, 0);                                                      // intake between the banks
  const blowG = new THREE.CapsuleGeometry(.24, .42, 6, 16); blowG.rotateZ(Math.PI / 2); blowG.scale(1, 1.15, 1);
  const blowM = mesh(blowG, chrome); blowM.position.set(ex, eb + .82, 0); truck.add(blowM);        // rounded chrome blower
  for (let k = -3; k <= 3; k++) { const rib = mesh(new THREE.TorusGeometry(.26, .018, 6, 20), chrome); rib.rotation.y = Math.PI / 2; rib.position.set(ex + k * .09, eb + .82, 0); rib.scale.set(1, 1.15, 1); truck.add(rib); }
  const pul = mesh(new THREE.CylinderGeometry(.14, .14, .06, 20), chrome); pul.rotation.z = Math.PI / 2; pul.position.set(ex + .5, eb + .74, 0); truck.add(pul);
  const crank = mesh(new THREE.CylinderGeometry(.1, .1, .06, 20), chrome); crank.rotation.z = Math.PI / 2; crank.position.set(ex + .5, eb + .16, 0); truck.add(crank);
  const beltM = std('#1a1a1a', { roughness: .8 }), bl = (eb + .74) - (eb + .16);
  [[.14, .1], [-.14, -.1]].forEach(([zt, zb]) => { const b = mesh(new THREE.BoxGeometry(.05, Math.hypot(bl, zt - zb), .03), beltM); b.position.set(ex + .5, eb + .45, (zt + zb) / 2); b.rotation.x = -Math.atan2(zt - zb, bl); truck.add(b); });   // the belt's two runs
  [[eb + .74, .145], [eb + .16, .105]].forEach(([y, r]) => { const wrap = mesh(new THREE.TorusGeometry(r, .016, 6, 24), beltM); wrap.rotation.y = Math.PI / 2; wrap.position.set(ex + .5, y, 0); truck.add(wrap); });   // wrapped around each pulley
  box(.5, .26, .46, paint, ex - .02, eb + 1.2, 0);
  [.12, -.12].forEach(z => box(.03, .16, .18, black, ex + .24, eb + 1.2, z));
  // the motor rumbles: everything from the block up shakes a little on its mounts, quicker and harder when he revs
  { const eng = new THREE.Group(), parts = truck.children.slice(engStart); parts.forEach(o => eng.add(o)); truck.add(eng);
    const drive = parts.find(o => o.isMesh); let last = 0;
    if (drive) drive.onBeforeRender = () => { const tt = performance.now() / 1000; if (tt === last) return; last = tt;
      const rev = truck.userData.rev || 1, a = .012 * rev;
      eng.position.set(Math.sin(tt * 47) * a * .4, Math.abs(Math.sin(tt * 31 * rev)) * a, Math.sin(tt * 53) * a * .6); eng.rotation.x = Math.sin(tt * 37 * rev) * a * 1.5; }; }
  // radiator up front: a plain chrome shell with vertical bars, round headlights on stalks beside it
  // it sits right in front of the engine on its own red mount, with the radiator core behind it and a hose up to the engine
  const gx = ex + .62;
  // a classic old hot rod grille: tall chrome shell, rounded on top, narrowing toward the bottom, leaned back a little, packed with thin bars
  { const g = new THREE.Group(); g.position.set(gx + .02, eb + .36, 0); truck.add(g);   // Model T style: tall, upright, straight sides
    const outline = (w, h, r) => { const sh = new THREE.Shape(); sh.moveTo(-w, -h / 2); sh.lineTo(w, -h / 2); sh.lineTo(w, h / 2 - r); sh.quadraticCurveTo(w, h / 2, w - r, h / 2); sh.lineTo(-w + r, h / 2); sh.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); sh.closePath(); return sh; };
    const shellS = outline(.34, 1.0, .08); shellS.holes.push(new THREE.Path(outline(.27, .88, .05).getPoints(24)));
    const shellG = new THREE.ExtrudeGeometry(shellS, { depth: .1, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 16 }); shellG.rotateY(Math.PI / 2);
    g.add(mesh(shellG, chrome));                                                                       // chrome shell
    const backG = new THREE.ShapeGeometry(outline(.27, .88, .05), 16); backG.rotateY(Math.PI / 2);
    const back = mesh(backG, black, false); back.position.x = .02; g.add(back);                         // dark behind the bars
    for (let k = -9; k <= 9; k++) { const z = k * .03, w = .27;   // thin chrome bars
      const bar = mesh(new THREE.BoxGeometry(.02, .86, .012), chrome, false); bar.position.set(.06, 0, z); g.add(bar); }
    const cap = mesh(new THREE.CylinderGeometry(.06, .07, .08, 14), chrome); cap.position.set(.02, .56, 0); g.add(cap);   // radiator cap on top
    box(.3, .6, .5, black, gx - .16, eb + .32, 0); }                                                     // radiator core behind it
  box(.14, .14, .7, frameM, gx - .05, y0 + .1, 0);                                                     // mount: cross bar between the frame rails
  tube(V(gx - .2, eb + .62, 0), V(ex + .45, eb + .5, 0), .045, black);                                 // upper radiator hose
  box(X1 - gx - .1, .1, .1, frameM, (gx + X1) / 2, y0 + .06, 0);                                      // frame horns run out to the front bumper
  box(.1, .12, 1.2, chrome, X1 - .02, y0 + .06, 0);                                                    // chrome front bumper bar
  [.42, -.42].forEach(z => {
    tube(V(gx - .05, eb + .3, z * .75), V(gx + .02, eb + .55, z * 1.25), .03, chrome);
    const lamp = mesh(new THREE.CylinderGeometry(.13, .1, .16, 18), chrome); lamp.rotation.z = Math.PI / 2; lamp.position.set(gx + .05, eb + .6, z * 1.3); truck.add(lamp);
    const lens = mesh(new THREE.CircleGeometry(.11, 18), std('#e00000', { emissive: '#c00000', emissiveIntensity: .9 }), false); lens.rotation.y = Math.PI / 2; lens.position.set(gx + .135, eb + .6, z * 1.3); truck.add(lens);
  });
  const fireTips = []; truck.userData.fireTips = fireTips;
  // chrome headers: four short pipes out of each side of the block, sweeping back into a collector pipe
  const stacks = [];
  [1, -1].forEach(sd => {
    for (let k = 0; k < 4; k++) { const x = ex - .3 + k * .2;   // four pipes per side: straight out of the block, down, then sweeping back
      const c = new THREE.CatmullRomCurve3([V(x, eb + .34, sd * .36), V(x + .02, eb + .38, sd * .72), V(x - .05, eb + .44, sd * .98), V(x - .3, eb + .48 + k * .03, sd * 1.06), V(x - .72, eb + .58 + k * .05, sd * (1.04 - k * .02))]);   // up and over the fender, not through it
      truck.add(mesh(new THREE.TubeGeometry(c, 20, .05, 10), chrome));
      const end = c.getPoint(1), lip = mesh(new THREE.TorusGeometry(.055, .015, 6, 12), chrome); lip.position.copy(end); lip.rotation.y = Math.PI / 2; truck.add(lip);
      const hole = mesh(new THREE.CircleGeometry(.045, 12), std('#050505', { roughness: 1 }), false); hole.position.copy(end).add(V(-.005, 0, 0)); hole.rotation.y = -Math.PI / 2; truck.add(hole);   // each pipe is open: four separate dumps, not one collector
      if (k === 1) { const tip = new THREE.Object3D(); tip.position.copy(end); truck.add(tip); stacks.push(tip); }
      fireTips.push({ position: end.clone(), dir: c.getTangent(1).normalize() }); }
  });
  // the cab: a little chopped coupe over the back wheels, short slot windows, rounded roof
  const cx0 = -1.55, cx1 = -.15, cy = y0 + .3, ch = 1.18, cw = 1.12;
  const side = new THREE.Shape(); side.moveTo(cx0, 0); side.lineTo(cx1 + .05, 0); side.lineTo(cx1 + .05, ch - .06);
  side.quadraticCurveTo(cx1 + .05, ch, cx1 - .01, ch); side.lineTo(cx0 + .08, ch); side.quadraticCurveTo(cx0, ch, cx0, ch - .1); side.lineTo(cx0, 0);   // tall upright Model T coupe: flat roof, straight back
  // the cab is hollow with real window openings (clear glass), so you can see Zay Zay driving inside
  const wins = [[[cx0 + .62, .66], [cx1 - .12, .66], [cx1 - .12, 1.02], [cx0 + .62, 1.02]], [[cx0 + .25, .7], [cx0 + .5, .7], [cx0 + .5, .98], [cx0 + .25, .98]]];   // door window and little rear quarter window
  wins.forEach(wp => side.holes.push(new THREE.Path(wp.map(([x, y]) => new THREE.Vector2(x, y)))));
  const clearGlass = new THREE.MeshStandardMaterial({ color: '#cdeeff', metalness: .3, roughness: .02, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide });
  [1, -1].forEach(sd => {
    const wall = mesh(new THREE.ExtrudeGeometry(side, { depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), paint);
    wall.position.set(0, cy, sd * (cw / 2 - .035) - .035); truck.add(wall);
    wins.forEach(wp => { const g = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(wp.map(([x, y]) => new THREE.Vector2(x, y)))), clearGlass); g.position.set(0, cy, sd * (cw / 2 + .04)); g.renderOrder = 3; truck.add(g); });
  });
  box(.08, ch - .04, cw - .02, paint, cx0 + .04, cy + (ch - .04) / 2, 0);                       // back wall
  box(cx1 - cx0 + .02, .08, cw + .02, paint, (cx0 + cx1) / 2 + .02, cy + ch - .04, 0);          // roof
  box(.08, .66, cw - .02, paint, cx1 + .05, cy + .33, 0);                                        // front wall below the windshield
  box(.08, ch - 1.02, cw - .02, paint, cx1 + .05, cy + 1.02 + (ch - 1.02) / 2, 0);                // header above it
  [1, -1].forEach(sd => box(.08, .38, .06, paint, cx1 + .05, cy + .84, sd * (cw / 2 - .03)));    // windshield posts
  box(.04, .1, cw - .1, std('#2a2a2a', { roughness: .8 }), cx1 - .08, cy + .62, 0);              // dashboard
  { // Zay Zay at the wheel, in the middle seat, looking out the windshield
    const z = makeZayZay({ detail: 'low', blink: false }).group, k = .31; z.scale.setScalar(k); z.rotation.y = Math.PI / 2;
    z.position.set((cx0 + cx1) / 2 + .05, cy + .1, 0); truck.add(z);
    const seat = mesh(new THREE.BoxGeometry(.18, .55, .5), std('#3a2a1c', { roughness: .8 })); seat.position.set((cx0 + cx1) / 2 - .22, cy + .45, 0); truck.add(seat);
    const wheel = mesh(new THREE.TorusGeometry(.12, .022, 8, 20), std('#222')); wheel.position.set(cx1 - .22, cy + .72, 0); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = .5; truck.add(wheel);
  }
  [1, -1].forEach(sd => {   // door seam and a chrome door handle
    box(.018, .5, .01, black, cx0 + .58, cy + .3, sd * (cw / 2 + .065)); box(.018, .5, .01, black, cx1 - .05, cy + .3, sd * (cw / 2 + .065));
    box(.1, .025, .03, chrome, cx0 + .7, cy + .52, sd * (cw / 2 + .075)); });
  const cowl = new THREE.Shape([[0, 0], [.42, 0], [.42, .3], [0, .55]].map(([x, y]) => new THREE.Vector2(x, y)));   // cowl in front of the windshield, sloping down toward the engine
  const cm = mesh(new THREE.ExtrudeGeometry(cowl, { depth: cw - .1, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }), paint); cm.position.set(cx1 + .05, cy, -(cw - .1) / 2); truck.add(cm);
  { const ws = mesh(new THREE.BoxGeometry(.01, .38, cw - .14), clearGlass, false); ws.position.set(cx1 + .1, cy + .84, 0); ws.renderOrder = 3; truck.add(ws); }   // clear windshield
  box(.035, .03, cw - .1, chrome, cx1 + .13, cy + .65, 0); box(.035, .03, cw - .1, chrome, cx1 + .13, cy + 1.03, 0);   // chrome frame top and bottom
  box(.2, .03, cw + .04, paint, cx1 + .14, cy + ch - .06, 0);   // sun visor over it
  box(cx1 - cx0 + .1, .22, cw - .1, paint, (cx0 + cx1) / 2, y0 + .2, 0);   // the body's floor pan, lifting the cab up off the frame
  // old-school hot rod fenders: a curved red fender over each wheel, flared front ones, held on by chrome brackets
  [1.2, -1.2].forEach(ax => [1, -1].forEach(sd => {
    const r1 = TIRE_R + .2, r2 = r1 + .06, a0 = ax > 0 ? .75 : .55, a1 = ax > 0 ? 2.55 : 2.4, sh = new THREE.Shape();   // narrow cycle fenders hugging the top of the tire
    sh.absarc(0, 0, r2, a0, a1, false); sh.absarc(0, 0, r1, a1, a0, true);
    const fw = TIRE_W * .7, f = mesh(new THREE.ExtrudeGeometry(sh, { depth: fw, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 24 }), paint);
    f.position.set(ax, TIRE_R, sd * (W / 2 + TIRE_W / 2 + .05) - fw / 2); truck.add(f);
    { // flames painted on, starting at the front of the fender and licking up over the top
      const N = 24, pos = [], uv = [], idx = [], R = r2 + .032;
      for (let k = 0; k <= N; k++) { const a = a0 + (a1 - a0) * .45 * k / N; [0, 1].forEach(j => { pos.push(Math.cos(a) * R, Math.sin(a) * R, j * fw); uv.push(k / N, j); }); }   // the flames stay low on the fender, under halfway up
      for (let k = 0; k < N; k++) { const q = k * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
      const fl = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: fenderFlameTex(), transparent: true, roughness: .35, metalness: .2, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      fl.position.copy(f.position); fl.renderOrder = 2; truck.add(fl); }
    tube(V(ax, y0 + .06, sd * .55), V(ax, TIRE_R + r1 + .02, sd * (W / 2 + .25)), .035, chrome);   // fender bracket off the frame
  }));
  // white crossed bones on both doors and on the roof
  { const bone = a => `<g transform="rotate(${a} 50 50)"><rect x="14" y="44" width="72" height="12" rx="6" fill="#f5f5f0" stroke="#000" stroke-width="3"/>` +
      [[14, 42], [14, 58], [86, 42], [86, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#f5f5f0" stroke="#000" stroke-width="3"/>`).join('') + `<rect x="16" y="46" width="68" height="8" fill="#f5f5f0"/></g>`;
    const tex = svgTexture(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">${bone(45)}${bone(-45)}</svg>`, 256, 256);
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .4, depthWrite: false }), sz = .52;
    [1, -1].forEach(sd => { const d = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), mat); d.position.set(cx0 + .98, cy + .3, sd * (cw / 2 + .068)); if (sd < 0) d.rotation.y = Math.PI; d.renderOrder = 2; truck.add(d); });
    const ring = (txt, path, size) => [[6, '#1a1a1a'], [3, '#d62828'], [0, '#ffffff']].map(([d, c]) => `<text font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${size}" fill="${c}" text-anchor="middle" transform="translate(${d * .5} ${d * .5})"><textPath href="#${path}" startOffset="50%">${txt}</textPath></text>`).join('');
    const logo = svgTexture(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="512" height="512"><defs><path id="up" d="M 28 100 A 72 72 0 0 1 172 100"/><path id="dn" d="M 18 100 A 82 82 0 0 0 182 100"/></defs>` +
      ring("WHISTLER'S", 'up', 24) + ring('MONSTER TRUCKS', 'dn', 19) + `<g transform="translate(55 55) scale(.9)">${bone(45)}${bone(-45)}</g></svg>`, 512, 512);   // the game's logo lettering (white, red and black shadow) around the crossbones
    const r = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95), new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: .4, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.rotation.z = Math.PI / 2; r.position.set(cx0 + .7, cy + ch + .07, 0); r.renderOrder = 2; truck.add(r); }
  // a tall black box on the very back (fuel cell), and a roll bar behind the seat
  box(.4, .9, 1.15, black, X0 + .12, y0 + .5, 0);
  { // a big decorated, lit-up Christmas tree just sitting in the back, leaning over (not strapped, so hard hits can knock it out)
    const tg = new THREE.Group(); tg.position.set(X0 + .12, y0 + .92, .05); tg.scale.setScalar(1.45); tg.rotation.set(.28, 0, .06); truck.add(tg); truck.userData.xmasTree = tg;   // a big tree standing up in the back, leaning a little to his right; it can get knocked loose in a race (see the game)
    // a full, bushy tree: five layers of drooping branches, gold garland spiralling down, glowing lights, ornaments and a big star
    const green = std('#1b6b2e', { roughness: .85, flatShading: true }), dark = std('#124d20', { roughness: .9, flatShading: true });
    const trunk = mesh(new THREE.CylinderGeometry(.06, .08, .16, 8), std('#5a3a1e')); trunk.position.y = .08; tg.add(trunk);
    { // bumps make it sway left and right, then it slowly settles back into its lean
      const S = { a: 0, v: 0, last: 0, t: performance.now() }, baseX = tg.rotation.x;
      trunk.onBeforeRender = () => { const now = performance.now(), dt = Math.min(.05, (now - S.t) / 1000); S.t = now; if (dt <= 0) return;
        const su = truck.userData.susp, sv = su ? su.vF + su.vR : 0, jolt = sv - S.last; S.last = sv;
        if (jolt > .3) S.v += Math.min(2.5, jolt * .2) * (S.v < 0 ? -1 : 1);            // a bump (or a landing) kicks it further the way it's already rocking
        S.v += (-28 * S.a - 1.2 * S.v) * dt; S.a = Math.max(-.45, Math.min(.45, S.a + S.v * dt));   // springy, lightly damped: rocks a few times
        tg.rotation.x = (tg.userData.leanX ?? baseX) + S.a; };   // leanX grows as the tree works loose (see the game)
    }
    const tiers = [[.46, .4, .3], [.39, .38, .5], [.31, .34, .7], [.23, .3, .88], [.14, .26, 1.04]];
    tiers.forEach(([r, h, y], i) => { const g = new THREE.ConeGeometry(r, h, 14, 2), pos = g.attributes.position;
      for (let v = 0; v < pos.count; v++) if (pos.getY(v) < -h / 2 + .01) { const a = Math.atan2(pos.getZ(v), pos.getX(v)); pos.setY(v, pos.getY(v) + Math.sin(a * 7) * .04); }   // ragged, drooping branch tips
      g.computeVertexNormals(); const c = mesh(g, i % 2 ? dark : green); c.position.y = y; c.rotation.y = i * .4; tg.add(c); });
    const surf = (f, ang) => { const t = tiers[Math.min(4, Math.floor(f * 5))], ff = (f * 5) % 1 * .75 + .1, rr = t[0] * (1 - ff) + .015; return new THREE.Vector3(Math.cos(ang) * rr, t[2] - t[1] / 2 + ff * t[1], Math.sin(ang) * rr); };
    const gpts = []; for (let i = 0; i <= 80; i++) { const f = i / 80; gpts.push(surf(f * .98, f * 18).multiply(new THREE.Vector3(1.04, 1, 1.04))); }
    tg.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gpts), 160, .016, 6), std('#ffcf3a', { metalness: .9, roughness: .25 }), false));   // gold garland
    const cols = ['#ff2a2a', '#ffd60a', '#3f9be0', '#ff6fb1', '#ffffff', '#7cff5a'];
    const lightMats = cols.map(c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .35) }));   // bulbs: bright, unshaded (lit from inside)
    const haloMats = cols.map(c => new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));   // the glow around each bulb
    for (let i = 0; i < 70; i++) { const f = (i * .5698403 + .3) % 1, ang = ((i * .7548777) % 1) * Math.PI * 2, big = i % 4 === 0;   // spread evenly all around and all the way down   // lots of glowing lights and some bigger shiny balls
      const c = cols[i % cols.length], b = mesh(new THREE.SphereGeometry(big ? .036 : .024, 10, 8), big ? std(c, { metalness: .6, roughness: .2 }) : lightMats[i % cols.length], false);
      b.position.copy(surf(f * .95, ang)).multiply(new THREE.Vector3(1.12, 1, 1.12)); tg.add(b);   // sitting out on the branch tips so they show
      if (!big) { const h = new THREE.Sprite(haloMats[i % cols.length]); h.position.copy(b.position); h.scale.set(.22, .22, 1); tg.add(h); }
      if (i === 1) b.onBeforeRender = () => { const tt = performance.now() / 1000;   // the lights twinkle: each color brightens and dims on its own beat
        haloMats.forEach((m, k) => { m.opacity = .35 + .65 * (.5 + .5 * Math.sin(tt * 3 + k * 1.7)); }); };
    }
    const starS = new THREE.Shape(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? .05 : .12, a = Math.PI / 2 + k * Math.PI / 5; k ? starS.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : starS.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const star = mesh(new THREE.ExtrudeGeometry(starS, { depth: .03, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 1 }), std('#ffd60a', { emissive: '#ffb300', emissiveIntensity: 1.2, metalness: .5 }), false);
    star.position.set(0, 1.27, -.015); star.rotation.y = Math.PI / 2; tg.add(star);
  }
  return stacks;
}

/* ---------- Goldfish: a fancy fantail goldfish on monster truck legs ---------- */
let _fishSkin = null, _finTex = null, _bubTex = null;
function fishSkinTex() {   // rows of shiny scales: deep orange down his back, gold on his sides, cream on his belly. Across = around him, up/down = nose to tail
  if (_fishSkin) return _fishSkin;
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const at = u => { const d = Math.abs(((u - .75 + 1.5) % 1) - .5) * 2;   // 0 = middle of his back, 1 = middle of his belly
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, k))); return d < .5 ? mix([240, 84, 14], [255, 146, 28], d / .5) : mix([255, 146, 28], [255, 236, 196], (d - .5) / .38); };
  const rgb = (a, k = 1) => 'rgb(' + a.map(v => Math.min(255, Math.round(v * k))).join(',') + ')';
  for (let x = 0; x < S; x += 4) { c.fillStyle = rgb(at(x / S)); c.fillRect(x, 0, 4, S); }
  const N = 26, w = S / N, h = 30;   // each scale's round edge points at his tail (the bottom of the picture is his tail end)
  for (let row = 26, r = 0; row * h > 250; row--, r++) for (let i = -1; i <= N; i++) { const x = (i + (row % 2 ? .5 : 0)) * w + w / 2, y = S - (S / h - row) * h, u = ((x / S) + 1) % 1, col = at(u);
    const g = c.createLinearGradient(0, y - h, 0, y + h * .9); g.addColorStop(0, rgb(col, .9)); g.addColorStop(1, rgb(col, 1.12)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .54, h * .95, 0, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = rgb(col, .72); c.stroke(); }
  _fishSkin = new THREE.CanvasTexture(cv); _fishSkin.colorSpace = THREE.SRGBColorSpace; _fishSkin.wrapS = THREE.RepeatWrapping; _fishSkin.anisotropy = 4; return _fishSkin;
}
function finTex() {   // thin soft rays running out to a pale, see-through edge
  if (_finTex) return _finTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), g = c.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, 'rgba(246,96,18,1)'); g.addColorStop(.55, 'rgba(255,150,40,.97)'); g.addColorStop(1, 'rgba(255,226,170,.8)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? 'rgba(214,66,6,.55)' : 'rgba(255,232,180,.4)'; c.fillRect(6 + i * 17, 0, 4, 256); }
  _finTex = new THREE.CanvasTexture(cv); _finTex.colorSpace = THREE.SRGBColorSpace; return _finTex;
}
function bubbleTex() {
  if (_bubTex) return _bubTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(22, 21, 8, 5, -.7, 0, 7); c.fill();
  _bubTex = new THREE.CanvasTexture(cv); _bubTex.colorSpace = THREE.SRGBColorSpace; return _bubTex;
}
function goldfishBody(truck, t) {
  const CY = BODY_Y + 1.27, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const skin = std('#ffffff', { map: fishSkinTex(), roughness: .28, metalness: .25 }), orange = std(t.body, { roughness: .35, metalness: .15 });
  const finM = new THREE.MeshStandardMaterial({ map: finTex(), roughness: .5, side: THREE.DoubleSide, transparent: true });
  const chrome = std('#e6e6e6', { metalness: .95, roughness: .12 }), dark = std('#5a1408', { roughness: .8 }), black = std('#0b0b0b', { roughness: .25 });
  // his body: a round fat fish, spun around the middle line and then squeezed a little from the sides
  const prof = new THREE.CatmullRomCurve3([[.06, 1.9], [.34, 1.84], [.64, 1.58], [.88, 1.08], [.96, .5], [.9, -.1], [.7, -.7], [.42, -1.22], [.25, -1.6], [.05, -1.72]].map(([r, x]) => V(r, x, 0)));
  const geo = new THREE.LatheGeometry(prof.getPoints(40).map(p => new THREE.Vector2(Math.max(.001, p.x), p.y)), 40); geo.rotateZ(-Math.PI / 2); geo.scale(1, 1, .9);
  const pos = geo.attributes.position; if (pos.getX(0) > 0) { geo.index.array.reverse(); geo.index.needsUpdate = true; } geo.computeVertexNormals();
  const body = mesh(geo, skin); body.position.y = CY; truck.add(body);
  // a sheet of fin: f(u across, s from the root out to the edge) gives each spot
  const sheet = (f, nu = 16, ns = 7) => { const g = new THREE.PlaneGeometry(1, 1, nu, ns), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const v = f(uv.getX(i), uv.getY(i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const m = mesh(g, finM); m.frustumCulled = false; return m; };
  // floppy fins: each one is a soft sheet that ripples, and its loose edge flops the other way when he bounces, lands or turns. way: which way it bends
  const floppy = []; const flop = (m, way, amt, ph) => { floppy.push({ p: m.geometry.attributes.position, base: m.geometry.attributes.position.array.slice(), uv: m.geometry.attributes.uv, way, amt, ph }); return m; };
  // the tall sail on his back, scalloped along the top
  const back = x => { let y = .5; for (const p of prof.getPoints(60)) if (Math.abs(p.y - x) < .06) y = p.x; return y; };
  truck.add(flop(sheet((u, s) => { const x = .85 - u * 1.75, h = (.78 - .42 * u) * Math.pow(Math.sin(Math.min(1, u * 5 + .12) * Math.PI / 2), .8) + .05 * Math.abs(Math.sin(u * Math.PI * 5)); return V(x - s * .38, CY + back(x) - .06 + s * h, Math.sin(u * 14) * .04 * s); }, 30, 6), [0, 0, 1], .22, 0));
  // side fins: they spread, bounce and flap in the air like wings
  truck.userData.wings = [];
  [1, -1].forEach(sd => { const g = new THREE.Group(); g.position.set(.42, CY - .3, sd * .8); g.rotation.x = sd * .55; truck.add(g);
    g.add(flop(sheet((u, s) => { const a = 1.25 + u * 1.5, L = 1.05 * (.7 + .3 * Math.sin(u * Math.PI)) + .05 * Math.abs(Math.sin(u * Math.PI * 4)); return V(Math.cos(a) * L * s * .95 - .12, Math.sin(a) * L * s, sd * Math.sin(u * 9) * .06 * s); }), [0, -.35, sd], .34, sd));
    truck.userData.wings.push({ g, sd, a: .55, v: 0 }); });
  // two little fins underneath
  [1, -1].forEach(sd => truck.add(sheet((u, s) => { const a = 3.75 + u * .8; return V(-.75 + Math.cos(a) * .6 * s, CY - .55 + Math.sin(a) * .55 * s, sd * (.25 + .3 * s)); }, 10, 4)));
  // his big flowing fantail: two tops and two bottoms, fanned apart, on a springy swinging root
  const tail = new THREE.Group(); tail.position.set(-1.5, CY, 0); truck.add(tail); const lobes = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([up, sd]) => { const g = new THREE.Group();
    g.add(flop(sheet((u, s) => { const a = up > 0 ? 1.95 + u * 1.15 : 4.2 - u * 1.0, L = (up > 0 ? 1.75 : 1.4) * (.62 + .38 * Math.sin(Math.min(1, u * 1.25 + .15) * Math.PI * .8)) + .06 * Math.abs(Math.sin(u * Math.PI * 4)); return V(Math.cos(a) * L * s, Math.sin(a) * L * s * .9, sd * (.06 + .42 * s * s) + Math.sin(u * 8 + s * 3) * .07 * s); }, 16, 8), [0, 0, 1], .34, 2 + up * .5));
    tail.add(g); lobes.push([g, up, sd]); });
  // he swims: the tail sweeps all the time, faster when he's moving, lags behind in turns and floats up in the air
  const H = { ay: 0, az: 0, vy: 0, vz: 0, f: 0, fv: 0, k: 0, kv: 0, last: null, lv: V(0, 0, 0), t: 0, ph: 0 }, wp = V(0, 0, 0), vel = V(0, 0, 0), acc = V(0, 0, 0), q = new THREE.Quaternion();
  const lips = new THREE.Group(), pupils = [], lids = [], ER = .36, PR = .2;
  body.onBeforeRender = () => {
    const now = performance.now() / 1000, dt = H.t ? Math.min(.05, Math.max(.001, now - H.t)) : .016; if (now === H.t) return; H.t = now; tail.getWorldPosition(wp);
    if (H.last) { vel.copy(wp).sub(H.last).divideScalar(dt); acc.copy(vel).sub(H.lv).divideScalar(dt); H.lv.copy(vel); } else { H.last = V(0, 0, 0); acc.set(0, 0, 0); }
    H.last.copy(wp); truck.getWorldQuaternion(q); acc.applyQuaternion(q.invert()).clampLength(0, 80);
    H.vy += (-acc.z * .5 - 34 * H.ay - 4 * H.vy) * dt; H.vz += (acc.y * .3 - acc.x * .12 - 40 * H.az - 5 * H.vz) * dt;
    H.ay = Math.max(-.6, Math.min(.6, H.ay + H.vy * dt)); H.az = Math.max(-.35, Math.min(.35, H.az + H.vz * dt));
    H.ph += dt * (2.6 + Math.min(9, H.lv.length() * .5)); tail.rotation.y = H.ay + Math.sin(H.ph) * .2; tail.rotation.z = H.az;
    H.fv += (acc.y * .9 - 70 * H.f - 3.4 * H.fv) * dt; H.f = Math.max(-1.6, Math.min(1.6, H.f + H.fv * dt)); H.kv += (-acc.z * .9 - 60 * H.k - 3.4 * H.kv) * dt; H.k = Math.max(-1.6, Math.min(1.6, H.k + H.kv * dt));   // loose springs: they overshoot and flop a few times
    floppy.forEach(o => { const { p, base, uv, way, amt } = o, side = way[1] !== 0, push = side ? H.f : H.k; for (let i = 0; i < p.count; i++) { const e = uv.getY(i), b = e * e * amt * (Math.sin(H.ph * 1.3 + o.ph - e * 2.6 + uv.getX(i) * 1.8) * .8 + push * 1.5), j = i * 3; p.array[j] = base[j]; p.array[j + 1] = base[j + 1] + way[1] * b; p.array[j + 2] = base[j + 2] + way[2] * b; } p.needsUpdate = true; });
    lids.forEach(l => { l.visible = l.scale.y > .02; });
    lobes.forEach(([g, up, sd], i) => { g.rotation.y = Math.sin(H.ph - .9 - i * .25) * .14; g.rotation.x = up * sd * Math.sin(H.ph * .7) * .05; });
    const o = .5 + .5 * Math.sin(now * 2.7); lips.scale.set(1, .72 + o * .4, .8 + o * .28);   // blub, blub
  };
  // puckered lips that open and close
  lips.position.set(1.9, CY - .04, 0); truck.add(lips);
  const lip = mesh(new THREE.TorusGeometry(.19, .085, 14, 28), std('#ff9a5c', { roughness: .4 })); lip.rotation.y = Math.PI / 2; lips.add(lip);
  const gulp = mesh(new THREE.CircleGeometry(.17, 24), dark, false); gulp.rotation.y = Math.PI / 2; gulp.position.x = .03; lips.add(gulp);
  // huge loose googly eyes, one on each side, turned a little forward; they roll, look around, blink and wink
  [1, -1].forEach(sd => { const e = new THREE.Group(); e.position.set(1.22, CY + .3, sd * .62); e.lookAt(e.position.clone().add(V(.62, .12, sd))); truck.add(e);
    const ring = mesh(new THREE.SphereGeometry(ER + .06, 24, 16), orange); ring.scale.z = .42; e.add(ring);
    const white = mesh(new THREE.SphereGeometry(ER, 28, 18), std('#ffffff', { roughness: .15 })); white.scale.z = .5; white.position.z = .05; e.add(white);
    const flat = new THREE.Group(); flat.position.z = .19; e.add(flat); const g = new THREE.Group(); flat.add(g);
    const p = mesh(new THREE.SphereGeometry(PR, 22, 14), black, false); p.scale.z = .28; g.add(p); const hl = new THREE.Mesh(new THREE.CircleGeometry(PR * .32, 14), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(-PR * .35, PR * .38, PR * .28); g.add(hl);
    pupils.push({ g, cx: 0 }); const lg = new THREE.Group(); lg.position.set(0, ER, .05); const lm = mesh(new THREE.SphereGeometry(ER + .015, 24, 16), orange, false); lm.scale.z = .78; lm.position.y = -ER; lg.add(lm); lg.scale.y = .001; lg.visible = false; e.add(lg); lids.push(lg);
    const blush = mesh(new THREE.CircleGeometry(.13, 20), new THREE.MeshStandardMaterial({ color: '#ff6f8a', transparent: true, opacity: .55, roughness: .6 }), false); blush.position.set(1.545, CY - .22, sd * .655); blush.lookAt(blush.position.clone().add(V(.95, -.25, sd))); truck.add(blush);
    const gill = mesh(new THREE.TorusGeometry(.5, .028, 8, 26, 1.9), std('#d9480a', { roughness: .5 })); gill.position.set(.92, CY - .02, sd * .79); gill.rotation.set(0, sd * .1, Math.PI - .95); truck.add(gill); });
  truck.userData.googly = { pupils, lids, room: .1, x: 0, y: -.3, vx: 0, vy: 0, sp: 0, t: 0, tx: 0, ty: 0, nextLook: 1, nextBlink: 2, blink: null };
  // truck parts: a chrome bumper with headlights, a name plate down each side, and two snorkels that blow bubbles
  const bar = mesh(new THREE.CapsuleGeometry(.075, 1.25, 6, 12), chrome); bar.rotation.x = Math.PI / 2; bar.position.set(1.62, BODY_Y + .3, 0); truck.add(bar);
  [1, -1].forEach(sd => { const arm = mesh(new THREE.BoxGeometry(.7, .07, .07), chrome); arm.position.set(1.28, BODY_Y + .28, sd * .42); truck.add(arm);
    const can = mesh(new THREE.CylinderGeometry(.14, .11, .14, 18), chrome); can.rotation.z = -Math.PI / 2; can.position.set(1.68, BODY_Y + .47, sd * .5); truck.add(can);
    const lens = mesh(new THREE.CircleGeometry(.115, 18), LIT, false); lens.rotation.y = Math.PI / 2; lens.position.set(1.756, BODY_Y + .47, sd * .5); truck.add(lens); lampGlow(truck, 1.8, BODY_Y + .47, sd * .5, .6);
    const plate = mesh(new THREE.BoxGeometry(1.5, .3, .05), std('#c2410c', { roughness: .4 })); plate.position.set(-.02, BODY_Y + .42, sd * .8); truck.add(plate);
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.44, .25), new THREE.MeshStandardMaterial({ map: textTex('MAN MAN', 512, 90, '#c2410c', '#ffe9b0'), roughness: .4 })); nm.position.set(-.02, BODY_Y + .42, sd * .828); if (sd < 0) nm.rotation.y = Math.PI; truck.add(nm); });
  const white = std('#ffffff', { roughness: .4 }), stacks = [];
  [1, -1].forEach(sd => { const x = -.78, z = sd * .66, y0 = CY + .05; for (let i = 0; i < 7; i++) { const s = mesh(new THREE.CylinderGeometry(.085, .085, .17, 14), i % 2 ? white : orange); s.position.set(x, y0 + i * .17, z); truck.add(s); }
    const bend = mesh(new THREE.TorusGeometry(.13, .085, 10, 14, Math.PI / 2), white); bend.position.set(x - .13, y0 + 1.1, z); truck.add(bend);
    const tip = new THREE.Object3D(); tip.position.set(x - .2, y0 + 1.28, z); truck.add(tip); stacks.push(tip); });
  return stacks;
}
/* ---------- Wise Man: rhythm and blues. Tilted fedora, gold-rimmed shades, a neat blue goatee, a vintage mic on the hood and speakers thumping in the bed ---------- */
let _noteTex = null;
function noteTex() {   // music notes for his exhaust
  if (_noteTex) return _noteTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round';
  [[17, 49], [44, 43]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 9, 6.5, -.35, 0, 7); c.fill(); }); c.beginPath(); c.moveTo(24, 47); c.lineTo(24, 15); c.moveTo(51, 41); c.lineTo(51, 9); c.stroke();
  c.beginPath(); c.moveTo(22, 12); c.lineTo(53, 5); c.lineTo(53, 16); c.lineTo(22, 23); c.fill(); _noteTex = new THREE.CanvasTexture(cv); _noteTex.colorSpace = THREE.SRGBColorSpace; return _noteTex;
}
// a big soft white feather, standing up along y, curling back at the tip
let _plumeMat = null, _plumeGeo = null;
export function plume() {
  if (!_plumeMat) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512; const c = cv.getContext('2d'); c.lineCap = 'round';
    for (let i = 0; i < 150; i++) { const u = i / 149, y = 496 - u * 470, w = 58 * Math.pow(Math.sin(Math.min(1, u * 1.06 + .05) * Math.PI), .55); [1, -1].forEach(sd => { c.strokeStyle = ['#ffffff', '#f3f7ff', '#dfe8f7'][i % 3]; c.lineWidth = 4.6; c.beginPath(); c.moveTo(64, y); c.quadraticCurveTo(64 + sd * w * .6, y - 10, 64 + sd * w * (.88 + .12 * Math.sin(i * 7.3)), y - 34 * (.6 + .4 * u)); c.stroke(); }); }
    c.strokeStyle = '#c9d3e6'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 510); c.lineTo(64, 40); c.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; _plumeMat = new THREE.MeshStandardMaterial({ map: tx, alphaTest: .35, side: THREE.DoubleSide, roughness: .9, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .35 });
    _plumeGeo = new THREE.PlaneGeometry(1, 1, 6, 16); const p = _plumeGeo.attributes.position, uv = _plumeGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i) - .5, v = uv.getY(i), a = v * v * .95; p.setXYZ(i, -Math.sin(a) * v * .62 + u * .42 * Math.cos(a), v * 1.25 - v * v * .16 + u * .42 * Math.sin(a), Math.abs(u) * .16 + v * v * .05); } _plumeGeo.computeVertexNormals();
  }
  const g = new THREE.Group(); g.add(mesh(_plumeGeo, _plumeMat)); return g;
}
function wiseManParts(truck, t) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), blue = std('#2f7dff', { roughness: .5 }), blueHi = std('#5b9dff', { roughness: .5 }), blueLo = std('#1c56c9', { roughness: .55 }), blues = [blue, blueHi, blueLo];
  const gold = std(t.accent, { metalness: .85, roughness: .22 }), black = std('#15131d', { roughness: .75 }), chrome = std('#e6e6e6', { metalness: .95, roughness: .12 }), skin = std('#7a5be0', { roughness: .4, metalness: .2 });
  // hair: a soft tube, thick at the root and tapering to a point
  const lock = (pts, r0, mat, seg = 12, fat = .35) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), rs = 8, g = new THREE.TubeGeometry(c, seg, 1, rs, false), p = g.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i <= seg; i++) { const u = i / seg, q = c.getPointAt(u), r = Math.max(.006, r0 * (1 - Math.pow(u, 1.7)) * (1 + fat * Math.sin(u * Math.PI))); for (let j = 0; j <= rs; j++) { const n = i * (rs + 1) + j; v.fromBufferAttribute(p, n).sub(q).multiplyScalar(r).add(q); p.setXYZ(n, v.x, v.y, v.z); } }
    g.computeVertexNormals(); return mesh(g, mat); };
  const fx = P(222, 0).x + .06;
  const nose = mesh(new THREE.SphereGeometry(.15, 22, 16), skin); nose.scale.set(.9, .85, 1.15); nose.position.set(fx + .06, BODY_Y + .6, 0); truck.add(nose);
  // a cool half smile with bright teeth, and a trim blue mustache that runs down around it into his goatee
  const sm = new THREE.Shape(); sm.moveTo(-.3, .03); sm.quadraticCurveTo(0, -.09, .34, .1); sm.quadraticCurveTo(.1, -.2, -.3, .03); const smile = mesh(new THREE.ShapeGeometry(sm, 16), std('#fffdf2', { roughness: .3, side: THREE.DoubleSide }), false); smile.rotation.y = Math.PI / 2; smile.position.set(fx + .012, BODY_Y + .31, 0); truck.add(smile);
  [1, -1].forEach(sd => { truck.add(lock([[fx + .04, BODY_Y + .47, sd * .015], [fx + .055, BODY_Y + .475, sd * .16], [fx + .045, BODY_Y + .44, sd * .32], [fx + .03, BODY_Y + .34, sd * .42]], .034, blue));
    truck.add(lock([[fx + .03, BODY_Y + .12, sd * .2], [fx + .035, BODY_Y + .16, sd * .36], [fx + .035, BODY_Y + .27, sd * .43], [fx + .03, BODY_Y + .36, sd * .42]], .036, blue)); });
  const patch = mesh(new THREE.SphereGeometry(.055, 12, 10), blueHi); patch.scale.set(.6, 1.1, .9); patch.position.set(fx + .02, BODY_Y + .17, 0); truck.add(patch);
  // the goatee: short, full and neat, brushed to a point. It still bounces: rocks with the gas and the brakes, sways in turns, kicks up on jumps
  const G = new THREE.Group(); G.position.set(fx + .03, BODY_Y + .08, 0); truck.add(G); const locks = [];
  [[0, .56, .14, 0], [.09, .53, .12, 0], [-.09, .53, .12, 0], [.17, .45, .1, 0], [-.17, .45, .1, 0], [.235, .34, .08, 2], [-.235, .34, .08, 2], [.045, .55, .1, 1], [-.045, .55, .1, 1]].forEach(([z, L, w, k], i) => {
    const o = lock([[i > 6 ? .07 : 0, .07, z], [.1, -L * .3, z * 1.02], [.17 + (i > 6 ? .045 : 0), -L * .65, z * .72], [.27, -L, z * .1]], w, blues[k], 14, .5), p = o.geometry.attributes.position; o.frustumCulled = false; G.add(o); locks.push({ p, base: p.array.slice() }); });
  const H = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, last: null, lv: V(0, 0, 0), t: 0 }, wp = V(0, 0, 0), vel = V(0, 0, 0), acc = V(0, 0, 0), q = new THREE.Quaternion(), cones = [], neon = std('#4aa3ff', { emissive: '#2f7dff', emissiveIntensity: 1.2 });
  nose.onBeforeRender = () => {
    const now = performance.now() / 1000; if (now === H.t) return; const dt = H.t ? Math.min(.05, Math.max(.001, now - H.t)) : .016; H.t = now; nose.getWorldPosition(wp);
    if (H.last) { vel.copy(wp).sub(H.last).divideScalar(dt); acc.copy(vel).sub(H.lv).divideScalar(dt); H.lv.copy(vel); } else { H.last = V(0, 0, 0); acc.set(0, 0, 0); }
    H.last.copy(wp); truck.getWorldQuaternion(q); acc.applyQuaternion(q.invert()).clampLength(0, 60);
    H.vx += (-acc.x * .8 - 60 * H.x - 4 * H.vx) * dt; H.vz += (-acc.z * .8 - 60 * H.z - 4 * H.vz) * dt; H.vy += (-acc.y * .5 - 70 * H.y - 4.5 * H.vy) * dt;
    H.x = Math.max(-.12, Math.min(.5, H.x + H.vx * dt)); H.z = Math.max(-.4, Math.min(.4, H.z + H.vz * dt)); H.y = Math.max(-.1, Math.min(.45, H.y + H.vy * dt));
    locks.forEach(o => { const a = o.p.array, b0 = o.base; for (let j = 0; j < a.length; j += 3) { const b = Math.pow(Math.min(1, Math.max(0, -b0[j + 1] / .56)), 1.5); a[j] = b0[j] + b * (H.x + Math.abs(H.y) * .4); a[j + 1] = b0[j + 1] + b * Math.abs(H.y) * .9; a[j + 2] = b0[j + 2] + b * H.z; } o.p.needsUpdate = true; });
    // the groove, 92 beats a minute: kick on every beat with a lighter one tucked in before the third. Speakers pump, the neon glows, his hat nods along
    const bt = (now * 92 / 60) % 4, hit = b => { const d = (bt - b + 4) % 4; return Math.exp(-d * 6); }, k = Math.min(1, hit(0) + hit(1) * .7 + hit(1.75) * .55 + hit(2) + hit(3) * .7);
    cones.forEach(([c, x0, sd]) => { c.position.z = x0 + sd * k * .055; const g = 1 + k * .07; c.scale.set(g, g, 1); }); neon.emissiveIntensity = .5 + k * 1.9; hat.rotation.z = .1 - k * .035; feather.rotation.x = -.12 + H.z * .5 + Math.sin(now * 2.3) * .05; feather.rotation.z = .3 + H.x * .5 + Math.abs(H.y) * .5 + Math.sin(now * 1.7) * .04;
  };
  // his fedora: tipped over one eye, pinched at the front, with a blue band
  const hat = new THREE.Group(); hat.position.set(P(154, 0).x, BODY_Y + P(0, 22).y + .07, 0); hat.rotation.set(.13, 0, .1); truck.add(hat);
  const felt = std('#231a3d', { roughness: .85 }), brim = mesh(new THREE.CylinderGeometry(1, 1, .05, 44, 1), felt), bp = brim.geometry.attributes.position;
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), d = Math.hypot(x, z); bp.setXYZ(i, x * .86, bp.getY(i) + d * d * (z * z * .16 - (x > 0 ? x * x * .13 : -x * x * .1)), z * .92); } brim.geometry.computeVertexNormals(); hat.add(brim);
  const crown = mesh(new THREE.CylinderGeometry(.46, .58, .62, 40, 8), felt), cp = crown.geometry.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), u = (y + .31) / .62, front = Math.max(0, x / .5), pinch = 1 - .32 * u * u * front; let yy = y; if (y > .3) yy -= .15 * Math.max(0, 1 - Math.abs(z) / .2) * Math.max(0, 1 - (x * x) / .22) - .0 + front * .05; cp.setXYZ(i, x * 1.08, yy, z * pinch * .95); } crown.geometry.computeVertexNormals(); crown.position.y = .33; hat.add(crown);
  const band = mesh(new THREE.CylinderGeometry(.578, .592, .13, 40, 1, true), std('#2f7dff', { roughness: .5, side: THREE.DoubleSide })); band.scale.set(1.08, 1, .955); band.position.y = .1; hat.add(band);
  const clip = mesh(new THREE.SphereGeometry(.07, 14, 10), gold); clip.scale.set(1, 1, .5); clip.position.set(-.1, .12, .585); hat.add(clip);
  const feather = plume(); feather.position.set(-.1, .08, .6); feather.rotation.z = .3; hat.add(feather); truck.userData.feather = feather;   // stuck in the band, but it can shake loose in a race (featherKnock in the game)
  // an old-time chrome mic on the hood, tipped back toward him
  const mic = new THREE.Group(); mic.position.set(P(212, 0).x, BODY_Y + P(0, 56).y + .02, .7); mic.scale.setScalar(.85); mic.rotation.z = .16; truck.add(mic);
  const post = mesh(new THREE.CylinderGeometry(.022, .022, .34, 10), chrome); post.position.y = .17; mic.add(post); const foot = mesh(new THREE.CylinderGeometry(.09, .11, .04, 20), chrome); foot.position.y = .02; mic.add(foot);
  const cap = mesh(new THREE.CapsuleGeometry(.115, .15, 8, 20), chrome); cap.position.y = .5; mic.add(cap); for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * Math.PI * 2, rib = mesh(new THREE.BoxGeometry(.03, .25, .02), black, false); rib.position.set(Math.cos(a) * .112, .5, Math.sin(a) * .112); rib.rotation.y = -a + Math.PI / 2; mic.add(rib); }
  const mb = mesh(new THREE.TorusGeometry(.12, .018, 8, 26), gold); mb.rotation.x = Math.PI / 2; mb.position.y = .5; mic.add(mb);
  // two speaker stacks in the bed, one facing out each side
  const bed = BODY_Y + P(0, 52).y + .05;
  [1, -1].forEach(sd => { const box = mesh(new THREE.BoxGeometry(.98, 1.02, .66), black); box.position.set(-1.02, bed + .51, sd * .4); truck.add(box); const zf = sd * .735;
    [[-1.02, bed + .36, .29], [-1.24, bed + .83, .13], [-.8, bed + .83, .13]].forEach(([x, y, rr]) => { const ring = mesh(new THREE.TorusGeometry(rr, .028, 10, 30), rr > .2 ? neon : gold, false); ring.position.set(x, y, zf); truck.add(ring);
      const c = new THREE.Group(); c.position.set(x, y, zf); truck.add(c); const cone = mesh(new THREE.CylinderGeometry(rr * .96, rr * .34, rr * .32, 28, 1, true), std('#34324a', { roughness: .8, side: THREE.DoubleSide }), false); cone.rotation.x = sd * Math.PI / 2; cone.position.z = -sd * rr * .05; c.add(cone);
      const dome = mesh(new THREE.SphereGeometry(rr * .36, 18, 12), gold, false); dome.scale.z = .5; dome.position.z = -sd * rr * .12; c.add(dome); cones.push([c, zf, sd]); });
    [[-1.51], [-.53]].forEach(([x]) => { const e = mesh(new THREE.BoxGeometry(.03, 1.03, .68), gold); e.position.set(x, bed + .51, sd * .4); truck.add(e); }); });
}
export function buildTruck(t) {
  const truck = new THREE.Group(), wheels = [];
  const bodyMat = std(t.body, { metalness: .35, roughness: .35 });
  const accentMat = std(t.accent, { metalness: .3, roughness: .4 });
  let stacks = [];
  if (t.real === 'avalanche') stacks = avalancheBody(truck, t);
  else if (t.real === 'firetruck') stacks = fireBody(truck, t);
  else if (t.real === 'diablo') stacks = diabloBody(truck, t);
  else if (t.real === 'heli') stacks = heliBody(truck, t);
  else if (t.real === 'van') stacks = vanBody(truck, t);
  else if (t.real === 'hotrod') stacks = hotrodBody(truck, t);
  else if (t.real === 'goldfish') stacks = goldfishBody(truck, t);
  if (t.real) {
    // the realistic bodies sit up high: lift posts, X-braces and frame rails tie them down to the chassis so they don't float
    const top = t.real === 'firetruck' ? 2.12 : BODY_Y + .32, base = BODY_Y - .1, h = top - base;
    const xs = t.real === 'firetruck' ? [-1.7, -.55, .55, 1.7] : [-1.45, -.25, .95];
    const steelM = t.real === 'hotrod' ? std('#b3121f', { metalness: .6, roughness: .3 }) : std('#3c3c3c', { metalness: .7, roughness: .35 });   // T-Bone's side lattice is red to match his valve covers
    const tube = (a, b, r) => { const m = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 10), steelM); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); truck.add(m); };
    [.46, -.46].forEach(z => {
      xs.forEach(x => { const post = mesh(new THREE.BoxGeometry(.12, h, .12), steelM); post.position.set(x, base + h / 2, z); truck.add(post); });
      for (let i = 0; i < xs.length - 1; i++) {   // X-brace between each pair of posts
        tube(new THREE.Vector3(xs[i], base + .05, z), new THREE.Vector3(xs[i + 1], top - .05, z), .035);
        tube(new THREE.Vector3(xs[i], top - .05, z), new THREE.Vector3(xs[i + 1], base + .05, z), .035);
      }
      const rail = mesh(new THREE.BoxGeometry(xs[xs.length - 1] - xs[0] + .3, .1, .14), steelM); rail.position.set((xs[0] + xs[xs.length - 1]) / 2, top - .05, z); truck.add(rail);
    });
    xs.forEach(x => { const cross = mesh(new THREE.BoxGeometry(.1, .08, .92), steelM); cross.position.set(x, top - .05, 0); truck.add(cross); });
  }
  else {

  // body: the 2D side outline, pushed out into 3D
  const shape = SHAPES[t.shape] || SHAPES.pickup;
  const pts = shape.body.map(p => P(...p));
  const driver = t.deco === 'rainbow' ? 'alicorn' : null;   // Rainbow drives her own truck
  // with a driver the cab is built open (roof + pillars + clear glass) so you can see her through every window
  const bodyShape = new THREE.Shape(driver ? shape.body.filter(p => p[1] >= 52).map(p => P(...p)) : pts);
  const body = mesh(new THREE.ExtrudeGeometry(bodyShape, { depth: W, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }), bodyMat);
  body.position.set(0, BODY_Y, -W / 2); truck.add(body);

  // windows (side and front)
  const glass = std('#11161c', { metalness: .6, roughness: .08 });   // dark tinted glass
  if (driver) {
    // see-through side windows, and the driver sitting inside with her head in the window
    const clear = new THREE.MeshStandardMaterial({ color: '#cdeeff', metalness: .3, roughness: .02, transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide });
    const piece = (p2, depth, z, mat = bodyMat, bevel = .02) => {
      const m = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(p2.map(p => P(...p))), { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }), mat);
      m.position.set(0, BODY_Y, z - depth / 2); truck.add(m); return m;
    };
    // the cab is a little taller than a real one so her head, horn and mane fit inside without poking through the roof
    piece([[124, -6], [178, -6], [187, -1], [121, -1]], W, 0, bodyMat, .04);                            // roof
    [1, -1].forEach(sd => {
      const z = sd * (W / 2 - .04);
      piece([[108, 52], [124, -6], [130, -6], [115, 52]], .1, z);                                         // rear pillar
      piece([[172, -5], [191, 22], [196, 52], [189, 52], [185, 24], [170, -1]], .1, z);                  // front pillar
      const side = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[115, 52], [127, -1], [182, -1], [190, 52]].map(p => P(...p)))), clear);
      side.position.set(0, BODY_Y, sd * (W / 2 - .01)); side.renderOrder = 2; truck.add(side);          // side glass
    });
    const pane = (a2, b2) => {                                                                          // full-width slanted glass
      const a = P(...a2), b = P(...b2), g = new THREE.Mesh(new THREE.BoxGeometry(.01, a.distanceTo(b), W - .1), clear);
      g.position.set((a.x + b.x) / 2, BODY_Y + (a.y + b.y) / 2, 0); g.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; g.renderOrder = 2; truck.add(g);
    };
    pane([184, -1], [193, 52]);   // windshield
    pane([114, 52], [126, -1]);   // back window
    const dash = mesh(new THREE.BoxGeometry(.28, .12, W - .2), std('#ff9ec4', { roughness: .7 })); dash.position.set(P(184, 0).x, BODY_Y + P(0, 49).y, 0); truck.add(dash);
    const seat = mesh(new THREE.BoxGeometry(.16, .5, W - .2), std('#ff7fb8', { roughness: .8 })); seat.position.set(P(128, 0).x, BODY_Y + P(0, 40).y, 0); truck.add(seat);
    // monster trucks have one seat in the middle: she sits centered, facing forward
    const d = makeKawaii(driver).group, ds = .3; d.scale.setScalar(ds); d.rotation.y = Math.PI / 2;
    d.position.set(P(152, 0).x, BODY_Y + P(0, 32).y - 2.3 * ds, 0); truck.add(d);
    const wheelRing = mesh(new THREE.TorusGeometry(.13, .025, 8, 20), std('#222')); wheelRing.position.set(P(176, 0).x, BODY_Y + P(0, 45).y, 0); wheelRing.rotation.y = Math.PI / 2; wheelRing.rotation.x = .5; truck.add(wheelRing);
  } else shape.windows.forEach(wp => {
    const win = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(wp.map(p => P(...p))), { depth: W + .14, bevelEnabled: false }), glass, false);
    win.position.set(0, BODY_Y, -(W + .14) / 2); truck.add(win);
  });
  if (!driver && shape === SHAPES.pickup && t.deco !== 'trex') {   // back window in the slanted back wall of the cab (pickups had none)
    const a = P(115, 47), b = P(122, 27), len = a.distanceTo(b);
    const bw = mesh(new THREE.BoxGeometry(.04, len, W - .3), glass, false);
    let n = new THREE.Vector2(-(b.y - a.y), b.x - a.x).normalize(); if (n.x > 0) n.negate();   // push it out the back so it sits on the paint
    bw.position.set((a.x + b.x) / 2 + n.x * .04, BODY_Y + (a.y + b.y) / 2 + n.y * .04, 0);
    bw.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; truck.add(bw);
  }
  if (!driver) {   // solid windshield (a driver's open cab has its own clear one)
    const [wa, wb] = shape.ws || [[188.5, 29], [195.5, 50]], a = P(...wa), b = P(...wb);   // on the slanted front face of the cab
    const ws = mesh(new THREE.BoxGeometry(.04, a.distanceTo(b) * .95, W - .16), glass, false);   // the whole slanted front of the cab
    const wn = new THREE.Vector2(-(b.y - a.y), b.x - a.x).normalize();
    ws.position.set((a.x + b.x) / 2 + wn.x * .04, BODY_Y + (a.y + b.y) / 2 + wn.y * .04, 0);
    if (t.wsEyes) {   // eyes painted on the windshield, facing out
      const len = a.distanceTo(b), n = new THREE.Vector3(-(b.y - a.y), b.x - a.x, 0).normalize();
      const pw = W - .12, ph = len * 1.02, eyes = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: wsEyesTex(t.body), roughness: .25, metalness: .2 }));
      eyes.position.copy(ws.position).addScaledVector(n, .035); eyes.lookAt(eyes.position.clone().add(n)); truck.add(eyes);
      const er = Math.min(112 / 1024 * pw, 112 / 256 * ph), pr = er * .48, pupMat = std('#0b0b0b', { roughness: .3 }), shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const pupils = [340, 684].map(px => { const g = new THREE.Group(), cx = (px / 1024 - .5) * pw;
        const d = mesh(new THREE.CircleGeometry(pr, 24), pupMat, false); g.add(d);
        const hl = new THREE.Mesh(new THREE.CircleGeometry(pr * .28, 12), shine); hl.position.set(-pr * .35, pr * .35, .002); g.add(hl);
        g.position.set(cx, 0, .008); eyes.add(g); return { g, cx }; });
      if (t.deco === 'wise') {   // shades: gold rims with dark blue lenses, slipped down a little so his eyes show over the top
        const gm = std(t.accent, { metalness: .85, roughness: .2 }), lm = new THREE.MeshStandardMaterial({ color: '#0d1a4a', transparent: true, opacity: .84, roughness: .06, metalness: .5 });
        const rim = [[-1.3, .42], [-1.2, -.5], [-.5, -1.06], [.5, -1.06], [1.2, -.5], [1.3, .42]].map(([x, y]) => new THREE.Vector2(x * er, y * er)), ls = new THREE.Shape(new THREE.SplineCurve(rim).getPoints(24));
        const top = [new THREE.Vector3(-1.3 * er, .42 * er, 0), new THREE.Vector3(1.3 * er, .42 * er, 0)], edge = new THREE.CurvePath(); edge.add(new THREE.CatmullRomCurve3(rim.map(p => new THREE.Vector3(p.x, p.y, 0)))); edge.add(new THREE.LineCurve3(top[1], top[0]));
        pupils.forEach(p => { const g = new THREE.Group(); g.position.set(p.cx, -er * .02, .075); g.add(new THREE.Mesh(new THREE.ShapeGeometry(ls), lm), mesh(new THREE.TubeGeometry(edge, 60, .026, 8), gm)); eyes.add(g); });
        const L0 = pupils[0].cx, L1 = pupils[1].cx, bar = (a, b) => { const m = mesh(new THREE.CylinderGeometry(.024, .024, b - a, 8), gm); m.rotation.z = Math.PI / 2; m.position.set((a + b) / 2, er * .36, .075); eyes.add(m); }; bar(L0 + er * 1.28, L1 - er * 1.28); bar(-pw / 2, L0 - er * 1.28); bar(L1 + er * 1.28, pw / 2);
      }
      // eyelids (his yellow paint) that close from the top for blinks and winks
      const lidMat = std(t.body, { roughness: .5 }), lids = pupils.map(p => { const lg = new THREE.Group(); lg.position.set(p.cx, er, .014); const lm = new THREE.Mesh(new THREE.CircleGeometry(er + .004, 32), lidMat); lm.position.y = -er; lg.add(lm); lg.scale.y = .001; eyes.add(lg); return lg; });
      truck.userData.googly = { pupils, lids, room: er - pr - .004, x: 0, y: -.3, vx: 0, vy: 0, sp: 0, t: 0, tx: 0, ty: 0, nextLook: 1, nextBlink: 2, blink: null };   // pupils start resting low, like real googly eyes
    } ws.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; truck.add(ws);
  }

  // side paint (both sides)
  const decoTex = svgTexture(decoSVG(t), 1280, 384);
  const dTL = P(30, 52), dBR = P(190, 100);
  const decoGeo = new THREE.PlaneGeometry(dBR.x - dTL.x, dTL.y - dBR.y);
  [1, -1].forEach(side => {
    // double-sided so the far side shows a mirror image with the paint still facing forward
    const m = new THREE.Mesh(decoGeo, new THREE.MeshStandardMaterial({ map: decoTex, transparent: true, roughness: .4, side: THREE.DoubleSide }));
    m.position.set((dTL.x + dBR.x) / 2, BODY_Y + (dTL.y + dBR.y) / 2, side * (W / 2 + .056));
    if ((t.deco === 'rainbow' || t.deco === 'lavender' || t.deco === 'tow' || t.deco === 'backhoe' || t.deco === 'pinkrocket' || t.deco === 'trex' || t.deco === 'hotrod' || t.deco === 'wise') && side < 0) m.rotation.y = Math.PI;   // names read the right way on both sides
    truck.add(m);
  });

  if (t.deco === 'lavender') {   // her bead stripe glows: real little beads over the painted ones, lighting up one after another
    const cols = ['#ff5a7a', '#ffd93d', '#5fd068', '#4fb3ff', '#a66bff', '#ff8fc8'];
    [1, -1].forEach(side => { for (let i = 0, x = 38; x < 188; x += 9, i++) {
      const m = std(cols[i % 6], { roughness: .2, emissive: cols[i % 6], emissiveIntensity: .2 }), b = mesh(new THREE.SphereGeometry(.06, 12, 8), m, false), p = P(side > 0 ? x : x, 66);
      b.position.set(p.x, BODY_Y + p.y, side * (W / 2 + .07));
      b.onBeforeRender = () => { m.emissiveIntensity = .15 + 1.1 * Math.max(0, Math.sin(performance.now() / 260 - i * .55)); };
      truck.add(b);
    } });
  }

  // angry face on the front
  const chevy = shape.face === 'chevy';
  const fTop = P(222, shape.faceTop || 58), fBot = P(222, 100);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(chevy ? W + .06 : W - .1, fTop.y - fBot.y), new THREE.MeshStandardMaterial({ map: svgTexture(chevy ? chevyFaceSVG() : t.face === 'happy' ? happyFaceSVG() : t.face === 'mouth' ? mouthSVG() : faceSVG(), 800, 416), transparent: true, roughness: .4 }));
  face.position.set(fTop.x + .056, BODY_Y + (fTop.y + fBot.y) / 2, 0); face.rotation.y = Math.PI / 2; if (t.face !== 'none') truck.add(face);   // T-Rex: no face on the grille, the dino is the face
  if (t.deco === 'skull' && !chevy) {   // Bone Crusher's eyes are glowing red lights
    const fw = W - .1, fh = fTop.y - fBot.y, ey = BODY_Y + (fTop.y + fBot.y) / 2 + (.5 - 38 / 104) * fh;
    const red = std('#ff1a1a', { emissive: '#ff0000', emissiveIntensity: 2.2, roughness: .3 });
    [1, -1].forEach(sd => {
      const z = sd * (.5 - 58 / 200) * fw, eye = mesh(new THREE.CircleGeometry(.075, 20), red, false);
      eye.position.set(fTop.x + .062, ey, z); eye.rotation.y = Math.PI / 2; truck.add(eye);
      lampGlow(truck, fTop.x + .09, ey, z, .5, '#ff2a2a');
    });
  }

  // roof: light bar, dragon spikes, or Rainbow's horn and mane
  const roofY = BODY_Y + P(0, driver ? -6 : 22).y + .05;
  if (t.deco === 'lavender') {   // sparkly purple horn with a hot pink tuft and a little yellow flower clip
    const hornM = std('#b38be8', { metalness: .45, roughness: .25, emissive: '#7a4fd0', emissiveIntensity: .15 });
    const hornGeo = new THREE.ConeGeometry(.17, .95, 40, 48), hp = hornGeo.attributes.position;
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), ang = Math.atan2(z, x), k = 1 + .16 * Math.sin(ang * 2 + y * 22); hp.setXYZ(i, x * k, y, z * k); }
    hornGeo.computeVertexNormals();
    const horn = mesh(hornGeo, hornM); horn.position.set(P(176, 0).x + .12, roofY + .4, 0); horn.rotation.z = -.45; truck.add(horn);
    // smooth wavy hot pink hair, like her pony: tapered glossy locks with soft waves, ending in curls
    const tailM = std('#ff2f8f', { roughness: .35 }), tailHi = std('#ff6fc2', { roughness: .35 });
    const lock = (parent, pts, r0, r1, m, ph) => {
      const base = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), N = 40, wp = [];
      for (let i = 0; i <= N; i++) { const u = i / N, p = base.getPointAt(u), tg = base.getTangentAt(u), side = new THREE.Vector3(0, 0, 1).cross(tg).normalize(); wp.push(p.add(side.multiplyScalar(Math.sin(u * Math.PI * 3.5 + ph) * .05 * Math.min(1, u * 3)))); }
      const c = new THREE.CatmullRomCurve3(wp), seg = 90, rs = 14, geo = new THREE.TubeGeometry(c, seg, 1, rs, false), pos = geo.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i <= seg; i++) { const u = i / seg, p = c.getPointAt(u), r = r0 + (r1 - r0) * Math.pow(u, .8) + Math.sin(u * Math.PI) * (r0 - r1) * .25;
        for (let j = 0; j <= rs; j++) { const n = i * (rs + 1) + j; v.fromBufferAttribute(pos, n).sub(p).multiplyScalar(r).add(p); pos.setXYZ(n, v.x, v.y, v.z); } }
      geo.computeVertexNormals(); const body = mesh(geo, m); parent.add(body);
      [[wp[0], r0], [wp[N], r1]].forEach(([q, r]) => { const e = mesh(new THREE.SphereGeometry(r, 14, 10), m); e.position.copy(q); parent.add(e); });
      return body;
    };
    const x0 = P(160, 0).x;   // mane: flows from behind the horn back over the roof and down the back of the cab
    [[-.28, .16, tailM, 0], [-.1, .18, tailHi, .7], [.1, .18, tailM, 1.4], [.28, .15, tailHi, 2.1]].forEach(([z, r0, m, ph]) =>
      lock(truck, [[x0, roofY + .12, z], [x0 - .3, roofY + .2, z * 1.1], [x0 - .62, roofY + .1, z * 1.2], [x0 - .85, roofY - .15, z * 1.25], [x0 - .93, roofY - .45, z * 1.25], [x0 - .82, roofY - .62, z * 1.2], [x0 - .72, roofY - .52, z * 1.15]], r0, .045, m, ph));
    // her big wavy pony tail off the back of the truck, with springy physics so it swings and bounces as she drives and jumps
    const rootP = new THREE.Vector3(P(28, 0).x, BODY_Y + P(0, 60).y, 0), tail = new THREE.Group(); tail.position.copy(rootP); truck.add(tail);
    const tailBody = [[0, .19, tailM, 0], [.12, .14, tailHi, .6], [-.12, .14, tailM, 1.2]].map(([zo, r0, m, ph]) =>
      lock(tail, [[0, 0, zo], [-.28, .12, zo], [-.52, -.08, zo * 1.3], [-.66, -.42, zo * 1.5], [-.68, -.78, zo * 1.5], [-.56, -.98, zo * 1.3], [-.46, -.9, zo * 1.2]], r0, .045, m, ph))[0];
    const H = { ax: 0, az: 0, vx: 0, vz: 0, last: null, lv: new THREE.Vector3(), t: 0 }, wpos = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3(), q = new THREE.Quaternion();
    tailBody.onBeforeRender = () => {   // the tail lags behind when she speeds up, flops when she lands, then settles with a soft sway
      const now = performance.now() / 1000, dt = H.t ? Math.min(.05, Math.max(.001, now - H.t)) : .016; H.t = now;
      tail.getWorldPosition(wpos);
      if (H.last) { vel.copy(wpos).sub(H.last).divideScalar(dt); acc.copy(vel).sub(H.lv).divideScalar(dt); H.lv.copy(vel); } else { H.last = new THREE.Vector3(); acc.set(0, 0, 0); }
      H.last.copy(wpos); truck.getWorldQuaternion(q); acc.applyQuaternion(q.invert()).clampLength(0, 60);
      const fz = -acc.x * .9 + acc.y * .5, fx = acc.z * .9;
      H.vz += (fz - 60 * H.az - 6 * H.vz) * dt; H.vx += (fx - 60 * H.ax - 6 * H.vx) * dt;
      H.az = Math.max(-.6, Math.min(.6, H.az + H.vz * dt)); H.ax = Math.max(-.5, Math.min(.5, H.ax + H.vx * dt));
      tail.rotation.z = H.az + Math.sin(now * 2) * .04; tail.rotation.x = H.ax + Math.sin(now * 1.6) * .03;
    };
  } else if (t.deco === 'rainbow') {
    const gold = std('#ffd23f', { metalness: .6, roughness: .25, emissive: '#ffb800', emissiveIntensity: .2 });
    const hornGeo = new THREE.ConeGeometry(.17, .95, 40, 48), hp = hornGeo.attributes.position;   // a twisted unicorn horn: two spiral ridges winding up to the tip
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), ang = Math.atan2(z, x), k = 1 + .16 * Math.sin(ang * 2 + y * 22);
      hp.setXYZ(i, x * k, y, z * k); }
    hornGeo.computeVertexNormals();
    const horn = mesh(hornGeo, gold); horn.position.set(P(176, 0).x + .12, roofY + .4, 0); horn.rotation.z = -.45; truck.add(horn);
    const MANE = ['#ff8fc8', '#7fe0a0', '#7cc4ff'];
    for (let i = 0; i < 8; i++) {
      const puff = mesh(new THREE.SphereGeometry(.24, 20, 14), std(MANE[i % 3], { roughness: .7 }));
      puff.position.set(P(130 + i * 5.5, 0).x, roofY + .1, (i % 2 ? .28 : -.28)); truck.add(puff);
    }
    for (let i = 0; i < 7; i++) {   // and it keeps flowing down the back of the cab (outside, behind the back window), getting a little smaller
      const k = (i + 1) / 7, puff = mesh(new THREE.SphereGeometry(.24 - k * .07, 18, 12), std(MANE[(i + 8) % 3], { roughness: .7 }));
      puff.position.set(P(119 - k * 12, 0).x, BODY_Y + P(0, -2 + k * 44).y, (i % 2 ? .3 : -.3) * (1 + k * .25)); truck.add(puff);   // just outside the back window
    }
  } else if (t.deco !== 'wise') {   // (Wise Man wears a hat instead)
    if (t.deco === 'dragon') for (let x = 116; x <= 160; x += 14) {   // spikes down the roof, light bar up front
      const sp = mesh(new THREE.ConeGeometry(.13, .38, 4), accentMat);
      sp.position.set(P(x, 0).x, roofY + .19, 0); truck.add(sp);
    }
    const bx = P(t.deco === 'dragon' ? 172 : 153, 0).x;
    const bar = mesh(new THREE.BoxGeometry(t.deco === 'dragon' ? .4 : .9, .07, W - .3), BLACK); bar.position.set(bx, roofY, 0); truck.add(bar);
    const lx = bx + (t.deco === 'dragon' ? .1 : .25);
    [-0.5, -0.17, 0.17, 0.5].forEach(z => {   // roof lights on: black housing, lit lens facing forward
      const h = mesh(new THREE.BoxGeometry(.16, .14, .18), BLACK); h.position.set(lx, roofY + .1, z); truck.add(h);
      const lens = mesh(new THREE.BoxGeometry(.02, .11, .15), LIT, false); lens.position.set(lx + .085, roofY + .1, z); truck.add(lens);
      lampGlow(truck, lx + .12, roofY + .1, z, .55);
    });
  }

  if (t.deco === 'backhoe') {
    const yel = std('#f2a900', { roughness: .5 }), blk = std('#1a1a1a', { metalness: .3, roughness: .5 }), chrome = std('#d9d9d9', { metalness: .9, roughness: .2 }), teethM = std('#cfcfcf', { metalness: .7, roughness: .3 });
    const beam = (g, a, b, w, h, m) => { const d = b.clone().sub(a), L = d.length(); const o = mesh(new THREE.BoxGeometry(L, h, w), m); o.position.copy(a).add(b).multiplyScalar(.5); o.rotation.z = Math.atan2(d.y, d.x); g.add(o); return o; };
    // front loader: two arms pinned beside the cab, reaching past the face to a wide bucket; they bounce on their own (see loaderPhysics)
    const pin = new THREE.Vector3(P(150, 0).x, BODY_Y + P(0, 64).y, 0), arms = new THREE.Group(); arms.position.copy(pin); truck.add(arms);
    const reach = new THREE.Vector3(P(274, 0).x - pin.x, BODY_Y + P(0, 92).y - pin.y, 0);   // long arms: the bucket sits out past the front tires
    [1, -1].forEach(sd => { const z = sd * (W / 2 + .14);   // arms run down the outside of the body
      beam(arms, new THREE.Vector3(0, 0, z), new THREE.Vector3(reach.x, reach.y, z), .12, .16, yel);
      const pv = mesh(new THREE.CylinderGeometry(.09, .09, .3, 12), blk); pv.rotation.x = Math.PI / 2; pv.position.set(0, 0, z); arms.add(pv);
      const cyl = beam(truck, new THREE.Vector3(P(176, 0).x, BODY_Y + P(0, 98).y, z), new THREE.Vector3(pin.x + reach.x * .55, pin.y + reach.y * .55 - .05, z), .07, .07, chrome); cyl.userData.loaderRam = true; });   // lift rams
    const bucket = new THREE.Group(); bucket.position.copy(reach); arms.add(bucket);
    // a real loader scoop: curved back, flat floor, side plates, open at the front and top, teeth on the cutting edge
    const BW = W + .55, back = [], T = .05;
    for (let k = 0; k <= 10; k++) { const t = k / 10, a = Math.PI * .5 + t * Math.PI * .55; back.push([.22 + Math.cos(a) * .4, -.02 + Math.sin(a) * .42]); }   // curve from the top lip down and around to the floor
    const floorEnd = [.6, -.46], path = back.concat([floorEnd]);
    const outer = path, inner = path.map(([x, y], i) => { const [nx, ny] = i < path.length - 1 ? [Math.cos(Math.PI * .5 + i / 10 * Math.PI * .55), Math.sin(Math.PI * .5 + i / 10 * Math.PI * .55)] : [0, -1]; return [x - nx * T, y - ny * T]; });
    const shellS = new THREE.Shape(outer.concat(inner.slice().reverse()).map(([x, y]) => new THREE.Vector2(x, y)));
    const shell = mesh(new THREE.ExtrudeGeometry(shellS, { depth: BW, bevelEnabled: false, curveSegments: 4 }), yel); shell.position.z = -BW / 2; bucket.add(shell);
    const sideS = new THREE.Shape(outer.concat([[.6, .05], [.22, .4]]).map(([x, y]) => new THREE.Vector2(x, y)));   // side plates fill the curve's profile
    [1, -1].forEach(sd => { const sp = mesh(new THREE.ExtrudeGeometry(sideS, { depth: .04, bevelEnabled: false }), yel); sp.position.z = sd > 0 ? BW / 2 - .04 : -BW / 2; bucket.add(sp); });
    const cut = mesh(new THREE.BoxGeometry(.12, .05, BW + .02), blk); cut.position.set(.62, -.46, 0); bucket.add(cut);
    for (let k = 0; k < 7; k++) { const tooth = mesh(new THREE.ConeGeometry(.045, .16, 6), teethM); tooth.rotation.z = -Math.PI / 2; tooth.position.set(.74, -.46, (k - 3) * BW / 7.5); bucket.add(tooth); }
    truck.userData.loader = { g: arms, bucket, a: 0, v: 0, b: 0, bv: 0, sp: 0 };
    // backhoe folded up over the bed: boom, dipper and a little toothed bucket
    const bh = new THREE.Group(); bh.position.set(P(52, 0).x, BODY_Y + P(0, 52).y, 0); truck.add(bh);
    const k0 = new THREE.Vector3(0, 0, 0), k1 = new THREE.Vector3(-.3, 1.2, 0), k2 = new THREE.Vector3(-1.05, .55, 0);
    beam(bh, k0, k1, .2, .2, yel); beam(bh, k1, k2, .16, .16, yel); beam(bh, new THREE.Vector3(.2, .05, 0), new THREE.Vector3(-.1, .9, 0), .08, .08, chrome);
    const sw = mesh(new THREE.BoxGeometry(.4, .25, .5), blk); sw.position.set(.05, -.05, 0); bh.add(sw);
    // a real digging bucket on the end of the dipper: curled shell, side plates, teeth pointing in
    const dig = new THREE.Group(); dig.position.copy(k2); dig.rotation.z = .5; dig.scale.setScalar(1.45); bh.add(dig);
    // hollow scoop: a thin curved back dPlate, two side plates and a darker inside, open toward the teeth so it can actually dig
    const dw = .5, TH = .03, dCurve = [[.02, .05], [.14, .08], [.15, -.08], [.1, -.22], [0, -.34], [-.12, -.42], [-.3, -.36]];
    const dMid = [(dCurve[0][0] + dCurve[dCurve.length - 1][0]) / 2, (dCurve[0][1] + dCurve[dCurve.length - 1][1]) / 2];
    const dIn = dCurve.map(([x, y]) => { const dx = dMid[0] - x, dy = dMid[1] - y, L = Math.hypot(dx, dy) || 1; return [x + dx / L * TH, y + dy / L * TH]; });
    const dPlate = new THREE.Shape(dCurve.concat(dIn.slice().reverse()).map(([x, y]) => new THREE.Vector2(x, y)));
    const dShell = mesh(new THREE.ExtrudeGeometry(dPlate, { depth: dw, bevelEnabled: false }), yel); dShell.position.z = -dw / 2; dig.add(dShell);
    const dLining = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(dIn.concat(dIn.map(([x, y]) => [x + (dMid[0] - x) * .04, y + (dMid[1] - y) * .04]).reverse()).map(([x, y]) => new THREE.Vector2(x, y))), { depth: dw - .06, bevelEnabled: false }), std('#5a4512', { roughness: .9 }));
    dLining.position.z = -(dw - .06) / 2; dig.add(dLining);   // darker lining on the inside of the scoop so you can see its depth
    const dSideP = new THREE.Shape(dCurve.map(([x, y]) => new THREE.Vector2(x, y)));   // side plates: the scoop's profile, closed by its open edge
    [1, -1].forEach(sd => { const sp = mesh(new THREE.ExtrudeGeometry(dSideP, { depth: .03, bevelEnabled: false }), yel); sp.position.z = sd > 0 ? dw / 2 - .03 : -dw / 2; dig.add(sp); });
    const lip = mesh(new THREE.BoxGeometry(.2, .04, dw + .02), blk); lip.position.set(-.22, -.39, 0); lip.rotation.z = -.4; dig.add(lip);
    for (let k = 0; k < 4; k++) { const tooth = mesh(new THREE.ConeGeometry(.035, .14, 6), teethM); tooth.position.set(-.33, -.33, (k - 1.5) * dw / 4.2); tooth.rotation.z = 1.1; dig.add(tooth); }
    const link = mesh(new THREE.CylinderGeometry(.05, .05, dw + .06, 10), blk); link.rotation.x = Math.PI / 2; dig.add(link);
    truck.userData.backhoe = { g: bh, a: 0, v: 0 };
  }
  if (t.deco === 'tow') {
    // tow boom on the bed: an A-frame, an arm reaching out the back, a chain and a big hook
    const steelT = std('#2b2b2b', { metalness: .6, roughness: .35 }), chromeT = std('#d9d9d9', { metalness: .9, roughness: .2 });
    const bedY = BODY_Y + P(0, 52).y, topP = new THREE.Vector3(P(52, 0).x, BODY_Y + P(0, 14).y, 0), tipP = new THREE.Vector3(P(8, 0).x, BODY_Y + P(0, 22).y, 0);
    const bar = (a, b, r, m) => { const g2 = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 10), m); g2.position.copy(a).add(b).multiplyScalar(.5); g2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); truck.add(g2); };
    [.38, -.38].forEach(z => { bar(new THREE.Vector3(P(78, 0).x, bedY, z), topP, .06, steelT); bar(new THREE.Vector3(P(40, 0).x, bedY, z), topP, .05, steelT); });
    bar(topP, tipP, .08, steelT); bar(topP.clone().add(new THREE.Vector3(.3, -.12, 0)), tipP.clone().add(new THREE.Vector3(.1, -.08, 0)), .05, chromeT);   // arm + hydraulic ram
    const chainTop = tipP.clone().add(new THREE.Vector3(0, -.05, 0)), chainBot = new THREE.Vector3(tipP.x, BODY_Y + P(0, 46).y, 0);
    // chain and a real J-shaped tow hook hanging from a pivot, so they swing (see hookPhysics)
    const swing = new THREE.Group(); swing.position.copy(chainTop); truck.add(swing);
    const drop = chainTop.y - chainBot.y;
    for (let k = 0; k < 7; k++) { const l = mesh(new THREE.TorusGeometry(.045, .014, 6, 12), chromeT); l.position.set(0, -drop * k / 6, 0); l.rotation.y = k % 2 ? Math.PI / 2 : 0; swing.add(l); }
    const J = new THREE.CatmullRomCurve3([[0, .02], [0, -.12], [.01, -.24], [.08, -.31], [.16, -.27], [.18, -.18], [.15, -.12]].map(([x, y]) => new THREE.Vector3(-x, y, 0)));
    const hook = mesh(new THREE.TubeGeometry(J, 30, .032, 10), steelT); hook.position.set(0, -drop - .04, 0); swing.add(hook);
    const tipC = mesh(new THREE.ConeGeometry(.034, .08, 10), steelT); tipC.position.copy(J.getPoint(1)).add(hook.position); tipC.position.y += .03; swing.add(tipC);   // pointed tip
    const eye = mesh(new THREE.TorusGeometry(.05, .016, 8, 14), steelT); eye.position.set(0, -drop + .02, 0); swing.add(eye);
    truck.userData.hook = { g: swing, a: 0, v: 0, b: 0, bv: 0, sp: 0 };
    const plate = mesh(new THREE.BoxGeometry(.12, .22, W - .4), steelT); plate.position.set(P(16, 0).x, BODY_Y + P(0, 108).y, 0); truck.add(plate);   // wheel-lift bar, down under the tailgate
  }
  // exhaust stacks
  [1, -1].forEach(side => {
    const ex = mesh(new THREE.CylinderGeometry(.07, .07, .7, 12), std('#b0b0b0', { metalness: .9, roughness: .2 }));
    ex.position.set(P(shape.stackX, 0).x, BODY_Y + P(0, 52).y + .3, side * (W / 2 - .12)); truck.add(ex);
    const tip = new THREE.Object3D(); tip.position.set(ex.position.x, ex.position.y + .38, ex.position.z); truck.add(tip); stacks.push(tip);   // where smoke comes out
  });
  }   // end of the cartoon body

  // each truck's name on its tailgate, small, in lettering that fits its personality (the van has its own lettering on the back doors)
  if (t.real !== 'van') {
    const rear = t.real === 'avalanche' ? { x: -1.766 - .03, y: BODY_Y + .61, w: 1.1 }
      : t.real === 'firetruck' ? { x: (36 - 275) * (2.4 / 280) - .05, y: 2.12 + 25 * (2.4 / 280), w: 1.25 }
      : t.real === 'hotrod' ? { x: -2.05 - .09, y: BODY_Y + .32 + .55, w: 1.0 }   // on the black box on the back
      : t.real === 'heli' ? { x: -1.58, y: BODY_Y + .32 + .45, w: 1.1 }   // on the back of the cabin, under the tail boom
      : t.real === 'diablo' ? { x: -1.64, y: 2.27, w: .9 }   // on the pink strip between the tail lights and the diffuser
      : { x: P(30, 0).x - .06, y: BODY_Y + P(0, 76).y, w: W * .85 };
    const tg = new THREE.Mesh(new THREE.PlaneGeometry(rear.w, rear.w / 4), new THREE.MeshStandardMaterial({ map: tailgateTex(t), transparent: true, roughness: .45, depthWrite: false }));
    tg.position.set(rear.x, rear.y, 0); tg.rotation.y = -Math.PI / 2; tg.renderOrder = 2; truck.add(tg);
  }
  if (t.deco === 'rainbow') {
    // the truck has big alicorn wings: white feathers with pink, green and blue inner rows, swept back and tilted out
    const wingShape = k => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.25 * k, .45 * k); sh.quadraticCurveTo(-.2 * k, 1.15 * k, -1.55 * k, 1.25 * k);
      [[-1.65, .95], [-1.55, .62], [-1.3, .34], [-.95, .12], [-.55, -.02], [0, 0]].forEach(([x, y], i, arr) => { const [px, py] = i ? arr[i - 1] : [-1.55, 1.25]; sh.quadraticCurveTo((px + x) / 2 * k - .12 * k, (py + y) / 2 * k - .1 * k, x * k, y * k); });
      return sh; };
    const feather = [['#ffffff', 1], ['#ff8fc8', .78], ['#7fe0a0', .58], ['#7cc4ff', .4]];
    truck.userData.wings = [];
    [1, -1].forEach(sd => {
      const wing = new THREE.Group(); wing.position.set(P(118, 0).x, BODY_Y + P(0, 56).y, sd * (W / 2 + .03)); wing.rotation.x = sd * .55; truck.add(wing);
      truck.userData.wings.push({ g: wing, sd, a: .55, v: 0 });
      feather.forEach(([c, k], i) => [1, -1].forEach(face => { if (!i && face < 0) return;   // colored feather rows on both faces of the wing
        const m = mesh(new THREE.ShapeGeometry(wingShape(k)), std(c, { roughness: .6, side: THREE.DoubleSide }), false); m.position.z = face * sd * i * .012; wing.add(m); }));
    });
    // flowing rainbow tail off the back of the bed: pink, green and blue strands that swish side to side
    const tail = new THREE.Group(); tail.position.set(P(28, 0).x, BODY_Y + P(0, 50).y, 0); truck.add(tail);
    ['#ff8fc8', '#7fe0a0', '#7cc4ff'].forEach((c, i) => {
      const z = (i - 1) * .11, curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, z), new THREE.Vector3(-.35, .12, z * 1.4), new THREE.Vector3(-.7, -.05, z * 2), new THREE.Vector3(-.9, -.45, z * 2.6), new THREE.Vector3(-.85, -.8, z * 3)]);
      const geo = new THREE.TubeGeometry(curve, 24, .085, 10), tp = geo.attributes.position;
      const strand = mesh(geo, std(c, { roughness: .7 }), false); tail.add(strand);
      const tipBall = mesh(new THREE.SphereGeometry(.085, 12, 8), std(c, { roughness: .7 }), false); tipBall.position.copy(curve.getPoint(1)); tail.add(tipBall);
      if (!i) {
        // side to side swish on a timer, plus a springy up-and-down flop that reacts to the truck bouncing, jumping and landing
        const wp = new THREE.Vector3(), fl = { a: 0, v: 0, y: null, vy: 0, t: 0 };
        strand.onBeforeRender = () => {
          const now = performance.now() / 1000, dt = Math.min(.05, now - fl.t);
          if (dt < .004) return;   // already updated this frame
          fl.t = now; tail.rotation.y = Math.sin(now * 3.2) * .28;
          tail.getWorldPosition(wp);
          if (fl.y === null) fl.y = wp.y;
          const vy = (wp.y - fl.y) / dt, dv = Math.max(-12, Math.min(12, vy - fl.vy)); fl.y = wp.y; fl.vy = vy;
          fl.v += dv * .3;   // kick from the truck's up/down motion: a landing flops it down, a takeoff flips it up
          fl.v += (-55 * fl.a - 4.5 * fl.v + Math.sin(now * 5.3) * 1.2) * dt;   // spring + damping + a little idle bounce
          fl.a = Math.max(-.6, Math.min(.6, fl.a + fl.v * dt));
          tail.rotation.z = fl.a;
        };
      }
    });
    // pink underglow: neon tubes under the body and a pink pool of light on the ground
    const neon = std('#ff4fb0', { emissive: '#ff3aa8', emissiveIntensity: 2.4 });
    [1, -1].forEach(sd => { const tube = mesh(new THREE.CylinderGeometry(.03, .03, P(214, 0).x - P(40, 0).x, 8), neon, false); tube.rotation.z = Math.PI / 2; tube.position.set((P(214, 0).x + P(40, 0).x) / 2, BODY_Y - .03, sd * (W / 2 - .12)); truck.add(tube); });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4), new THREE.MeshBasicMaterial({ map: underglowTex(), color: '#ff5cb8', transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.set((P(214, 0).x + P(40, 0).x) / 2, .03, 0); pool.renderOrder = 1; truck.add(pool);
    lampGlow(truck, P(127, 0).x, BODY_Y - .15, 0, 2.2, '#ff6cc0');
  }

  if (t.deco === 'dragon') {
    // big bat-style dragon wings: bony fingers with green skin stretched between them (lighter green on the inside), scalloped edge, orange claws
    const K = 1.15, wrist = [-.25, 1.15], tips = [[-1.85, 1.5], [-1.9, .95], [-1.55, .42], [-.95, .08]];
    const skin = () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.15 * K, .55 * K); sh.lineTo(wrist[0] * K, wrist[1] * K);
      sh.lineTo(tips[0][0] * K, tips[0][1] * K);
      tips.slice(1).concat([[0, 0]]).forEach(([x, y], i) => { const [px, py] = tips[i];   // each edge bows in toward the wrist
        sh.quadraticCurveTo(((px + x) / 2 * .62 + wrist[0] * .38) * K, ((py + y) / 2 * .62 + wrist[1] * .38) * K, x * K, y * K); });
      return sh; };
    const bone = std('#0e3d14', { roughness: .5 }), claw = std(t.rim, { roughness: .4 });
    const boneBetween = (g, a, b, r) => { const dx = (b[0] - a[0]) * K, dy = (b[1] - a[1]) * K, L = Math.hypot(dx, dy);
      const m = mesh(new THREE.CylinderGeometry(r * .7, r, L, 6), bone, false); m.position.set((a[0] + b[0]) / 2 * K, (a[1] + b[1]) / 2 * K, 0); m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; g.add(m); };
    truck.userData.wings = [];
    [1, -1].forEach(sd => {
      const wing = new THREE.Group(); wing.position.set(P(118, 0).x, BODY_Y + P(0, 56).y, sd * (W / 2 + .03)); wing.rotation.x = sd * .55; truck.add(wing);
      truck.userData.wings.push({ g: wing, sd, a: .55, v: 0 });
      [[t.body, 1], [t.accent, -1]].forEach(([c, face]) => {   // dark green outside, light green inside
        const m = mesh(new THREE.ShapeGeometry(skin()), std(c, { roughness: .7, side: THREE.DoubleSide }), false); m.position.z = face * sd * .012; wing.add(m); });
      boneBetween(wing, [0, 0], [.15, .55], .07); boneBetween(wing, [.15, .55], wrist, .07);
      tips.forEach(tp => boneBetween(wing, wrist, tp, .045));
      const c = mesh(new THREE.ConeGeometry(.07, .28, 6), claw, false); c.position.set(wrist[0] * K, wrist[1] * K + .13, 0); wing.add(c);   // claw on the wrist
      tips.slice(0, 3).forEach(([x, y]) => { const tc = mesh(new THREE.ConeGeometry(.04, .16, 5), claw, false); tc.position.set(x * K, y * K, 0); tc.rotation.z = Math.atan2(y - wrist[1], x - wrist[0]) - Math.PI / 2; wing.add(tc); });
    });
  }

  // chassis, axles, springs
  const chassis = mesh(new THREE.BoxGeometry(3.1, .2, 1.1), std('#444', { metalness: .6 }));
  chassis.position.set(0, BODY_Y - .2, 0); truck.add(chassis);
  const WX = [-1.2, 1.2];
  const unsprung = new Set(), coils = [], shocks = [], shafts = [];   // the parts that stay with the wheels when the body moves on its springs
  WX.forEach(x => {
    const axle = mesh(new THREE.CylinderGeometry(.09, .09, 2.5, 12), t.real === 'hotrod' ? std('#e6e6e6', { metalness: .95, roughness: .12 }) : std('#555', { metalness: .7 }));
    axle.rotation.x = Math.PI / 2; axle.position.set(x, TIRE_R, 0); truck.add(axle); unsprung.add(axle);
    [1, -1].forEach(side => {
      const spring = mesh(new THREE.TubeGeometry(new Helix(.12, BODY_Y - .2 - TIRE_R, 6), 80, .03, 6), accentMat);
      spring.position.set(x, TIRE_R, side * .55); truck.add(spring); coils.push(spring);
      const shock = mesh(new THREE.CylinderGeometry(.045, .045, BODY_Y - TIRE_R, 8), std('#ddd', { metalness: .8 }));
      shock.position.set(x, (BODY_Y + TIRE_R) / 2 - .1, side * .55); truck.add(shock); shocks.push(shock);
      const w = tire(t); w.position.set(x, TIRE_R, side * (W / 2 + TIRE_W / 2 + .05)); truck.add(w); wheels.push(w); unsprung.add(w);
      w.traverse(o => { if (o.userData.sidewall && o.userData.sidewall !== side) o.visible = false; });   // lettering and lug nuts only on the outside of the tire
    });
  });

  // drivetrain: axle housings, a differential on each axle, driveshafts to a transmission tucked under the body
  const iron = t.real === 'hotrod' ? std('#e6e6e6', { metalness: .95, roughness: .12 }) : std('#808080', { metalness: .55, roughness: .4 });   // T-Bone's axle housings and differentials are chrome
  const steel = std('#c8c8c8', { metalness: .7, roughness: .25 });
  const rod = (a, b, r, mat) => {
    const d = new THREE.Vector3().subVectors(b, a), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 14), mat);
    m.position.copy(a).add(b).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    truck.add(m); return m;
  };
  const ball = (p, r, mat) => { const m = mesh(new THREE.SphereGeometry(r, 12, 10), mat); m.position.copy(p); truck.add(m); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const TRANS_Y = BODY_Y - .42;                       // just under the frame, out of sight
  // transmission + transfer case
  const trans = mesh(new THREE.BoxGeometry(.62, .3, .42), iron); trans.position.set(.16, TRANS_Y, 0); truck.add(trans);
  const bell = mesh(new THREE.CylinderGeometry(.24, .18, .22, 16), iron); bell.rotation.z = Math.PI / 2; bell.position.set(.56, TRANS_Y + .02, 0); truck.add(bell);
  const tcase = mesh(new THREE.BoxGeometry(.24, .36, .34), iron); tcase.position.set(-.27, TRANS_Y - .04, 0); truck.add(tcase);
  WX.forEach(x => {
    const s = Math.sign(x);                           // +1 front axle, -1 rear axle
    // axle housing tubes out to each wheel
    [1, -1].forEach(side => unsprung.add(rod(V(x, TIRE_R, side * .2), V(x, TIRE_R, side * 1.25), .13, iron)));
    // differential "pumpkin" with its cover facing the middle of the truck
    const diff = ball(V(x, TIRE_R, 0), .3, iron); diff.scale.set(1, 1, .85); unsprung.add(diff);
    const cover = mesh(new THREE.CylinderGeometry(.22, .22, .07, 18), steel);
    cover.rotation.z = Math.PI / 2; cover.position.set(x + s * .28, TIRE_R, 0); truck.add(cover); unsprung.add(cover);
    // pinion snout pointing at the transmission, then the driveshaft with U-joints
    const pinionEnd = V(x - s * .42, TIRE_R + .02, 0);
    unsprung.add(rod(V(x - s * .2, TIRE_R, 0), pinionEnd, .09, iron));
    const transEnd = s > 0 ? V(.47, TRANS_Y - .02, 0) : V(-.39, TRANS_Y - .08, 0);
    unsprung.add(ball(pinionEnd, .075, steel)); ball(transEnd, .075, steel);
    const shaft = rod(pinionEnd, transEnd, .055, steel); shafts.push({ m: shaft, a: pinionEnd, b: transEnd, len: pinionEnd.distanceTo(transEnd) });
  });

  if (t.deco === 'trex') trexRider(truck);
  if (t.deco === 'wise') wiseManParts(truck, t);

  // suspension: the body (everything but the axles, wheels and drivetrain under them) rides on the springs
  const body = new THREE.Group(), special = new Set([...coils, ...shocks, ...shafts.map(f => f.m)]);
  [...truck.children].forEach(o => { if (!unsprung.has(o) && !special.has(o)) body.add(o); });
  truck.add(body);
  const COIL_L = BODY_Y - .2 - TIRE_R, SHOCK_L = BODY_Y - TIRE_R, SHOCK_BOT = (BODY_Y + TIRE_R) / 2 - .1 - SHOCK_L / 2;
  const tb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  truck.userData.susp = {
    cF: 0, cR: 0, vF: 0, vR: 0, air: false,
    apply() {                      // cF / cR: how far each end of the body has sunk on its springs (- = wheels hanging down)
      const { cF, cR } = this, at = x => x > 0 ? cF : cR;
      body.position.y = -(cF + cR) / 2; body.rotation.z = -Math.atan2(cF - cR, 2.4); const roll = this.roll || 0; body.rotation.x = roll; body.position.z = -1.4 * Math.sin(roll);   // roll: tall trucks lean in turns, rolling about the frame (not the ground)
      coils.forEach(c => { c.scale.y = Math.max(.08, (COIL_L - at(c.position.x) - c.position.z * roll) / COIL_L); });   // outside springs squash, inside ones stretch
      shocks.forEach(m => { const top = SHOCK_BOT + SHOCK_L - at(m.position.x) - m.position.z * roll; m.scale.y = Math.max(.1, (top - SHOCK_BOT) / SHOCK_L); m.position.y = (top + SHOCK_BOT) / 2; });
      body.updateMatrix();
      shafts.forEach(f => {
        tb.copy(f.b).applyMatrix4(body.matrix);
        f.m.position.copy(f.a).add(tb).multiplyScalar(.5);
        f.m.quaternion.setFromUnitVectors(up, tb.clone().sub(f.a).normalize());
        f.m.scale.y = f.a.distanceTo(tb) / f.len;
      });
    }
  };

  truck.userData.wheels = wheels;
  truck.userData.stacks = stacks;
  (t.deco === 'flames' ? stacks : t.deco === 'hotrod' ? truck.userData.fireTips : []).forEach((tip, k) => {   // Flame Fang shoots fire out of his stacks every so often (Rumble Shaker out of all eight pipes)
    const fire = new THREE.Group(); fire.position.copy(tip.position); truck.add(fire);
    if (tip.dir) { fire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.dir); fire.userData.small = .6; }
    const outer = mesh(new THREE.ConeGeometry(.13, .7, 12), new THREE.MeshBasicMaterial({ color: '#ff6a00', transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }), false);
    const inner = mesh(new THREE.ConeGeometry(.07, .42, 10), new THREE.MeshBasicMaterial({ color: '#fff27a', transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false }), false);
    outer.position.y = .35; inner.position.y = .21; fire.add(outer, inner);
    outer.onBeforeRender = () => { const tt = performance.now() / 1000 + k * .13, ph = tt % 2.2, on = ph < .45;
      const m = fire.userData.small || 1, sc = on ? (.6 + Math.sin(ph / .45 * Math.PI) * .9) * (.85 + Math.random() * .3) * m : .001; fire.scale.set(on ? (.8 + Math.random() * .3) * m : .001, sc, on ? (.8 + Math.random() * .3) * m : .001); };
  });
  if (t.deco === 'rainbow' || t.deco === 'lavender') truck.userData.sparkle = true;
  if (t.deco === 'wise') { truck.userData.sparkle = true; truck.userData.sparkColors = Object.assign(['#4aa3ff', '#f2c14e', '#c9b3ff'], { note: true }); }   // music notes instead of smoke
  if (t.deco === 'goldfish') { truck.userData.sparkle = true; truck.userData.sparkColors = Object.assign(['#ffffff', '#d8f3ff', '#b5e6ff'], { bubble: true }); truck.userData.trail = '#4fb8ff'; }   // bubbles instead of smoke, and wet tracks
  if (t.deco === 'lavender') { truck.userData.sparkColors = ['#c9a8f0', '#a66bff', '#ff8fc8', '#e6d6ff', '#ffffff']; truck.userData.trail = '#a66bff'; }   // purple sparkles and a purple trail behind her   // Rainbow's exhaust is rainbow sparkles, not smoke
  return truck;
}

/* ---------- T-Rex: the dino built into the pickup ---------- */
// his paint: red-orange with yellow down his back that drips down his sides (like the truck's paint, upside down).
// Texture across = along the body, up/down = around it, with the middle row on top of his back.
let _rexSkin = null;
function rexSkinTex() {
  if (_rexSkin) return _rexSkin;
  const Wd = 512, Hd = 256, cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd; const c = cv.getContext('2d');
  const img = c.createImageData(Wd, Hd), d = img.data;
  const drip = x => {   // how far the yellow reaches down his side at x: a band plus long rounded drips
    let h = 40 + 5 * Math.sin(x / Wd * Math.PI * 4);
    for (let k = 0; k < 6; k++) { const cx = (k + .5) * Wd / 6 + (k % 2 ? 14 : -10), w = 24 + (k % 3) * 5, len = 26 + ((k * 23) % 34), q = (x - cx) / w;
      if (Math.abs(q) < 1) h = Math.max(h, 40 + len * Math.sqrt(1 - q * q)); }
    return h;
  };
  for (let x = 0; x < Wd; x++) { const h = drip(x);
    for (let y = 0; y < Hd; y++) { const off = Math.abs(y - Hd / 2), i = (y * Wd + x) * 4;
      const col = off < h - 3 ? [255, 194, 26] : off < h ? [181, 42, 12] : [232, 64, 28];   // yellow, thin dark edge, red
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; } }
  c.putImageData(img, 0, 0);
  _rexSkin = new THREE.CanvasTexture(cv); _rexSkin.colorSpace = THREE.SRGBColorSpace; _rexSkin.wrapS = THREE.RepeatWrapping; return _rexSkin;
}
// a smooth tube along points whose thickness follows r(u), u = 0 at the first point, 1 at the last; painted so the yellow runs down his back
function rexTube(pts, r, mat, rings = 24) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = 64;
  const geo = new THREE.TubeGeometry(c, seg, 1, rings, false), pos = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const u = i / seg, p = c.getPointAt(u), tg = c.getTangentAt(u), k = r(u);
    up.set(-tg.y, tg.x, 0); if (up.y < -.05 || (Math.abs(up.y) <= .05 && up.x > 0)) up.negate(); up.normalize();   // his back: up, or toward the tail where he stands upright
    for (let j = 0; j <= rings; j++) { const n = i * (rings + 1) + j; v.fromBufferAttribute(pos, n).sub(p);
      uv.setXY(n, u, .5 + Math.atan2(v.z, v.dot(up)) / (2 * Math.PI));
      v.multiplyScalar(k).add(p); pos.setXYZ(n, v.x, v.y, v.z); } }
  geo.computeVertexNormals();
  const m = mesh(geo, mat), g = new THREE.Group(); g.add(m);
  [[0, r(0)], [1, r(1)]].forEach(([u, k]) => { if (k < .02) return; const cap = mesh(new THREE.SphereGeometry(k, 18, 12), mat); cap.position.copy(c.getPointAt(u)); g.add(cap); });
  return g;
}
// same paint on a round piece of his head: yellow on top dripping down the sides
function rexPaint(geo, sx) {
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let n = 0; n < pos.count; n++) uv.setXY(n, (pos.getX(n) + 1) * sx, .5 + Math.atan2(pos.getZ(n), pos.getY(n)) / (2 * Math.PI));
  return geo;
}
function trexRider(truck) {
  const skin = (rep) => { const tx = rexSkinTex().clone(); tx.needsUpdate = true; tx.repeat.set(rep, 1); return std('#ffffff', { map: tx, roughness: .45, metalness: .15 }); };
  const red = std('#e8401c', { roughness: .45, metalness: .15 }), yellow = std('#ffc21a', { roughness: .45, metalness: .15 });
  const white = std('#fffbea', { roughness: .3 }), dark = std('#1b0a08', { roughness: .6 }), mouthM = std('#7a1020', { roughness: .7 });
  const headSkin = skin(1);
  // he's built into the truck: his body fills the cab, his thick neck grows up out of the hood in front of the windshield,
  // and his tail grows out of the back of the cab, runs over the bed and sweeps up off the back
  const hoodY = BODY_Y + P(0, 56).y, bedY = BODY_Y + P(0, 52).y;
  const neck = rexTube([[.5, hoodY - .12, 0], [1.0, hoodY + .12, 0], [1.28, hoodY + .55, 0], [1.42, hoodY + .98, 0]], u => .74 - u * .3, skin(1));
  truck.add(neck);
  // head: shaped like a real T-rex skull, one solid piece: tallest at the back, sloping down to a long boxy snout,
  // one long mouth line, a deep lower jaw hinged at the back, small eyes up high under bony brow bumps
  const W_AT = x => .58 - Math.max(0, x + .3) * .19;   // half-width: broad cheeks at the back, narrower snout
  const slab = (pts, yc, xo = 0) => {   // a side outline pushed out into 3D, then narrowed toward the snout and painted
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1, bevelEnabled: true, bevelSize: .09, bevelThickness: .12, bevelSegments: 5, curveSegments: 12 });
    geo.translate(0, 0, -.5);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let n = 0; n < pos.count; n++) { const x = pos.getX(n), z = pos.getZ(n) * 2 * W_AT(x + xo) * (xo ? .92 : 1); pos.setZ(n, z);
      uv.setXY(n, (x + 1) * .45, .5 + Math.atan2(z, pos.getY(n) - yc) / (2 * Math.PI)); }
    geo.computeVertexNormals();
    // smooth it: average the normals of corners that sit in the same spot, so it looks rounded instead of faceted
    const nrm = geo.attributes.normal, key = n => pos.getX(n).toFixed(3) + ',' + pos.getY(n).toFixed(3) + ',' + pos.getZ(n).toFixed(3), sum = {};
    for (let n = 0; n < pos.count; n++) { const k = key(n), a = sum[k] || (sum[k] = [0, 0, 0]); a[0] += nrm.getX(n); a[1] += nrm.getY(n); a[2] += nrm.getZ(n); }
    for (let n = 0; n < pos.count; n++) { const a = sum[key(n)], l = Math.hypot(a[0], a[1], a[2]) || 1; nrm.setXYZ(n, a[0] / l, a[1] / l, a[2] / l); }
    return geo;
  };
  const head = new THREE.Group(); head.position.set(1.62, hoodY + 1.1, 0); head.rotation.z = -.06; truck.add(head);
  const skullPts = [[-.62, -.12], [-.66, .3], [-.55, .62], [-.25, .7], [.15, .6], [.6, .47], [1.0, .38], [1.17, .3], [1.22, .14], [1.18, .02], [.5, -.01], [-.25, 0]];
  head.add(mesh(slab(skullPts, .2), headSkin));
  const jaw = new THREE.Group(); jaw.position.set(-.45, -.06, 0); jaw.rotation.z = -.62; head.add(jaw);   // wide open roar
  const jawPts = [[-.12, .02], [-.08, -.4], [.4, -.36], [1.0, -.25], [1.5, -.15], [1.6, -.06], [1.58, .02], [.8, .02]];
  const jawGeo = slab(jawPts, -.15, -.45);
  jaw.add(mesh(jawGeo, yellow));
  // inside of the mouth (dark red) and the tongue
  // a dark red roof of the mouth, dark gums along the lower jaw, and a round throat at the back where the jaws meet (no flat block)
  const lining = (x0, x1, y, wk) => { const g = new THREE.CapsuleGeometry(.05, 1, 6, 16); g.rotateZ(Math.PI / 2);
    const pos = g.attributes.position; for (let n = 0; n < pos.count; n++) { const t = (pos.getX(n) + .55) / 1.1; pos.setX(n, x0 + t * (x1 - x0)); pos.setZ(n, pos.getZ(n) / .05 * wk(x0 + t * (x1 - x0))); pos.setY(n, pos.getY(n) + y); }
    g.computeVertexNormals(); return mesh(g, mouthM); };
  head.add(lining(-.35, 1.1, -.03, x => W_AT(x) * .9));
  jaw.add(lining(.05, 1.52, .0, x => W_AT(x - .45) * .82));
  const throat = mesh(new THREE.SphereGeometry(.3, 20, 16), mouthM); throat.scale.set(1.1, 1.05, 1.5); throat.position.set(-.3, -.12, 0); head.add(throat);
  const tongue = mesh(new THREE.SphereGeometry(.2, 16, 10), std('#ff6f8a', { roughness: .6 })); tongue.scale.set(2.4, .3, 1); tongue.position.set(.75, .06, 0); jaw.add(tongue);
  // teeth: a row of big pointed teeth along each side of both jaws, biggest in the middle
  for (let i = 0; i < 9; i++) [1, -1].forEach(sd => {
    const x = -.15 + i * .155, big = .07 + .06 * Math.sin((i + 1) / 10 * Math.PI);
    const up = mesh(new THREE.ConeGeometry(big * .38, big * 1.7, 7), white); up.position.set(x, -big * .8, sd * (W_AT(x) + .02)); up.rotation.x = Math.PI; head.add(up);
    const jx = .25 + i * .15, lo = mesh(new THREE.ConeGeometry(big * .34, big * 1.5, 7), white); lo.position.set(jx, .02 + big * .7, sd * (W_AT(jx - .45) + .0)); jaw.add(lo);
  });
  [1, -1].forEach(sd => {
    const ex = -.2, ez = sd * (W_AT(ex) + .1);
    const eye = mesh(new THREE.SphereGeometry(.085, 16, 12), std('#ffcf3a', { roughness: .25, emissive: '#7a4a00', emissiveIntensity: .3 })); eye.position.set(ex, .44, ez); head.add(eye);   // small eyes up high
    const slit = mesh(new THREE.BoxGeometry(.03, .13, .02), dark); slit.position.set(ex + .01, .44, ez + sd * .075); head.add(slit);
    const brow = mesh(rexPaint(new THREE.SphereGeometry(.16, 16, 12), .5), headSkin); brow.scale.set(1.5, .75, .7); brow.position.set(-.2, .7, sd * (W_AT(-.2) - .08)); head.add(brow);   // bony brow bump over each eye
    const nos = mesh(new THREE.SphereGeometry(.05, 10, 8), dark); nos.scale.set(1.6, .7, 1); nos.position.set(1.12, .3, sd * (W_AT(1.12) - .02)); head.add(nos);
  });
  // tail: thick where it comes out of the cab, along the top of the bed and way off the back; it swings side to side as he drives
  const tail = new THREE.Group(); tail.position.set(-.05, bedY + .22, 0); truck.add(tail);
  const tr = u => .56 * Math.pow(1 - u, 1.1) + .03;
  const tailTube = rexTube([[.15, -.2, 0], [-.6, -.02, 0], [-1.4, .2, 0], [-2.35, .6, 0], [-3.2, 1.2, 0]], tr, skin(1.4));
  tail.add(tailTube);
  // tail physics: a heavy springy tail. It whips out the other way in turns, flops down when he lands, floats up in the air,
  // swings back when he speeds up, then settles with a slow sway
  const Ht = { ay: 0, az: 0, vy: 0, vz: 0, last: null, lv: new THREE.Vector3(), t: 0 }, wpos = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3(), q = new THREE.Quaternion();
  tailTube.children[0].onBeforeRender = () => {
    const now = performance.now() / 1000, dt = Ht.t ? Math.min(.05, Math.max(.001, now - Ht.t)) : .016; Ht.t = now;
    tail.getWorldPosition(wpos);
    if (Ht.last) { vel.copy(wpos).sub(Ht.last).divideScalar(dt); acc.copy(vel).sub(Ht.lv).divideScalar(dt); Ht.lv.copy(vel); } else { Ht.last = new THREE.Vector3(); acc.set(0, 0, 0); }
    Ht.last.copy(wpos); truck.getWorldQuaternion(q); acc.applyQuaternion(q.invert()).clampLength(0, 80);
    const fy = -acc.z * .5, fz = acc.y * .35 - acc.x * .15;           // sideways push swings it, up/down and speeding up bend it
    Ht.vy += (fy - 26 * Ht.ay - 3.2 * Ht.vy) * dt; Ht.vz += (fz - 30 * Ht.az - 3.6 * Ht.vz) * dt;   // heavy, so it swings slow and overshoots a little
    Ht.ay = Math.max(-.55, Math.min(.55, Ht.ay + Ht.vy * dt)); Ht.az = Math.max(-.4, Math.min(.35, Ht.az + Ht.vz * dt));
    tail.rotation.y = Ht.ay + Math.sin(now * 1.8) * .05; tail.rotation.z = Ht.az + Math.sin(now * 1.3) * .02;
  };
}

/* ---------- school bus ---------- */
export function textTex(text, w, h, bg, fg) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = fg; c.font = `900 ${h * .62}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, w / 2, h / 2 + 2);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
export const busParts = {
  yellow: std('#f7b500', { metalness: .2, roughness: .45 }),
  black: std('#151515', { roughness: .8 }),
  glass: std('#1f3550', { metalness: .3, roughness: .15 }),
  red: std('#e53935', { emissive: '#b71c1c', emissiveIntensity: .4 }),
  amber: std('#ffb300', { emissive: '#ff8f00', emissiveIntensity: .4 }),
  sign: new THREE.MeshStandardMaterial({ map: textTex('SCHOOL BUS', 512, 96, '#f7b500', '#111'), roughness: .5 }),
  chrome: std('#d9d9d9', { metalness: .9, roughness: .2 }),
  hub: std('#c8c8c8', { metalness: .7, roughness: .3 }),
  head: std('#fff7c2', { emissive: '#fff2a0', emissiveIntensity: .5 }),
  white: std('#f4f4f4', { roughness: .5 })
};
function busSideTex() {          // black lettering painted on the yellow side, under the windows
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 96;
  const c = cv.getContext('2d');
  c.fillStyle = '#111'; c.font = '900 54px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('MONSTER SCHOOL DISTRICT', 512, 50);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function stopSignTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const c = cv.getContext('2d'), oct = (r, fill) => {
    c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
    c.closePath(); c.fillStyle = fill; c.fill();
  };
  oct(126, '#fff'); oct(114, '#d01818');
  c.fillStyle = '#fff'; c.font = '900 78px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOP', 128, 132);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function crackedTex() {          // smashed windows: white cracks spidering out from a hit point
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const c = cv.getContext('2d'); c.fillStyle = '#2a4260'; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineCap = 'round';
  const cx = 110, cy = 120;
  for (let i = 0; i < 14; i++) {
    let a = i / 14 * Math.PI * 2 + Math.random() * .3, x = cx, y = cy;
    c.lineWidth = 3; c.beginPath(); c.moveTo(x, y);
    for (let s = 0; s < 6; s++) { a += (Math.random() - .5) * .5; x += Math.cos(a) * 28; y += Math.sin(a) * 28; c.lineTo(x, y); }
    c.stroke();
  }
  c.lineWidth = 2;
  [30, 62, 100].forEach(r => { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, rr = r * (.85 + Math.random() * .3); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.stroke(); });
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
let busTex = null;
function busTextures() {
  if (!busTex) busTex = {
    side: new THREE.MeshStandardMaterial({ map: busSideTex(), transparent: true, roughness: .5, depthWrite: false }),
    stop: new THREE.MeshStandardMaterial({ map: stopSignTex(), transparent: true, side: THREE.DoubleSide, roughness: .5 }),
    cracked: new THREE.MeshStandardMaterial({ map: crackedTex(), metalness: .2, roughness: .4 })
  };
  return busTex;
}
// A school bus to jump over and smash. Long side faces the jump; front hood points +z.
// bus.userData.smash(k): 0 = brand new, 1 = flattened (roof caved in, windows cracked, sides bulged).
// bus.userData.topY(): roof height right now, so a truck can ride on top of it.
export function schoolBus() {
  const g = new THREE.Group(), M = busParts, T = busTextures();
  const BW = 1.6, BH = 1.8, BASE = .45, BL = 5.5, BZ = -.55;   // box body (same footprint as before)
  const front = BZ + BL / 2, rear = BZ - BL / 2, BELT = BASE + 1.02, TOP = BASE + BH;
  const lower = new THREE.Group(), upper = new THREE.Group();   // upper = windows + roof (the part that caves in)
  upper.position.y = BELT; g.add(lower, upper);
  const add = (p, geo, mat, x, y, z) => { const m = mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  const box = (w, h, l) => new THREE.BoxGeometry(w, h, l);

  /* lower body */
  add(lower, box(BW, BELT - BASE, BL), M.yellow, 0, (BASE + BELT) / 2, BZ);
  [.2, .58, BELT - BASE - .03].forEach(y => add(lower, box(BW + .04, .06, BL + .02), M.black, 0, BASE + y, BZ));   // rub rails
  add(lower, box(BW - .1, .14, BL - .2), M.black, 0, BASE - .05, BZ);                                               // skirt
  [1, -1].forEach(s => {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0 * 96 / 1024), T.side);
    t.position.set(s * (BW / 2 + .012), BASE + .4, -.3); t.rotation.y = s * Math.PI / 2; lower.add(t);
  });
  /* hood, grille, headlights, bumpers */
  add(lower, box(BW * .86, .78, 1.1), M.yellow, 0, BASE + .4, front + .55);
  const hoodTop = add(lower, box(BW * .82, .1, 1.05), M.yellow, 0, BASE + .82, front + .52); hoodTop.rotation.x = .1;
  add(lower, box(BW * .62, .5, .05), M.black, 0, BASE + .45, front + 1.11);
  for (let i = 0; i < 5; i++) add(lower, box(BW * .58, .035, .06), M.chrome, 0, BASE + .26 + i * .095, front + 1.13);
  [1, -1].forEach(s => {
    const hl = add(lower, new THREE.CylinderGeometry(.11, .11, .06, 16), M.head, s * .56, BASE + .55, front + 1.12); hl.rotation.x = Math.PI / 2;
    add(lower, box(.1, .08, .05), M.amber, s * .56, BASE + .36, front + 1.12);
  });
  add(lower, box(BW + .14, .2, .16), M.black, 0, BASE + .1, front + 1.17);
  add(lower, box(BW + .14, .2, .16), M.black, 0, BASE + .1, rear - .06);
  /* front door (right side, -x) and rear emergency door outline */
  [front - .25, front - .62].forEach(z => add(lower, box(.03, .8, .34), M.glass, -(BW / 2 + .005), BASE + .55, z));
  add(lower, box(BW * .5, .04, .03), M.black, 0, BASE + .2, rear - .01);
  /* wheels */
  const wheels = [];
  [1, -1].forEach(s => [front + .6, rear + 1.1].forEach(z => {
    const w = new THREE.Group(); w.position.set(s * (BW / 2 - .1), .45, z); g.add(w); wheels.push(w);
    const tire = mesh(new THREE.CylinderGeometry(.45, .45, .32, 22), M.black); tire.rotation.z = Math.PI / 2; w.add(tire);
    const hub = mesh(new THREE.CylinderGeometry(.22, .22, .34, 16), M.hub); hub.rotation.z = Math.PI / 2; w.add(hub);
    const cap = mesh(new THREE.CylinderGeometry(.08, .08, .36, 10), M.black); cap.rotation.z = Math.PI / 2; w.add(cap);
  }));
  /* stop sign arm on the driver side (+x): folded flat against the bus */
  const arm = new THREE.Group(); arm.position.set(BW / 2 + .04, BASE + .8, front - 1.0); g.add(arm);
  const stop = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), T.stop); stop.rotation.y = Math.PI / 2; stop.position.z = -.2; arm.add(stop);

  /* upper: windows, pillars, windshield, roof (y measured from the belt line) */
  const UH = TOP - BELT, windows = [];
  const glassGeo = new THREE.BoxGeometry(BW - .04, UH - .12, BL - .04, 1, 1, 30);
  const glassBand = add(upper, glassGeo, M.glass, 0, (UH - .12) / 2, BZ); windows.push(glassBand);
  const glassRest = Float32Array.from(glassGeo.attributes.position.array), pillars = [];
  const N = 8, pitch = (BL - .3) / N;
  for (let i = 0; i <= N; i++) pillars.push(add(upper, box(BW + .03, UH - .12, .1), M.yellow, 0, (UH - .12) / 2, rear + .15 + i * pitch));   // pillars
  add(upper, box(BW + .03, .12, BL), M.yellow, 0, .06, BZ);                       // window sills
  [1, -1].forEach(s => add(upper, box(.08, UH - .12, .1), M.yellow, s * (BW / 2 - .04), (UH - .12) / 2, front - .05));
  const roofGeo = new THREE.BoxGeometry(BW + .04, .16, BL + .02, 6, 1, 30);
  const roof = add(upper, roofGeo, M.yellow, 0, UH - .04, BZ);
  const restY = Float32Array.from(roofGeo.attributes.position.array);
  const busTreads = [BZ + 1.27, BZ - 1.27].map(z => { const t = treadBand(BW + .1, .7); t.rotation.set(-Math.PI / 2, 0, Math.PI / 2); t.position.set(0, UH + .1, z); upper.add(t); return t; });   // the truck's tire tracks across the roof
  const hatches = [BZ + .9, BZ - 1.5].map(z => add(upper, box(.5, .05, .5), M.white, 0, UH + .06, z));   // roof hatches
  [front + .03, rear - .03].forEach((z, k) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04 * 96 / 512), M.sign);
    sign.position.set(0, UH - .2, z); if (k) sign.rotation.y = Math.PI; upper.add(sign);
    [-1, 1].forEach(s => [.73, .6].forEach((x, j) => add(upper, box(.11, .12, .06), j ? M.amber : M.red, s * x, UH - .2, z)));   // 8-way lights
  });

  /* smash: 0..1 */
  let K = 0;
  const DENT_Z = BZ, hw = (BW + .04) / 2;
  function smash(k) {
    K = Math.max(0, Math.min(1, k));
    upper.scale.set(1 + .07 * K, 1 - .62 * K, 1);
    upper.rotation.z = .05 * K;
    lower.scale.set(1 + .06 * K, 1 - .14 * K, 1 + .01 * K);
    g.position.y = 0;
    wheels.forEach(w => { w.rotation.z = Math.sign(w.position.x) * .28 * K; w.position.y = .45 - .1 * K; });   // tires splay out
    lower.position.y = -.08 * K; upper.position.y = BELT * (1 - .14 * K) - .08 * K;
    const sy = Math.max(.38, 1 - .62 * K), dent = (x, z) => .38 * K * Math.exp(-((z - DENT_Z) ** 2) / 2.2) * (1 - .35 * (x / hw) ** 2) / sy;
    const pos = roofGeo.attributes.position;                                          // roof caves in where the truck lands
    for (let i = 0; i < pos.count; i++) pos.setY(i, restY[i * 3 + 1] - dent(restY[i * 3], restY[i * 3 + 2] + BZ));
    pos.needsUpdate = true; roofGeo.computeVertexNormals();
    const gp = glassGeo.attributes.position;                                         // windows and pillars sink with the roof so nothing pokes through
    for (let i = 0; i < gp.count; i++) gp.setY(i, glassRest[i * 3 + 1] - (glassRest[i * 3 + 1] > 0 ? dent(0, glassRest[i * 3 + 2] + BZ) : 0));
    gp.needsUpdate = true;
    const PH = UH - .12;
    pillars.forEach(p => { const h = Math.max(.05, PH - dent(0, p.position.z)); p.scale.y = h / PH; p.position.y = h / 2; });
    busTreads.forEach(t => { t.visible = K > .02; t.position.y = UH + .14 - dent(0, t.position.z); });
    hatches.forEach(h => { h.position.y = UH + .06 - dent(0, h.position.z); });
    windows.forEach(w => { w.material = K > .08 ? T.cracked : M.glass; });
    arm.rotation.y = -1.3 * Math.min(1, K * 2);                                        // stop sign flops out
  }
  g.userData.smash = smash;
  g.userData.topY = () => upper.position.y + (UH + .04) * upper.scale.y - .38 * K;
  g.traverse(o => { o.receiveShadow = false; });   // buses still cast shadows; skipping self-shadow avoids roof blotches
  return g;
}

/* ---------- little cars (to crush) ---------- */
function labelTex(label) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 16;
  c.beginPath(); c.roundRect(10, 10, 236, 236, 40); c.fill(); c.stroke();
  c.fillStyle = '#111'; c.font = '900 180px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, 128, 140);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const carGlass = std('#bfe9ff', { metalness: .2, roughness: .1 });
const carLight = std('#fff7c2', { emissive: '#fff2a0', emissiveIntensity: .5 });
const carHub = std('#aaaaaa', { metalness: .7, roughness: .3 });
// muddy monster-truck tire tracks, left on cars and buses that get crushed (a band of V tread running along the long side)
let treadMatC = null;
function treadMat() {
  if (treadMatC) return treadMatC;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = 'rgba(52,36,22,.8)'; c.fillRect(8, 0, 112, 512);
  c.fillStyle = 'rgba(22,14,8,1)';
  for (let y = -40; y < 560; y += 34) {   // V tread lugs
    c.beginPath(); c.moveTo(14, y); c.lineTo(60, y + 22); c.lineTo(60, y + 34); c.lineTo(14, y + 12); c.fill();
    c.beginPath(); c.moveTo(114, y + 17); c.lineTo(68, y + 39); c.lineTo(68, y + 51); c.lineTo(114, y + 29); c.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping;
  treadMatC = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
  return treadMatC;
}
// tire tracks lying along a ramp's slope from (x0,y0) to (x1,y1), one band at each z
export function slopeTracks(parent, x0, y0, x1, y1, zs) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  zs.forEach(z => {
    const g = new THREE.Group(); g.position.set((x0 + x1) / 2, (y0 + y1) / 2 + .015, z); g.rotation.z = Math.atan2(y1 - y0, x1 - x0); parent.add(g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, len), treadMat()); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); m.renderOrder = 3; g.add(m);
  });
}
// a flat tread band lying on a surface; length runs along local z
function treadBand(len, width = .52) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, len), treadMat()); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; return m;
}
// A small car, front pointing +x. label (optional) shows on a sign above the roof, facing +z.
// Crush cars: cartoon junkers like at a real monster truck show. kind: 'caprice' (boxy old sedan), 'crownvic',
// 'wagon' (wood-panel station wagon) or 'minivan'; picked at random if not given. Same footprint as before (~2.5 long, 1.3 wide).
const carChrome = std('#e6e6e6', { metalness: .85, roughness: .2 }), carTail = std('#d62020', { emissive: '#a00000', emissiveIntensity: .3 });
const carWood = std('#8a5a2b', { roughness: .8 }), carRust = std('#7a3b16', { roughness: 1 }), carPrimer = std('#8d8d86', { roughness: .9 });
export const CAR_KINDS = ['caprice', 'crownvic', 'wagon', 'minivan'];
export function car3d(color, label, kind) {
  kind = kind || CAR_KINDS[Math.floor(Math.random() * CAR_KINDS.length)];
  const g = new THREE.Group(), paint = std(color, { metalness: .3, roughness: .4 });
  const add = (geo, mat, x, y, z) => { const m = mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const box = (l, h, w, mat, x, y, z) => add(new THREE.BoxGeometry(l, h, w), mat, x, y, z);
  const L = kind === 'minivan' ? 2.4 : kind === 'crownvic' ? 2.5 : 2.6, W = 1.3, hl = L / 2;
  box(L, .5, W, paint, 0, .55, 0);                                                  // lower body (first child: it carries the tread switch)
  // cabin / upper body, its windows, and how high the roof is
  let roofY;
  const cabin = (pts, depth, mat) => { const m = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false }), mat); m.position.z = -depth / 2; g.add(m); return m; };
  if (kind === 'caprice') {          // long hood, square roof, long flat trunk
    cabin([[-.75, .8], [.55, .8], [.42, 1.26], [-.65, 1.26]], 1.16, paint); roofY = 1.26;
    cabin([[-.7, .86], [.5, .86], [.4, 1.18], [-.62, 1.18]], 1.2, carGlass);
    box(.08, .5, 1.22, paint, -.06, 1.03, 0);                                        // B-pillar
  } else if (kind === 'crownvic') {  // rounder roof, raked windshield
    cabin([[-.85, .8], [.65, .8], [.3, 1.24], [-.55, 1.24]], 1.16, paint); roofY = 1.24;
    cabin([[-.8, .86], [.6, .86], [.28, 1.16], [-.52, 1.16]], 1.2, carGlass);
    box(.08, .4, 1.22, paint, -.1, 1.02, 0);
  } else if (kind === 'wagon') {     // roof runs all the way back, wood panels, roof rack
    cabin([[-1.25, .8], [.55, .8], [.42, 1.28], [-1.22, 1.28]], 1.16, paint); roofY = 1.28;
    cabin([[-1.2, .86], [.5, .86], [.4, 1.2], [-1.17, 1.2]], 1.2, carGlass);
    [-.1, -.65].forEach(x => box(.08, .45, 1.22, paint, x, 1.03, 0));
    [1, -1].forEach(sd => box(L - .5, .22, .02, carWood, -.15, .58, sd * (W / 2 + .01)));
    [.3, -.9].forEach(x => box(.06, .06, 1.25, BLACK, x, 1.32, 0)); [1, -1].forEach(sd => box(1.4, .05, .05, BLACK, -.3, 1.33, sd * .55));
  } else {                           // minivan: tall box, short sloped nose, sliding door line
    cabin([[-1.2, .8], [.55, .8], [.95, .82], [.6, 1.45], [-1.15, 1.45]], 1.24, paint); roofY = 1.45;
    cabin([[-1.15, .98], [.5, .98], [.72, 1.0], [.5, 1.37], [-1.1, 1.37]], 1.28, carGlass);
    [.15, -.5].forEach(x => box(.07, .4, 1.3, paint, x, 1.17, 0));
    [1, -1].forEach(sd => box(.02, .5, .02, BLACK, -.25, .62, sd * (W / 2 + .01)));
  }
  // chrome bumpers, grille, headlights, taillights
  [hl + .02, -hl - .02].forEach(x => box(.14, .15, W + .06, carChrome, x, .38, 0));
  box(.04, .2, .66, BLACK, hl + .005, .64, 0);
  [.5, -.5].forEach(z => { box(.05, .14, .2, carLight, hl + .01, .65, z); box(.05, .14, .22, carTail, -hl - .01, .64, z); });
  // junker touches: rust patches, a mismatched gray-primer door, a dent
  const r1 = Math.random();
  [1, -1].forEach(sd => { const rp = box(.3 + Math.random() * .3, .14, .02, carRust, (Math.random() - .5) * L * .7, .4, sd * (W / 2 + .012)); rp.rotation.x = (Math.random() - .5) * .3; });
  if (r1 < .5) box(.62, .4, .02, carPrimer, .05, .6, (r1 < .25 ? 1 : -1) * (W / 2 + .013));
  // wheels (one hubcap missing now and then)
  [hl - .42, -hl + .42].forEach(x => [.6, -.6].forEach(z => {
    const w = add(new THREE.CylinderGeometry(.3, .3, .24, 18), BLACK, x, .3, z); w.rotation.x = Math.PI / 2;
    if (Math.random() < .85) { const h = add(new THREE.CylinderGeometry(.15, .15, .26, 14), carHub, x, .3, z); h.rotation.x = Math.PI / 2; }
  }));
  // tire tracks across the top: hidden until the car gets crushed (seen as its height squashing)
  const treads = [[hl - .45, .81], [-.12, roofY + .005], [-hl + .45, kind === 'wagon' || kind === 'minivan' ? roofY + .005 : .81]].map(([x, y]) => { const t = treadBand(1.32); t.position.set(x, y, 0); g.add(t); return t; });
  const body0 = g.children[0]; body0.onBeforeRender = () => { const on = g.scale.y < .95; if (treads[0].visible !== on) treads.forEach(t => { t.visible = on; }); };
  g.userData.kind = kind; g.userData.top = roofY; g.userData.len = L; g.userData.wid = W;
  if (label) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshStandardMaterial({ map: labelTex(label), side: THREE.DoubleSide, roughness: .6 }));
    sign.position.set(-.12, roofY + .7, 0); sign.castShadow = true; g.add(sign);
    const post = add(new THREE.CylinderGeometry(.04, .04, .4, 8), BLACK, -.12, roofY + .1, 0);
    g.userData.sign = [sign, post];
  }
  return g;
}

/* ---------- suspension: long-travel springs on every truck ----------
   suspKick(truck, v): a hit that squashes the springs (front / rear 0..1 pick the end).
   suspUpdate(truck, dt, inAir): call every frame, after the truck is placed. In the air the wheels hang down;
   on landing the springs cushion it, then push back up so the truck bounces boom, boom, boom and settles.
   setBounceSound(fn): plays on every bounce. */
const SUSP = { K: 120, D: 7, COMP: .45, DROOP: .55, G: 26, HOP: 4.2, KEEP: .45 };
let bounceSound = null;
export function setBounceSound(fn) { bounceSound = fn; }
export function suspKick(truck, v, front = 1, rear = 1) { const s = truck.userData.susp; if (s) { s.vF += v * front; s.vR += v * rear; } }
export function suspUpdate(truck, dt, inAir = false) {
  const s = truck.userData.susp; if (!s) return;
  if (s.hy === undefined) { s.hy = 0; s.hv = 0; s.pend = 0; }
  if (s.air && !inAir) { suspKick(truck, 8); s.pend = SUSP.HOP; }   // touchdown: squash first, bounce when the springs push back
  if (inAir) { s.hy = 0; s.hv = 0; s.pend = 0; }
  s.air = inAir;
  const tgt = inAir ? -SUSP.DROOP : 0, n = Math.ceil(dt / .01), h = dt / n;
  for (let i = 0; i < n; i++) {
    for (const k of ['F', 'R']) {
      let c = s['c' + k], v = s['v' + k];
      v += (-SUSP.K * (c - tgt) - SUSP.D * v) * h; c += v * h;
      if (c > SUSP.COMP) { c = SUSP.COMP; v = Math.min(0, -v * .25); }
      if (c < -SUSP.DROOP) { c = -SUSP.DROOP; v = Math.max(0, -v * .25); }
      s['c' + k] = c; s['v' + k] = v;
    }
    if (s.pend && s.vF + s.vR < 0) { s.hv = s.pend; s.pend = 0; }   // springs at full squash and pushing back: up it goes
    if (s.hy > 0 || s.hv > 0) {
      s.hv -= SUSP.G * h; s.hy += s.hv * h;
      if (s.hy <= 0) {
        s.hy = 0;
        if (s.hv < -1.4) { const hit = -s.hv; s.hv = hit * SUSP.KEEP; suspKick(truck, hit * 1.3); if (bounceSound) bounceSound(); }
        else s.hv = 0;
      }
    }
  }
  truck.position.y += s.hy;
  steer4(truck, s, dt);
  s.apply();
  if (truck.userData.wings) wingPhysics(truck, s, dt);
  if (truck.userData.ladder) ladderPhysics(truck.userData.ladder, s, dt);
  if (truck.userData.hook) hookPhysics(truck.userData.hook, s, dt);
  if (truck.userData.loader) loaderPhysics(truck.userData, s, dt);
  if (truck.userData.googly) googlyPhysics(truck.userData.googly, s, dt);
}
// googly eyes: the pupils are loose. They sink to the bottom, fling up when the truck bounces or lands,
// slide forward/back when it speeds up or brakes, swing in turns, and rattle off the edge of the eye
function googlyPhysics(G, s, dt) {
  const sp = s.speed || 0, acc = dt > 0 ? Math.max(-30, Math.min(30, (sp - G.sp) / dt)) : 0; G.sp = sp;
  const n = Math.ceil(dt / .01), h = dt / n;
  for (let i = 0; i < n; i++) {
    G.vy += (-5 + (G.ty - G.y) * 12 + (s.vF + s.vR) * 7 + (s.air ? 12 : 0)) * h; G.vx += ((G.tx - G.x) * 12 - acc * .5 + (s.roll || 0) * 30) * h;   // lighter pull down, plus a pull toward where he's looking
    G.vx *= 1 - 1.5 * h; G.vy *= 1 - 1.5 * h;
    G.x += G.vx * h; G.y += G.vy * h;
    const r = Math.hypot(G.x, G.y);
    if (r > 1) { const nx = G.x / r, ny = G.y / r, dot = G.vx * nx + G.vy * ny; G.x = nx; G.y = ny; if (dot > 0) { G.vx -= 1.5 * dot * nx; G.vy -= 1.5 * dot * ny; } }   // bounce off the rim
    if (G.y < -.32) { G.y = -.32; if (G.vy < 0) G.vy *= -.5; }   // they rest on the smiling cheeks
  }
  G.pupils.forEach((p, k) => p.g.position.set(p.cx + G.x * G.room * (k ? 1.04 : .96), G.y * G.room, .008));   // the two eyes wobble almost together
  // he looks around: a new spot every couple of seconds
  G.t += dt;
  if (G.t > G.nextLook) { const a = Math.random() * Math.PI * 2, r = Math.random() * .75; G.tx = Math.cos(a) * r; G.ty = Math.sin(a) * r * .8; G.nextLook = G.t + 1.2 + Math.random() * 2.3; }
  // blinks every few seconds; about one in four is a wink with one eye
  if (!G.blink && G.t > G.nextBlink) { const wink = Math.random() < .25; G.blink = { t0: G.t, len: wink ? .55 : .16, eyes: wink ? [Math.random() < .5 ? 0 : 1] : [0, 1] }; }
  G.lids.forEach(l => { l.scale.y = .001; });
  if (G.blink) { const u = (G.t - G.blink.t0) / G.blink.len;
    if (u >= 1) { G.blink = null; G.nextBlink = G.t + 2 + Math.random() * 3.5; }
    else { const close = u < .3 ? u / .3 : u > .7 ? (1 - u) / .3 : 1; G.blink.eyes.forEach(k => { G.lids[k].scale.y = Math.max(.001, close); }); } }
}
// Stinger's loader: the arms sit on hydraulic springs, so bumps and landings bounce them; the bucket swings a little behind;
// speeding up and braking rock them; the backhoe on the back sways too
function loaderPhysics(U, s, dt) {
  const L = U.loader, sp = s.speed || 0, acc = dt > 0 ? Math.max(-40, Math.min(40, (sp - L.sp) / dt)) : 0; L.sp = sp;
  const n = Math.ceil(dt / .01), h = dt / n, B = U.backhoe;
  for (let i = 0; i < n; i++) {
    L.v += (-90 * L.a - 5 * L.v + (s.vF + s.vR) * 4 + acc * .05 + (s.air ? 1.5 : 0)) * h; L.a += L.v * h;
    if (L.a < -.18) { L.a = -.18; L.v = Math.abs(L.v) * .3; } if (L.a > .45) { L.a = .45; L.v = 0; }
    L.bv += (-60 * L.b - 3 * L.bv - L.v * 6 - acc * .08) * h; L.b += L.bv * h;
    if (B) { B.v += (-70 * B.a - 4 * B.v + (s.vF + s.vR) * 2.5 - acc * .04) * h; B.a += B.v * h; }
  }
  L.b = Math.max(-.6, Math.min(.6, L.b));
  L.g.rotation.z = L.a; L.bucket.rotation.z = .2 + L.b - L.a * .6;   // bucket curled back (inward) like a loader carrying it
  if (B) B.g.rotation.z = Math.max(-.25, Math.min(.25, B.a));
}
// Big Tow's hook: a pendulum on its chain. Speeding up swings it back, slowing down swings it forward, bumps and turns jiggle it
function hookPhysics(H, s, dt) {
  const sp = s.speed || 0, acc = dt > 0 ? Math.max(-40, Math.min(40, (sp - H.sp) / dt)) : 0; H.sp = sp;
  const n = Math.ceil(dt / .01), h = dt / n;
  for (let i = 0; i < n; i++) {
    H.v += (-30 * Math.sin(H.a) - 1.6 * H.v - acc * .9 + (s.vF - s.vR) * 3) * h; H.a += H.v * h;
    H.bv += (-30 * Math.sin(H.b) - 1.6 * H.bv - (s.roll || 0) * 40) * h; H.b += H.bv * h;
  }
  H.a = Math.max(-1.1, Math.min(1.1, H.a)); H.b = Math.max(-.9, Math.min(.9, H.b));
  H.g.rotation.z = -H.a; H.g.rotation.x = H.b;
}
// Five Alarm's ladder: a long springy arm. Landings and bumps bounce the tip up and down, turns sway it side to side, then it settles back on its rest
function ladderPhysics(L, s, dt) {
  const n = Math.ceil(dt / .01), h = dt / n;
  for (let i = 0; i < n; i++) {
    L.v += (-140 * L.a - 5 * L.v + (s.vF + s.vR) * 5 + (s.air ? -1.2 : 0)) * h;   // the body dropping flips the tip up; in the air it floats a little
    L.a += L.v * h;
    if (L.a < -.04) { L.a = -.04; L.v = Math.abs(L.v) * .35; }   // it hits the rest over the cab and bounces off
    if (L.a > .3) { L.a = .3; L.v = 0; }
    L.bv += (-110 * L.b - 4 * L.bv - (s.roll || 0) * 60) * h; L.b += L.bv * h;   // side to side sway from body roll
  }
  L.g.rotation.z = L.base + L.a; L.g.rotation.x = L.b * .5;
}
// Rainbow's and Dragon Roar's wings: springy feathers. Bumps and landings bounce them, turns lean them, speed sweeps them back, and in the air they flap
function wingPhysics(truck, s, dt) {
  const t = performance.now() / 1000, n = Math.ceil(dt / .01), h = dt / n, sp = Math.min(30, s.speed || 0);
  truck.userData.wings.forEach(w => {
    const tgt = s.air ? .75 + Math.sin(t * 11) * .55 : .55 + w.sd * (s.roll || 0) * 1.5;   // flap in the air; lean with the body roll on the ground
    for (let i = 0; i < n; i++) {
      w.v += (-90 * (w.a - tgt) - 6 * w.v + (s.vF + s.vR) * 6) * h;   // the body dropping flings the wings up
      w.a = Math.max(-.2, Math.min(1.5, w.a + w.v * h));
    }
    w.g.rotation.x = w.sd * w.a;
    w.g.rotation.y = -w.sd * Math.min(.35, sp * .012);   // folded back toward the body at speed
  });
}
// realistic four-wheel steering, worked out from how the truck is actually moving and turning:
// each axle's wheels point the way that axle is travelling, so in a turn the fronts steer in and the rears steer the other way,
// and when the truck slides sideways (lane change) all four point the same way (crab walk).
const HALF_WB = 1.2, STEER_MAX = .55;
function steer4(truck, s, dt) {
  const x = truck.position.x, z = truck.position.z, yaw = truck.rotation.y;
  let tf = 0, tr = 0;
  if (s.px !== undefined && dt > 0) {
    const vx = (x - s.px) / dt, vz = (z - s.pz) / dt;
    let dy = yaw - s.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const w = dy / dt, sp = Math.hypot(vx, vz);
    if (sp > .8 && sp < 80) {
      const fx = Math.cos(yaw), fz = -Math.sin(yaw);                  // truck's nose direction
      let vf = vx * fx + vz * fz; const vl = vx * Math.sin(yaw) + vz * Math.cos(yaw);   // forward and sideways speed
      const back = vf < 0 ? -1 : 1; vf = Math.abs(vf); s.speed = sp;
      tf = back * Math.atan2(w * HALF_WB - vl, vf); tr = back * Math.atan2(-w * HALF_WB - vl, vf);
      tf = Math.max(-STEER_MAX, Math.min(STEER_MAX, tf)); tr = Math.max(-STEER_MAX, Math.min(STEER_MAX, tr));
      // body roll: sideways pull (turning + sliding) leans the tall body out of the turn
      s.vlS = (s.vlS ?? vl) + (vl - (s.vlS ?? vl)) * Math.min(1, dt * 10);
      const az = (s.vlS - (s.vlP ?? s.vlS)) / dt - w * vf * back;
      s.vlP = s.vlS; s.rollT = Math.max(-.22, Math.min(.22, -az * .012));
    } else s.rollT = 0;
  } else s.rollT = 0;
  {   // roll springs toward the target with a little overshoot, like a top-heavy truck
    const n = Math.ceil(dt / .01), h = dt / n;
    for (let i = 0; i < n; i++) { s.rollV = (s.rollV || 0) + ((-70 * ((s.roll || 0) - s.rollT)) - 7 * (s.rollV || 0)) * h; s.roll = (s.roll || 0) + s.rollV * h; }
    s.roll = Math.max(-.3, Math.min(.3, s.roll));
  }
  s.px = x; s.pz = z; s.yaw = yaw;
  const k = Math.min(1, dt * 7);
  s.sf = (s.sf || 0) + (tf - (s.sf || 0)) * k; s.sr = (s.sr || 0) + (tr - (s.sr || 0)) * k;
  truck.userData.wheels.forEach(wh => { wh.rotation.y = wh.position.x > 0 ? s.sf : s.sr; });
}

/* ---------- engine rumble: little bumps while idling, bigger ones while driving ---------- */
export function bump(t, moving) {
  if (moving) return { y: Math.abs(Math.sin(t * 11)) * .06 + Math.abs(Math.sin(t * 6.7 + 1)) * .05, rx: Math.sin(t * 5.3) * .028, rz: Math.sin(t * 7.9) * .022 };
  return { y: Math.abs(Math.sin(t * 18)) * .02, rx: Math.sin(t * 9) * .006, rz: Math.sin(t * 13) * .003 };
}

/* ---------- exhaust smoke from the stacks ---------- */
let smokeTexture = null;
function smokeTex() {
  if (smokeTexture) return smokeTexture;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  smokeTexture = new THREE.CanvasTexture(cv); return smokeTexture;
}
const SPARK_COLORS = ['#ff5fa8', '#ffd23f', '#5fe08a', '#5fb8ff', '#b47cff', '#ffffff'];
let _sparkTex = null;
function sparkleTex() {   // a four-point twinkle star
  if (_sparkTex) return _sparkTex;
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 14); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, S, S); c.fillStyle = '#fff'; c.beginPath();
  for (let k = 0; k < 8; k++) { const r = k % 2 ? 5 : 31, a = k * Math.PI / 4; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
  c.closePath(); c.fill();
  _sparkTex = new THREE.CanvasTexture(cv); _sparkTex.colorSpace = THREE.SRGBColorSpace; return _sparkTex;
}
export class Exhaust {
  constructor(scene) { this.scene = scene; this.pool = []; this.live = []; this.acc = 0; this.v = new THREE.Vector3(); }
  // rate = puffs per second from each stack
  update(dt, truck, rate) {
    if (truck && truck.parent && truck.userData.stacks) {
      this.acc += dt * rate;
      if (this.acc >= 1) truck.updateMatrixWorld(true);
      while (this.acc >= 1) { this.acc -= 1; truck.userData.stacks.forEach(s => this.spawn(s.getWorldPosition(this.v), rate, truck.userData.sparkle, truck.userData.sparkColors));
        if (truck.userData.trail && rate > 7) this.spawnTrail(truck); }   // trail only while driving
    }
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i]; p.age += dt;
      const f = p.age / p.life;
      if (f >= 1) { p.s.visible = false; (p.spark ? p.home : this.pool).push(p); this.live.splice(i, 1); continue; }
 if (!p.flat) { p.s.position.addScaledVector(p.vel, dt); p.vel.y += dt * .25; p.vel.multiplyScalar(1 - dt * .6); }
      const sc = p.flat ? p.size * (1 + f * .4) : p.spark ? p.size * (1 - f * .5) * (.75 + .25 * Math.sin(p.age * 22 + p.ph)) : p.size * (1 + f * 2.2); p.s.scale.set(sc, sc, sc);   // sparkles twinkle and shrink
      p.s.material.opacity = p.alpha * (1 - f);
    }
  }
  clear() {   // wipe every puff/sparkle still in the air (otherwise they freeze in place once nothing updates them)
    this.live.forEach(p => { p.s.visible = false; (p.spark ? p.home : this.pool).push(p); }); this.live.length = 0; this.acc = 0;
  }
  spawn(pos, rate, spark, cols) {
    if (spark) return this.spawnSpark(pos, cols);
    const p = this.pool.pop() || (() => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color: '#6b6b6b', transparent: true, depthWrite: false }));
      this.scene.add(s); return { s, vel: new THREE.Vector3() };
    })();
    const heavy = rate > 12;
    p.s.visible = true; p.s.position.copy(pos);
    p.vel.set((Math.random() - .5) * .3 - (heavy ? .5 : .1), 1.1 + Math.random() * .5, (Math.random() - .5) * .3);
    p.age = 0; p.life = 1 + Math.random() * .6; p.size = heavy ? .38 : .26; p.alpha = heavy ? .6 : .38;
    p.s.material.color.set(heavy ? '#4a4a4a' : '#7a7a7a');
    p.spark = false; this.live.push(p);
  }
  spawnTrail(truck) {   // a soft glowing purple patch on the ground behind each back wheel, fading away
    this.trails = this.trails || [];
    [-.75, .75].forEach(z => {
      const p = this.trails.pop() || (() => {
        const s = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), new THREE.MeshBasicMaterial({ map: sparkleTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        s.rotation.x = -Math.PI / 2; this.scene.add(s); return { s, vel: new THREE.Vector3(), spark: true, flat: true, home: this.trails };
      })();
      p.s.visible = true; p.s.position.copy(truck.localToWorld(this.v.set(-1.5, .06, z)));
      p.s.material.color.set(truck.userData.trail);
      p.age = 0; p.life = 1.6; p.size = 1 + Math.random() * .3; p.alpha = .85;
      this.live.push(p);
    });
  }
  spawnSpark(pos, cols) {   // a few colored star sparkles instead of one puff of smoke
    this.sparks = this.sparks || [];
    for (let k = 0; k < 3; k++) {
      const p = this.sparks.pop() || (() => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkleTex(), transparent: true, depthWrite: false }));
        this.scene.add(s); return { s, vel: new THREE.Vector3(), spark: true, home: this.sparks };
      })();
      p.s.visible = true; p.s.position.copy(pos);
      p.vel.set((Math.random() - .5) * 1.2 - .3, 1 + Math.random() * 1.2, (Math.random() - .5) * 1.2);
      p.age = 0; p.life = .9 + Math.random() * .7; p.size = .22 + Math.random() * .14; p.alpha = 1; p.ph = Math.random() * 6.3;
      p.s.material.map = cols && cols.bubble ? bubbleTex() : cols && cols.note ? noteTex() : sparkleTex();
      const pal = cols || SPARK_COLORS; p.s.material.color.set(pal[Math.floor(Math.random() * pal.length)]);
      this.live.push(p);
    }
  }
}

/* ---------- outdoor arena: dirt floor, painted wall, stands full of cheering fans ---------- */
// Made-up sponsors for the arena wall, each on its own sharp sign.
const SPONSORS = [
  { name: 'RUMBLE OIL',  tag: 'MOTOR OIL FOR MONSTERS', bg: '#111111', fg: '#ffd60a', icon: 'drop' },
  { name: 'ROCKET GAS',  tag: "FILL 'ER UP!",           bg: '#d62828', fg: '#ffffff', icon: 'pump' },
  { name: 'MEGAMUD',     tag: 'MONSTER TRUCK OIL',      bg: '#ff8c1a', fg: '#2b1700', icon: 'tire' },
  { name: 'BLAZE FUEL',  tag: 'RACE FUEL',              bg: '#1565c0', fg: '#ffffff', icon: 'flame' },
  { name: 'GATOR GRIP',  tag: 'TIRES',                  bg: '#1d7a2e', fg: '#ffffff', icon: 'tire' },
  { name: 'WHISTLER',    tag: '★ RACING TEAM ★',        bg: '#7b2cbf', fg: '#ffffff', icon: 'star' }
];
function drawIcon(c, kind, x, y, s, color) {
  c.save(); c.translate(x, y); c.fillStyle = color; c.strokeStyle = color; c.lineWidth = s * .12;
  if (kind === 'drop') { c.beginPath(); c.moveTo(0, -s * .55); c.bezierCurveTo(s * .45, -s * .05, s * .42, s * .5, 0, s * .5); c.bezierCurveTo(-s * .42, s * .5, -s * .45, -s * .05, 0, -s * .55); c.fill(); }
  else if (kind === 'pump') { c.fillRect(-s * .38, -s * .5, s * .5, s); c.clearRect(-s * .3, -s * .4, s * .34, s * .26); c.beginPath(); c.moveTo(s * .12, -s * .2); c.lineTo(s * .38, -s * .05); c.lineTo(s * .38, s * .3); c.stroke(); }
  else if (kind === 'tire') { c.beginPath(); c.arc(0, 0, s * .45, 0, 7); c.lineWidth = s * .2; c.stroke(); c.beginPath(); c.arc(0, 0, s * .12, 0, 7); c.fill(); }
  else if (kind === 'flame') { c.beginPath(); c.moveTo(0, -s * .55); c.quadraticCurveTo(s * .5, -s * .05, s * .3, s * .3); c.quadraticCurveTo(s * .15, s * .55, 0, s * .5); c.quadraticCurveTo(-s * .35, s * .45, -s * .32, s * .15); c.quadraticCurveTo(-s * .3, -s * .1, -s * .05, -s * .2); c.quadraticCurveTo(s * .05, -s * .35, 0, -s * .55); c.fill(); }
  else { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? s * .22 : s * .5, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
  c.restore();
}
/* ---------- dirt: a tiling texture with clods, pebbles, ruts and dark/light patches ----------
   dirtDetail(rx, ry): its own copy repeated rx × ry times; use it as map (tinted by the material color) and bumpMap */
let dirtCanvas = null;
function makeDirtCanvas() {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d');
  const wrap = (x, y, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(x + dx, y + dy); };   // draw across the edges so it tiles
  c.fillStyle = 'rgb(222,214,204)'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) {           // big damp / dry patches
    const x = Math.random() * S, y = Math.random() * S, r = 40 + Math.random() * 110, dark = Math.random() < .6;
    wrap(x, y, (X, Y) => { const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, dark ? 'rgba(90,70,50,.28)' : 'rgba(255,248,235,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); });
  }
  for (let i = 0; i < 420; i++) {          // clods: dark underside, lighter top
    const x = Math.random() * S, y = Math.random() * S, rx = 2 + Math.random() * 7, ry = rx * (.5 + Math.random() * .5), a = Math.random() * 3;
    wrap(x, y, (X, Y) => {
      c.fillStyle = 'rgba(70,52,38,.55)'; c.beginPath(); c.ellipse(X + 1.5, Y + 1.5, rx, ry, a, 0, 7); c.fill();
      c.fillStyle = 'rgba(190,176,160,.9)'; c.beginPath(); c.ellipse(X, Y, rx * .85, ry * .8, a, 0, 7); c.fill();
    });
  }
  for (let i = 0; i < 900; i++) {          // pebbles and grit
    const x = Math.random() * S, y = Math.random() * S, r = .6 + Math.random() * 1.8, l = Math.random() < .5;
    wrap(x, y, (X, Y) => { c.fillStyle = l ? 'rgba(255,250,240,.8)' : 'rgba(60,45,32,.7)'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); });
  }
  const img = c.getImageData(0, 0, S, S), d = img.data;   // fine speckle
  for (let k = 0; k < d.length; k += 4) { const n = (Math.random() - .5) * 34; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
  c.putImageData(img, 0, 0);
  return cv;
}
export function dirtDetail(rx = 1, ry = rx) {
  if (!dirtCanvas) dirtCanvas = makeDirtCanvas();
  const t = new THREE.CanvasTexture(dirtCanvas); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
}
export const dirtMaterial = (color, rx, ry = rx) => { const t = dirtDetail(rx, ry); return new THREE.MeshStandardMaterial({ color, map: t, bumpMap: t, bumpScale: 1.6, roughness: 1 }); };

function sponsorTex(sp) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
  const c = cv.getContext('2d');
  c.fillStyle = sp.bg; c.fillRect(0, 0, 1024, 256);
  c.strokeStyle = sp.fg; c.lineWidth = 10; c.strokeRect(14, 14, 996, 228);
  drawIcon(c, sp.icon, 130, 128, 150, sp.fg);
  c.fillStyle = sp.fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 104px Arial Black, Arial, sans-serif'; c.fillText(sp.name, 600, 108, 740);
  c.font = '800 44px Arial, sans-serif'; c.fillText(sp.tag, 600, 196, 740);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function buildArena(R = 40, E = 0) {   // E: how far each round end is moved out, for a longer stadium (straight sides 2 × E long in between; 0 = round)
  const sx = x => x + (Math.abs(x) < 1e-6 ? 0 : Math.sign(x) * E);   // moves a spot out with its end of the stadium
  const around = (rad, k) => {   // a spot k (0 to 1) of the way around, rad from the middle line; a: the way it faces out, va: its direction from the middle
    const arc = Math.PI * rad, tot = 2 * arc + 4 * E; let u = k * tot, a, x;
    if (u < arc / 2) { a = u / rad; x = E + Math.cos(a) * rad; }
    else if ((u -= arc / 2) < 2 * E) { a = Math.PI / 2; x = E - u; }
    else if ((u -= 2 * E) < arc) { a = Math.PI / 2 + u / rad; x = -E + Math.cos(a) * rad; }
    else if ((u -= arc) < 2 * E) { a = Math.PI * 1.5; x = -E + u; }
    else { u -= 2 * E; a = Math.PI * 1.5 + u / rad; x = E + Math.cos(a) * rad; }
    const z = Math.sin(a) * rad; return { x, z, a, va: Math.atan2(z, x) };
  };
  const stretch = geo => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, sx(p.getX(i))); return geo; };
  const g = new THREE.Group();
  const floor = new THREE.Mesh(stretch(new THREE.CircleGeometry(R + 1, 96)), dirtMaterial('#a06a36', 22));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.01; floor.receiveShadow = true; g.add(floor);
  const TUN = .13;   // the trucks' tunnel is at the west end (angle pi); the wall, signs, stands and fans leave a gap for it
  const wall = new THREE.Mesh(stretch(new THREE.CylinderGeometry(R - .03, R - .03, 1.6, 128, 1, true, Math.PI * 1.5 + TUN, Math.PI * 2 - TUN * 2)), new THREE.MeshStandardMaterial({ color: '#1f2a44', side: THREE.BackSide, roughness: .8 }));
  wall.position.y = .8; g.add(wall);
  // sponsor signs around the wall, facing the middle
  const signMats = SPONSORS.map(sp => new THREE.MeshStandardMaterial({ map: sponsorTex(sp), roughness: .6 }));
  const signGeo = new THREE.PlaneGeometry(5.2, 1.3), nSigns = Math.floor(Math.PI * 2 * R / 6.4);
  for (let i = 0; i < nSigns; i++) {
    const { x, z, a } = around(R - .2, i / nSigns); if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < TUN + .07) continue;
    const sign = new THREE.Mesh(signGeo, signMats[i % signMats.length]);
    sign.position.set(x, .8, z); sign.lookAt(x - Math.cos(a), .8, z - Math.sin(a)); g.add(sign);   // flat sign on a curved wall: far enough in front that its ends aren't cut off
  }
  // stepped stands all the way around
  const ROWS = 7, STEP = 1.6, RISE = 1.0, BASE = 1.6;
  const prof = [new THREE.Vector2(R, 0), new THREE.Vector2(R, BASE)];
  for (let r = 0; r < ROWS; r++) {
    prof.push(new THREE.Vector2(R + .3 + r * STEP, BASE + r * RISE));
    prof.push(new THREE.Vector2(R + .3 + r * STEP, BASE + (r + 1) * RISE));
  }
  const outer = R + .3 + ROWS * STEP;
  prof.push(new THREE.Vector2(outer, BASE + ROWS * RISE + 1.4), new THREE.Vector2(outer + .4, BASE + ROWS * RISE + 1.4), new THREE.Vector2(outer + .4, 0));
  // stands in 32 pie slices, so just the slices between the camera and the track can be hidden
  const standMat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .9, side: THREE.DoubleSide }), SLICES = 32, slices = [];
  const TREAD = new THREE.Color('#b4bcc5'), RISER = new THREE.Color('#5f6873');
  const splitProf = pr => { const out = [], kind = []; for (let k = 0; k < pr.length - 1; k++) { out.push(pr[k].clone(), pr[k + 1].clone()); const flat = Math.abs(pr[k].y - pr[k + 1].y) < 1e-3; kind.push(flat ? TREAD : RISER, flat ? TREAD : RISER); } return { out, kind }; };   // each step face gets its own color: flat rows light, upright faces dark
  const TH = 5.6, TD = 12, TPHI = Math.PI * 1.5, TW = Math.asin(4.5 / R);   // tunnel: roof height, depth, center (lathe angle), half-width (angle)
  const profOver = prof.map(v => new THREE.Vector2(v.x, Math.max(v.y, TH)));      // the stands' shape, cut off at the tunnel roof
  const addSlice = (p0, pl, pr) => { if (pl <= 1e-4) return; const sp = splitProf(pr), geo = new THREE.LatheGeometry(sp.out, 4, p0, pl), n = geo.attributes.position.count, cols = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) sp.kind[v % sp.out.length].toArray(cols, v * 3); geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const sl = new THREE.Mesh(geo, standMat);
    const mid = p0 + pl / 2; sl.position.x = Math.sign(Math.sin(mid)) * E;
    sl.userData.a = Math.atan2(Math.cos(mid) * R, Math.sin(mid) * R + sl.position.x); g.add(sl); slices.push(sl); };   // lathe puts x = sin, z = cos
  for (let k = 0; k < SLICES; k++) {
    const p0 = k / SLICES * Math.PI * 2, p1 = p0 + Math.PI * 2 / SLICES, t0 = TPHI - TW, t1 = TPHI + TW;
    if (p1 <= t0 || p0 >= t1) { addSlice(p0, p1 - p0, prof); continue; }
    addSlice(p0, Math.max(0, t0 - p0), prof);                                   // full stands up to the tunnel's edge
    const a0 = Math.max(p0, t0), a1 = Math.min(p1, t1); addSlice(a0, a1 - a0, profOver);   // stands bridging over the tunnel
    addSlice(t1, Math.max(0, p1 - t1), prof);                                   // full stands again past the other edge
  }
  if (E) [1, -1].forEach(sd => {   // the straight stands down both long sides, in pieces that can be hidden like the slices
    const n = Math.max(2, Math.round(E * 2 / 5)), sp = splitProf(prof), np = sp.out.length;
    for (let k = 0; k < n; k++) {
      const x0 = -E + k / n * 2 * E, x1 = x0 + 2 * E / n, pos = [], cols = [], idx = [];
      [x0, x1].forEach(x => sp.out.forEach((v, i) => { pos.push(x, v.y, sd * v.x); cols.push(...sp.kind[i].toArray()); }));
      for (let i = 0; i < np; i += 2) idx.push(i, i + 1, np + i, i + 1, np + i + 1, np + i);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      if (sd > 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
      geo.setIndex(idx); geo.computeVertexNormals();
      const sl = new THREE.Mesh(geo, standMat); sl.userData.a = Math.atan2(sd * R, (x0 + x1) / 2); g.add(sl); slices.push(sl);
    }
  });
  { // the trucks' tunnel at the west end: an opening under the stands with a dark tunnel going back, a lit portal and a sign
    const D = 12, HW = 4.5, H = 5.6, x0 = -R + .05, tg = new THREE.Group(), TPH = Math.PI * 1.5, TWA = Math.asin(HW / R);
    const box = (sx, sy, sz, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; tg.add(o); return o; };
    const dark = new THREE.MeshStandardMaterial({ color: '#17191e', roughness: 1, side: THREE.DoubleSide });
    // side walls run straight back along the tunnel's edges; roof, back wall and floor follow the stands' curve
    [-1, 1].forEach(sd => { const w = new THREE.Mesh(new THREE.PlaneGeometry(D + .6, H), dark); w.position.set(-R - D / 2 + .25, H / 2, sd * HW); tg.add(w); });
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(D + .6, HW * 2), dark); roof.rotation.x = Math.PI / 2; roof.position.set(-R - D / 2 + .25, H - .01, 0); tg.add(roof);
    const backW = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, H), dark); backW.rotation.y = Math.PI / 2; backW.position.set(-R - D, H / 2, 0); tg.add(backW);
    const tFloor = new THREE.Mesh(new THREE.PlaneGeometry(D + .6, HW * 2), new THREE.MeshStandardMaterial({ color: '#3a2b1d', roughness: 1 })); tFloor.rotation.x = -Math.PI / 2; tFloor.position.set(-R - D / 2 + .25, .02, 0); tg.add(tFloor);
    // the stands' cut faces on each side of the opening, so you never see inside them
    const cut = new THREE.Shape([[R, 0], [R + D, 0], [R + D, H], [R, H]].map(([x, y]) => new THREE.Vector2(x, y)));
    [-1, 1].forEach(sd => { const c4 = new THREE.Mesh(new THREE.ShapeGeometry(cut), standMat); const ang = Math.PI + sd * TWA; c4.rotation.y = -ang; c4.position.set(0, 0, 0); tg.add(c4); });
    // portal: hazard-striped frame and a big sign over the opening
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const c2 = cv.getContext('2d'); c2.fillStyle = '#ffd60a'; c2.fillRect(0, 0, 64, 64); c2.fillStyle = '#111'; for (let k = -64; k < 128; k += 32) { c2.beginPath(); c2.moveTo(k, 0); c2.lineTo(k + 16, 0); c2.lineTo(k - 48, 64); c2.lineTo(k - 64, 64); c2.fill(); }
    const stripe = new THREE.CanvasTexture(cv); stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping; stripe.colorSpace = THREE.SRGBColorSpace;
    const sMat = (rx, ry) => { const t2 = stripe.clone(); t2.needsUpdate = true; t2.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t2, roughness: .6 }); };
    [1, -1].forEach(sd => box(.5, H, .5, sMat(1, 8), x0 + .2, H / 2, sd * (HW + .25)));
    box(.5, .6, HW * 2 + 1, sMat(10, 1), x0 + .2, H + .3, 0);
    const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 256; const c3 = sc.getContext('2d');
    c3.fillStyle = '#111'; c3.fillRect(0, 0, 1024, 256); c3.strokeStyle = '#ffd60a'; c3.lineWidth = 14; c3.strokeRect(10, 10, 1004, 236);
    let fs = 130; const fnt = () => `900 ${fs}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; c3.font = fnt();
    while (c3.measureText('MONSTER TRUCKS').width > 900 && fs > 40) { fs -= 4; c3.font = fnt(); }   // shrink to fit inside the frame, so no letters get cut off
    c3.textAlign = 'center'; c3.textBaseline = 'middle'; c3.lineJoin = 'round'; c3.fillStyle = '#ffd60a'; c3.strokeStyle = '#d62828'; c3.lineWidth = 12;
    c3.strokeText('MONSTER TRUCKS', 512, 132); c3.fillText('MONSTER TRUCKS', 512, 132);
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 + 1, (HW * 2 + 1) / 4), new THREE.MeshStandardMaterial({ map: st, roughness: .5, emissive: '#ffffff', emissiveMap: st, emissiveIntensity: .35 }));
    sign.position.set(x0 + .5, H + 1.9, 0); sign.rotation.y = Math.PI / 2; tg.add(sign);
    tg.position.x = -E; g.add(tg); g.userData.tunnel = { x: x0 - E, halfWidth: HW, height: H };
  }
  let hideA = null;   // angle of the camera when it's back in the stands (null: show everybody)
  const near = a => hideA !== null && Math.abs(Math.atan2(Math.sin(a - hideA), Math.cos(a - hideA))) < .8;
  // fans: one body + one head per seat (instanced so it stays fast)
  const seats = [], chairs = [];
  for (let r = 0; r < ROWS; r++) {
    const rad = R + .3 + r * STEP + STEP * .55, n = Math.floor(Math.PI * 2 * rad / .95);
    for (let i = 0; i < n; i++) {
      if (i % 26 < 2) continue;                                // aisles
      const { x, z, a, va } = around(rad, i / n);   // same number of fans however long the stadium is
      if (BASE + (r + 1) * RISE < 6.2 && Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < Math.asin(4.5 / R) + .03) continue;   // no fans in the tunnel opening (rows above it stay full)
      const st = { x, z, y: BASE + (r + 1) * RISE, a, va, r, sec: Math.floor(i / 26), ph: Math.random() * 6.28, sp: 4 + Math.random() * 6, jump: Math.random() < .35 };
      chairs.push(st);
      if (Math.random() < .1) continue;                        // a few empty seats
      seats.push(st);
    }
  }
  // Molly's Wonderland characters cheering in the front rows, one of each (Rainbow drives her own truck, so she isn't in the stands)
  const CHARS = ['molly', 'pippi', ...KAWAII_IDS.filter(id => id !== 'alicorn')], stars = [];
  CHARS.forEach((id, k) => {
    const want = .35 + k / CHARS.length * (Math.PI * 2 - .7) + Math.PI, row = k % 2;   // spread around, skipping the tunnel end
    let best = null, bd = 9;
    seats.forEach(st => { if (st.r !== row || st.star) return; const d = Math.abs(Math.atan2(Math.sin(st.a - want), Math.cos(st.a - want))); if (d < bd) { bd = d; best = st; } });
    if (!best) return;
    best.star = true;
    const f = (id === 'molly' || id === 'pippi' ? makeFigure(id, {}) : makeKawaii(id)).group;
    const bb = new THREE.Box3().setFromObject(f), h = bb.max.y - bb.min.y || 1, sc = 2.2 / h;
    f.scale.setScalar(sc); f.position.y = -bb.min.y * sc;
    const holder = new THREE.Group(); holder.add(f); holder.position.set(best.x, best.y, best.z);
    holder.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -best.a + Math.PI / 2 + Math.PI);   // face the track, like the fans
    holder.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
    g.add(holder); stars.push({ holder, f, a: best.va, ph: Math.random() * 6.28, base: holder.quaternion.clone() });
  });
  g.userData.stars = stars.map(st => st.holder);
  const shirts = ['#d62828', '#1565c0', '#ffd60a', '#1d7a2e', '#ff8c1a', '#7b2cbf', '#ffffff', '#222222', '#e91e63', '#00acc1'];
  const skins = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0522d'];
  const pants = ['#2c3e66', '#3b3b3b', '#5a4632', '#1f2a44', '#6b6b6b'], hairs = ['#1b1b1b', '#4a2f1a', '#8a5a2b', '#d9b26a', '#a33a1f'];
  const N = seats.length, inst = (geo) => new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .8 }), N);
  const legs = inst(new THREE.BoxGeometry(.42, .46, .34)), bodies = inst(new THREE.BoxGeometry(.5, .52, .3)), heads = inst(new THREE.SphereGeometry(.19, 10, 8));
  const eyes = inst(new THREE.BoxGeometry(.2, .05, .02)), mouth = inst(new THREE.BoxGeometry(.09, .03, .02));   // a face on every fan
  const hair = inst(new THREE.SphereGeometry(.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)), armL = inst(new THREE.BoxGeometry(.12, .44, .12)), armR = inst(new THREE.BoxGeometry(.12, .44, .12));
  [hair].forEach(o => o.geometry.translate(0, .02, 0)); [armL, armR].forEach(o => o.geometry.translate(0, -.2, 0));   // arms swing from the shoulder
  const col = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const L = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), base = new THREE.Matrix4(), tmp = new THREE.Matrix4(), rot = new THREE.Matrix4();
  const P_EYES = L(0, 1.22, .18), P_MOUTH = L(0, 1.1, .175), P_LEG = L(0, .23, .05), P_BODY = L(0, .72, 0), P_HEAD = L(0, 1.18, 0), P_HAIR = L(0, 1.2, 0), SH_L = L(-.32, .94, 0), SH_R = L(.32, .94, 0);
  seats.forEach((s, i) => {
    s.q = new THREE.Quaternion().setFromAxisAngle(up, -s.a + Math.PI / 2 + Math.PI);   // face the middle
    s.cheer = Math.random() < .55; s.cap = Math.random() < .3; s.tall = .9 + Math.random() * .2;
    const shirt = shirts[(i * 3 + (i >> 2)) % shirts.length];
    bodies.setColorAt(i, col.set(shirt)); armL.setColorAt(i, col.set(shirt)); armR.setColorAt(i, col.set(shirt));
    legs.setColorAt(i, col.set(pants[(i * 5) % pants.length])); heads.setColorAt(i, col.set(skins[(i * 7) % skins.length]));
    eyes.setColorAt(i, col.set('#1b1b1b')); mouth.setColorAt(i, col.set('#7a2a2a'));
    hair.setColorAt(i, col.set(s.cap ? shirts[(i * 11 + 4) % shirts.length] : hairs[(i * 13) % hairs.length]));
  });
  const parts = [legs, bodies, heads, hair, armL, armR, eyes, mouth];
  g.add(...parts);
  // stadium seats: a plastic seat and seat back behind every spot (fans stand up in front of them to cheer)
  const NC = chairs.length, seatGeo = new THREE.BoxGeometry(.62, .08, .46), backGeo = new THREE.BoxGeometry(.62, .55, .07);
  seatGeo.translate(0, .2, -.12); backGeo.translate(0, .52, -.36);   // the seat is right where the fan is, so sitting fans sit in it
  const chairSeat = new THREE.InstancedMesh(seatGeo, new THREE.MeshStandardMaterial({ roughness: .5 }), NC), chairBack = new THREE.InstancedMesh(backGeo, new THREE.MeshStandardMaterial({ roughness: .5 }), NC);
  const SEAT_COL = ['#1565c0', '#d62828', '#ffd60a'];
  chairs.forEach((c, i) => { c.q = new THREE.Quaternion().setFromAxisAngle(up, -c.a + Math.PI / 2 + Math.PI); const cc = col.set(SEAT_COL[c.sec % SEAT_COL.length]); chairSeat.setColorAt(i, cc); chairBack.setColorAt(i, cc); });
  g.add(chairSeat, chairBack);
  function placeChairs() {
    chairs.forEach((c, i) => {
      if (near(c.va)) { chairSeat.setMatrixAt(i, zero); chairBack.setMatrixAt(i, zero); return; }
      base.compose(pos.set(c.x, c.y, c.z), c.q, one); chairSeat.setMatrixAt(i, base); chairBack.setMatrixAt(i, base);
    });
    chairSeat.instanceMatrix.needsUpdate = chairBack.instanceMatrix.needsUpdate = true;
    stars.forEach(st => { st.holder.visible = !near(st.a); });
  }
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  function place(t) {
    seats.forEach((s, i) => {
      if (near(s.va) || s.star) { parts.forEach(o => o.setMatrixAt(i, zero)); return; }   // in front of the camera: out of the way (or a character is standing there)
      const wave = Math.sin(t * s.sp + s.ph), hop = s.jump ? Math.max(0, wave) * .3 : Math.abs(Math.sin(t * s.sp * .5 + s.ph)) * .05;
      const sit = s.cheer ? 0 : -.3;   // fans who aren't cheering sit down in their seats (legs hidden in the row)
      base.compose(pos.set(s.x, s.y + hop + sit, s.z), s.q, one); base.scale(pos.set(1, s.tall, 1));
      legs.setMatrixAt(i, tmp.multiplyMatrices(base, P_LEG)); bodies.setMatrixAt(i, tmp.multiplyMatrices(base, P_BODY));
      heads.setMatrixAt(i, tmp.multiplyMatrices(base, P_HEAD)); hair.setMatrixAt(i, tmp.multiplyMatrices(base, P_HAIR));
      eyes.setMatrixAt(i, tmp.multiplyMatrices(base, P_EYES)); mouth.setMatrixAt(i, tmp.multiplyMatrices(base, P_MOUTH));
      const lift = s.cheer ? 2.6 + wave * .35 : .15 + Math.max(0, wave) * .2;   // cheering fans throw their arms up and wave them
      armL.setMatrixAt(i, tmp.multiplyMatrices(base, SH_L).multiply(rot.makeRotationZ(-lift)));
      armR.setMatrixAt(i, tmp.multiplyMatrices(base, SH_R).multiply(rot.makeRotationZ(lift)));
    });
    parts.forEach(o => { o.instanceMatrix.needsUpdate = true; });
  }
  place(0); placeChairs();
  // the characters cheer: hop, wiggle side to side, and every so often a happy spin
  const yAx = new THREE.Vector3(0, 1, 0), wq = new THREE.Quaternion();
  function cheerStars(t) {
    stars.forEach(st => {
      const k = t * 5 + st.ph, cyc = (t * .25 + st.ph) % 4;
      if (st.y0 === undefined) st.y0 = st.holder.position.y;
      st.holder.position.y = st.y0 + Math.max(0, Math.sin(k)) * .45;
      const spin = cyc < .5 ? cyc / .5 * Math.PI * 2 : 0;
      st.holder.quaternion.copy(st.base).multiply(wq.setFromAxisAngle(yAx, Math.sin(k * .5) * .35 + spin));
      st.f.rotation.z = Math.sin(k) * .12;
    });
  }
  // light towers
  const pole = std('#777', { metalness: .6 }), lamp = std('#fffbe0', { emissive: '#fff3b0', emissiveIntensity: .8 });
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + .3, rr = outer + 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, 24, 8), pole); p.position.set(sx(Math.cos(a) * rr), 12, Math.sin(a) * rr); g.add(p);
    const l = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .5), lamp); l.position.set(sx(Math.cos(a) * rr), 24.5, Math.sin(a) * rr); l.lookAt(0, 0, 0); g.add(l);
  }
  let last = 0;
  g.userData.update = (t, cam) => {
    if (t - last > 1 / 30) { last = t; place(t); cheerStars(t); }   // cheer at 30 fps to save battery
    if (cam) {   // camera swung into the stands: hide only the part of the crowd between the camera and the track
      const was = hideA; hideA = Math.hypot(Math.max(0, Math.abs(cam.position.x) - E), cam.position.z) < R - 1 ? null : Math.atan2(cam.position.z, cam.position.x);
      slices.forEach(sl => { sl.visible = !near(sl.userData.a); });
      if ((was === null) !== (hideA === null) || (hideA !== null && Math.abs(hideA - was) > .02)) { place(t); placeChairs(); }
    }
  };
  return g;
}
