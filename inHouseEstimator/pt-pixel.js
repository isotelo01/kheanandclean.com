/* The little pixel people and pictures of Pit Boss, for every page that shows them (pit-boss.html, pt-happened.js). Somebody's number always
   makes the same little person: same hair, shirt and pants everywhere. */
export const FELT = { Blackjack: ["#1f9d4c", "#167a3a"], Baccarat: ["#c23a45", "#972b35"], "Three Card Poker": ["#2f74d6", "#245aa6"], "Ultimate Texas Hold'em": ["#8a4fd0", "#6b3ca3"], "Pai Gow": ["#d48425", "#a8671b"], Poker: ["#17938f", "#10706d"] };
export const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, SKIN = ["#f2c9a1", "#d9a071", "#b87a4b", "#8a5532", "#5f3a22"], HAIR = ["#2a1a12", "#5b3a1e", "#c79a4b", "#111", "#8b8b8b", "#a23b1f"], SHIRT = ["#ef4444", "#f59e0b", "#22d3ee", "#a3e635", "#f472b6", "#60a5fa", "#e5e7eb", "#facc15", "#c084fc", "#fb923c", "#34d399"];
const looks = {}, lookOf = c => looks[c] = looks[c] || (h => ({ skin: SKIN[h % 5], hair: HAIR[(h >>> 4) % 6], shirt: SHIRT[(h >>> 8) % 11], pants: ["#1e3a8a", "#374151", "#4b3621", "#111827"][(h >>> 13) % 4], hat: (h >>> 16) % 7 === 0 }))(hash(c));
export function person(g, x, y, c, kind, step) {   // 7 wide, 9 tall, feet at y
  x = Math.round(x) - 3; y = Math.round(y) - 8; const L = lookOf(c), px = (a, b, w, h, f) => { g.fillStyle = f; g.fillRect(x + a, y + b, w, h); }; px(1, 8, 5, 1, "rgba(0,0,0,.35)");
  const dl = kind === "dealer", shirt = dl ? "#f8fafc" : L.shirt; px(2, 0, 3, 1, L.hair); px(1, 0, 1, 2, L.hair); px(5, 0, 1, 2, L.hair); px(2, 1, 3, 2, L.skin); if (L.hat && !dl) { px(1, 0, 5, 1, L.shirt); px(0, 1, 7, 0, L.shirt); }
  px(1, 3, 5, 3, shirt); px(0, 3, 1, 2, shirt); px(6, 3, 1, 2, shirt); px(0, 5, 1, 1, L.skin); px(6, 5, 1, 1, L.skin); if (dl) { px(2, 3, 3, 3, "#111"); px(3, 3, 1, 1, "#E3B64A"); }
  const p = dl ? "#111" : L.pants; if (step === 1) { px(1, 6, 2, 2, p); px(4, 6, 2, 1, p); } else if (step === 2) { px(1, 6, 2, 1, p); px(4, 6, 2, 2, p); } else px(2, 6, 3, 2, p); }
export const icon = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
