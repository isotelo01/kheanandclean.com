/* Promotions shared by the Floor and Promotions pages.
   - Hourly money (poker only) pays itself: while either page is open, each seated player's hourly promo money for today is saved
     to Given (one line per player, per promo, per day, kept up to date about once a minute). No Give button needed.
   - waitingFor(): logged-in (seated) players and the promotions waiting on them, for the pop-ups.
   Data: playerTracker/promos, playerTracker/promoAvail, playerTracker/promoGiven (same as promotions.html). */

export const liveMs = p => (p.totalMs || 0) + (p.status === "seated" && p.since && !p.tourney ? Date.now() - p.since : 0);   // tournament play: no hours
const dayKey = () => { const d = new Date(); return "" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); };
const lastWrite = {};

/* Hourly money earned today by player c on promo v (0 if their table isn't running one of its games). */
export function hourlyAmt(p, v, gameOf) {
  if (!p || !(v.games || []).includes(gameOf(p.table || 1))) return 0;
  return Math.floor(liveMs(p) / 3600000) * (+v.amount || 0);   // only full hours count: no partial dollars
}

/* Save hourly money as given. Returns true if anything was written. */
export function autoPayHourly({ state, promos, given, gameOf, isPlayer, nameOf, setDoc, GIVEREF, fail }) {
  const day = dayKey(), patch = {};
  for (const [pid, v] of Object.entries(promos || {})) {
    if (!v || v.type !== "hourly") continue;
    for (const [c, p] of Object.entries(state || {})) {
      if (!p || !isPlayer(c) || gameOf(p.table || 1) !== "Poker") continue;   // hourly money is poker only
      const amt = hourlyAmt(p, v, gameOf);
      if (amt <= 0) continue;
      const id = "h" + day + "_" + pid + "_" + c, had = given[id];
      if (had && +had.amount >= amt) continue;
      if (had && Date.now() - (lastWrite[id] || 0) < 60000) continue;   // keep it to about once a minute per player
      lastWrite[id] = Date.now();
      patch[id] = given[id] = { card: c, name: nameOf(c), promo: pid, promoName: v.name, amount: amt, note: "Hourly, paid automatically", auto: true, day, at: Date.now() };
    }
  }
  if (!Object.keys(patch).length) return false;
  setDoc(GIVEREF, patch, { merge: true }).catch(fail || (() => {}));
  return true;
}

/* Seated players with promotions waiting on them: [{ c, p, items: [{ id, v, amt }] }], by table then seat. */
export function waitingFor({ state, promos, avail, gameOf }) {
  const by = {};
  for (const [id, a] of Object.entries(avail || {})) if (a && a.card && promos[a.promo]) (by[a.card] = by[a.card] || []).push([id, a]);
  return Object.entries(state || {}).filter(([c, p]) => p && p.status === "seated" && by[c])
    .sort((a, b) => (a[1].table || 1) - (b[1].table || 1) || (a[1].seat || 0) - (b[1].seat || 0))
    .map(([c, p]) => ({ c, p, items: by[c].sort((x, y) => x[1].at - y[1].at).map(([id, a]) => { const v = promos[a.promo];
      return { id, v, amt: v.type === "hourly" ? hourlyAmt(p, v, gameOf) : +v.amount || 0 }; }) }));
}
