/* The floor man himself: his shifts, the tables he named, and keeping the schedule filled in. */
import { doc, setDoc, peek, deleteField } from "./store.js";
import { FLOOR, DUAL, DEALERS, mergeStaff, nextStaffId, setLabels } from "./people.js";
const put = (n, d) => setDoc(doc({}, "x", n), d, { merge: true }), iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), mon = w => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * w); return iso(d); };
const t12 = t => { const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + (m ? ":" + String(m).padStart(2, "0") : "") + (h < 12 ? " AM" : " PM"); };
/* When the day starts: the grid and the reports run from there to the same time the next day. It's the first dealers coming in on the schedule (the
   earliest shift anybody has that starts between 4 AM and noon), or the time put in Settings. 6:45 until there's a schedule. */
const mins = t => { const m = /^(\d\d?):(\d\d)$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : -1; }, hm = n => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
export const schedStart = () => { const S = peek("dealerSched"), sh = S.shifts || {}, used = new Set(Object.entries(S.weeks || {}).filter(([k]) => k >= mon(-1)).flatMap(([, w]) => Object.entries(w || {}).filter(([id]) => DEALERS[id]).flatMap(([, r]) => Object.values(r || {})))); const L = [...used].map(id => sh[id]).filter(s => s && (s.role || "dealer") === "dealer").map(s => mins(s.start)).filter(n => n >= 240 && n < 720); return L.length ? hm(Math.min(...L)) : ""; };
export const dayMin = () => { const n = mins(peek("room").dayStart); return n >= 0 ? n : mins(schedStart() || "06:45"); };
/* The first push of the day, as a time ("07:00"). Saved as the moment it last came around, which is what every push counts from. */
export const pushStart = () => { const f = +peek("dealerSched").rotationFrom; return f ? hm(new Date(f).getHours() * 60 + new Date(f).getMinutes()) : "07:00"; };
export const pushFromAt = t => { const d = new Date(); d.setHours(0, mins(t), 0, 0); if (+d > Date.now()) d.setDate(d.getDate() - 1); return +d; };
/* Which shift a time belongs to, by when they come in: day 7 to 3, swing 3 to 11, graveyard 11 to 7, and people come in early. */
export const SHIFTS = { d: "Day shift", s: "Swing shift", g: "Graveyard" }, shiftOf = t => { const h = new Date(t).getHours() + new Date(t).getMinutes() / 60; return h >= 5 && h < 13 ? "d" : h >= 13 && h < 21 ? "s" : "g"; };
/* Each dealer's shift: what the floor said, or the one they come in on the most (the schedule, and when they were really put on). */
export function shiftTags() { const N = {}, add = (d, x, n) => { (N[d] = N[d] || {})[x] = (N[d][x] || 0) + n; }, S = peek("dealerSched"), A = peek("staffAdded"), out = {}; for (const W of Object.values(peek("hours"))) for (const [d, h] of Object.entries(W || {})) if (h && h.in && Date.now() - h.in < 36 * 864e5) add(d, shiftOf(h.first || h.in), 1);
  for (const W of Object.values(S.weeks || {})) for (const [d, r] of Object.entries(W || {})) for (const id of Object.values(r || {})) { const s = (S.shifts || {})[id]; if (s && s.start && (s.role || "dealer") === "dealer") add(d, shiftOf(+new Date("2026-01-01T" + s.start)), .5); }
  for (const d of Object.keys(DEALERS)) out[d] = (A[d] || {}).sh || Object.entries(N[d] || {}).sort((x, y) => y[1] - x[1]).map(x => x[0])[0] || ""; return out; }
