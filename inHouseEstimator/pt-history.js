/* Made-up history for the test casinos: a whole year, one record a day. Worked out from the date, so it never changes and
   nothing is saved. The averages come from running the simulation (pt-sim.js, Dec 2026) for several days at a time:
   how many come in, how long they stay, what they buy in for and what they lose. Guesses on top of that: how busy each month and
   holiday is, and the house's table fee ($1.50 a hand on average; the simulation has no fee set). About 95 hands an hour at a table.
   histDay("edh", "2025-07-04") -> { date, dow (0 = Monday), note, tg, pk, tour, visits, buyin, lost, fees, rake, house } */
const C = {   // visits on an average day, hours a visit, players at a running table; poker: which days (0 = Sunday)
  edh:      { tg: 31,  tgH: 2.4, per: 3.2, pk: 43, pkH: 1.7, days: null,      tour: 38, seed: 11 },
  parkwest: { tg: 170, tgH: 2.6, per: 3.6, pk: 125, pkH: 1.9, days: [5, 6, 0], tour: 0, seed: 29 } };
const WEEK = [1.15, .65, .69, .78, .92, 1.33, 1.47], MONTH = [.95, 1, 1.05, 1.02, .98, .94, .97, .97, .96, 1, 1.02, 1.06];   // Sunday first
const nth = (y, m, wd, n) => { const d = new Date(y, m, 1, 12); d.setDate(1 + (wd - d.getDay() + 7) % 7 + 7 * (n - 1)); return d.getMonth() * 100 + d.getDate(); };
function special(d) {
  const y = d.getFullYear(), k = d.getMonth() * 100 + d.getDate(), T = nth(y, 10, 4, 4);
  const F = { 1: ["New Year's Day", 1.25], 1131: ["New Year's Eve", 1.5], 1124: ["Christmas Eve", .55], 1125: ["Christmas", .75], 1126: ["day after Christmas", 1.25], 604: ["Fourth of July", .8], [T]: ["Thanksgiving", .7], [T + 1]: ["Black Friday", 1.2],
    [nth(y, 1, 0, 2)]: ["Super Bowl Sunday", .75], [nth(y, 8, 1, 1)]: ["Labor Day", 1.3], [nth(y, 1, 1, 3)]: ["Presidents' Day", 1.25] };
  return F[k] || ["", 1];
}
export function histDay(casino, iso) {
  const c = C[casino]; if (!c) return null;
  const d = new Date(iso + "T12:00:00"), wd = d.getDay(); let x = (+iso.replace(/-/g, "") * 7 + c.seed * 7919) % 233280; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280; r(); r();
  const bell = () => (r() + r() + r() + r() - 2) / .577, [note, hol] = special(d), mood = Math.max(.55, 1 + .12 * bell()) * hol * MONTH[d.getMonth()];
  const tg = Math.round(c.tg * WEEK[wd] * mood), pk = c.days && !c.days.includes(wd) ? 0 : Math.round(c.pk * (c.days ? 1 : WEEK[wd] * .5 + .5) * mood * (1 + .08 * bell())), tour = c.tour ? Math.max(12, Math.round(c.tour * (WEEK[wd] * .4 + .6) * hol * (1 + .12 * bell()))) : 0;
  const tgIn = Math.round(tg * 335 * (1 + .1 * bell())), pkIn = Math.round(pk * 490 * (1 + .1 * bell()));
  const lost = Math.round(tgIn * Math.max(.05, .26 + .07 * bell())), rake = Math.round(pk * c.pkH / 7.5 * 85 * (1 + .06 * bell())), fees = Math.round(tg * c.tgH / c.per * 95 * 1.5 * (1 + .05 * bell()));
  return { date: iso, dow: (wd + 6) % 7, note, tg, pk, tour, visits: tg + pk + tour, buyin: tgIn + pkIn, lost: lost + rake, fees, rake, house: fees + rake };
}
export function yearOf(casino, y) { const out = []; for (const d = new Date(y, 0, 1, 12); d.getFullYear() === y; d.setDate(d.getDate() + 1)) { const h = histDay(casino, y + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")); if (h) out.push(h); } return out; }
