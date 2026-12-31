/* The rotation's data, on this phone (and a locked copy with the login: cloud.js). Same function names the shared pages use for the online database, so those pages work unchanged. */
import { session, readAll, readOne, writeOne } from "./vault.js"; import * as C from "./cloud.js";
const S = await session(); if (!S) { location.replace("./"); await new Promise(() => {}); }
let D; try { D = await readAll(S); } catch (e) { location.replace("./"); await new Promise(() => {}); }
const SKIP = new Set(["log", "floorAlerts", "closeSnaps", "guests"]);   // kept by Player Tracker for its other pages; nothing here reads them
const hear = {}, chan = "BroadcastChannel" in self ? new BroadcastChannel("dealerRotation:" + S.id) : null, isO = v => v && typeof v === "object" && !Array.isArray(v), copy = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
const op = (cur, v) => v.__op === "del" ? undefined : v.__op === "au" ? [...(Array.isArray(cur) ? cur : []), ...v.v] : (+cur || 0) + v.v;
const merge = (cur, d) => { const out = isO(cur) ? { ...cur } : {}; for (const [k, v] of Object.entries(d)) { if (v === undefined) continue; if (isO(v) && v.__op) { const x = op(out[k], v); if (x === undefined) delete out[k]; else out[k] = x; } else if (isO(v)) out[k] = merge(out[k], v); else out[k] = copy(v); } return out; };
const snap = n => { const v = copy(D[n]); return { exists: () => v !== undefined, data: () => v }; }, tell = n => (hear[n] || []).forEach(f => f(snap(n)));
const busy = {}; let bad = null;   // one write at a time for each document, the newest one last
const keep = n => busy[n] ? (busy[n].again = true, busy[n].p) : (busy[n] = {}, busy[n].p = (async () => { try { do { busy[n].again = false; await C.touch(S.id, n); await writeOne(S, n, D[n]); await C.touch(S.id, n); } while (busy[n].again); later(); if (chan) chan.postMessage(n); } catch (e) { bad = e; throw e; } finally { delete busy[n]; } })());
if (chan) chan.onmessage = async e => { const v = await readOne(S, e.data); if (v !== undefined && !busy[e.data]) { D[e.data] = v; tell(e.data); } };
/* Sent up a few seconds after a change, and matched up whenever the app is opened, left or come back to. */
let sT = 0; const later = () => { clearTimeout(sT); sT = setTimeout(match, 3000); }, match = async () => { clearTimeout(sT); try { const r = await C.sync(); dispatchEvent(new Event("rbSaved")); if (!r || !r.got.length) return; for (const n of r.got) if (!busy[n]) { D[n] = await readOne(S, n); tell(n); if (chan) chan.postMessage(n); } dispatchEvent(new Event("rbPulled")); } catch (e) { dispatchEvent(new Event("rbNot")); } };
setTimeout(match, 1500); document.addEventListener("visibilitychange", () => match()); addEventListener("online", () => match());
export const flush = () => Promise.all(Object.values(busy).map(b => b.p));
/* A link to another page of the app waits until everything is saved. */
document.addEventListener("click", e => { const a = e.target.closest("a[href]"); if (!a || a.target || e.defaultPrevented || !Object.keys(busy).length) return; e.preventDefault(); flush().finally(() => { location.href = a.href; }); });
export const peek = n => copy(D[n]) || {};
export const doc = (db, ...p) => ({ n: p.filter(Boolean).join("/").split("/").pop() }), collection = doc, getFirestore = () => ({}), initializeFirestore = getFirestore;
export const deleteField = () => ({ __op: "del" }), arrayUnion = (...v) => ({ __op: "au", v }), increment = v => ({ __op: "inc", v }), serverTimestamp = () => Date.now();
export async function setDoc(r, d, o) { if (SKIP.has(r.n)) return; D[r.n] = merge(o && o.merge ? D[r.n] : {}, d); setTimeout(() => tell(r.n), 0); await keep(r.n); }
export const updateDoc = (r, d) => setDoc(r, d, { merge: true }), getDoc = async r => snap(r.n), getDocFromServer = getDoc, getDocs = async () => ({ docs: [] });
export const onSnapshot = (r, f) => { const g = s => f(s); (hear[r.n] = hear[r.n] || []).push(g); setTimeout(() => g(snap(r.n)), 0); return () => { hear[r.n] = hear[r.n].filter(x => x !== g); }; };
export const runTransaction = async (db, f) => f({ get: async r => snap(r.n), set: (r, v, o) => setDoc(r, v, o) });
export const onServer = () => true, simHere = () => false, serverInfo = async () => null;
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
