/* Tournament blind structures and payouts.
   Blind structures (preloaded, from published structure sheets; turn levels and breaks on/off per tournament):
     - WSOP style: WSOP Circuit / Caesars Nov 2025 $50K GTD sheet: 40,000 chips, 25 min, big blind ante from level 1.
     - Daily regular: same sheet's $25K GTD event: 20,000 chips, 20 min.
     - Deep stack: Venetian DeepStack Extravaganza Dec 2026 $300 NLH sheet: 30,000 chips, 30 min, big blind ante.
     - Classic ante: Venetian DeepStack 2017 $340 NLH sheet: 25,000 chips, 40 min, everyone antes from level 4.
     - Turbo / Hyper turbo: common fast formats (12 and 6 minute levels, 10,000 chips), built on the same ladder.
   Ante styles: "bb" = big blind ante (the big blind posts one ante for the table, usually = the big blind; the modern way),
     "classic" = every player antes (about 1/8 of the big blind; the old way), "none".
   All of them start at 25/50 (25/50 and 50/100 added in front where the sheet starts higher).
   A tournament keeps its own list: t.levels = [{ sb, bb, ante } or { brk: minutes }], t.ante = style, t.level = minutes. */

/* Shared ladder (small / big), WSOP Circuit sheet. */
const LADDER = [[100,200],[200,300],[200,400],[300,500],[300,600],[400,800],[500,1000],[600,1200],[1000,1500],[1000,2000],
  [1500,2500],[1500,3000],[2000,4000],[3000,5000],[3000,6000],[4000,8000],[5000,10000],[6000,12000],[10000,15000],[10000,20000],
  [15000,25000],[15000,30000],[20000,40000],[25000,50000],[30000,60000],[40000,80000],[50000,100000],[60000,120000],[75000,150000]];
/* Venetian deep stack ladder. */
const DEEP = [[100,200],[200,300],[200,400],[300,500],[300,600],[400,800],[500,1000],[600,1200],[800,1600],[1000,2000],
  [1500,2500],[1500,3000],[2000,4000],[3000,5000],[3000,6000],[4000,8000],[5000,10000],[6000,12000],[10000,15000],[10000,20000],
  [15000,25000],[15000,30000],[20000,40000],[25000,50000],[30000,60000],[40000,80000],[50000,100000],[75000,125000],[75000,150000],[100000,200000]];
/* Venetian 2017 classic (per-player ante) ladder: [small, big, ante]. */
const CLASSIC = [[50,100,0],[75,150,0],[100,200,0],[100,200,25],[150,300,50],[200,400,50],[250,500,75],[300,600,75],[400,800,100],[500,1000,100],
  [600,1200,200],[800,1600,200],[1000,2000,300],[1200,2400,400],[1500,3000,500],[2000,4000,500],[2500,5000,500],[3000,6000,1000],[4000,8000,1000],[5000,10000,1000]];

/* Every structure starts at 25/50: these levels go in front of the sheet's levels (breaks move back to match). */
const START = [[25, 50], [50, 100]];
const build = (ladder, ante, breaks) => {
  const out = [], pre = START.filter(p => p[1] < ladder[0][1]);
  ladder = [...pre.map(p => ladder[0].length > 2 ? [...p, 0] : p), ...ladder];
  breaks = Object.fromEntries(Object.entries(breaks).map(([k, v]) => [+k + pre.length, v]));
  ladder.forEach((l, i) => {
    out.push({ sb: l[0], bb: l[1], ante: ante === "classic" ? (l[2] != null ? l[2] : classicAnte(l[1], i)) : ante === "bb" ? l[1] : 0 });
    if (breaks[i + 1]) out.push({ brk: breaks[i + 1] });
  });
  return out;
};
/* House ladder (Israel's): 25/50, 50/100, 75/150, 100/200, 150/300, 200/400, 300/600, 400/800, 500/1,000, 600/1,200, 800/1,600, 1,000/2,000, 1,500/3,000, 2,000/4,000, 3,000/6,000, 4,000/8,000, 5,000/10,000, 6,000/12,000, 8,000/16,000, 10,000/20,000, 15,000/30,000, 20,000/40,000, 30,000/60,000, 40,000/80,000, 50,000/100,000, 60,000/120,000, 80,000/160,000, 100,000/200,000 (same pattern: 1, 1.5, 2, 3, 4, 5, 6, 8, 10). */
const HOUSE = [[25,50],[50,100],[75,150],[100,200],[150,300],[200,400],[300,600],[400,800],[500,1000],[600,1200],[800,1600],[1000,2000],
  [1500,3000],[2000,4000],[3000,6000],[4000,8000],[5000,10000],[6000,12000],[8000,16000],[10000,20000],[15000,30000],[20000,40000],[30000,60000],[40000,80000],[50000,100000],[60000,120000],[80000,160000],[100000,200000]];
