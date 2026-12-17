/* Cash tracking for Title 31 (buy-ins, chips sold and cashed, the multiple transaction log), shared by the Cage page,
   Dealer Control and the test casino. No Firebase in here: each page saves with its own setDoc.

   Data, per casino:
     playerTracker/cash             { dayStart, mtl, warn }                 the settings (Cage page, Settings tab)
     playerTracker/cash_YYYY-MM-DD  { tx:  { id: { c, n, k: "in" | "out", a, at, by, tb, sn, who, sim, void } },
                                      sar: { id: { c, n, amt, note, who, at, sim, void } } }   one document per game day
       c = player's card number, n = their name then, a = dollars, by = "dealer" | "cage" | "sim",
       tb / sn = table and seat (dealer entries), who = staff member, void = taken back (kept, crossed out).

   A game day is 24 hours starting at the hour set in the settings (4 AM to start with): 2 AM Saturday still belongs to
   Friday's game day. Cash in and cash out are added up separately, per player, per game day. */
export const CASH_DEFAULTS = { dayStart: 4, mtl: 3000, warn: 8000, guestDesc: 3000, trayRed: 2000, trayMax: 5000 };   // trayRed: a dealer's tray turns red / alerts the floor; trayMax: most a tray should ever hold   // guestDesc: a guest (no player's card) at or over this needs a written description
export const CTR = 10000;       // federal line: more than $10,000 cash in, or cash out, by one person in one game day
export const SAR_MIN = 5000;    // suspicious activity reports start at $5,000
export const DEALER_MAX = 5000; // the most a dealer can enter at the table; over that the floor is called

const hourOf = v => { const h = Math.floor(+v); return h >= 0 && h <= 23 ? h : CASH_DEFAULTS.dayStart; };
const dollars = (v, d) => (+v > 0 ? Math.round(+v) : d);
/* A typed amount ("$2,500", "2500.50") as a number, or 0 when it isn't one. */
export const parseAmount = v => { const n = Math.round(parseFloat(String(v == null ? "" : v).replace(/[$,\s]/g, "")) * 100) / 100; return n > 0 && n < 1e7 ? n : 0; };
/* The saved settings with anything missing filled in. */
export const cashSettings = v => ({ dayStart: hourOf((v || {}).dayStart ?? CASH_DEFAULTS.dayStart), mtl: dollars((v || {}).mtl, CASH_DEFAULTS.mtl), warn: dollars((v || {}).warn, CASH_DEFAULTS.warn), guestDesc: dollars((v || {}).guestDesc, CASH_DEFAULTS.guestDesc), trayRed: dollars((v || {}).trayRed, CASH_DEFAULTS.trayRed), trayMax: dollars((v || {}).trayMax, CASH_DEFAULTS.trayMax) });

const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
/* Which game day a moment belongs to (YYYY-MM-DD of the day it started on). */
export function gameDay(ms = Date.now(), startHour = CASH_DEFAULTS.dayStart) {
  const d = new Date(ms); if (d.getHours() < startHour) d.setDate(d.getDate() - 1);
  return iso(d);
}
/* When a game day starts and stops (ms). */
export function dayBounds(day, startHour = CASH_DEFAULTS.dayStart) {
  const [y, m, d] = day.split("-").map(Number);
  return [new Date(y, m - 1, d, startHour).getTime(), new Date(y, m - 1, d + 1, startHour).getTime()];
}
export const shiftDay = (day, by) => { const [y, m, d] = day.split("-").map(Number); return iso(new Date(y, m - 1, d + by, 12)); };
export const cashDocName = day => "cash_" + day;
export const newId = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const usd = n => { n = +n || 0; return "$" + (n % 1 ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString("en-US")); };   // cents only when there are any
export const hourLabel = h => ((h + 11) % 12 + 1) + (h < 12 ? " AM" : " PM");
export const dayLabel = day => { const [y, m, d] = day.split("-").map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }); };
export const timeLabel = ms => new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/* Add up a game day: one row per player. { card: { c, n, in, out, count, bigIn, bigOut, first, last, list: [[id, tx]...] } } */
export function cashTotals(tx) {
  const out = {};
  for (const [id, t] of Object.entries(tx || {})) {
    if (!t || !t.c || !(+t.a > 0)) continue;
    const p = out[t.c] = out[t.c] || { c: t.c, n: t.n || t.c, in: 0, out: 0, count: 0, bigIn: 0, bigOut: 0, first: t.at, last: t.at, list: [] };
    p.list.push([id, t]);
    if (t.void) continue;
    if (t.k === "out") { p.out += +t.a; p.bigOut = Math.max(p.bigOut, +t.a); } else { p.in += +t.a; p.bigIn = Math.max(p.bigIn, +t.a); }
    p.count++; p.first = Math.min(p.first, t.at); p.last = Math.max(p.last, t.at); if (t.n) p.n = t.n;
  }
  for (const p of Object.values(out)) p.list.sort((a, b) => b[1].at - a[1].at);
  return out;
}
/* Where a running total stands: "" under the log line, "mtl" on the log (yellow), "warn" getting close to $10,000 (red),
   "ctr" over $10,000 (a currency transaction report is needed). */
export const cashLevel = (amt, S) => amt > CTR ? "ctr" : amt >= S.warn ? "warn" : amt >= S.mtl ? "mtl" : "";
export const LEVEL_COLOR = { "": "#fff", mtl: "#facc15", warn: "#f87171", ctr: "#f87171" };
export const LEVEL_TEXT = { "": "", mtl: "On the log", warn: "Close to $10,000", ctr: "Over $10,000: CTR" };
/* The worse of a player's two totals. */
export const playerLevel = (p, S) => { const a = cashLevel(p.in, S), b = cashLevel(p.out, S), R = ["", "mtl", "warn", "ctr"]; return R[Math.max(R.indexOf(a), R.indexOf(b))]; };
/* On the multiple transaction log: one transaction at the line, or several adding up to it (in or out). */
export const onLog = (p, S) => p.in >= S.mtl || p.out >= S.mtl;
