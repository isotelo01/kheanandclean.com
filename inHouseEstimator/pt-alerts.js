// Floor Alerts (Player Tracker): things the floor should look at today.
//  - Hours disputes: a player taps "Dispute" under their hours (player page).
//  - MTL: a player's buy-ins this game day reach the casino's log line (Cage settings, $3,000 by default). Top of the list;
//    the floor or a chip runner writes a description of the player to clear it (saved as desc_<key>).
//  - Dealer cash: buy-ins a dealer has taken (all their downs, since the floor last picked up their cash) reach DEALER_CASH.
//  - Fills: a dealer's Chips call (Dealer Control) goes to the floor; the floor sends it to the cage (playerTracker/fills);
//    the cage or a chip runner marks it Delivered.
//  - Big rewards: a player's rewards given this game day add up to REWARD_MIN or more (Promotions).
// The floor clears an alert with Done; that's saved as ack_<key> on the same document, so it stays cleared everywhere.
// Used by floor-alerts.html (the list) and waitlist.html (Floor Control's notification bubble).
import { tLbl } from "./pt-people.js";
import { cashSettings, gameDay, cashDocName, cashTotals, usd } from "./pt-cash.js";

export const ALERTS_DOC = "floorAlerts";   // { <id>: { k: "dispute", c, n, hrs, at }, ack_<key>: <ms> }
export const REWARD_MIN = 50;              // rewards today at or over this show up
export const DEALER_CASH = 2000;           // dealer cash alert
export const KEEP_MS = 8 * 3600000;        // for the simulation: every alert drops off after 8 hours

/* Build the open alerts (newest first). */
/* Est. cash per dealer name: dealer buy-ins today since the floor last cleared that dealer (alerts["dclr_" + name]). */
export function dealerCash(tx, alerts = {}) {
  const out = {};
  for (const t of Object.values(tx || {})) {
    if (!t || t.void || t.k === "out" || t.by !== "dealer" || !t.who || !(+t.a > 0)) continue;
    if ((t.at || 0) <= (alerts["dclr_" + t.who] || 0)) continue;
    const d = out[t.who] = out[t.who] || { amt: 0, at: 0 }; d.amt += +t.a; d.at = Math.max(d.at, t.at || 0);
  }
  return out;
}
const FILL_MS = 30 * 60000;   // a Chips call counts for 30 minutes, like on the floor plan
export function buildAlerts({ alerts = {}, tx = {}, given = {}, calls = {}, fills = {}, S, day, nameOf = c => c }) {
  const out = [], acked = k => !!alerts["ack_" + k];
  for (const [id, a] of Object.entries(alerts)) {
    if (!a || a.k !== "dispute" || acked(id)) continue;
    out.push({ key: id, kind: "dispute", c: a.c, n: a.n || nameOf(a.c), at: a.at || 0,
      text: "Disputes their hours" + (a.hrs ? " (showing " + a.hrs + ")" : "") });
  }
  for (const [id, a] of Object.entries(alerts)) {   // time added to a player that looks off (too much, or too many too fast): a manager reviews it
    if (!a || a.k !== "review" || acked(id)) continue;
    out.push({ key: id, kind: "review", c: a.c, n: a.n || nameOf(a.c), at: a.at || 0, text: a.text || "Time added: review" });
  }
  for (const p of Object.values(cashTotals(tx))) {
    const key = "b_" + day + "_" + p.c;
    const guest = /^guest_/.test(p.c || ""), line = guest ? Math.min(S.mtl, S.guestDesc) : S.mtl;   // guests: description needed at the floor's guest line
    if (p.in >= line && !acked(key)) out.push({ key, kind: "mtl", c: p.c, n: p.n || nameOf(p.c), at: p.last || 0, guest, needDesc: guest && p.in >= S.guestDesc,
      text: "Buy-ins today: " + usd(p.in) + (p.bigIn ? " (biggest " + usd(p.bigIn) + ")" : "") });
  }
  const rw = {};
  for (const g of Object.values(given)) {
    if (!g || !g.card || !(+g.amount > 0)) continue;
    if ((g.day || gameDay(g.at || 0, S.dayStart)) !== day) continue;
    const r = rw[g.card] = rw[g.card] || { amt: 0, at: 0, n: g.name };
    r.amt += +g.amount; r.at = Math.max(r.at, g.at || 0);
  }
  for (const [c, r] of Object.entries(rw)) {
    const key = "r_" + day + "_" + c;
    if (r.amt >= REWARD_MIN && !acked(key)) out.push({ key, kind: "reward", c, n: r.n || nameOf(c), at: r.at, text: "Rewards today: " + usd(r.amt) });
  }
  for (const [who, d] of Object.entries(dealerCash(tx, alerts))) {
    const key = "dc_" + day + "_" + who.replace(/[^\w]/g, "") + "_" + (alerts["dclr_" + who] || 0);
    if (d.amt >= (S.trayRed || DEALER_CASH) && !acked(key)) out.push({ key, kind: "dcash", who, c: "", n: who, at: d.at, text: "Dealer holding about " + usd(d.amt) + " in cash" });
  }
  for (const [id, c] of Object.entries(calls)) {
    if (!c || c.kind !== "chips" || acked(id) || Date.now() - (c.at || 0) > FILL_MS) continue;
    out.push({ key: id, kind: "fill", t: c.t, c: "", n: tLbl(c.t), at: c.at || 0, text: "Dealer wants a fill" });
  }
  for (const [id, f] of Object.entries(fills)) {
    if (!f || f.done) continue;
    out.push({ key: id, kind: "cage", t: f.t, c: "", n: tLbl(f.t), at: f.at || 0, text: "Fill sent to the cage" + (f.by ? " by " + f.by : "") });
  }
  const cut = Date.now() - KEEP_MS;
  return out.filter(a => a.at >= cut).sort((a, b) => (b.kind === "mtl") - (a.kind === "mtl") || b.at - a.at);   // MTLs first
}

