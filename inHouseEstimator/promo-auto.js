/* Promotions shared by the Floor and Promotions pages.
   - Hourly money (poker only) pays itself: while either page is open, each seated player's hourly promo money for today is saved
     to Given (one line per player, per promo, per day, kept up to date about once a minute). No Give button needed.
   - waitingFor(): logged-in (seated) players and the promotions waiting on them, for the pop-ups.
   Data: playerTracker/promos, playerTracker/promoAvail, playerTracker/promoGiven (same as promotions.html). */

export const liveMs = p => (p.totalMs || 0) + (p.status === "seated" && p.since && !p.tourney ? Date.now() - p.since : 0);   // tournament play: no hours
const dayKey = () => { const d = new Date(); return "" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); };
const lastWrite = {};

/* Is a promotion running today? "soon" before its start date, "ended" after its end date (the end date itself still counts),
   "on" otherwise. No dates: always on. */
export function promoWhen(v) { const k = dayKey(), n = d => String(d || "").replace(/-/g, "");
  return v && v.start && n(v.start) > k ? "soon" : v && v.end && n(v.end) < k ? "ended" : "on"; }

/* Hourly money earned today by player c on promo v (0 if their table isn't running one of its games). */
export function hourlyAmt(p, v, gameOf) {
  if (!p || !(v.games || []).includes(gameOf(p.table || 1))) return 0;
  return Math.floor(liveMs(p) / 3600000) * Math.floor(+v.amount || 0);   // only full hours count, whole dollars: poker players are paid by the dollar, never cents
}

/* Save hourly money as given. Returns true if anything was written. */
export function autoPayHourly({ state, promos, given, gameOf, isPlayer, nameOf, setDoc, GIVEREF, fail }) {
  const day = dayKey(), patch = {};
  for (const [pid, v] of Object.entries(promos || {})) {
    if (!v || v.type !== "hourly" || promoWhen(v) !== "on") continue;   // only pays while it's running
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

/* Free play for the best players, loaded on their card once a week (Monday's week), while the Floor page is open:
   - Top Players Free Play: $50 to the 10 players with the most hours played.
   - Big Action Free Play: $100 to the 5 players who bought in the most over the last 7 days (the cage log).
   Each lands in promoAvail (waiting on the player, green free play bubble on Floor Control) until it's used.
   The two promotions are added to the Promotions page if they aren't there; edit the amounts there. */
export const TOP_PROMOS = {
  pTopHours: { name: "Top Players Free Play", type: "freeplay", amount: 50, games: [], top: 10, by: "hours", desc: "Every week, the 10 players with the most hours played get $50 free play on their card." },
  pTopBuyin: { name: "Big Action Free Play", type: "freeplay", amount: 100, games: [], top: 5, by: "buyin", desc: "Every week, the 5 players who bought in the most over the last 7 days get $100 free play on their card." }
};
let topBusy = false;
export async function autoTopPlayers({ state, promos, isPlayer, setDoc, getDoc, cashRef, PROMREF, AVAILREF, cashTotals }) {
  if (topBusy) return; topBusy = true;
  try {
    const now = new Date(), mon = new Date(now); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const wk = mon.toISOString().slice(0, 10), add = {}, mark = {};
    for (const [pid, def] of Object.entries(TOP_PROMOS)) {
      const v = promos[pid];
      if (!v) { mark[pid] = { ...def, at: Date.now() }; continue; }   // add it this time; award on the next pass
      if (v.off || v.lastWeek === wk) continue;
      let score = {};
      if ((v.by || def.by) === "hours") { for (const [c, p] of Object.entries(state || {})) if (p && isPlayer(c)) score[c] = liveMs(p); }
      else for (let i = 0; i < 7; i++) {
        const d = new Date(now); d.setDate(d.getDate() - i); const day = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
        try { const s = await getDoc(cashRef("cash_" + day)); if (!s.exists()) continue;
          for (const t of Object.values(cashTotals(s.data().tx || {}))) if (isPlayer(t.c)) score[t.c] = (score[t.c] || 0) + t.in; } catch (e) {}
      }
      const winners = Object.entries(score).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]).slice(0, +v.top || def.top).map(([c]) => c);
      winners.forEach((c, i) => { add["a" + Date.now() + pid + i] = { card: c, promo: pid, at: Date.now(), auto: true, week: wk }; });
      mark[pid] = { lastWeek: wk, lastWinners: winners };
    }
    if (Object.keys(mark).length) await setDoc(PROMREF, mark, { merge: true });
    if (Object.keys(add).length) await setDoc(AVAILREF, add, { merge: true });
  } catch (e) {} finally { topBusy = false; }
}
