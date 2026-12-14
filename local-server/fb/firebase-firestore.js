/* Local stand-in for Firebase Firestore (Player Tracker local server). Same function names the pages use;
   the data lives on the casino's own computer (local-server/server.js) instead of Google's cloud. */
const OP = (op, v) => ({ __op: op, v });
export const deleteField = () => OP("del");
export const arrayUnion = (...v) => OP("au", v);
export const arrayRemove = (...v) => OP("ar", v);
export const increment = n => OP("inc", n);
export const serverTimestamp = () => OP("ts");
export const getFirestore = () => ({ local: true });
export const initializeFirestore = () => ({ local: true });
export const doc = (db, ...p) => { const path = p.join("/"); return { path, id: p[p.length - 1], type: "document" }; };
export const collection = (db, ...p) => ({ path: p.join("/"), type: "collection" });
export const query = (c) => c;
export const where = () => ({});
const snap = (ref, data) => ({ id: ref.id, ref, exists: () => data !== null && data !== undefined, data: () => data == null ? undefined : JSON.parse(JSON.stringify(data)) });
const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  .then(r => { if (!r.ok) throw new Error("Local server said " + r.status); return r.json(); });
export const setDoc = (ref, data, opt) => post("/__local/set", { path: ref.path, data, merge: !!(opt && opt.merge) });
export const updateDoc = (ref, data) => post("/__local/set", { path: ref.path, data, merge: true, dotted: true });
export const deleteDoc = ref => post("/__local/set", { path: ref.path, data: null, merge: false });
export const getDoc = ref => fetch("/__local/get?path=" + encodeURIComponent(ref.path)).then(r => r.json()).then(j => snap(ref, j.data));
export const getDocs = () => Promise.resolve({ docs: [], forEach() {}, empty: true, size: 0 });
export async function runTransaction(db, fn) {
  const tx = { get: getDoc, set: (r, d, o) => { setDoc(r, d, o); return tx; }, update: (r, d) => { updateDoc(r, d); return tx; } };
  return fn(tx);
}
/* Live updates: one event stream to the server for all the documents this page watches. */
const subs = {}; let es = null, want = new Set(), reopen = 0;
function connect() {
  clearTimeout(reopen); if (es) es.close();
  if (!want.size) return;
  es = new EventSource("/__local/events?paths=" + encodeURIComponent([...want].join("|")));
  es.onmessage = e => { const m = JSON.parse(e.data); (subs[m.path] || []).forEach(f => f.next(snap({ path: m.path, id: m.path.split("/").pop() }, m.data))); };
  es.onerror = () => { (Object.values(subs).flat()).forEach(f => f.error && f.error(new Error("offline"))); es.close(); reopen = setTimeout(connect, 3000); };
}
export function onSnapshot(ref, next, error) {
  if (typeof next === "object" && next) { error = next.error; next = next.next; }
  const s = { next, error }; (subs[ref.path] = subs[ref.path] || []).push(s);
  if (!want.has(ref.path)) { want.add(ref.path); setTimeout(connect, 0); }
  else fetch("/__local/get?path=" + encodeURIComponent(ref.path)).then(r => r.json()).then(j => next(snap(ref, j.data))).catch(() => error && error());
  return () => { subs[ref.path] = (subs[ref.path] || []).filter(x => x !== s); };
}
