/* Keeps a copy with the login, so signing in on another phone brings everything back. What goes up is the same locked data that's kept on the phone
   (vault.js): each piece of it at rotationData/<uid>/docs/<name> { iv, data, at }. The key that opens it is the account's spare key (account.js).
   On the phone, for each login: rt (stays signed in), base (what was last seen online), dirty (changed here, not sent yet). The newest change wins. */
import * as V from "./vault.js";
export const K = "AIzaSyCZutaFYh44HYThW82yB83_D_yqgzAyByA", DB = "https://firestore.googleapis.com/v1/projects/rotation-buddy/databases/(default)/documents/";
const b64 = a => { let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); }, un = t => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
let tok = null;
async function token(id) { if (tok && tok.id === id && tok.till > Date.now()) return tok; const s = await V.syncOf(id); if (!s.rt) return null;
  const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + K, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(s.rt), cache: "no-store" });
  if (!r.ok) { if (r.status === 400) await V.syncSet(id, x => ({ ...x, rt: null })); throw new Error("Not signed in online"); }   // the password was changed somewhere else: sign in again
  const j = await r.json(); return tok = { id, uid: j.user_id, t: j.id_token, till: Date.now() + (+j.expires_in - 120) * 1000 }; }
const docs = (k, more = "") => `${DB}rotationData/${k.uid}/docs${more}`, call = async (k, u, o = {}) => { const r = await fetch(u, { ...o, cache: "no-store", headers: { Authorization: "Bearer " + k.t, ...(o.body ? { "Content-Type": "application/json" } : {}) } }); if (!r.ok && !(o.method === "DELETE" && r.status === 404)) throw new Error("Couldn't reach the saved copy"); return r.json().catch(() => ({})); };
/* The first Rotation Buddy saves under the same login with plain names. 2.0 puts this in front of its own, and never touches the others. */
const PRE = "v2_";
const list = async (k, every) => { const R = {}; let p = ""; do { const j = await call(k, docs(k, "?pageSize=300&mask.fieldPaths=at" + (p ? "&pageToken=" + encodeURIComponent(p) : ""))); for (const d of j.documents || []) { const n = decodeURIComponent(d.name.split("/").pop()); if (every || n.startsWith(PRE)) R[every ? n : n.slice(PRE.length)] = +d.fields.at.integerValue; } p = j.nextPageToken; } while (p); return R; };
const get = async (k, n) => { const f = (await call(k, docs(k, "/" + encodeURIComponent(PRE + n)))).fields; return { iv: un(f.iv.bytesValue), data: un(f.data.bytesValue) }; };
/* How far a setup got: the step, then whether there's a name in it, then how many pieces it has. */
const far = (d, n) => (d && d.step !== undefined ? +d.step : -1) * 1000 + (d && d.me && d.me.name ? 100 : 0) + Math.min(99, n);
/* The room (name, tables, settings) changed on two phones: both changes stay. This phone's win where they're the same thing, but a blank never wipes out something. */
const isO = v => v && typeof v === "object" && !Array.isArray(v), both = (a, b) => { const o = isO(a) ? { ...a } : {}; for (const [k, v] of Object.entries(b || {})) { if (isO(v)) o[k] = both(o[k], v); else if (!(v === "" || v === undefined) || o[k] === undefined) o[k] = v; } if (isO(a) && +a.step > +(b || {}).step) o.step = a.step; return o; };

/* This phone's login, once it's confirmed. */
export async function link(t) { const s = await V.session(); if (s && t.refreshToken) { tok = null; await V.syncSet(s.id, x => ({ ...x, rt: t.refreshToken })); } }
export const linked = async () => { const s = await V.session(); return !!s && !!(await V.syncOf(s.id)).rt; };
/* Everything here just went under the account's key: match it all up again from the start. */
export const fresh = async () => { const s = await V.session(); if (s) await V.syncSet(s.id, x => ({ ...x, base: undefined, dirty: {} })); };
/* Something changed here. */
export const touch = (id, n) => V.syncSet(id, x => ({ ...x, dirty: { ...x.dirty, [n]: Math.max(Date.now(), ((x.base || {})[n] || 0) + 1) } }));

