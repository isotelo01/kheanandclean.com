/* Tournament dates: one date, or a repeat (daily, certain weekdays, every other week, or 1st/2nd/3rd/4th/last
   weekday of the month). t.date is the one date, or the day the repeat starts. t.repeat = { type, days, nth, wd, until }.
     once     - just t.date
     daily    - every day
     weekly   - days: [0-6] (0 = Sunday), any mix, e.g. every Friday, or Mon/Wed/Fri
     biweekly - days: [0-6], every other week counting from the start week
     monthly  - nth: [1,2,3,4,5] (5 = last) and days: [0-6], e.g. 1st Saturday, or 2nd + 4th Saturday */
export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAYS_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const NTH = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "Last" };
const dayOf = iso => new Date(iso + "T12:00");
export const isoOf = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

/* Does tournament t run on this date (YYYY-MM-DD)? */
export function runsOn(t, iso) {
  const r = t.repeat || { type: "once" };
  if (!r.type || r.type === "once") return t.date === iso;
  if (t.date && iso < t.date) return false;
  if (r.until && iso > r.until) return false;
  const d = dayOf(iso), wd = d.getDay(), days = r.days || [];
  if (r.type === "daily") return true;
  if (r.type === "weekly") return days.includes(wd);
  if (r.type === "biweekly") {
    if (!days.includes(wd) || !t.date) return false;
    const s = dayOf(t.date); s.setDate(s.getDate() - s.getDay());   // start of the first week
    return Math.floor(Math.round((d - s) / 864e5) / 7) % 2 === 0;
  }
  if (r.type === "monthly") {
    if (!days.includes(wd)) return false;
    const n = Math.floor((d.getDate() - 1) / 7) + 1;                  // which one of this weekday in the month
    const last = d.getDate() + 7 > new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return (r.nth || []).some(k => +k === n || (+k === 5 && last));
  }
  return false;
}
/* Next date it runs, today or later (looks a year ahead). */
export function nextRun(t, fromIso) {
  const d = dayOf(fromIso || isoOf(new Date()));
  for (let i = 0; i < 400; i++) { const k = isoOf(d); if (runsOn(t, k)) return k; d.setDate(d.getDate() + 1); }
  return "";
}
const list = a => a.length < 3 ? a.join(" & ") : a.slice(0, -1).join(", ") + " & " + a[a.length - 1];
/* Plain words, e.g. "Every Friday", "2nd & 4th Saturday", "Daily". */
export function repeatText(t) {
  const r = t.repeat || { type: "once" }, days = (r.days || []).slice().sort();
  if (!r.type || r.type === "once") return "";
  if (r.type === "daily") return "Daily";
  const dn = list(days.map(i => DAYS_FULL[i]));
  if (r.type === "weekly") return days.length === 7 ? "Daily" : "Every " + dn;
  if (r.type === "biweekly") return "Every other " + dn;
  if (r.type === "monthly") return list((r.nth || []).slice().sort().map(k => NTH[k])) + " " + dn + " of the month";
  return "";
}
