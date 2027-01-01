/* The live connection to a Player Tracker server (Big Blind, local-server/): same function names as Firestore, the data on that computer.
   One connection per page carries everything: what the page saves, in order, and what changed. If it drops, saves wait and go out when
   it's back. Used two ways: by the pages the server gives out itself (local-server/fb/firebase-firestore.js), and by the website
   (pt-store.js), which connects from anywhere and says who it is first. */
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

let sentPass = "", ws = null, open = false, seq = 0, tries = 0, addr = "", who = null; const me = newId();   // who: gives the page's sign-in (website only)
const queue = new Map();   // messages waiting for their answer, in order
const subs = new Map(), last = new Map();   // path -> listeners, path -> newest copy
const say = m => { if (open) ws.send(JSON.stringify(m)); };
const errs = () => { for (const L of subs.values()) for (const s of L) if (s.error) { try { s.error(new Error("offline")); } catch (e) {} } };
/* a plain notice while this screen can't reach the Player Tracker computer */
let bar = null; const lost = on => { if (!globalThis.document) return; if (!on) { if (bar) { bar.remove(); bar = null; } return; }
  if (bar || !document.body) return; bar = document.createElement("div"); bar.textContent = who ? "Can't reach the server. Is it on? Trying again\u2026" : globalThis.PT_FAR ? "Can't reach Big Blind. Is it on? Trying again\u2026" : "Can't reach the Player Tracker computer. Trying again\u2026"; bar.setAttribute("role", "status");
  bar.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;background:#b3261e;color:#fff;font:700 16px system-ui,sans-serif;padding:12px 20px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.5);pointer-events:none;text-align:center"; document.body.append(bar); };
let down = Date.now(); let player = null, passGone = null;   // player: gives the pass a player got when signing in (website only)
const unzip = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(), canZip = typeof DecompressionStream === "function";
function heard(s) {
  if (s[0] === "A") { const i = s.indexOf("\n"), p = s.slice(1, i), was = last.get(p); if (!was || was === "null") return; const d = JSON.parse(was); d.events = (d.events || []).concat(JSON.parse(s.slice(i + 1))); s = "D" + p + "\n" + JSON.stringify(d); }   // only the new lines of the history: put them on the end of what's here
  if (s[0] === "D") { const i = s.indexOf("\n"), p = s.slice(1, i), raw = s.slice(i + 1); last.set(p, raw);   // "D<path>\n<json>": passed along without unpacking it
    for (const l of [...(subs.get(p) || [])]) { try { l.next(snap(p, raw)); } catch (x) { console.error(x); } } return; }
  const m = JSON.parse(s); if (m.k === "hi") { if (sentPass && !m.card && passGone) passGone(); return ready(); } if (m.k === "no") { for (const l of [...(subs.get(m.p) || [])]) if (l.error) { try { l.error(Object.assign(new Error("Not allowed"), { code: "permission-denied" })); } catch (x) {} } return; }
  const q = queue.get(m.id); if (!q) return; queue.delete(m.id); m.err ? q.no(new Error(m.err)) : q.ok(m); }
function ready() { open = true; tries = 0; lost(false); if (subs.size) say({ k: "sub", p: [...subs.keys()] }); for (const q of queue.values()) say(q.m); }
function connect() {
  const w = ws = new WebSocket((addr || (location.protocol === "https:" ? "wss://" : "ws://") + location.host) + "/live?me=" + me + (globalThis.PT_FAR ? "&far=1" : "")); w.binaryType = "arraybuffer";
  let warn = setTimeout(errs, 4000), line = Promise.resolve(), busy = 0;
  w.onopen = async () => { clearTimeout(warn); if (!who) return ready(); let t = ""; try { t = await who(); } catch (e) {} if (w === ws && w.readyState === 1) { sentPass = (!t && player && player()) || ""; w.send(JSON.stringify({ k: "hello", t, a: 1, z: canZip, ...(sentPass ? { p: sentPass } : {}) })); } };   // the website says who's signed in, and waits for "hi"
  w.onmessage = e => { if (w !== ws) return; if (typeof e.data === "string" && !busy) return heard(e.data);   // squeezed messages take a moment: everything behind one waits its turn
    busy++; line = line.then(async () => { try { const s = typeof e.data === "string" ? e.data : await unzip(e.data); if (w === ws) heard(s); } catch (x) { console.error(x); } busy--; }); };
  w.onclose = () => { clearTimeout(warn); if (w !== ws) return; const was = open; open = false; if (was) down = Date.now(); if (was) setTimeout(() => { if (!open) errs(); }, 2500); setTimeout(connect, Math.min(4000, 300 * ++tries)); };
}
let on = false;
export function start(to, id) { if (on) return; on = true; addr = to || ""; who = id || null; down = Date.now(); connect();
  setInterval(() => { if (open) lost(false); else if (Date.now() - down > (who ? 7000 : 4000)) lost(true); }, 1000);
  addEventListener("pageshow", e => { if (e.persisted && ws && ws.readyState > 1) connect(); }); }
/* The front desk (local-server/desk.mjs): a player signs in or up, and asks for things as themselves from then on. */
export const asPlayer = (get, gone) => { player = get; passGone = gone; };
export const toDesk = (k, d) => ask({ k, ...d });
export const again = () => { if (on && ws) try { open = false; ws.close(); } catch (e) {} };   // somebody signed in or out: connect as them
const ask = m => new Promise((ok, no) => { m.id = me + (++seq); queue.set(m.id, { m, ok, no }); say(m); });
export const info = () => ask({ k: "info" });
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
