/* The floor man himself: his shifts, the tables he named, and keeping the schedule filled in. */
import { doc, setDoc, peek, deleteField } from "./store.js";
import { FLOOR, DUAL, DEALERS, mergeStaff, nextStaffId, setLabels } from "./people.js";
const put = (n, d) => setDoc(doc({}, "x", n), d, { merge: true }), iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), mon = w => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * w); return iso(d); };
const t12 = t => { const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + (m ? ":" + String(m).padStart(2, "0") : "") + (h < 12 ? " AM" : " PM"); };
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
export function dropTable(n) { put("tablelist", { [n]: { deleted: true } }); put("tables", { [n]: { open: false } }); }
