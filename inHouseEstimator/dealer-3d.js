/* Dealer Control in 3D (the 3D button): the same table, live, as a 3D picture. The screen is a window, like T-Bone's Page
   in the kids games: the front camera follows the dealer's eyes and the table shifts like it's really there. The camera
   picture never leaves the device and nothing is saved. No camera (or they say no): it sways on its own, and a finger looks around.
   Tap a seat for the same seat menu. dealer-table.html hands over what to show (o.data()); nothing is stored here.
   Units: 100 table points = 1. x right, y up, z toward the dealer. Three.js is the copy in kids/vendor (works offline). */
import * as THREE from "../kids/vendor/three.module.min.js";
import { evenAng, rrPt } from "./pt-tables.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), FLOOR_Y = -1.35;
/* Which dealers sit: every game but blackjack. BJ4 is the seated blackjack table. */
const sits = t => t.shape === "oval" || !/black\s*jack/i.test(t.game || "") || /^bj\s*-?4$/i.test(String(t.label || "").trim());
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h = Math.imul(h ^ h >>> 15, 0x45d9f3b); h = Math.imul(h ^ h >>> 13, 0x45d9f3b); return (h ^ h >>> 16) >>> 0; };
const SKIN = ["#f1c9a5", "#d9a066", "#a86b3c", "#7a4a2a", "#e8b48c"], HAIR = ["#1b1512", "#3d2817", "#6b4423", "#b9b4ae", "#c79a4b"],
  SHIRT = ["#1d4e9e", "#8f1d2c", "#1f6f4a", "#3a3f4b", "#b3541e", "#0f766e", "#6d597a", "#c2a14a"];
/* Dollars into chips, the fewest it takes: 35 = one green, two reds. chips = [[dollars, color]] small to big. Gives [[which chip, how many]], big first. */
export function chipsFor(amt, chips) { let left = Math.round(amt); const out = []; for (let i = chips.length - 1; i >= 0; i--) { const n = Math.floor(left / chips[i][0]); if (n) { out.push([i, n]); left -= n * chips[i][0]; } } return out; }

/* The room around this table, from the Floor Plan (floor.html): every other table and the walls, moved and turned so this
   table is at the middle with its dealer toward us. The plan has dealers at the top, this picture has them at the bottom,
   so everything turns half way around. In: { T, tables: { n: { shape, seats, label, game, room } }, plan: { n: { x, y, rot, scale } },
   building, walls, open: n => true/false, who: (n, seat) => id or "", dealer: n => id or "" }. */
const SPOT = { 1: { x: 40, y: 30 }, 2: { x: 350, y: 30 }, 3: { x: 660, y: 30 }, 4: { x: 40, y: 300 }, 5: { x: 350, y: 300 } };   // same starting spots as the Floor Plan
const spotOf = (plan, n) => (plan || {})[n] || SPOT[n] || { x: 40 + ((+n - 1) % 3) * 310, y: 30 + Math.floor((+n - 1) / 3) * 270 };
export function layRoom({ T, tables, plan, building, walls, open, who, dealer }) {
  const me = tables[T]; if (!me) return null;
  const mine = spotOf(plan, T), rad = d => (+d || 0) * Math.PI / 180, r0 = rad(mine.rot), K = 1.7 / 73 / (+mine.scale || 1);   // the table's felt is 73 on the plan, 1.7 here
  const mid = (q, shape) => { const a = rad(q.rot), v = (shape === "oval" ? -31 : -40.65) * (+q.scale || 1); return [q.x + 100 - Math.sin(a) * v, q.y + 91 + Math.cos(a) * v]; };
  const c0 = mid(mine, me.shape), cs = Math.cos(r0), sn = Math.sin(r0), to = (x, y) => { const a = x - c0[0], b = y - c0[1]; return [-(a * cs + b * sn) * K, -(b * cs - a * sn) * K]; };
  const room = t => t.room || "main", R = n => Math.round(n * 1000) / 1000, out = [], lines = [];
  for (const [n, t] of Object.entries(tables)) { if (+n === +T || room(t) !== room(me)) continue;
    const q = spotOf(plan, n), [x, z] = to(...mid(q, t.shape)); if (z > 2.5 || Math.hypot(x, z) > 15) continue;   // behind the dealer, or too far to see
    const op = open(n); out.push({ n: +n, x: R(x), z: R(z), turn: R(r0 - rad(q.rot)), shape: t.shape === "oval" ? "oval" : "half", label: t.label || "Table " + n, game: t.game, open: op, dealer: op ? dealer(n) : "", seats: t.seats.map(k => who(n, k) || "") }); }
  out.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); out.length = Math.min(out.length, 12);
  const line = (x1, y1, x2, y2) => { let a = to(x1, y1), b = to(x2, y2); if (a[1] > b[1]) [a, b] = [b, a]; if (a[1] > -.2) return;   // only walls past the table; the part beside or behind us is cut off
    if (b[1] > -.2) { const f = (-.2 - a[1]) / (b[1] - a[1]); b = [a[0] + (b[0] - a[0]) * f, -.2]; } lines.push([...a, ...b].map(R)); };
  const B = building; if (B && Array.isArray(B.pts) && B.pts.length >= 3) { const mx = Math.min(...B.pts.map(q => q[0])), my = Math.min(...B.pts.map(q => q[1])), P = q => [(q[0] - mx) * 16 + 20, (q[1] - my) * 16 + 20];
    B.pts.forEach((q, i) => line(...P(q), ...P(B.pts[(i + 1) % B.pts.length]))); (B.walls || []).forEach(w => w && w.a && w.b && line(...P(w.a), ...P(w.b))); }
  (walls || []).forEach(w => line(w.x1, w.y1, w.x2, w.y2));
  return { tables: out, walls: lines };
}

