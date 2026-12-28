/* Pit Boss: the game's own memory. Same calls as pt-store.js, but everything stays on this page: no database, no server, no bill.
   pit-boss.html points pt-sim.js and its helpers here. Closing the page forgets it all. */
const isObj = v => v && typeof v === "object" && !Array.isArray(v), copy = d => d == null ? undefined : JSON.parse(JSON.stringify(d)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const OP = (op, v) => ({ __op: op, v }), bad = k => k === "__proto__" || k === "constructor" || k === "prototype";
export const deleteField = () => OP("del"), arrayUnion = (...v) => OP("au", v), arrayRemove = (...v) => OP("ar", v), increment = n => OP("inc", n), serverTimestamp = () => OP("ts");
const apply = (cur, o) => o.__op === "del" ? undefined : o.__op === "inc" ? (+cur || 0) + o.v : o.__op === "ts" ? Date.now() : o.__op === "au" ? [...(Array.isArray(cur) ? cur : []), ...o.v.filter(x => !(cur || []).some(y => same(x, y)))] : (Array.isArray(cur) ? cur : []).filter(x => !o.v.some(y => same(x, y)));
function merge(cur, data) { const out = isObj(cur) ? { ...cur } : {}; for (const [k, v] of Object.entries(data || {})) { if (bad(k)) continue; if (isObj(v) && !v.__op) out[k] = merge(out[k], v); else { const r = isObj(v) ? apply(out[k], v) : v; if (r === undefined) delete out[k]; else out[k] = r; } } return out; }
const store = {}, ears = new Map(), changed = new Set(); let soon = false;
const tell = () => { soon = false; const P = [...changed]; changed.clear(); for (const p of P) for (const f of [...(ears.get(p) || [])]) try { f(store[p]); } catch (e) { console.error(e); } };
const LOGS = /_?log$|cash_|heat$|promoAvail$/;   // long lists nobody looks at here: kept short
export const memory = { read: p => store[p], write(p, d, m) { if (d == null) delete store[p]; else store[p] = merge(m ? store[p] : {}, d); if (/_?log$/.test(p) && store[p] && Array.isArray(store[p].events) && store[p].events.length > 400) store[p].events = store[p].events.slice(-200); changed.add(p); if (!soon) { soon = true; queueMicrotask(tell); } } };
export const getFirestore = () => ({ pit: true }), doc = (db, ...p) => ({ path: p.join("/"), id: p[p.length - 1] });
const snap = (ref, d) => ({ id: ref.id, ref, exists: () => d != null, data: () => LOGS.test(ref.path) ? d : copy(d) });
export const setDoc = async (ref, data, o) => memory.write(ref.path, copy(data), !!(o && o.merge)), updateDoc = async (ref, data) => memory.write(ref.path, copy(data), true), deleteDoc = async ref => memory.write(ref.path, null), getDoc = async ref => snap(ref, store[ref.path]);
export function onSnapshot(ref, next) { let on = true; const f = d => on && next(snap(ref, d)); if (!ears.has(ref.path)) ears.set(ref.path, new Set()); ears.get(ref.path).add(f); queueMicrotask(() => f(store[ref.path])); return () => { on = false; ears.get(ref.path).delete(f); }; }
export async function runTransaction(db, fn) { const w = [], tx = { get: async r => snap(r, store[r.path]), set: (r, d, o) => { w.push([r, d, o]); return tx; } }, out = await fn(tx); for (const [r, d, o] of w) await setDoc(r, d, o); return out; }
export const simHere = () => true, onServer = () => false;