export const room = () => peek("room"), saveRoom = d => put("room", d), me = () => { const m = room().me || {}; return { ...m, id: m.id && (FLOOR[m.id] || DEALERS[m.id]) ? m.id : Object.keys({ ...FLOOR, ...Object.fromEntries(DUAL.map(d => [d, DEALERS[d]])) }).find(id => m.name && (FLOOR[id] || DEALERS[id]).toLowerCase() === m.name.toLowerCase()) || "" }; };
/* Schedules repeat: a week with nobody on it yet is the week before it again. */
export async function roll() { const S = peek("dealerSched"), W = S.weeks || {}, P = {}; let src = null; if (S.repeat) for (let w = -10; w < 4; w++) { const k = mon(w); if (W[k] && Object.values(W[k]).some(r => r && Object.keys(r).length)) src = W[k]; else if (src && w >= 0) P[k] = src; } if (Object.keys(P).length) await put("dealerSched", { weeks: P }); await mine(); }
/* Shifts he put in himself (days = { 0 Monday .. 6: ["22:45", "07:45"] }): on the schedule as his, like anybody's. */
export async function mine() { const m = room().me || {}; if (!m.days) return; const S = peek("dealerSched"); let id = me().id; if (!id || !FLOOR[id]) { id = nextStaffId("floor"); const p = { name: m.name || "Me", role: "floor", at: Date.now() }; mergeStaff({ ...peek("staffAdded"), [id]: p }); await put("staffAdded", { [id]: p }); } if (m.id !== id) await saveRoom({ me: { id } });
  const sh = {}, W = {}; for (let w = 0; w < 4; w++) { const k = mon(w), had = ((S.weeks || {})[k] || {})[id] || {}; for (let i = 0; i < 7; i++) { const d = m.days[i]; let v = ""; if (d) { v = "xf" + d.join("_").replace(/:/g, ""); if (!(S.shifts || {})[v]) sh[v] = { role: "floor", name: "Floor " + t12(d[0]), start: d[0], end: d[1], color: "#E3B64A", at: 2000, need: 0, needs: [0, 0, 0, 0, 0, 0, 0] }; } if ((had[i] || "") !== v) ((W[k] = W[k] || {})[id] = W[k][id] || {})[i] = v || deleteField(); } }
  if (Object.keys(sh).length || Object.keys(W).length) await put("dealerSched", { shifts: sh, weeks: W }); }

/* Tables are only names here. */
const T = () => Object.entries(peek("tablelist")).filter(([, t]) => t && !t.deleted).map(([n, t]) => ({ n, label: t.label })).sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })), clean = v => String(v).replace(/[<>&"]/g, "").replace(/\s+/g, " ").trim().slice(0, 12);
const has = (v, but) => T().find(t => t.n !== but && t.label.toLowerCase() === v.toLowerCase());
export const tables = T;
export function addTable(v) { v = clean(v); if (!v || has(v)) return 0; const n = Math.max(0, ...Object.keys(peek("tablelist")).map(Number)) + 1; put("tablelist", { [n]: { label: v, game: "Table" } }); setLabels(peek("tablelist")); return n; }
export function renameTable(n, v) { v = clean(v); if (!v || has(v, String(n))) return false; put("tablelist", { [n]: { label: v } }); setLabels(peek("tablelist")); return true; }
export function dropTable(n) { const on = Object.entries(peek("poc")).filter(([, p]) => p && p.status === "seated" && +p.table === +n); if (on.length) put("poc", Object.fromEntries(on.map(([d]) => [d, { status: "break", breakAt: Date.now(), seat: null, since: null }])));   // whoever was on it goes on break
  put("tablelist", { [n]: { deleted: true } }); put("tables", { [n]: { open: false } }); }
/* Dealers taken off for good: gone from every list and from the schedule. Old reports keep their hours. */
export async function takeOff(ids) { const now = Date.now(), A = peek("staffAdded"), N = {}, W = {}; for (const id of ids) N[id] = { gone: now }; for (const [k, w] of Object.entries(peek("dealerSched").weeks || {})) for (const id of ids) if (w && w[id]) (W[k] = W[k] || {})[id] = deleteField();
  mergeStaff({ ...A, ...Object.fromEntries(ids.map(id => [id, { ...(A[id] || {}), gone: now }])) }); await put("staffAdded", N); if (Object.keys(W).length) await put("dealerSched", { weeks: W }); }
