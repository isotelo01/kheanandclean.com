/* Shifts (Shifts page): each department's shifts and their hours, so reports can be split by shift.
   playerTracker/shifts { depts: { "Incidents": [{ n: "Swing", s: "14:00", e: "22:00" }, ...], ... } }
   shiftOf(depts, "Incidents", time) -> "Swing" (or "" if no shift covers it). Shifts can run past midnight. */
export const SHIFT_DEF = {
  "Floor": [{ n: "Day", s: "06:00", e: "14:00" }, { n: "Swing", s: "14:00", e: "22:00" }, { n: "Grave", s: "22:00", e: "06:00" }],
  "Dealers": [{ n: "Day", s: "06:00", e: "14:00" }, { n: "Swing", s: "14:00", e: "22:00" }, { n: "Grave", s: "22:00", e: "06:00" }],
  "Incidents": [{ n: "Day", s: "06:00", e: "14:00" }, { n: "Swing", s: "14:00", e: "22:00" }, { n: "Grave", s: "22:00", e: "06:00" }],
  "MTL": [{ n: "Day", s: "06:00", e: "14:00" }, { n: "Swing", s: "14:00", e: "22:00" }, { n: "Grave", s: "22:00", e: "06:00" }],
  "Cage reports": [{ n: "Day", s: "06:00", e: "14:00" }, { n: "Swing", s: "14:00", e: "22:00" }, { n: "Grave", s: "22:00", e: "06:00" }],
  "Security": [{ n: "Day", s: "06:00", e: "14:00" }, { n: "Swing", s: "14:00", e: "22:00" }, { n: "Grave", s: "22:00", e: "06:00" }]
};
const mins = hm => { const [h, m] = String(hm || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
export function shiftOf(depts, dept, t) {
  const L = (depts && depts[dept]) || SHIFT_DEF[dept] || [], d = new Date(t), m = d.getHours() * 60 + d.getMinutes();
  const hit = L.find(x => { const s = mins(x.s), e = mins(x.e); return s === e || (s < e ? m >= s && m < e : m >= s || m < e); });
  return hit ? hit.n : "";
}

/* Who's on right now, from the Dealer Schedule (playerTracker/dealerSched): { staff number: { st, en, role } }. Any job (role: what they're working as). Looks at today's
   shifts, and yesterday's that run past midnight. */
export function onDuty(sched, now = new Date()) {
  const out = {}, W = (sched && sched.weeks) || {}, T = (sched && sched.shifts) || {};
  for (const back of [0, 1]) { const d = new Date(now); d.setDate(d.getDate() - back); const wd = (d.getDay() + 6) % 7, mon = new Date(d); mon.setDate(d.getDate() - wd);
    for (const [id, row] of Object.entries(W[new Date(mon - mon.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)] || {})) { const sh = T[row && row[wd]]; if (!sh || !sh.start || !sh.end) continue;
      const at = t => { const [h, m] = t.split(":").map(Number), x = new Date(d); x.setHours(h, m, 0, 0); return x; }, st = at(sh.start), en = at(sh.end); if (en <= st) en.setDate(en.getDate() + 1);
      if (now >= st && now < en) out[id] = { st: +st, en: +en, role: sh.role || "dealer" }; } }
  return out;
}
