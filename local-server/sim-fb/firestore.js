/* Firestore stand-in for the test casinos inside the local server: talks straight to the server's data (no network). */
const S = () => globalThis.__localStore;
const OP = (op, v) => ({ __op: op, v });
export const deleteField = () => OP("del"), arrayUnion = (...v) => OP("au", v), arrayRemove = (...v) => OP("ar", v), increment = n => OP("inc", n), serverTimestamp = () => OP("ts");
export const getFirestore = () => ({ local: true }), initializeFirestore = () => ({ local: true });
export const doc = (db, ...p) => ({ path: p.join("/"), id: p[p.length - 1] });
const copy = d => d == null ? undefined : JSON.parse(JSON.stringify(d));
const snap = (ref, d) => ({ id: ref.id, ref, exists: () => d != null, data: () => copy(d) });
export const setDoc = async (ref, data, opt) => { S().write(ref.path, copy(data), !!(opt && opt.merge)); };
export const updateDoc = async (ref, data) => { S().write(ref.path, copy(data), true, true); };
export const getDoc = async ref => snap(ref, S().read(ref.path));
export function onSnapshot(ref, next) { let on = true; setTimeout(() => on && next(snap(ref, S().read(ref.path))), 0); const off = S().listen(ref.path, d => next(snap(ref, d))); return () => { on = false; off(); }; }
/* Read, decide, save. Everything here happens in one go, so nobody can get in between. */
export async function runTransaction(db, fn) { const w = [], tx = { get: async r => snap(r, S().read(r.path)), set: (r, d, o) => { w.push([r, d, o]); return tx; } }, out = await fn(tx); for (const [r, d, o] of w) await setDoc(r, d, o); return out; }
export const onServer = () => false, simHere = () => true;
