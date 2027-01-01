/* The push, on one phone. Nothing else runs this rotation, and a phone sleeps in a pocket: every push that went by while it was closed is made
   when it's opened again, at the time it was due, and written on the day's report. Closed a long time (the shift is over): it asks first.
   Also keeps everybody's real time in and out for the hours report: hours { "<day in>": { dealer: { in, out } } }. */
import { doc, setDoc, peek, flush } from "./store.js"; import { choose } from "./box.js";
import { rot, state, ROT_MIN, up, ready, doPush, spotsNow, isoDay, dealerAt, endAll, HR, MIN, sched } from "./pt-rotation.js";
import { nextPushAt, lastPushAt } from "./pt-push.js";
import { DEALERS } from "./people.js"; import { dayMin } from "./my.js";
const put = (n, d) => setDoc(doc({}, "x", n), d, { merge: true }); let asking = false, was = "";
const write = (k, s) => { if (Object.keys(s).length) put("downs_" + isoDay(k), { [Math.round(k / MIN) * MIN]: s }); };
export const LONG = 6 * HR;
export async function tick(ask, dragging) {
  if (!ready() || asking || dragging) return; const now = Date.now(), c = peek("clock"), tag = ROT_MIN + "@" + (+sched.rotationFrom || 0);
  if (!c.at || c.tag !== tag) { put("clock", { at: now, tag, open: now }); return hours(now); }   // first time, or the push time was changed: the clock starts over, nobody moves until its first push
  if (rot.length && now - (c.open || c.at) > LONG) { asking = true; const fresh = await ask(now - (c.open || c.at)); asking = false; const t = Date.now(); if (fresh) startOver(); return put("clock", { at: t, tag, open: t }); }
  let at = c.at, n = 0; for (let p = nextPushAt(ROT_MIN, at); p <= now && n < 400; p = nextPushAt(ROT_MIN, p + 1000)) { doPush(p); write(p, spotsNow()); at = p; n++; }
  const ds = new Date(now); ds.setHours(0, dayMin(), 0, 0); const push = lastPushAt(ROT_MIN, now), last = push && +ds <= now ? Math.max(push, +ds) : push, k = Math.round(last / MIN) * MIN; if (!n && last && now - last >= MIN && now - last <= 30 * MIN && !(peek("downs_" + isoDay(k))[k])) write(last, spotsNow());   // put on after the push: this down still counts. The day starting between two pushes gets its own column, so the day shift isn't put on yesterday's grid
  if (n || now - (c.open || 0) > 30000) put("clock", { at: n ? at : c.at, tag, open: now }); hours(now);
}
export function startOver() { const t = Date.now(), H = {}, R = {}; for (const d of rot) { const p = state[d] || {}; R[d] = { ...p, status: "out", since: null, breakAt: null, offAt: t, offDay: isoDay(t) }; if (p.inAt) (H[isoDay(p.inAt)] = H[isoDay(p.inAt)] || {})[d] = { in: p.inAt, out: null, forgot: 1 }; } put("hours", H); put("poc", R); put("rotation", { order: [], line: [] }); }
/* End my shift: everybody's clocked out now, the reports and hours stay, and the next time in starts fresh. -> true if he did */
export async function endShift() { if (await choose("End your shift?", [["ok", "End my shift"], ["", "Cancel", "ghost"]], { text: `${rot.length} ${rot.length === 1 ? "dealer gets" : "dealers get"} clocked out and the rotation stops. Your reports and hours are saved.` }) !== "ok") return false;
  await tick(async () => false); await endAll(); hours(Date.now()); put("rotation", { line: [] }); await flush(); return true; }
function hours(now) { const H = {}, had = peek("hours"); for (const [d, p] of Object.entries(state)) { if (!p || !DEALERS[d] || !p.inAt || now - p.inAt > 24 * HR) continue; const on = rot.includes(d), out = !on && p.offAt >= p.inAt ? p.offAt : null, day = isoDay(p.inAt), o = (had[day] || {})[d] || {}; if (o.forgot && o.in === p.inAt) continue; if (o.in !== p.inAt || (o.out || null) !== out) (H[day] = H[day] || {})[d] = { in: p.inAt, out, first: Math.min(o.first || p.inAt, p.inAt), ...(o.in && o.in !== p.inAt && o.out ? { more: (o.more || 0) + (o.out - o.in) } : {}) }; }
  const j = JSON.stringify(H); if (j !== "{}" && j !== was) { was = j; put("hours", H); } }
