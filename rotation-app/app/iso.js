/* An isolated string: a few tables that only certain dealers deal. They push in their own circle and the rest of the rotation goes around without them.
   Set in Settings, kept on the room: iso { on, tables: ["3"], dealers: [ids], end: "top" | "bottom", at }.
   Who's in it follows the tables: whoever the floor seats on one of its tables is in, and one of its dealers seated anywhere else is out. */
import { peek, doc, setDoc } from "./store.js";
export const iso = () => { const v = peek("room").iso; return v && v.on ? v : null; };
const save = dealers => { setDoc(doc({}, "x", "room"), { iso: { dealers } }, { merge: true }).catch(() => {}); };
export const isoD = d => { const v = iso(); return !!v && v.dealers.includes(d); }, isoT = n => { const v = iso(); return !!v && v.tables.includes(String(n)); };
/* A line of dealers -> the lines that push by themselves. */
export const groups = L => { const v = iso(); return v ? [L.filter(d => v.dealers.includes(d)), L.filter(d => !v.dealers.includes(d))] : [L]; };
export const main = L => { const v = iso(); return v ? L.filter(d => !v.dealers.includes(d)) : L; };
const ends = (a, b, v) => v.end === "top" ? [...a, ...b] : [...b, ...a];
export const tidy = L => { const v = iso(); return v ? ends(...groups(L), v) : L; };   // its dealers together, at the beginning or the end
export const tileIn = x => x.d ? isoD(x.d) : x.s[0] === "T" && isoT(x.s.slice(1));
export const tidyTiles = M => { const v = iso(); return v ? ends(M.filter(tileIn), M.filter(x => !tileIn(x)), v) : M; };
export const list = () => (iso() || {}).dealers, setList = L => { if (L && iso()) save(L); };
const spot = p => !p ? "" : p.status === "seated" ? "T" + (p.table || 1) : p.status === "break" && !p.redBrk ? "B" : "";
/* After a move. was = the records before it, now = after it. Two who traded spots trade strings too, and whoever takes the break of one who went home is in. */
export function follow(was, now, order, state) { const v = iso(); if (!v) return; let L = v.dealers.slice(); const ids = Object.keys(now);
  for (const x of ids.filter(d => v.dealers.includes(d))) { const s = spot(was[x]); if (!s) continue; const y = ids.find(d => d !== x && !v.dealers.includes(d) && spot(now[d]) === s && (!order.includes(x) || spot(was[d]) === spot(now[x]))); if (y) L = L.map(d => d === x ? y : d); }
  L = L.filter(d => { const p = state[d] || {}; return p.status === "seated" ? v.tables.includes(String(p.table || 1)) : !(p.status === "out" && p.offAt > v.at); });
  for (const d of order) { const p = state[d] || {}; if (p.status === "seated" && v.tables.includes(String(p.table || 1)) && !L.includes(d)) L.push(d); }
  if (L.join() !== v.dealers.join()) save(L); }
/* Turning it on: its dealers have to be on its tables. -> the trades that takes, [[one of its dealers, who they trade with]] or [dealer, "T5" / "B"]. */
export function plan(tables, dealers, rot, spotNow) { const at = Object.fromEntries(rot.map(d => [d, spotNow(d)])), T = tables.map(n => "T" + n), out = [], mine = rot.filter(d => dealers.includes(d) && at[d]), free = () => mine.filter(d => !T.includes(at[d])).sort((a, b) => (at[b] === "B") - (at[a] === "B")), trade = (a, b) => { out.push([a, b]); [at[a], at[b]] = [at[b], at[a]]; };
  for (const t of T) { const x = rot.find(d => at[d] === t); if (x && dealers.includes(x)) continue; const p = free()[0]; if (!p) break; if (x) trade(p, x); else if (at[p] === "B") { out.push([p, t]); at[p] = t; } }
  for (const p of free().filter(d => at[d][0] === "T")) { const x = rot.find(d => !dealers.includes(d) && at[d] === "B"); if (x) trade(p, x); else { out.push([p, "B"]); at[p] = "B"; } } return out; }