/* -> { got: [what came down], first } */
const run = async () => { const s = await V.session(); if (!s) return null; const id = s.id, k = await token(id); if (!k) return null; const R = await list(k), got = []; let x = await V.syncOf(id), first = !x.base;
  if (first) { const L = await V.rawNames(id), up = Object.keys(R).length > 0; let here = !up || !!x.force;   // never matched up before: whichever setup has more in it, and the saved one if they're even
    if (up && L.length && !here) here = far(await V.readOne(s, "room").catch(() => null), L.length) > far(R.room ? await V.openRaw(s, await get(k, "room")).catch(() => null) : null, Object.keys(R).length);
    if (here) { for (const n of Object.keys(R)) if (!L.includes(n)) { await call(k, docs(k, "/" + encodeURIComponent(PRE + n)), { method: "DELETE" }); delete R[n]; } const now = Math.max(Date.now(), ...Object.values(R).map(v => v + 1)); await V.syncSet(id, y => ({ ...y, force: undefined, base: { ...R }, dirty: Object.fromEntries(L.map(n => [n, now])) })); }
    else { await V.dropDocs(id); await V.syncSet(id, y => ({ ...y, base: {}, dirty: {} })); } x = await V.syncOf(id); }
  const base = x.base || {}, dirty = x.dirty || {}; for (const n of new Set([...Object.keys(R), ...Object.keys(dirty)])) { const r = R[n] || 0, d = dirty[n] || 0;
    if (r > (base[n] || 0) && r > d) { const v = await get(k, n), fits = await V.openRaw(s, v).then(() => true, () => false); if (fits) await V.putRaw(id, n, v); /* a piece that won't open never replaces what's here */ await V.syncSet(id, y => { const q = { ...y.dirty }; if (q[n] === dirty[n]) delete q[n]; return { ...y, dirty: q, base: { ...y.base, [n]: r } }; }); if (fits) got.push(n); }
    else if (d) { if (n === "room" && r > (base[n] || 0)) try { const a = await V.openRaw(s, await get(k, n)), b = await V.readOne(s, n); if (b) { await V.writeOne(s, n, both(a, b)); got.push(n); } } catch (e) {}
      const v = await V.rawDoc(id, n); if (!v || v.data.length > 990000) continue; await call(k, docs(k, "/" + encodeURIComponent(PRE + n)), { method: "PATCH", body: JSON.stringify({ fields: { iv: { bytesValue: b64(v.iv) }, data: { bytesValue: b64(v.data) }, at: { integerValue: String(d) } } }) }); await V.syncSet(id, y => { const q = { ...y.dirty }; if (q[n] === d) delete q[n]; return { ...y, dirty: q, base: { ...y.base, [n]: d } }; }); } }
  await V.syncSet(id, y => ({ ...y, ready: true })); return { got, first }; };
/* This phone has the login but never got all of what's saved with it. Nothing should be asked, or saved, until it does. */
export const missing = async () => { const s = await V.session(); if (!s) return false; const x = await V.syncOf(s.id); return !!x.rt && !x.ready && !(await V.rawNames(s.id)).includes("room"); };
export const sync = () => navigator.locks ? navigator.locks.request("rb2-sync", run) : run();
export const soon = (ms = 6000) => Promise.race([sync(), new Promise(r => setTimeout(r, ms))]).catch(() => null);
/* Erasing the profile takes the copy too. */
export async function wipe(t) { const k = { uid: t.localId, t: t.idToken }; for (const n of Object.keys(await list(k, true))) await call(k, docs(k, "/" + encodeURIComponent(n)), { method: "DELETE" }); }