export async function start3d(o) {
  const CHIPS = o.chips, CHIP = CHIPS.map(c => c[1]);
  const el = o.el, img = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
  const cvTex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const [carpetI, feltI, leatherI, logoI] = await Promise.all([o.carpet, "../images/edh-felt.jpg?v=2", "../images/edh-leather.jpg", o.logo].map(img));
  if (o.gone()) return null;

  const ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let pr = Math.min(devicePixelRatio || 1, 2); ren.setPixelRatio(pr);
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
  ren.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none"; el.appendChild(ren.domElement);

  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0d0709"); scene.fog = new THREE.Fog("#0d0709", 8, 20);
  { // soft reflections for the leather and chips
    const s = new THREE.Scene(); s.background = new THREE.Color("#1a1216");
    [[0, 4, 0, 5, 5], [-5, 1, 0, 1, 3], [5, 1, 0, 1, 3]].forEach(([x, y, z, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .1, h), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe3b0").multiplyScalar(3) })); m.position.set(x, y, z); s.add(m); });
    const p = new THREE.PMREMGenerator(ren); scene.environment = p.fromScene(s, .05).texture; scene.environmentIntensity = .55; p.dispose(); }

  /* world: tipped toward the dealer. It opens looking straight down (the regular view) and tips up into 3D. */
  const world = new THREE.Group(), live = new THREE.Group(), deal = new THREE.Group(); scene.add(world); world.add(live, deal);   // deal: the hand being played (cards, bets, chips), apart from the table so neither redraws the other
  world.add(new THREE.HemisphereLight("#fff1dc", "#5a3038", .8));
  const lamp = new THREE.SpotLight("#ffe9c4", 44, 16, .82, .7, 1.4); lamp.position.set(-.7, 5.2, .5); lamp.target.position.set(0, 0, 0);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.0006; lamp.shadow.normalBias = .02; world.add(lamp, lamp.target);

  const std = (color, x = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...x });
  const mesh = (g, m, x = 0, y = 0, z = 0, par = live) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; par.add(q); return q; };

  // carpet
  { const [c, g] = canvas(1024, 1024); g.fillStyle = "#4a0f1c"; g.fillRect(0, 0, 1024, 1024); if (carpetI) g.drawImage(carpetI, 0, 0, 1024, 1024);
    const t = cvTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(44 / o.tile, 44 / o.tile);
    const f = mesh(new THREE.PlaneGeometry(44, 44), std("#ffffff", { map: t, roughness: .95, envMapIntensity: .3 }), 0, FLOOR_Y, 0, world); f.rotation.x = -Math.PI / 2; f.castShadow = false; }

  /* ---- the table and the people (rebuilt only when something changes) ---- */
  let picks = [], tags = [], chars = [], key = "";
  const leatherT = leatherI && (() => { const [c, g] = canvas(512, 128); g.drawImage(leatherI, 0, 0, 512, 128); const t = cvTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2); return t; })();
  const leather = std("#2b2b2e", { roughness: .38, bumpMap: leatherT || null, bumpScale: 1.2 }), goldM = std("#d4a843", { metalness: .9, roughness: .28 }), steel = std("#8d9096", { metalness: .85, roughness: .35 }), dark = std("#0c0a0a", { roughness: .4 });

  function outline(d) {   // { felt: points on the table's edge, rail: points along the padded rail }, in x / z
    const P = [], R = [];
    if (d.shape === "oval") { const cz = -.04, A = 1.12, K = .88, gap = .58, arc = (k, sg, out) => { for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 + i * Math.PI / 28; out.push([sg * (A + Math.cos(a) * k), cz - sg * Math.sin(a) * k]); } };
      arc(K, 1, P); arc(K, -1, P);
      const k = K + .09; R.push([gap + .1, cz + k]); for (let i = 0; i <= 28; i++) { const a = Math.PI / 2 - i * Math.PI / 28; R.push([A + Math.cos(a) * k, cz + Math.sin(a) * k]); }
      for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 - i * Math.PI / 28; R.push([-A + Math.cos(a) * k, cz + Math.sin(a) * k]); } R.push([-gap - .1, cz + k]);
    } else { const cz = .8, r = 1.7, w = .58, dp = .22, nr = (w * w + dp * dp) / (2 * dp), a0 = Math.asin(w / nr);
      for (let i = 0; i <= 20; i++) { const a = -a0 + i * 2 * a0 / 20; P.push([Math.sin(a) * nr, cz - dp + nr - Math.cos(a) * nr]); }
      for (let i = 0; i <= 60; i++) { const a = i * Math.PI / 60; P.push([Math.cos(a) * r, cz - Math.sin(a) * r]); R.push([Math.cos(a) * (r + .09), cz - Math.sin(a) * (r + .09)]); } }
    return { P, R };
  }
  function feltTexture(d) {   // the felt's own picture: cloth, light, trim, logo and game
    const W = 1760, H = 900, k = 400, [c, g] = canvas(W, H), X = x => W / 2 + x * k, Z = z => H / 2 + z * k;
    g.fillStyle = "#12733f"; g.fillRect(0, 0, W, H);
    if (feltI) { g.globalAlpha = .55; for (let y = 0; y < H; y += 210) for (let x = 0; x < W; x += 800) g.drawImage(feltI, x, y, 800, 210); g.globalAlpha = 1; }
    const lg = g.createRadialGradient(X(0), Z(-.2), 60, X(0), Z(0), 900); lg.addColorStop(0, "rgba(60,220,130,.22)"); lg.addColorStop(1, "rgba(0,20,8,.45)"); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.lineJoin = "round"; const ring = (s, col, w) => { g.beginPath(); outline(d).P.forEach(([x, z], i) => { const cz = d.shape === "oval" ? -.04 : .45; g[i ? "lineTo" : "moveTo"](X(x * s), Z(cz + (z - cz) * s)); }); g.closePath(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
    ring(1, "rgba(0,0,0,.5)", 34); ring(.955, "#d4a843", 4);
    if (logoI) { const lw = o.logoW * k * (d.shape === "oval" ? .85 : .75), lh = lw * logoI.height / logoI.width; g.drawImage(logoI, X(0) - lw / 2, Z(d.shape === "oval" ? .02 : -.2) - lh / 2, lw, lh); }
    g.textAlign = "center"; g.fillStyle = "#f0d58a"; g.font = "800 44px system-ui"; const gz = d.shape === "oval" ? .32 : .05;
    g.fillText((d.stakes ? d.stakes + "  " : "") + String(d.game).toUpperCase(), X(0), Z(gz), 760);
    d.seats.forEach(s => { const x = X(s.x), z = Z(s.z); g.beginPath(); g.arc(x, z, 40, 0, 7); g.fillStyle = "rgba(0,0,0,.28)"; g.fill(); g.strokeStyle = s.st === "open" ? "rgba(255,255,255,.35)" : "#d4a843"; g.lineWidth = 4; g.stroke();
      g.fillStyle = s.st === "open" ? "rgba(255,255,255,.6)" : "#f7dc8a"; g.font = "800 46px system-ui"; g.fillText(s.n, x, z + 16); });
    const t = cvTex(c); t.userData = { W: W / k, H: H / k }; return t;
  }
  let backT = null; const cardBack = () => backT || (backT = (() => { const [c, g] = canvas(100, 140); g.fillStyle = "#fff"; g.fillRect(0, 0, 100, 140); g.fillStyle = "#a01828"; g.fillRect(7, 7, 86, 126); g.strokeStyle = "#f0cf7a"; g.lineWidth = 2; for (let i = -140; i < 140; i += 14) { g.beginPath(); g.moveTo(7, i + 7); g.lineTo(93, i + 93); g.moveTo(93, i + 7); g.lineTo(7, i + 93); g.stroke(); } g.strokeStyle = "#fff"; g.lineWidth = 14; g.strokeRect(0, 0, 100, 140); return cvTex(c); })());
  const cardG = new THREE.BoxGeometry(.17, .006, .24), white = std("#f8f6f0"), chipG = new THREE.CylinderGeometry(.055, .055, .02, 18), chipM = CHIP.map(c => std(c, { roughness: .45 }));
  const card = (x, z, yaw, y = .012) => { const m = std("#fff", { map: cardBack(), roughness: .5 }), q = mesh(cardG, [white, white, m, white, white, white], x, y, z); q.rotation.y = yaw; return q; };
  const stack = (x, z, n, c) => { for (let i = 0; i < n; i++) mesh(chipG, chipM[(c + (i % 5 === 4 ? 1 : 0)) % 5], x + ((i * 7) % 3 - 1) * .0025, .012 + i * .021, z); };   // tournament chips
  /* Real chips. One round shape for each color in a stack (not one for every chip, so a cheap tablet keeps up): the side picture is 20 chips
     with their edge spots, cut to how many there are; the top shows the dollars. */
  const CH = .021, chipSet = [], keepM = new Set();
  const chipOf = i => chipSet[i] || (chipSet[i] = (() => { const [v, col] = CHIPS[i], spot = v === 1 ? "#2b6cb0" : "#fff", [sc, g] = canvas(256, 640); g.fillStyle = col; g.fillRect(0, 0, 256, 640);
    for (let r = 0; r < 20; r++) { g.fillStyle = spot; for (let q = 0; q < 6; q++) { const x = (q * 42.67 + r * 61) % 256; g.fillRect(x, r * 32, 17, 32); g.fillRect(x - 256, r * 32, 17, 32); } g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(0, r * 32, 256, 3); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(0, r * 32 + 3, 256, 3); }
    const [fc, f] = canvas(256, 256); f.fillStyle = col; f.fillRect(0, 0, 256, 256); f.translate(128, 128); f.fillStyle = spot; for (let q = 0; q < 6; q++) { f.rotate(Math.PI / 3); f.fillRect(-19, -128, 38, 34); }
    f.fillStyle = "#fbf7ec"; f.beginPath(); f.arc(0, 0, 82, 0, 7); f.fill(); f.strokeStyle = v === 1 ? spot : col; f.lineWidth = 8; f.beginPath(); f.arc(0, 0, 72, 0, 7); f.stroke(); f.fillStyle = "#111"; f.font = "800 " + (v > 99 ? 62 : 76) + "px system-ui"; f.textAlign = "center"; f.textBaseline = "middle"; f.fillText("$" + v, 0, 5);
    const S = std("#fff", { map: cvTex(sc), roughness: .45 }), F = std("#fff", { map: cvTex(fc), roughness: .45 }); [S, F, S.map, F.map].forEach(q => keepM.add(q)); return [S, F, F]; })());
  function pile(x, z, list, yaw = 0, big = 1, par = live) {   // list = [[which chip, how many]], bottom first, all in one pile. big = drawn this much bigger
    let y = .001; for (const [i, n0] of list) { const n = Math.min(n0, 20), h = n * CH * big, G = new THREE.CylinderGeometry(.055 * big, .055 * big, h, 24), uv = G.attributes.uv; for (let q = 0; q < 50; q++) uv.setY(q, uv.getY(q) * n / 20);   // 50 = the side's corners (25 around, top and bottom)
      const m = mesh(G, chipOf(i), x, y + h / 2, z, par); m.rotation.y = yaw; y += h; } }
  /* Real cards, from one shuffled deck a hand: a new hand every minute. */
  const SUIT = ["\u2660", "\u2665", "\u2663", "\u2666"], RANK = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], faces = {};
  const cardFace = n => faces[n] || (faces[n] = (() => { const [c, g] = canvas(125, 175), r = RANK[n % 13], u = SUIT[n / 13 | 0]; g.fillStyle = "#fdfdfb"; g.fillRect(0, 0, 125, 175); g.fillStyle = (n / 13 | 0) % 2 ? "#c81e1e" : "#111"; g.textAlign = "center";
    for (let q = 0; q < 2; q++) { g.font = "800 44px system-ui"; g.fillText(r, r === "10" ? 28 : 24, 44); g.font = "36px system-ui"; g.fillText(u, 24, 78); g.translate(125, 175); g.rotate(Math.PI); } g.font = "76px system-ui"; g.fillText(u, 66, 116); const m = std("#fff", { map: cvTex(c), roughness: .5 }); keepM.add(m); keepM.add(m.map); return m; })());
  const upCard = (n, x, z, yaw, y = .012) => { const q = mesh(cardG, [white, white, cardFace(n), white, white, white], x, y, z); q.rotation.y = yaw; return q; };
  const deckFor = s => { const D = Array.from({ length: 52 }, (_, i) => i); let h = hash(s); for (let i = 51; i > 0; i--) { h = hash(h + "." + i); const j = h % (i + 1); [D[i], D[j]] = [D[j], D[i]]; } return D; };

  /* Clear plastic chip racks, the kind players carry: five rows of twenty chips standing on edge. One color to a rack. */
  const rowT = {}, rowM = c => rowT[c] || (rowT[c] = (() => { const [v, g] = canvas(128, 256); g.fillStyle = c; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 20; i++) { const y = i * 12.8; g.fillStyle = "#fff"; for (let k = 0; k < 6; k++) g.fillRect((k * 21.3 + (i * 37) % 17) % 128, y + 1, 7, 10.5); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, y, 128, 1.6); } return std("#fff", { map: cvTex(v), roughness: .42 }); })());
  function rack(par, y, c, rows = [20, 20, 20, 20, 20]) {
    const clear = std("#e4f4fb", { transparent: true, opacity: .3, roughness: .08, metalness: .1, depthWrite: false }), lip = std("#ffffff", { transparent: true, opacity: .62, roughness: .1, depthWrite: false }), W = .62, L = .34, q = (w, h, l, x, Y, z, m = clear) => { const b = mesh(new THREE.BoxGeometry(w, h, l), m, x, y + Y, z, par); b.castShadow = false; b.renderOrder = 3; };
    rows.forEach((n, i) => { if (!n) return; const l = .3 * n / 20, x = (i - 2) * .118, m = mesh(new THREE.CylinderGeometry(.054, .054, l, 22), [rowM(c), chipM[CHIP.indexOf(c)] || rowM(c), chipM[CHIP.indexOf(c)] || rowM(c)], x, y + .066, -.15 + l / 2, par); m.rotation.x = Math.PI / 2; if (n < 20) { m.material = [std("#fff", { map: rowM(c).map.clone(), roughness: .42 }), m.material[1], m.material[2]]; m.material[0].map.repeat.y = n / 20; m.material[0].map.needsUpdate = true; } });
    q(W, .012, L, 0, .008, 0); for (const s of [-1, 1]) { q(W, .085, .012, 0, .045, s * L / 2); q(W, .008, .016, 0, .09, s * L / 2, lip); q(.012, .085, L, s * W / 2, .045, 0); q(.016, .008, L, s * W / 2, .09, 0, lip); } for (let i = -1.5; i < 2; i++) q(.007, .04, L, i * .118, .026, 0);
  }
  /* Molly's friends from the kids' games (Settings > "Molly's friends at the tables"): some of the seated players are drawn as one
     of them. Which players, and who they turn into, is random and changes every 20 minutes. Only the picture: the name card stays the player's. */
  const CAST = ["molly", "pippi", "zayzay", "izzy", "kitty", "puppy", "panda", "duck", "lamb", "alicorn", "lavender", "star", "sparkle", "shootingstar", "sparklestar", "puffy", "buttons", "rosie", "chompers"];
  let kit = null, kitTry = false, cast = {}, back = {};
  const toonOn = () => !!(o.toons && o.toons() && kit), slot = () => Math.floor(Date.now() / 1200000);
  function loadKit() {   // the characters' 3D figures, fetched the first time they're wanted
    if (kit || kitTry || !o.toons || !o.toons()) return; kitTry = true;
    Promise.all([import("../kids/molly-figures3d.js?v=2"), import("../kids/kawaii-figures3d.js?v=14")]).then(([a, b]) => { kit = { a, b }; key = roomKey = ""; roomAt = 0; if (!o.gone()) update(); }).catch(() => { kitTry = false; });
  }
  function castFor(ids, max, no = []) {   // player id -> character, nobody twice
    const out = {}; if (!toonOn() || !ids.length || max < 1) return out; const t = slot(), who = [...new Set(ids)].sort((x, y) => hash(x + "/" + t) - hash(y + "/" + t)).slice(0, max), all = CAST.filter(c => !no.includes(c)).sort((x, y) => hash(x + "*" + t) - hash(y + "*" + t));
    who.forEach((w, i) => { if (all[i]) out[w] = all[i]; }); return out;
  }
  function toon(par, id, h) {
    const k = kit, f = id === "molly" ? k.a.makeFigure("molly", { dress: "pink", crown: true, bow: true }) : id === "pippi" ? k.a.makeFigure("pippi", { bow: true }) : k.b.makeKawaii(id), g = new THREE.Group(), body = f.group;
    const box = new THREE.Box3().setFromObject(body), tall = Math.max(.1, box.max.y - box.min.y), wide = Math.max(.1, box.max.x - box.min.x), s = Math.min((id === "pippi" ? .7 : .9) / tall, .72 / wide), lean = new THREE.Group(); body.scale.multiplyScalar(s); body.position.y = -box.min.y * s; lean.position.set(0, id === "pippi" ? .08 : -.06, .02); lean.rotation.x = -.3; lean.add(body);   // up on a booster and leaning back a little, so their faces show over the rail
    body.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.add(lean); par.add(g); chars.push({ g, head: body, p: h % 100 / 10, tick: body.userData.tick });
  }
  function person(par, s) {
    const h = hash(s.who || s.name || s.n), pal = cast[s.who] || back[s.who]; if (pal && kit && s.st !== "tpp") { toon(par, pal, h); return; } const g = new THREE.Group(); par.add(g);
    const shirt = std(s.st === "guest" ? "#7e3fbf" : s.st === "tpp" ? "#0f9488" : SHIRT[h % SHIRT.length], { roughness: .85 }), skin = std(SKIN[(h >>> 3) % 5], { roughness: .6 }), hair = std(HAIR[(h >>> 6) % 5], { roughness: .9 });
    const b = mesh(new THREE.CapsuleGeometry(.19, .3, 6, 16), shirt, 0, -.02, 0, g); b.scale.z = .78;
    mesh(new THREE.CylinderGeometry(.06, .07, .12, 12), skin, 0, .36, 0, g); const head = new THREE.Group(); head.position.y = .52; g.add(head);
    mesh(new THREE.SphereGeometry(.145, 22, 18), skin, 0, 0, 0, head).scale.y = 1.1;
    const kind = (h >>> 9) % 5;   // hair, long hair, ball cap, cowboy hat, shades
    if (kind !== 3) { const q = mesh(new THREE.SphereGeometry(.155, 20, 12, 0, 7, 0, 1.45), kind === 2 ? shirt : hair, 0, .02, -.012, head); q.rotation.x = -.25; }
    if (kind === 1) mesh(new THREE.CapsuleGeometry(.1, .16, 4, 12), hair, 0, -.07, -.09, head);
    if (kind === 2) mesh(new THREE.CylinderGeometry(.13, .13, .015, 20, 1, false, -Math.PI / 2, Math.PI), shirt, 0, .06, .11, head);
    if (kind === 3) { const felt = std("#4a3323", { roughness: .9 }); mesh(new THREE.CylinderGeometry(.27, .27, .02, 26), felt, 0, .1, 0, head); mesh(new THREE.CylinderGeometry(.11, .145, .16, 20), felt, 0, .18, 0, head); }
    [-1, 1].forEach(q => mesh(new THREE.SphereGeometry(.018, 8, 8), dark, q * .05, .02, .135, head));
    if (kind === 4) [-1, 1].forEach(q => mesh(new THREE.BoxGeometry(.085, .045, .02), dark, q * .05, .02, .142, head));
    [-1, 1].forEach(q => { const a = mesh(new THREE.CapsuleGeometry(.055, .3, 4, 10), shirt, q * .2, .07, .17, g); a.rotation.set(1.2, 0, -q * .15); mesh(new THREE.SphereGeometry(.058, 12, 10), skin, q * .18, .02, .36, g); });
    chars.push({ g, head, p: h % 100 / 10 });
  }
  /* The dealer, from behind, see-through so the whole table shows through them: green polo, black pants. Each part is drawn
     into the depth first, so it reads as one ghost and not a pile of overlapping pieces. Taps go right through. */
  let arms = [];
  function ghost(d) {
    const shape = d.shape, sit = sits(d);
    const g = new THREE.Group(), polo = "#22a85a", M = (c, a) => std(c, { transparent: true, opacity: a, roughness: .85, emissive: c, emissiveIntensity: .45 }), v = d.play ? .5 : 1, P = M(polo, .5 * v), C = M("#0f5c33", .6 * v), K = M("#e8b48c", .42 * v), H = M("#2b1c12", .45 * v), B = M("#111114", .4);
    g.scale.setScalar(1.12); g.position.set(0, sit ? -.2 : .2, shape === "oval" ? 1.32 : 1.18); g.rotation.y = Math.PI; live.add(g);
    const part = (geo, m, x, y, z, par = g) => { const q = mesh(geo, m, x, y, z, par); q.castShadow = q.receiveShadow = false; q.renderOrder = 6; const d = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); d.renderOrder = 5; q.add(d); return q; };
    part(new THREE.CapsuleGeometry(.2, .32, 6, 18), P, 0, -.03, 0).scale.z = .76;
    part(new THREE.TorusGeometry(.085, .03, 8, 20), C, 0, .315, 0).rotation.x = Math.PI / 2;   // collar
    part(new THREE.CylinderGeometry(.06, .07, .12, 12), K, 0, .37, 0);
    const head = new THREE.Group(); head.position.y = .53; g.add(head);
    part(new THREE.SphereGeometry(.145, 22, 18), K, 0, 0, 0, head).scale.y = 1.1; part(new THREE.SphereGeometry(.155, 20, 14, 0, 7, 0, 1.65), H, 0, .02, -.014, head).rotation.x = -.35;
    arms = []; [-1, 1].forEach(q => { const w = new THREE.Group(); g.add(w); arms.push({ w, q }); const s = part(new THREE.CapsuleGeometry(.07, .11, 4, 12), P, q * .235, .13, .05, w); s.rotation.set(.75, 0, -q * .2);   // short sleeve, then a bare arm to the table
      const a = part(new THREE.CapsuleGeometry(.045, .26, 4, 10), K, q * .22, .02, .22, w); a.rotation.set(1.25, 0, q * .1); part(new THREE.SphereGeometry(.055, 12, 10), K, q * .2, -.03, .39, w);
      if (!sit) part(new THREE.CylinderGeometry(.095, .08, 1.12, 14), B, q * .1, -.88, 0);
      else { part(new THREE.CapsuleGeometry(.085, .26, 4, 12), B, q * .11, -.26, .2).rotation.x = Math.PI / 2; part(new THREE.CylinderGeometry(.07, .06, .6, 12), B, q * .11, -.58, .36); } });
    if (sit) { const S = M("#3a3a40", .55); part(new THREE.CylinderGeometry(.25, .23, .09, 24), S, 0, -.4, 0); part(new THREE.CylinderGeometry(.035, .035, .52, 10), S, 0, -.7, 0); part(new THREE.CylinderGeometry(.2, .22, .03, 20), S, 0, -.97, 0); }   // their stool
    chars.push({ g, head, p: 3 });
  }
  function tag(s) {   // floating name card: number, name, time
    const [c, g] = canvas(384, 150), col = { in: "#e3b64a", break: s.color, guest: "#c084fc", tpp: "#5eead4" }[s.st] || "#e3b64a";
    g.fillStyle = "rgba(10,8,12,.84)"; g.beginPath(); g.roundRect ? g.roundRect(3, 3, 378, 144, 34) : g.rect(3, 3, 378, 144); g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(66, 75, 44, 0, 7); g.fill(); g.fillStyle = "#000"; g.font = "800 56px system-ui"; g.textAlign = "center"; g.fillText(s.n, 66, 95);
    g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "700 46px system-ui"; g.fillText(s.name, 124, s.sub ? 68 : 91, 244); if (s.sub) { g.fillStyle = s.st === "break" ? col : "#e8dcc0"; g.font = "600 36px system-ui"; g.fillText(s.sub, 124, 118, 244); }
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(c), depthTest: false, fog: false, toneMapped: false })); m.scale.set(.66, .258, 1); m.renderOrder = 10; return m;
  }
  function wipe(g) { g.traverse(x => { if (x.geometry && x.geometry !== cardG && x.geometry !== chipG && !x.isSprite) x.geometry.dispose(); [].concat(x.material || []).forEach(m => { if (m.map && !keepM.has(m.map) && ![backT, beamT, poolT, ...Object.values(rowT).map(q => q.map)].includes(m.map)) m.map.dispose(); if (!keepM.has(m) && ![leather, goldM, steel, dark, white, ...chipM, ...Object.values(rowT)].includes(m)) m.dispose(); }); }); g.clear(); }

  /* The base. Poker tables stand on two posts; the table games have the horseshoe base, same proportions as Table 4
     (table-underside-11.html): a curved wall under the half-moon, open on the dealer's side, with a foot step. */
  function base3(shape, par) {
    if (shape === "oval") { [-1, 1].forEach(q => { mesh(new THREE.CylinderGeometry(.16, .24, 1.2, 24), dark, q * .85, FLOOR_Y + .62, .1, par); mesh(new THREE.CylinderGeometry(.42, .46, .06, 28), std("#0c0c0e", { metalness: .5, roughness: .35 }), q * .85, FLOOR_Y + .03, .1, par); }); return; }
    const arc = (r0, r1, y, h, m) => { const c = new THREE.Shape(); c.absarc(0, -.8, r1, 0, Math.PI, false); c.absarc(0, -.8, r0, Math.PI, 0, true); c.closePath();
      mesh(new THREE.ExtrudeGeometry(c, { depth: h, bevelEnabled: false, curveSegments: 48 }), m, 0, y, 0, par).rotation.x = -Math.PI / 2; };
    arc(1.29, 1.36, FLOOR_Y, -FLOOR_Y - .125, std("#101012", { roughness: .4, side: THREE.DoubleSide }));
    arc(1.35, 1.57, FLOOR_Y, .15, std("#0a0a0b", { roughness: .45 })); arc(1.555, 1.58, FLOOR_Y + .13, .025, goldM);
  }

  /* A spotlight over a game: a lamp hanging above it, its beam, and a bright pool on the felt. Drawn, not real lights, so a full room stays quick. */
  const beamT = (() => { const [c, g] = canvas(4, 128), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(255,236,190,.55)"); q.addColorStop(.5, "rgba(255,226,170,.16)"); q.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = q; g.fillRect(0, 0, 4, 128); return cvTex(c); })();
  const poolT = (() => { const [c, g] = canvas(128, 128), q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, "rgba(255,238,196,.42)"); q.addColorStop(.6, "rgba(255,226,170,.18)"); q.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return cvTex(c); })();
  const glow = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false });
  function shine(t, par, soft) {
    const top = 2.7, add = (geo, m, y) => { const q = new THREE.Mesh(geo, m); q.position.set(t.x || 0, y, t.z || 0); q.renderOrder = 3; par.add(q); return q; };
    const b = add(new THREE.CylinderGeometry(.1, 1.75, top, 28, 1, true), glow(beamT), top / 2); b.material.opacity = soft ? .5 : 1;
    if (!soft) add(new THREE.PlaneGeometry(3.6, 3), glow(poolT), .02).rotation.x = -Math.PI / 2;
    add(new THREE.CylinderGeometry(.07, .17, .2, 18), new THREE.MeshBasicMaterial({ color: "#15151a" }), top + .08); add(new THREE.CylinderGeometry(.13, .13, .01, 18), new THREE.MeshBasicMaterial({ color: "#fff3cf", toneMapped: false }), top - .02);
  }
  /* The rest of the room: the real tables where the Floor Plan has them (layRoom above), with whoever is seated, and the
     walls. Melted into a single mesh so it costs the tablet less than one real table; only the name signs are separate. */
  const room = new THREE.Group(); world.add(room); let roomKey = "", roomAt = 0;
  function buildRoom(d) {
    back = castFor(d.tables.flatMap(t => t.seats.filter(w => w && !String(w).startsWith("tpp"))), 5, Object.values(cast).concat("zayzay"));   // a few at the other tables too
    wipe(room); const all = new THREE.Group(), keep = chars, cush = std("#6b1524"), wallM = std("#d8687e"), trim = std("#d4a843");
    d.tables.forEach(t => {
      const oval = t.shape === "oval", g = new THREE.Group(); g.position.set(t.x, 0, t.z); g.rotation.y = t.turn; all.add(g);
      const { P, R } = outline(t), top = new THREE.Shape(P.map(([a, b]) => new THREE.Vector2(a, -b))), tz = oval ? .66 : .42;
      mesh(new THREE.ShapeGeometry(top, 1), std(t.open ? "#14713f" : "#3a3f4b"), 0, 0, 0, g).rotation.x = -Math.PI / 2; mesh(new THREE.ExtrudeGeometry(top, { depth: .12, bevelEnabled: false }), std("#2a1409"), 0, -.125, 0, g).rotation.x = -Math.PI / 2;
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(R.map(([a, b]) => V(a, .03, b))), 60, .1, 8), leather, 0, 0, 0, g); base3(t.shape, g);
      mesh(new THREE.BoxGeometry(1.06, .06, .27), dark, 0, -.024, tz, g); if (t.open) CHIP.forEach((c, i) => mesh(new THREE.BoxGeometry(.16, .05, .2), std(c), (i - 2) * .19, -.008, tz, g));
      t.seats.forEach((w, i) => { const f = (i + 1) / (t.seats.length + 1); let x, z, cx = 0;
        if (oval) { const [a, b] = rrPt(evenAng(f, 96, 50, 50), 96, 50, 50); x = -a * .0245; z = -b * .0265 - .04; cx = Math.max(-1.2, Math.min(1.2, x)); } else { x = -Math.cos(Math.PI * f) * 2.12; z = .8 - Math.sin(Math.PI * f) * 2.12; }
        const q = new THREE.Group(), cz = oval ? -.04 : .8, h = hash(w || i); q.position.set(x, -.28, z); q.rotation.y = Math.atan2((oval ? cx : 0) - x, cz - z); g.add(q);
        mesh(new THREE.CylinderGeometry(.24, .22, .09, 14), cush, 0, -.32, 0, q); mesh(new THREE.CylinderGeometry(.035, .035, .7, 8), goldM, 0, -.7, 0, q); mesh(new THREE.CylinderGeometry(.2, .22, .03, 14), dark, 0, FLOOR_Y + .3, 0, q);
        if (w && w.startsWith("tpp")) { person(q, { who: w, st: "tpp" }); const r = new THREE.Group(); r.position.set(cx + (x - cx) * .66, 0, cz + (z - cz) * .66); r.rotation.y = q.rotation.y; g.add(r); [[CHIP[4], .05], [CHIP[3], .16]].forEach(([c, y]) => mesh(new THREE.BoxGeometry(.58, .1, .32), std(c), 0, y, 0, r)); }
        else if (w) { person(q, { who: w, st: "in" }); let y = 0; const L = (d.bets || {})[w] ? chipsFor(d.bets[w], CHIPS) : oval ? [[1, 3 + h % 8], [2, 1 + h % 4]] : []; for (const [i, n] of L) { mesh(new THREE.CylinderGeometry(.06, .06, n * CH, 10), std(CHIP[i]), cx + (x - cx) * .66, y + n * CH / 2, cz + (z - cz) * .66, g); y += n * CH; } } });   // their average bet, real chips; a poker table just has stacks
      if (t.dealer) { const q = new THREE.Group(); const sit = sits(t); q.position.set(0, sit ? -.28 : 0, oval ? 1.3 : 1.15); q.rotation.y = Math.PI; g.add(q); person(q, { who: t.dealer, st: "in" });
        if (!sit) mesh(new THREE.CylinderGeometry(.17, .15, 1.1, 12), dark, 0, -.8, 0, q); else { mesh(new THREE.CylinderGeometry(.24, .22, .09, 14), cush, 0, -.32, 0, q); mesh(new THREE.CylinderGeometry(.035, .035, .7, 8), dark, 0, -.7, 0, q); mesh(new THREE.CylinderGeometry(.2, .22, .03, 14), dark, 0, FLOOR_Y + .3, 0, q); } }
      const [c, x] = canvas(384, 120); x.fillStyle = "rgba(10,8,12,.8)"; x.beginPath(); x.roundRect ? x.roundRect(2, 2, 380, 116, 26) : x.rect(2, 2, 380, 116); x.fill(); x.textAlign = "center"; x.fillStyle = "#f0d58a"; x.font = "800 50px system-ui"; x.fillText(t.label, 192, 54, 360);
      x.fillStyle = t.open ? "#fff" : "#f87171"; x.font = "600 34px system-ui"; x.fillText(t.open ? t.game : "Closed", 192, 98, 360);
      const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(c), fog: false, toneMapped: false })); sg.scale.set(1.05, .328, 1); sg.position.set(t.x, .95, t.z); sg.userData.table = t.n; room.add(sg);
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.9, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(t.x, -.35, t.z); hit.userData.table = t.n; room.add(hit); if (t.open) shine(t, room); });   // tap anywhere on a table to go to it
    d.walls.forEach(([x1, z1, x2, z2]) => { const L = Math.hypot(x2 - x1, z2 - z1); if (L < .05) return; const g = new THREE.Group(); g.position.set((x1 + x2) / 2, FLOOR_Y, (z1 + z2) / 2); g.rotation.y = -Math.atan2(z2 - z1, x2 - x1); all.add(g);
      mesh(new THREE.BoxGeometry(L, 3.3, .1), wallM, 0, 1.65, 0, g); [[.12, .24], [1.15, .05], [3.27, .09]].forEach(([y, h]) => mesh(new THREE.BoxGeometry(L, h, .14), trim, 0, y, 0, g)); });
    chars = keep.filter(c => { let q = c.g; while (q.parent) q = q.parent; return q !== all; });   // people in the background don't move
    all.updateMatrixWorld(true); const ps = [], ns = [], cs = [], ix = [];
    all.traverse(q => { if (!q.isMesh) return; const e = q.geometry.clone().applyMatrix4(q.matrixWorld), a = e.attributes.position, b = e.attributes.normal, at = ps.length / 3, c = q.material.color;
      for (let i = 0; i < a.count; i++) { ps.push(a.getX(i), a.getY(i), a.getZ(i)); ns.push(b.getX(i), b.getY(i), b.getZ(i)); cs.push(c.r * 2, c.g * 2, c.b * 2); }
      if (e.index) for (const i of e.index.array) ix.push(at + i); else for (let i = 0; i < a.count; i++) ix.push(at + i); });
    if (!ps.length) return;
    const G = new THREE.BufferGeometry(); [["position", ps], ["normal", ns], ["color", cs]].forEach(([k, v]) => G.setAttribute(k, new THREE.Float32BufferAttribute(v, 3))); G.setIndex(ix);
    mesh(G, std("#ffffff", { vertexColors: true, side: THREE.DoubleSide, envMapIntensity: .5 }), 0, 0, 0, room).castShadow = false; }

  function build(d) {
    wipe(live); picks = []; tags = []; chars = []; arms = []; geo = {}; tpp = null;
    { const L = d.seats.filter(s => s.st === "in" || s.st === "guest").map(s => s.who); cast = castFor(L, Math.max(1, Math.round(L.length * .45))); }
    const { P, R } = outline(d), sh = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), ft = feltTexture(d), tz = d.shape === "oval" ? .66 : .42, TW = .535, TL = .14;
    { const h = new THREE.Path(); h.moveTo(-TW, -tz - TL); h.lineTo(-TW, -tz + TL); h.lineTo(TW, -tz + TL); h.lineTo(TW, -tz - TL); h.closePath(); sh.holes.push(h); }   // the hole the chip tray sits down in
    const top = new THREE.ShapeGeometry(sh, 1), pos = top.attributes.position, uv = top.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, .5 + pos.getX(i) / ft.userData.W, .5 + pos.getY(i) / ft.userData.H);
    mesh(top, std("#ffffff", { map: ft, roughness: .95, envMapIntensity: .25 })).rotation.x = -Math.PI / 2;
    const slab = mesh(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), std("#2a1409", { roughness: .45 }), 0, -.125, 0); slab.rotation.x = -Math.PI / 2;
    const curve = new THREE.CatmullRomCurve3(R.map(([x, z]) => V(x, .03, z))); mesh(new THREE.TubeGeometry(curve, 140, .1, 14), leather);
    [R[0], R[R.length - 1]].forEach(([x, z]) => mesh(new THREE.SphereGeometry(.1, 16, 12), leather, x, .03, z));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.concat([P[0]]).map(([x, z]) => V(x, .006, z))), 200, .011, 6), goldM);
    base3(d.shape, live);
    // the dealer's chip tray
    mesh(new THREE.BoxGeometry(TW * 2, .012, TL * 2), dark, 0, -.092, tz);   // sunk into the table: the bottom, the sides, a thin metal lip at the felt, and just the tops of the chips showing
    [[TW * 2, .014, 0, -TL], [TW * 2, .014, 0, TL], [.014, TL * 2, -TW, 0], [.014, TL * 2, TW, 0]].forEach(([w, l, x, z]) => { mesh(new THREE.BoxGeometry(w, .1, l), dark, x, -.045, tz + z); mesh(new THREE.BoxGeometry(w + .012, .008, l + .012), steel, x, .006, tz + z); });
    [0, 1, 1, 2, 2, 3, 3, 4, 4].map(i => CHIP[i]).forEach((c, i) => { const [cv, g] = canvas(8, 64); g.fillStyle = c; g.fillRect(0, 0, 8, 64); g.fillStyle = "rgba(0,0,0,.32)"; for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 8, 1);
      const m = mesh(new THREE.CylinderGeometry(.052, .052, .23, 18), std("#fff", { map: cvTex(cv), roughness: .4 }), (i - 4) * .114, -.034, tz); m.rotation.x = Math.PI / 2; });
    const gm = String(d.game || ""), bj = /black\s*jack/i.test(gm), bac = /baccarat/i.test(gm), tcp = /three card/i.test(gm), uth = /ultimate/i.test(gm), pg = /pai\s*gow/i.test(gm), deck = deckFor((d.label || "") + d.hand), dealing = !d.play && d.open && d.dealer && d.seats.some(s => s.st === "in" || s.st === "guest");
    if (d.play) { if (d.shape !== "oval") { const b = mesh(new THREE.BoxGeometry(.2, .07, .3), dark, -.68, .036, .53); b.rotation.y = .08; const r = mesh(new THREE.BoxGeometry(.2, .06, .26), std("#5b1a22", { transparent: true, opacity: .55, roughness: .2 }), .67, .031, .54); r.rotation.y = -.08; r.castShadow = false; } }   // the shoe, and the rack the used cards go in
    else if (!dealing) card(-.72, .42, 0);   // no hand out: just the deck
    else if (d.shape === "oval") { const up = [0, 3, 4, 5][d.hand % 4]; for (let i = 0; i < up; i++) upCard(deck.pop(), (i - 2) * .2, -.33, 0); }   // before the flop, flop, turn, river
    else if (bac) [-.42, -.23, .23, .42].forEach(x => upCard(deck.pop(), x, -.02, 0));   // player and banker hands
    else if (uth) { const up = [0, 3, 5][d.hand % 3]; for (let i = 0; i < 5; i++) i < up ? upCard(deck.pop(), (i - 2) * .185, -.08, 0) : card((i - 2) * .185, -.08, 0); card(-.1, .163, 0); card(.09, .163, 0); }   // the board in the middle, the dealer's two under it
    else if (pg) for (let i = 0; i < 7; i++) card(-.2 + i * .06, .1, 0, .012 + i * .002);   // the dealer's seven
    else { upCard(deck.pop(), -.1, .1, 0); card(.09, .1, 0); if (tcp) card(.28, .1, 0); }   // the dealer's hand
    if (d.open && d.dealer) ghost(d); if (d.open) shine({ x: 0, z: -.1 }, live, true);   // nobody dealing: no dealer; table closed: light out
    d.seats.forEach(s => {
      const out = V(s.rx - s.x, 0, s.rz - s.z).normalize(), side = V(-out.z, 0, out.x), yaw = Math.atan2(-out.x, -out.z), h = hash(s.who || s.n);
      const g = new THREE.Group(); g.position.set(s.rx + out.x * .4, -.28, s.rz + out.z * .4); g.rotation.y = yaw; live.add(g); g.userData.seat = s.n; picks.push(g);
      geo[s.n] = { x: s.x, z: s.z, out, side, yaw };
      const cush = std(s.st === "open" ? "#3a1a20" : "#6b1524", { roughness: .55 });
      mesh(new THREE.CylinderGeometry(.24, .22, .09, 26), cush, 0, -.32, 0, g); mesh(new THREE.CylinderGeometry(.035, .035, .7, 10), goldM, 0, -.7, 0, g); mesh(new THREE.CylinderGeometry(.2, .22, .03, 24), dark, 0, FLOOR_Y + .3, 0, g);
      mesh(new THREE.CylinderGeometry(.25, .23, .42, 24, 1, true, Math.PI * .68, Math.PI * .64), cush, 0, -.02, 0, g); cush.side = THREE.DoubleSide;
      const chip = mesh(new THREE.CylinderGeometry(.034, .034, .02, 16), s.warm ? new THREE.MeshBasicMaterial({ color: "#3dff85" }) : dark, s.rx, .128, s.rz); chip.castShadow = false;
      const pad = new THREE.Mesh(new THREE.CircleGeometry(.24, 16), new THREE.MeshBasicMaterial({ visible: false })); pad.rotation.x = -Math.PI / 2; pad.position.set(s.x, .02, s.z); pad.userData.seat = s.n; live.add(pad); picks.push(pad);
      if (s.st === "open") return;
      if (s.st !== "break") person(g, s);
      if (s.st === "tpp") { tpp = [s.x, .16, s.z];   // the third-party player's racks of chips, stacked on the felt in front of them
        const q = new THREE.Group(); q.position.set(s.x - out.x * .02, 0, s.z - out.z * .02); q.rotation.y = yaw; live.add(q);
        rack(q, 0, CHIP[4]); rack(q, .118, CHIP[3], [20, 20, 20, 13, 0]);   // the bank plays big: $500s on the bottom, $100s on top with some gone
      }
      const at = (o1, s1) => [s.x + out.x * o1 + side.x * s1, s.z + out.z * o1 + side.z * s1];
      if (d.tourney) { const n = 2 + h % 3; for (let i = 0; i < n; i++) stack(...at(.05 + (i % 2) * .03, .19 + i * .125), 3 + (h >>> (i * 3)) % 9, (h >>> i) % 5); }
      /* The fewest chips it takes, the biggest on the bottom. Their average bet is on their spot, a little bigger than life so it reads at a glance;
         the chips they have are next to it. More than 20 chips: another pile. */
      const piles = amt => { const out = [[]]; let room = 20; for (let [i, n] of chipsFor(amt, CHIPS)) while (n) { if (!room) { out.push([]); room = 20; } const k = Math.min(n, room); out[out.length - 1].push([i, k]); n -= k; room -= k; } return out; };
      if (s.bet) pile(...at(-.01, 0), piles(s.bet)[0], yaw, 1.25);
      if (s.bank) piles(s.bank).slice(0, 6).forEach((L, i) => pile(...at(.08 - (i / 3 | 0) * .115, .2 + (i % 3) * .115), L, yaw + i));
      if (dealing && s.st !== "break" && s.st !== "tpp" && !bac) for (let i = 0, n = pg ? 7 : tcp ? 3 : 2; i < n; i++) { if (pg) { const lo = i < 2; card(...at(lo ? -.33 : -.2, lo ? (i - .5) * .1 : (i - 4) * .045), yaw, .012 + i * .002); continue; }   // Pai Gow: two in front, five behind
        const p = at(-.24, (i - (n - 1) / 2) * (bj ? .09 : .1)), y = .012 + i * .007; bj ? upCard(deck.pop(), ...p, yaw + .05, y) : card(...p, yaw + (i - .5) * -.15, y); }   // blackjack is dealt face up, the rest face down
      const t = tag(s); const nr = out.z > .5; t.position.set(s.rx + out.x * (nr ? .5 : .4), nr ? .12 : s.st === "break" ? .34 : cast[s.who] && kit ? 1.02 : .68, s.rz + out.z * (nr ? .9 : .4)); t.userData.seat = s.n; live.add(t); tags.push(t); picks.push(t);
    });
    ren.shadowMap.needsUpdate = true;
  }
  /* ---- the hand being played (pt-hand.js) ---- Every card, bet and chip has its times and places; each frame puts them where they are now, so
     somebody who opens the table halfway through a hand sees it halfway through, the same as every other screen. */
  let geo = {}, tpp = null, cur = null, sh3 = null; const backM = std("#fff", { map: cardBack(), roughness: .5 }); keepM.add(backM); keepM.add(backM.map);
  const jokerM = () => faces[52] || (faces[52] = (() => { const [c, g] = canvas(125, 175); g.fillStyle = "#fdfdfb"; g.fillRect(0, 0, 125, 175); g.fillStyle = "#7c3aed"; g.textAlign = "center"; g.font = "800 27px system-ui"; g.fillText("JOKER", 62, 40); g.font = "80px system-ui"; g.fillText("\u2605", 62, 116); g.translate(125, 175); g.rotate(Math.PI); g.font = "800 27px system-ui"; g.fillText("JOKER", 62, 40); const m = std("#fff", { map: cvTex(c), roughness: .5 }); keepM.add(m); keepM.add(m.map); return m; })());
  function spot(p) {   // a place on the table -> [x, y, z, turn]
    const [k, a, b, c, e] = p, K = cur.kind, oval = cur.oval, tz = oval ? .66 : .42;
    if (k === "shoe") return oval ? [-.1, .05, .44, 0] : [-.67, .06, .4, .08]; if (k === "muck") return oval ? [-.62, .02, .52, .3] : [.67, .05, .54, -.08];
    if (k === "tray") return tpp ? [...tpp, 0] : [0, .02, tz, 0]; if (k === "box") return [.72, 0, .66, 0]; if (k === "pot") return [0, 0, -.05, 0];
    if (k === "board") return oval ? [(a - 2) * .2, .012, -.33, 0] : [(a - 2) * .155, .012, .0, 0, .82];
    if (k === "hand") { const s = a === "P" ? -1 : 1; return b === 2 ? [s * .66, .012, -.02, Math.PI / 2] : [a === "P" ? -.42 + b * .19 : .23 + b * .19, .012, -.02, 0]; }
    if (k === "dealer") return c === 1 ? [-.08 + a * .16, .012, .205, 0, .82] : c === 2 ? [(a - 2) * .13, .012 + a * .001, .2, 0, .72] : c === 3 ? [(a - .5) * .13, .014, .02, 0, .72] : b === 7 ? [(a - 3) * .1, .012 + a * .002, .14, 0, .8] : b === 3 ? [(a - 1) * .19, .012, .1, 0] : [-.1 + (a < 2 ? a * .19 : .19 + (a - 1) * .085), .012 + a * .002, .1, 0];
    const g = geo[a]; if (!g) return null; const at = (o1, s1, y = 0, z = 1) => [g.x + g.out.x * o1 + g.side.x * s1, y, g.z + g.out.z * o1 + g.side.z * s1, g.yaw, z];
    if (k === "stack") return at(.08, .26); if (k === "button") return at(-.2, -.24, .02);
    if (k === "bet") { const [o1, s1] = b === 6 ? [-.01, .14] : oval ? [-.27, 0] : K === "bj" ? [[-.01, 0], [-.01, -.14], [.1, 0], [.1, -.14]][b] : K === "bac" ? (b === 4 ? [-.15, 0] : [-.01, 0]) : b === 4 ? [.11, -.06] : b === 5 ? [-.01, -.14] : [-.01, 0]; return c ? at(o1 - .02, s1 + (b === 0 || b === 2 ? .125 : -.125)) : at(o1, s1); }
    if (k === "cards") { if (oval) return at(-.03, (b - (c - 1) / 2) * (c > 2 ? .062 : .1), .012 + b * .004); if (K === "pg") return e === 3 ? at(-.31, (b - .5) * .1, .018 + b * .002, .62) : e === 4 ? at(-.16, (b - 2) * .062, .012 + b * .002, .62) : at(-.22, (b - 3) * .044, .012 + b * .002, .72);
      if (K === "bj") { const sh = e === 1 ? .12 : e === 2 ? -.12 : 0; return at(-.24 - b * .02, sh + (b - .5) * (e ? .055 : .075), .012 + b * .007); } return at(K === "uth" ? -.2 : -.24, (b - (c - 1) / 2) * (K === "uth" ? .085 : .1), .012 + b * .004, K === "uth" ? .72 : 1); }
    return null; }
  function chipsG(amt, big = 1, max = 3) {   // a bet or a stack: the fewest chips, the biggest on the bottom, 20 to a pile
    const g = new THREE.Group(), out = [[]]; let room = 20; for (let [i, n] of chipsFor(amt, CHIPS)) while (n) { if (!room) { out.push([]); room = 20; } const k = Math.min(n, room); out[out.length - 1].push([i, k]); n -= k; room -= k; }
    const L = out.slice(0, max); L.forEach((q, i) => pile(((i % 3) - (Math.min(3, L.length) - 1) / 2) * .115 * big, -(i / 3 | 0) * .115, q, i, big, g)); g.traverse(m => { m.castShadow = false; }); return g; }
  function label(text, dealer) { const [c, g] = canvas(420, 90); g.font = "700 44px system-ui"; const w = Math.min(410, g.measureText(text).width + 44); g.fillStyle = dealer ? "rgba(120,20,34,.94)" : "rgba(250,248,240,.95)"; g.beginPath(); g.roundRect ? g.roundRect(210 - w / 2, 8, w, 74, 30) : g.rect(210 - w / 2, 8, w, 74); g.fill(); g.fillStyle = dealer ? "#fff" : "#111"; g.textAlign = "center"; g.fillText(text, 210, 60, 380);
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(c), depthTest: false, fog: false, toneMapped: false })); m.scale.set(.62, .133, 1); m.renderOrder = 12; return m; }
  function newHand() { const H = o.play && o.play(); if (!H) { if (cur) { wipe(deal); cur = null; } return; } if (cur && cur.id === H.id) return; wipe(deal);
    cur = { ...H, oval: H.oval, it: [], st: {}, said: {} };
    for (const [id, i] of Object.entries(H.hand.items)) { let m; if (i.k === "card") { const f = i.n === 52 ? jokerM() : cardFace(i.n); m = new THREE.Mesh(cardG, [white, white, backM, f, white, white]); m.receiveShadow = true; }
      else if (i.k === "button") { m = new THREE.Group(); const [c, g] = canvas(96, 96); g.fillStyle = "#fff"; g.fillRect(0, 0, 96, 96); g.fillStyle = "#111"; g.font = "800 22px system-ui"; g.textAlign = "center"; g.fillText("DEALER", 48, 56); const b = mesh(new THREE.CylinderGeometry(.07, .07, .018, 24), [white, std("#fff", { map: cvTex(c) }), white], 0, 0, 0, m); b.castShadow = false; b.rotation.y = Math.PI / 2; }
      m = m || new THREE.Group(); m.visible = false; deal.add(m); cur.it.push({ id, i, m, seg: -1 }); } }
  function stackSet(n, amt) { const S = cur.st[n] = cur.st[n] || { g: null, amt: -1 }; if (S.amt === amt) return; S.amt = amt; if (S.g) { wipe(S.g); deal.remove(S.g); } S.g = null; const p = spot(["stack", n]); if (!p || !(amt > 0)) return; const g = S.g = chipsG(amt, 1, 6); g.position.set(p[0], 0, p[2]); g.rotation.y = p[3]; deal.add(g); }
  let reach = null;
  function playFrame(wall) {
    if (!cur) return; const t = (wall - cur.start) / 1000, E = x => 1 - Math.pow(1 - x, 3);
    for (const q of cur.it) { const F = q.i.f, L = F.length, off = t < F[0].t || (q.i.end && t >= q.i.end); if (off) { if (q.m.visible) q.m.visible = false; q.seg = -1; continue; }
      let s = 0; while (s + 1 < L && F[s + 1].t <= t) s++; const f = F[s], done = t >= f.t + f.d; if (q.seg === s && q.done && done && q.geo === geo) continue;
      if (q.i.k === "chips" && !q.m.children.length) q.m.add(chipsG(q.i.amt, cur.oval ? 1.05 : 1.2, 2));   // made the first time they're seen
      const a = spot((F[s - 1] || f).p), b = spot(f.p); if (!a || !b) { q.m.visible = false; continue; } const k = done ? 1 : E(Math.max(0, (t - f.t) / (f.d || 1))), up0 = (F[s - 1] || f).up ? 1 : 0, up1 = f.up ? 1 : 0, u = up0 + (up1 - up0) * k, card = q.i.k === "card"; if (card && s > 0 && q.seg !== s && f.d) reach = { x: b[0], z: b[2], t: performance.now() };
      if (card) q.m.scale.setScalar((a[4] || 1) + ((b[4] || 1) - (a[4] || 1)) * k); q.m.visible = true; q.m.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * (up0 !== up1 ? .1 : card ? .03 : .06), a[2] + (b[2] - a[2]) * k); let dy = b[3] - a[3]; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); q.m.rotation.set(0, a[3] + dy * k, card ? u * Math.PI : 0); q.seg = s; q.done = done; q.geo = geo; }
    for (const [n, b0] of Object.entries(cur.bank)) { let a = b0; for (const s of cur.hand.stacks) if (s.n === +n && s.t <= t) a += s.add; const S = cur.st[n]; if (S && S.geo !== geo) S.amt = -1; stackSet(n, Math.max(0, Math.round(a))); cur.st[n].geo = geo; }
    const say = {}; for (const s of cur.hand.says) if (s.t <= t && t < s.t + s.d) say[s.who] = s;
    for (const w of Object.keys(cur.said)) if (cur.said[w].s !== say[w]) { const m = cur.said[w].m; m.material.map.dispose(); m.material.dispose(); deal.remove(m); delete cur.said[w]; }
    for (const [w, s] of Object.entries(say)) if (!cur.said[w]) { const g = geo[w], m = label(s.text, w === "D"); if (w === "D") m.position.set(0, .1, cur.oval ? .5 : .33); else if (g) m.position.set(g.x + g.out.x * .12, .3, g.z + g.out.z * .12); else m.visible = false; deal.add(m); cur.said[w] = { m, s }; }
    /* The dealer's near arm follows the card out. */
    if (reach) { const k = (performance.now() - reach.t) / 420, z0 = cur.oval ? 1.32 : 1.18; for (const { w, q } of arms) { const mine = (reach.x >= 0) === (q < 0), p = mine && k < 1 ? Math.sin(k * Math.PI) : 0; w.rotation.y = -Math.max(-.9, Math.min(.9, Math.atan2(reach.x + q * .2, Math.max(.5, z0 - reach.z)))) * p; w.position.z = .1 * p; } if (k >= 1) reach = null; }
  }
  const update = () => { loadKit(); newHand(); const d = o.data(), k = JSON.stringify(d) + (toonOn() ? "|" + slot() : ""); if (k !== key) { key = k; build(d); }
    const rm = o.room && o.room(), rk = JSON.stringify(rm || "") + (toonOn() ? "|" + slot() : ""), now = performance.now(); if (rm && rk !== roomKey && (!roomAt || now - roomAt > 20000)) { roomKey = rk; roomAt = now; buildRoom(rm); } };   // the room redraws at most every 20 seconds

  /* ---- the window ---- */
  /* Where you look from: just behind the dealer, about eye high, far enough back that every seat fits without looking around.
     TIP: how far the table tips toward you (lower = closer to eye level). BACK: your distance from the glass (smaller = wider view). */
  const TIP = .09, PLAY = .15, EYE = .26, BACK = 2.4; let tip = TIP;   // tip: a little more while a hand is being played, so the cards can be read
  const cam = new THREE.PerspectiveCamera(); let HW = 1, HH = 1;
  function size() { const [w, h] = o.size(); ren.setSize(w, h, false); HW = w >= h ? w / h : 1; HH = w >= h ? 1 : h / w; world.scale.setScalar(Math.min(HW / (o.data().shape === "oval" ? 2.55 : 2.15), HH * .72)); }
  const eye = V(0, 0, BACK), aim = V(0, 0, BACK), clock = new THREE.Clock(); let T0 = 0, touching = false, face = 0, gen = 0;
  function project() { const n = .05, z = Math.max(.6, eye.z); cam.position.copy(eye); cam.updateMatrixWorld();
    cam.projectionMatrix.makePerspective((-HW - eye.x) * n / z, (HW - eye.x) * n / z, (HH - eye.y) * n / z, (-HH - eye.y) * n / z, n, 40); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }

  /* taps and looking around with a finger */
  const cv = ren.domElement, ray = new THREE.Raycaster(); let dn = null;
  const at = e => { const [x, y] = o.toPage(e.clientX, e.clientY), [w, h] = o.size(); return [x / w * 2 - 1, 1 - y / h * 2]; };
  cv.addEventListener("pointerdown", e => { dn = { x: e.clientX, y: e.clientY, far: false }; });
  cv.addEventListener("pointermove", e => { if (dn && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 10) dn.far = true; if (dn ? dn.far : e.pointerType === "mouse") { touching = true; const [x, y] = at(e); if (!face) aim.set(x * HW * .9, EYE + y * HH * .3, BACK); } });
  cv.addEventListener("pointerleave", () => { touching = false; dn = null; }); cv.addEventListener("pointercancel", () => { touching = false; dn = null; });
  cv.addEventListener("pointerup", e => { const d = dn; dn = null; if (e.pointerType !== "mouse") touching = false; if (!d || d.far) return;
    const [x, y] = at(e); ray.ray.origin.copy(cam.position); ray.ray.direction.set(x, y, .5).unproject(cam).sub(cam.position).normalize(); ray.camera = cam;
    const hit = tags.length && ray.intersectObjects(tags)[0] || ray.intersectObjects(picks)[0]; let q = hit && hit.object; while (q && q.userData.seat == null) q = q.parent; if (q) { o.tap(q.userData.seat); return; }
    const far = o.go && ray.intersectObjects(room.children.filter(c => c.userData.table))[0]; if (far) o.go(far.object.userData.table); });   // another table: go to it

  /* eyes: MediaPipe face tracker, all on the device. The first look is the middle, wherever the camera sits on the tablet. */
  let stream = null, video = null, lm = null, lastT = -1, base = null, tick = 0, camOff = false;
  async function eyes() {
    const g = ++gen; try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false }); if (g !== gen) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; video = document.createElement("video"); video.playsInline = video.muted = true; video.srcObject = s; await video.play();
      if (!lm) { const u = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/", { FaceLandmarker, FilesetResolver } = await import(u + "vision_bundle.mjs");
        lm = await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(u + "wasm"), { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", delegate: "GPU" }, runningMode: "VIDEO", numFaces: 1 }); }
      if (g !== gen) stopEyes();
    } catch (e) { if (g === gen) stopEyes(); }
  }
  function stopEyes() { gen++; if (stream) stream.getTracks().forEach(t => t.stop()); stream = video = null; face = 0; base = null; }
  function look(now) {
    if (!lm || !video || video.readyState < 2 || video.currentTime === lastT || ++tick % 2) { if (face && now - face > 1500) face = 0; return; }
    lastT = video.currentTime; let f = null; try { f = lm.detectForVideo(video, performance.now()).faceLandmarks[0]; } catch (e) {} if (!f) return;
    const ar = video.videoWidth / video.videoHeight, L = f[33], R = f[263], x = (L.x + R.x) / 2, y = (L.y + R.y) / 2, gap = Math.hypot((L.x - R.x) * ar, L.y - R.y) || .1;
    if (!base) base = { x, y, gap }; const z = THREE.MathUtils.clamp(BACK * base.gap / gap, BACK * .7, BACK * 1.5), k = z * 1.15; let ex = -(x - base.x) * k * ar, ey = -(y - base.y) * k;
    if (o.turned()) [ex, ey] = [-ey, ex]; aim.set(THREE.MathUtils.clamp(ex, -1.6 * HW, 1.6 * HW), EYE + THREE.MathUtils.clamp(ey * .5, -.25, .45), z); face = now;
  }

  /* ---- loop: slows its picture down on weak tablets instead of stuttering ---- */
  let slow = 0, frames = 0, settled = false;
  function frame() {
    const raw = clock.getDelta(), dt = Math.min(raw, .05), t = (T0 += dt), now = performance.now(), busy = o.busy();
    if (++frames > 20 && raw < 1) { slow = slow * .95 + raw * .05; if (slow > .034 && pr > .8) { pr = Math.max(.75, pr * .75); ren.setPixelRatio(pr); size(); slow = 0; frames = 0; } }
    if (busy !== camOff) { camOff = busy; busy ? stopEyes() : eyes(); }   // a menu is open: the camera is free for the QR scanner
    if (busy && frames % 6) return;
    look(now); if (!face && !touching) aim.set(Math.sin(t * .4) * .22, EYE + Math.sin(t * .37) * .03, BACK);
    eye.lerp(aim, 1 - Math.pow(face ? .0005 : .04, dt));
    const u = Math.min(1, t / 1.6), e = u * u * (3 - 2 * u); { const go = cur ? PLAY : TIP; if (Math.abs(go - tip) > .002) { tip += (go - tip) * (u < 1 ? 1 : Math.min(1, dt * 2)); settled = false; } } world.rotation.x = Math.PI / 2 + (tip - Math.PI / 2) * e; world.position.set(0, -.14 * e, -.55 + -.25 * e);
    if (cur ? Date.now() >= cur.start + (cur.ms || 60000) : frames % 120 === 0) newHand(); playFrame(Date.now());
    chars.forEach(c => { c.g.rotation.z = Math.sin(t * .9 + c.p) * .025; c.head.rotation.y = Math.sin(t * .5 + c.p * 2) * .3; c.head.rotation.x = .1 + Math.sin(t * .7 + c.p) * .06; if (c.tick) c.tick(dt); });
    if (u < 1 || !settled) { ren.shadowMap.needsUpdate = true; settled = u >= 1; }   // the light tips up with the table: its shadows follow until it settles
    project(); ren.render(scene, cam); o.frame && o.frame();
  }
  const wp = V(0, 0, 0), page = (x, z) => { wp.set(x, .1, z); world.updateMatrixWorld(); world.localToWorld(wp); wp.project(cam); const [w, h] = o.size(); return [(wp.x + 1) / 2 * w, (1 - wp.y) / 2 * h]; };
  size(); update(); project(); addEventListener("resize", size); ren.setAnimationLoop(frame); eyes();
  return { update, page, toons() { key = roomKey = ""; roomAt = 0; update(); }, stop() { ren.setAnimationLoop(null); stopEyes(); if (lm) { try { lm.close(); } catch (e) {} lm = null; } removeEventListener("resize", size);
    wipe(live); wipe(deal); wipe(room); scene.traverse(x => { if (x.geometry) x.geometry.dispose(); }); ren.dispose(); ren.forceContextLoss && ren.forceContextLoss(); cv.remove(); } };
}