const fromLevel = (levels, n) => { let k = 0; return levels.map(l => l.brk ? l : (++k < n ? { ...l, ante: 0 } : l)); };
export const STRUCTURES = {
  house:   { name: "House (by 100s)", desc: "25/50 up to 300/600, then 400/800 · 500/1,000 · 600/1,200 · 800/1,600 · 1,000/2,000 · 1,500/3,000 … · big blind ante from 100/200", stack: 20000, min: 20, ante: "bb",
             levels: () => fromLevel(build(HOUSE, "bb", { 4: 10, 8: 10, 12: 10, 16: 10, 20: 10 }), 4) },
  wsop:    { name: "WSOP style", desc: "40,000 chips · 25 min · big blind ante", stack: 40000, min: 25, ante: "bb",
             levels: () => build(LADDER, "bb", { 4: 15, 8: 15, 12: 15, 16: 45, 20: 15 }) },
  daily:   { name: "Daily regular", desc: "20,000 chips · 20 min · big blind ante", stack: 20000, min: 20, ante: "bb",
             levels: () => build(LADDER, "bb", { 4: 10, 8: 10, 12: 10, 18: 10 }) },
  deep:    { name: "Deep stack", desc: "30,000 chips · 30 min · big blind ante", stack: 30000, min: 30, ante: "bb",
             levels: () => build(DEEP, "bb", { 4: 15, 6: 15, 10: 15, 14: 15, 18: 15, 22: 15, 26: 15 }) },
  classic: { name: "Classic ante", desc: "25,000 chips · 40 min · everyone antes from level 4", stack: 25000, min: 40, ante: "classic",
             levels: () => build(CLASSIC, "classic", { 3: 10, 6: 10, 9: 30, 12: 10, 16: 10 }) },
  turbo:   { name: "Turbo", desc: "10,000 chips · 12 min · big blind ante", stack: 10000, min: 12, ante: "bb",
             levels: () => build(LADDER.slice(0, 22), "bb", { 6: 10, 12: 10 }) },
  hyper:   { name: "Hyper turbo", desc: "10,000 chips · 6 min · big blind ante", stack: 10000, min: 6, ante: "bb",
             levels: () => build(LADDER.slice(0, 20), "bb", { 10: 5 }) },
};
/* Classic ante when a ladder doesn't list one: none for the first 3 levels, then about 1/8 of the big blind, rounded to 25. */
function classicAnte(bb, i) { if (i < 3) return 0; return Math.max(25, Math.round(bb / 8 / 25) * 25); }
/* Switch a level list to another ante style. */
export function withAnte(levels, style) {
  let n = 0;
  return levels.map(l => l.brk ? l : { ...l, ante: style === "bb" ? l.bb : style === "classic" ? classicAnte(l.bb, n++) : 0, _n: n += style === "classic" ? 0 : 1 })
    .map(({ _n, ...l }) => l);
}
export const ANTE_NAMES = { bb: "Big blind ante", classic: "Classic ante (everyone)", none: "No ante" };

/* ---- Payouts (tiered). How many get paid depends on how many entered.
   paid: "pct" = a share of the field (Standard 12%, Top heavy 10%, Flat 20%), or "tables" = tables (9-handed) + extra.
   style: how steep: top heavy gives 1st the most; flat spreads it out.
   Past 9th, places pay in tiers (10-12, 13-15, 16-18, 19-27, 28-36, ...): everyone in a tier gets the same. */
export const PAYOUT_STYLES = { standard: { name: "Standard", k: .95, pct: .12 }, top: { name: "Top heavy", k: 1.2, pct: .10 }, flat: { name: "Flat", k: .7, pct: .20 } };
export function placesPaid(n, p) {
  if (p.style === "custom") return Math.min(n, (p.custom || []).filter(v => +v > 0).length);
  if (n < 2) return n;
  const s = PAYOUT_STYLES[p.style] || PAYOUT_STYLES.standard;
  const k = p.paid === "tables" ? Math.ceil(n / 9) + (+p.plus || 0) : Math.ceil(n * s.pct);
  return Math.max(1, Math.min(n, k));
}
const tiersFor = paid => {   // [[from, to], ...] 1-based places
  const t = []; for (let i = 1; i <= Math.min(9, paid); i++) t.push([i, i]);
  let f = 10; const sizes = [3, 3, 3, 9, 9, 9, 18, 18, 18, 36];
  for (let j = 0; f <= paid; j++) { const sz = sizes[Math.min(j, sizes.length - 1)]; t.push([f, Math.min(paid, f + sz - 1)]); f += sz; }
  return t;
};
/* [{ from, to, pct }] (pct of the prize pool for EACH place in the tier); adds to 100. */
export function payoutTable(n, p, add) {   // add: extra places paid on the same structure (house bubble)
  const paid = Math.min(n, placesPaid(n, p) + (p.style === "custom" ? 0 : +add || 0)), s = PAYOUT_STYLES[p.style] || PAYOUT_STYLES.standard;
  if (!paid) return [];
  if (p.style === "custom") {   // your own percents; fewer players than places: the paid places share the 100%
    const C = (p.custom || []).filter(v => +v > 0).slice(0, paid), tot = C.reduce((a, b) => a + +b, 0) || 1;
    return C.map((v, i) => ({ from: i + 1, to: i + 1, pct: +v / tot * 100 }));
  }
  const w = i => 1 / Math.pow(i, s.k);
  const tiers = tiersFor(paid).map(([a, b]) => { let sum = 0; for (let i = a; i <= b; i++) sum += w(i); return { from: a, to: b, each: sum / (b - a + 1), cnt: b - a + 1 }; });
  const tot = tiers.reduce((x, t) => x + t.each * t.cnt, 0);
  return tiers.map(t => ({ from: t.from, to: t.to, pct: t.each / tot * 100 }));
}
/* Dollar amounts, rounded down to whole dollars per place; what's left over from rounding goes to 1st (adds up to the pool). */
export function payoutMoney(n, p, pool, add) {
  const T = payoutTable(n, p, add); if (!T.length || !pool) return [];
  const rows = T.map(t => ({ ...t, amt: Math.floor(pool * t.pct / 100) }));
  const used = rows.reduce((x, r) => x + r.amt * (r.to - r.from + 1), 0); rows[0].amt += pool - used;
  return rows;
}
export const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || "th");
