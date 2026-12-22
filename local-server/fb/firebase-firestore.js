/* Local stand-in for Firebase Firestore. Same function names the pages use; the data lives on this casino's own computer
   (server.js). One live connection per page carries everything: what the page saves, in order, and what changed.
   If the connection drops, saves wait and go out when it's back. */
const OP = (op, v) => ({ __op: op, v });
export const deleteField = () => OP("del"), arrayUnion = (...v) => OP("au", v), arrayRemove = (...v) => OP("ar", v), increment = n => OP("inc", n), serverTimestamp = () => OP("ts");
export const getFirestore = () => ({ local: true }), initializeFirestore = getFirestore, persistentLocalCache = () => ({}), persistentMultipleTabManager = () => ({});
const D = p => ({ path: p, id: p.split("/").pop(), type: "document" });
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
export const doc = (a, ...p) => a && a.type === "collection" ? D(a.path + "/" + (p[0] || newId())) : D(p.join("/"));
export const collection = (db, ...p) => ({ path: p.join("/"), type: "collection" });
export const query = c => c, where = () => ({}), orderBy = () => ({}), limit = () => ({});
export const Timestamp = { now: () => ({ toMillis: () => Date.now(), toDate: () => new Date() }), fromMillis: m => ({ toMillis: () => m, toDate: () => new Date(m) }) };
const snap = (p, raw) => ({ id: p.split("/").pop(), ref: D(p), exists: () => raw !== "null" && raw !== undefined, data: () => raw === "null" || raw === undefined ? undefined : JSON.parse(raw), metadata: { hasPendingWrites: false, fromCache: false } });

let ws = null, open = false, seq = 0, tries = 0; const me = newId();
const queue = new Map();   // messages waiting for their answer, in order
const subs = new Map(), last = new Map();   // path -> listeners, path -> newest copy
const say = m => { if (open) ws.send(JSON.stringify(m)); };
const errs = () => { for (const L of subs.values()) for (const s of L) if (s.error) { try { s.error(new Error("offline")); } catch (e) {} } };
/* a plain notice while this screen can't reach the Player Tracker computer */
let bar = null; const lost = on => { if (!globalThis.document) return; if (!on) { if (bar) { bar.remove(); bar = null; } return; }
  if (bar || !document.body) return; bar = document.createElement("div"); bar.textContent = "Can't reach the Player Tracker computer. Trying again\u2026"; bar.setAttribute("role", "status");
  bar.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;background:#b3261e;color:#fff;font:700 16px system-ui,sans-serif;padding:12px 20px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.5);pointer-events:none;text-align:center"; document.body.append(bar); };
setInterval(() => { if (open) lost(false); else if (Date.now() - down > 4000) lost(true); }, 1000);
let down = Date.now();
function connect() {
  ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/live?me=" + me);
  let warn = setTimeout(errs, 4000);
  ws.onopen = () => { clearTimeout(warn); open = true; tries = 0; lost(false); if (subs.size) say({ k: "sub", p: [...subs.keys()] }); for (const q of queue.values()) say(q.m); };
  ws.onmessage = e => { const s = e.data;
    if (s[0] === "D") { const i = s.indexOf("\n"), p = s.slice(1, i), raw = s.slice(i + 1); last.set(p, raw);   // "D<path>\n<json>": passed along without unpacking it
      for (const l of [...(subs.get(p) || [])]) { try { l.next(snap(p, raw)); } catch (x) { console.error(x); } } return; }
    const m = JSON.parse(s), q = queue.get(m.id); if (!q) return; queue.delete(m.id); m.err ? q.no(new Error(m.err)) : q.ok(m); };
  ws.onclose = () => { clearTimeout(warn); const was = open; open = false; if (was) down = Date.now(); if (was) setTimeout(() => { if (!open) errs(); }, 2500); setTimeout(connect, Math.min(4000, 300 * ++tries)); };
}
connect();
addEventListener("pageshow", e => { if (e.persisted && ws && ws.readyState > 1) connect(); });
const ask = m => new Promise((ok, no) => { m.id = me + (++seq); queue.set(m.id, { m, ok, no }); say(m); });
const plain = v => JSON.parse(JSON.stringify(v));   // as it was when it was saved, even if the page changes it later
export const setDoc = (r, d, o) => ask({ k: "set", p: r.path, d: plain(d), merge: !!(o && (o.merge || o.mergeFields)) }).then(() => {});
export const updateDoc = (r, d) => ask({ k: "set", p: r.path, d: plain(d), merge: true, dotted: true }).then(() => {});
export const deleteDoc = r => ask({ k: "set", p: r.path, d: null }).then(() => {});
export const addDoc = async (c, d) => { const r = doc(c); await setDoc(r, d); return r; };
export const getDoc = r => ask({ k: "get", p: r.path }).then(m => snap(r.path, JSON.stringify(m.d)));
export const getDocFromServer = getDoc;
export const getDocs = c => ask({ k: "list", p: c.path }).then(m => { const docs = Object.entries(m.d).map(([p, d]) => snap(p, JSON.stringify(d))); return { docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f) }; });
/* Read, decide, save: if somebody else changed what was read in the meantime, it starts over with the new copy. */
export async function runTransaction(db, fn) {
  for (let i = 0; i < 12; i++) {
    const seen = {}, w = [];
    const tx = { get: async r => { const m = await ask({ k: "get", p: r.path }); seen[r.path] = m.v; return snap(r.path, JSON.stringify(m.d)); },
      set: (r, d, o) => { w.push({ p: r.path, d: plain(d), merge: !!(o && o.merge) }); return tx; }, update: (r, d) => { w.push({ p: r.path, d: plain(d), merge: true, dotted: true }); return tx; }, delete: r => { w.push({ p: r.path, d: null }); return tx; } };
    const out = await fn(tx); if (!w.length) return out;
    const m = await ask({ k: "tx", seen, w }); if (m.done) return out;
    await new Promise(r => setTimeout(r, 20 + Math.random() * 60));
  }
  throw new Error("Too many people changed this at once. Try again.");
}
export const writeBatch = () => { const w = []; const b = { set: (r, d, o) => { w.push({ p: r.path, d: plain(d), merge: !!(o && o.merge) }); return b; }, update: (r, d) => { w.push({ p: r.path, d: plain(d), merge: true, dotted: true }); return b; }, delete: r => { w.push({ p: r.path, d: null }); return b; }, commit: () => ask({ k: "tx", seen: {}, w }) }; return b; };
export function onSnapshot(r, next, error) {
  if (next && typeof next === "object") { error = next.error; next = next.next; }
  if (r.type === "collection") { getDocs(r).then(next).catch(e => error && error(e)); return () => {}; }
  const p = r.path, s = { next, error }; let L = subs.get(p);
  if (!L) { subs.set(p, L = new Set([s])); say({ k: "sub", p: [p] }); }
  else { L.add(s); if (last.has(p)) setTimeout(() => { if (L.has(s)) next(snap(p, last.get(p))); }, 0); }
  return () => { L.delete(s); if (!L.size && subs.get(p) === L) { subs.delete(p); last.delete(p); say({ k: "unsub", p: [p] }); } };
}
