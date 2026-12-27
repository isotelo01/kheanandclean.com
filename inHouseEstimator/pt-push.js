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
