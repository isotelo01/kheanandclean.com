/* The break rules for dealers.
   - Lunch: 30 minutes, started in the first 5 hours, on a shift over 5 hours (6 or less can skip it). A second one by hour 10 on a shift over 10.
   - Breaks: one for every 4 hours or most of one (none under 3 and a half hours).
   - The first break of the shift is the 10-minute one and the second is lunch (his rule). After that they're 10-minute ones again.
   A time off the tables covers one of them: 30 minutes or more can be the lunch. Up and host are work, not a break, and sitting on
   break before the first table isn't one either. */
const MIN = 60000, HR = 60 * MIN;
export const LUNCH = 30 * MIN, STRETCH = 4 * HR;
export const restsFor = h => h < 3.5 ? 0 : h <= 6 ? 1 : h <= 10 ? 2 : h <= 14 ? 3 : 4;
/* What's saved for one dealer at one push: "T5" the whole down, "\u00bd T5" half of it, "\u00bd T5 > B" half a down and then a break. */
export const HALF = "\u00bd ", parts = v => String(v || "").split(" > ").filter(Boolean).map(p => p.startsWith(HALF) ? { s: p.slice(2), n: .5 } : { s: p, n: 1 }), isOff = s => s === "B" || s === "BR" || s === "HOST";
/* A down where the floor switched somebody. L = [[spot, since], ...], from the push (k) to the next one (end). His rule: 15 minutes at a table is a half
   down; less than that was a mistake, and isn't on the report (so whoever had the rest of it gets the whole down). A break counts from 10 minutes. */
export function splitDown(L, k, end) { const half = Math.min(15 * MIN, (end - k) / 2), brk = Math.min(10 * MIN, half), P = []; L.forEach(([s, t], i) => { const ms = (i + 1 < L.length ? L[i + 1][1] : end) - Math.max(t, k); if (!s || ms < (isOff(s) ? brk : half)) return; const p = P[P.length - 1]; if (p && p.s === s) p.ms += ms; else P.push({ s, ms }); });
  return P.map(p => isOff(p.s) || p.ms > end - k - half ? p.s : HALF + p.s).join(" > "); }
/* One dealer's day from the saved pushes. D = { time: { dealer: spot } }. -> { from, to, breaks: [{ s, e }] } or null */
export function dayOf(D, d, len, since = 0) {
  const ks = Object.keys(D).map(Number).filter(k => k >= since).sort((a, b) => a - b), L = len * MIN, breaks = []; let from = 0, to = 0, worked = false, cur = null;
  ks.forEach((k, i) => { const v = D[k][d]; if (!v) { cur = null; return; } const nx = ks[i + 1], e = nx && nx - k <= 2 * L ? nx : k + L; if (!from) from = k; const P = parts(v), w = (e - k) / P.length; to = P.length === 1 && P[0].n < 1 && !(nx && D[nx][d]) ? k + w / 2 : e;   // half a down and gone: they left in the middle of it
    P.forEach((p, j) => { const s = k + j * w, z = s + w; if (p.s !== "B") { worked = true; cur = null; } else if (worked) { if (cur && Math.abs(cur.e - s) < 1000) cur.e = z; else breaks.push(cur = { s, e: z }); } }); });
  return from ? { from, to, breaks, worked } : null;
}
/* A whole day, for the report: what was missed. done = they've gone home (or the day is over). -> ["No lunch", ...] */
export function missed(x, start, done) {
  const from = start || x.from, h = (x.to - from) / HR, lunch = x.breaks.slice(1).find(b => b.e - b.s >= LUNCH), out = [];
  if (!lunch && h > 5) out.push(done && h <= 6 ? "No lunch (short shift)" : "No lunch"); else if (lunch && lunch.s - from > 5 * HR) out.push("Late lunch");
  const need = (done ? restsFor(h) : Math.floor(h / 4)) + (h > (done ? 6 : 5) ? 1 : 0) + (h > (done ? 12 : 10) ? 1 : 0);
  if (x.breaks.length < need) out.push(x.breaks.length + " of " + need + " breaks");
  return out;
}
/* Right now: does this dealer need a break they're not about to get? x = dayOf, start = when they came in, end = when their shift ends
   (0 = unknown), next = when the rotation gives them one (0 = not in sight), onBreak = since when, if they're on one.
   -> null, or { kind: "lunch" | "break", by, late, since } (since = the last time they were off a table, or came in) */
export function needs({ x, start, end, next, onBreak, now }) {
  if (onBreak) return null; const B = x ? x.breaks : [], since = B.length ? B[B.length - 1].e : start, big = B.slice(1).filter(b => b.e - b.s >= LUNCH).length, long = end ? (end - start) / HR : 8, miss = by => (!next || next > by) && (!end || end > by), L = [];
  if (!big && long > 6) L.push({ kind: "lunch", by: start + 5 * HR }); else if (big === 1 && long > 10) L.push({ kind: "lunch", by: start + 10 * HR });
  L.push({ kind: "break", by: since + STRETCH });
  const n = L.filter(a => miss(a.by) || now > a.by).sort((a, b) => (b.kind === "lunch" && now > b.by) - (a.kind === "lunch" && now > a.by) || a.by - b.by)[0]; return n ? { ...n, late: now > n.by, since } : null;
}
/* What the break they're on right now is: "l" lunch or "b" a 10-minute one. at = when it started, lun = what the floor said it is ({ at, v }). */
export function kindNow(x, at, start, lun) { if (lun && lun.at === at) return lun.v ? "l" : "b"; const n = (x ? x.breaks : []).filter(b => b.s < at - 5 * MIN).length, said = lun && lun.at >= start ? lun.v : null;
  return n === 1 ? (said === true ? "b" : "l") : n === 2 && said === false ? "l" : "b"; }
