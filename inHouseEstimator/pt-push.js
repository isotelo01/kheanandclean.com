/* The dealer push clock, shared by every Player Tracker page and the simulation. The rotation time (minutes at each table)
   is the casino's own: typed on Dealer Rotation or Dealer Schedule, saved as "rotation" on playerTracker/dealerSched, 40 to
   start. Pushes count from 1:00 AM: at 40 that's 1:00, 1:40, 2:20 ... (a time that doesn't divide into 24 hours starts over at 1 AM). */
const MIN = 60000, DAY = 1440;
export const PUSH_MIN = 5, PUSH_MAX = 240;
export const pushLen = sched => { const v = Math.round(+(sched && sched.rotation)); return v >= PUSH_MIN && v <= PUSH_MAX ? v : 40; };
const at1 = t => { const d = new Date(t - 60 * MIN); return { d, m: d.getHours() * 60 + d.getMinutes() }; };   // minutes since 1 AM
export const nextPushAt = (len, t = Date.now()) => { const { d, m } = at1(t); return t + (Math.min(len - m % len, DAY - m) * 60 - d.getSeconds()) * 1000 - d.getMilliseconds(); };
export const lastPushAt = (len, t = Date.now()) => { const { d, m } = at1(t); return t - (m % len * 60 + d.getSeconds()) * 1000 - d.getMilliseconds(); };
export const pushClock = ms => { ms = Math.max(0, ms); return Math.floor(ms / MIN) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0"); };
/* One push each time, whoever gets there first: any open Floor Control or Dealer Rotation page, or the simulation. True = you do it.
   After the rotation time changes, the clock just starts over on the new time; nobody moves until its first push. */
export async function claimPush(runTransaction, db, rotRef, len) {
  const { d, m } = at1(Date.now()), k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() + "#" + Math.floor(m / len) + "/" + len;
  return runTransaction(db, async tx => { const s = await tx.get(rotRef), had = s.exists() ? s.data().pushKey : null; if (had === k) return false;
    tx.set(rotRef, { pushKey: k }, { merge: true }); return !!had && had.split("/")[1] === String(len); });
}

/* Spots in the rotation: "T5" = dealing table 5, "B" = break, "BR" = brush (off the tables like a break, but the dealer stays on
   the floor and helps), "" = out of the rotation. Brush is a break record whose brush time is its break time, so an old one
   left on a dealer never counts. */
export const isBrush = p => !!(p && p.status === "break" && !p.redBrk && p.brush && p.brush === p.breakAt);
/* Host: posted as the host, out of the push until the floor moves them. Kept like a red break (redBrk) so everything that skips those skips a host too. */
export const isHost = p => !!(p && p.status === "break" && p.host && p.host === p.breakAt);
export const isRest = s => s === "B" || s === "BR";
/* The floor's rule: no more than 3 tables in a row (a string), then a break or brush. The longest string in a line of spots,
   going around (the last spot leads back to the first). */
export const STRING_MAX = 3;
export function longString(spots) { if (!spots.some(isRest)) return spots.length; let best = 0, run = 0; for (const s of [...spots, ...spots]) { run = isRest(s) ? 0 : run + 1; best = Math.max(best, run); } return best; }
/* The same line with the breaks spread out: table, table, table, break. list = [[who, spot]]. */
export function spaceOut(list) { const T = list.filter(x => !isRest(x[1])), R = list.filter(x => isRest(x[1])), out = []; if (!R.length) return list;
  while (T.length || R.length) { if (T.length) out.push(...T.splice(0, Math.min(STRING_MAX, Math.max(1, Math.ceil(T.length / Math.max(1, R.length)))))); if (R.length) out.push(R.shift()); else if (T.length > 0 && !R.length) { out.push(...T.splice(0)); } }
  return out; }

/* Did this dealer already leave the shift that started at st? By the time they left (offAt), so somebody who goes home after midnight
   still comes in for that evening's shift. Older records only have the day (offDay / eoDay). */
const dayIso = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export function leftShift(p, st) { if (!p || !(p.offDay || p.eoDay)) return false; if (p.offAt && dayIso(p.offAt) === (p.offDay || p.eoDay)) return p.offAt >= st; const k = dayIso(st); return p.offDay === k || p.eoDay === k; }