/* Keep the alerts live. doc = the page's casino-aware doc(); cb(list) runs on every change. Returns a stop function. */
export function watchAlerts({ db, doc, onSnapshot, nameOf, cb }) {
  let alerts = {}, tx = {}, given = {}, calls = {}, fills = {}, S = cashSettings({}), day = gameDay(Date.now(), S.dayStart), stopTx = null;
  const run = () => cb(buildAlerts({ alerts, tx, given, calls, fills, S, day, nameOf }), { tx, alerts, S });
  const watchDay = () => {
    if (stopTx) stopTx();
    stopTx = onSnapshot(doc(db, "playerTracker", cashDocName(day)), s => { tx = (s.exists() && s.data().tx) || {}; run(); }, () => {});
  };
  const stops = [
    onSnapshot(doc(db, "playerTracker", ALERTS_DOC), s => { alerts = s.exists() ? s.data() : {}; run(); }, () => {}),
    onSnapshot(doc(db, "playerTracker", "calls"), s => { calls = s.exists() ? s.data() : {}; run(); }, () => {}),
    onSnapshot(doc(db, "playerTracker", "fills"), s => { fills = s.exists() ? s.data() : {}; run(); }, () => {}),
    onSnapshot(doc(db, "playerTracker", "promoGiven"), s => { given = s.exists() ? s.data() : {}; run(); }, () => {}),
    onSnapshot(doc(db, "playerTracker", "cash"), s => { S = cashSettings(s.exists() ? s.data() : {}); const d = gameDay(Date.now(), S.dayStart); if (d !== day) { day = d; watchDay(); } run(); }, () => {})
  ];
  watchDay();
  const tick = setInterval(() => { const d = gameDay(Date.now(), S.dayStart); if (d !== day) { day = d; watchDay(); } run(); }, 60000);   // new game day, and drop alerts past 8 hours
  return () => { stops.forEach(f => f()); if (stopTx) stopTx(); clearInterval(tick); };
}
