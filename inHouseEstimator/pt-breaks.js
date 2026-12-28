/* California breaks, for the dealers (dir.ca.gov: meal periods and rest periods FAQs; Labor Code 512).
   - Lunch: 30 minutes, started before the end of the 5th hour, on a shift over 5 hours (6 or less can skip it if both agree).
     A second one before the end of the 10th hour on a shift over 10.
   - Breaks: 10 minutes for every 4 hours or most of one (none under 3 and a half hours).
   A time off the tables covers one of them: 30 minutes or more can be the lunch. Up and host are work, not a break, and sitting on
   break before the first table isn't one either. This is a reminder for the floor, not the payroll record. */
const MIN = 60000, HR = 60 * MIN;
export const LUNCH = 30 * MIN, STRETCH = 4 * HR;
export const restsFor = h => h < 3.5 ? 0 : h <= 6 ? 1 : h <= 10 ? 2 : h <= 14 ? 3 : 4;
/* One dealer's day from the saved pushes. D = { time: { dealer: spot } }. -> { from, to, breaks: [{ s, e }] } or null */
export function dayOf(D, d, len, since = 0) {
  const ks = Object.keys(D).map(Number).filter(k => k >= since).sort((a, b) => a - b), L = len * MIN, breaks = []; let from = 0, to = 0, worked = false, cur = null;
  ks.forEach((k, i) => { const v = D[k][d]; if (!v) { cur = null; return; } const nx = ks[i + 1], e = nx && nx - k <= 2 * L ? nx : k + L; if (!from) from = k; to = e;
    if (v !== "B") { worked = true; cur = null; } else if (worked) { if (cur && cur.e === k) cur.e = e; else breaks.push(cur = { s: k, e }); } });
  return from ? { from, to, breaks, worked } : null;
}
/* A whole day, for the report: what was missed. done = they've gone home (or the day is over). -> ["No lunch", ...] */
export function missed(x, start, done) {
  const from = start || x.from, h = (x.to - from) / HR, lunch = x.breaks.find(b => b.e - b.s >= LUNCH), out = [];
  if (!lunch && h > 5) out.push(done && h <= 6 ? "No lunch (6 hours or less: OK if they agreed)" : "No lunch"); else if (lunch && lunch.s - from > 5 * HR) out.push("Late lunch");
  const need = (done ? restsFor(h) : Math.floor(h / 4)) + (h > (done ? 6 : 5) ? 1 : 0) + (h > (done ? 12 : 10) ? 1 : 0);
  if (x.breaks.length < need) out.push(x.breaks.length + " of " + need + " breaks");
  return out;
}
/* Right now: does this dealer need a break they're not about to get? x = dayOf, start = when they came in, end = when their shift ends
   (0 = unknown), next = when the rotation gives them one (0 = not in sight), onBreak = since when, if they're on one.
   -> null, or { kind: "lunch" | "break", by, late, since } (since = the last time they were off a table, or came in) */
export function needs({ x, start, end, next, onBreak, now }) {
  if (onBreak) return null; const B = x ? x.breaks : [], since = B.length ? B[B.length - 1].e : start, big = B.filter(b => b.e - b.s >= LUNCH).length, long = end ? (end - start) / HR : 8, miss = by => (!next || next > by) && (!end || end > by), L = [];
  if (!big && long > 6) L.push({ kind: "lunch", by: start + 5 * HR }); else if (big === 1 && long > 10) L.push({ kind: "lunch", by: start + 10 * HR });
  L.push({ kind: "break", by: since + STRETCH });
  const n = L.filter(a => miss(a.by) || now > a.by).sort((a, b) => (b.kind === "lunch" && now > b.by) - (a.kind === "lunch" && now > a.by) || a.by - b.by)[0]; return n ? { ...n, late: now > n.by, since } : null;
}
