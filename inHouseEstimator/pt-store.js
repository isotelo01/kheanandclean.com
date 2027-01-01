/* Where Player Tracker keeps its casinos: on the server PC (Big Blind) or in Google's database. Every Player Tracker page gets its database
   functions from here instead of straight from Firebase. Same names, same use.
   - Server on (Big Blind page, "Use the server"): everything under playerTracker/ lives on the server PC, reached from anywhere at its own
     address. Google's database isn't touched, so it costs nothing. Server PC off = the casinos are empty until it's back.
   - Server off: exactly Firebase, as before.
   Anything that isn't Player Tracker's always goes to Firebase. The switch is dataServer in playerTracker/floorSettings (always read from
   Firebase; one read a page), remembered on the device so the next page knows right away.
   Nobody signed in (a TV): the wait list and seats come from the public copy, playerTracker/pub_<name>, with short names and no card
   numbers (pt-front.js). A staff screen saves that copy after a change. On the server, the server does this itself (door.mjs).
   Players, their money and the reports are never saved in Google's database: on the website they stay in the browser tab (pt-private.js). */
import * as F from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { getApps } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import * as L from "./pt-live.js";
import { VIEWED, pubName, publicView } from "./pt-front.js";
import { whole, part, mineToo, split, leftover, join, mine, keep as keepMine, hear } from "./pt-private.js";
export * from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
const KEY = "ptServer", okUrl = u => /^wss:\/\/[\w.-]+(:\d+)?$/.test(u || "") || /^ws:\/\/localhost:\d+$/.test(u || "");
let mode = null, db0 = null, go; const known = new Promise(r => go = r);   // mode: null not known yet, "" Firebase, or the server's address
const signIns = async () => { let a; for (let i = 0; i < 15 && !(a = getApps().find(x => x.name === "[DEFAULT]")); i++) await new Promise(r => setTimeout(r, 100)); const L2 = [...new Set([a, db0.app].filter(Boolean))].map(x => getAuth(x)); for (const x of L2) await x.authStateReady(); return L2; };   // the page's own sign-in first, then the staff lock's (pt-gate.js)
let was, heard = new Set(); const person = L2 => (L2.find(x => x.currentUser) || {}).currentUser || null;
const decide = u => { if (mode !== null) return; mode = okUrl(u) ? u : ""; go(); if (!mode) return;
  L.start(mode, async () => { const A = await signIns(), p = person(A); was = p ? p.uid : ""; for (const x of A) if (!heard.has(x)) { heard.add(x); onAuthStateChanged(x, () => { const q = person(A); if ((q ? q.uid : "") !== was) L.again(); }); } return p ? p.getIdToken() : ""; }); };
const keep = u => { try { u === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, u); } catch (e) {} }, kept = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
function wake(db) { if (db0) return; db0 = db; const k = kept(); if (k !== null) decide(k);
  F.getDoc(F.doc(db, "playerTracker", "floorSettings")).then(s => { const v = (s.exists() && s.data().dataServer) || {}, u = v.on && okUrl(v.url) ? v.url : ""; keep(u); if (mode === null) decide(u); else if (mode !== u && !sessionStorage.getItem("ptSwitch" + u)) { sessionStorage.setItem("ptSwitch" + u, "1"); location.reload(); } }).catch(() => { if (mode === null) decide(""); }); }   // it was switched since: open the page again the new way
export const simHere = () => false;   // the simulation never runs on the website (pt-sim.js asks)
export const onServer = () => mode === null ? null : mode !== "";
export const serverInfo = () => known.then(() => mode ? L.info() : null);
/* Big Blind page only: set the switch; copy every casino from Firebase to the server. */
export const setServer = async (db, url, on) => { if (on && !okUrl(url)) throw new Error("That isn't a server address."); await F.setDoc(F.doc(db, "playerTracker", "floorSettings"), { dataServer: { url, on: !!on } }, { merge: true });
  if (on) for (const c of ["", "parkwest_", "capitol_"]) await F.setDoc(F.doc(db, "playerTracker", c + "simlock"), { off: true }, { merge: true }); keep(on ? url : ""); };   // a page still open the old way stops running the simulation; it stays off if he goes back (no surprise bill)
export const serverSaved = async db => { const s = await F.getDoc(F.doc(db, "playerTracker", "floorSettings")); return (s.exists() && s.data().dataServer) || {}; };
export async function copyToServer(db, step) { const all = await F.getDocs(F.collection(db, "playerTracker")); let n = 0; for (const d of all.docs) { if (d.id.startsWith("pub_")) continue; const v = ms(d.data()); if (/(^|_)simlock$/.test(d.id)) v.off = d.id === "capitol_simlock"; await L.setDoc({ path: "playerTracker/" + d.id }, v);   // on the server the simulation runs (not Capitol: he doesn't simulate it)
    step && step(++n, all.size); } return n; }
export const connectNow = (db, url) => { db0 = db0 || db; mode = null; decide(url); return L.info(); };
const plainO = v => v && typeof v === "object" && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const ms = v => Array.isArray(v) ? v.map(ms) : v && typeof v.toMillis === "function" ? v.toMillis() : plainO(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ms(x)])) : v;

/* ---- the functions ---- A place under playerTracker/ is kept as { pt, path, db }; which way it goes is decided when it's used. */
const PT = "playerTracker", ref = (db, path, type) => ({ pt: true, db, path, id: path.split("/").pop(), type }), real = r => r && r.pt ? (r.type === "collection" ? F.collection(r.db, r.path) : F.doc(r.db, r.path)) : r;
export function doc(a, ...p) { if (a && a.pt) { wake(a.db); return ref(a.db, a.path + "/" + (p.length ? p.join("/") : F.doc(F.collection(a.db, a.path)).id), "document"); }
  const path = p.join("/"); if (path.startsWith(PT + "/")) { wake(a); return ref(a, path, "document"); } return F.doc(a, ...p); }
export function collection(a, ...p) { const path = p.join("/"); if (path === PT) { wake(a); return ref(a, path, "collection"); } return F.collection(a, ...p); }
export const deleteField = () => L.deleteField(), arrayUnion = (...v) => L.arrayUnion(...v), arrayRemove = (...v) => L.arrayRemove(...v), increment = n => L.increment(n), serverTimestamp = () => L.serverTimestamp();
const OPS = { del: () => F.deleteField(), au: v => F.arrayUnion(...v), ar: v => F.arrayRemove(...v), inc: v => F.increment(v), ts: () => F.serverTimestamp() };
const fb = v => plainO(v) ? (v.__op ? OPS[v.__op](v.v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fb(x)]))) : v;   // the special values, in Firebase's own form
/* ---- who's looking (Google's database only) ---- staff: everything. floor: a casino's floor login. */
const STAFF = ["6lZy8VTy4gTBeLg4HrEGnTNPixg1", "eoYah1xNcaT7R4lAMOVFFMS7ITN2", "p0cjvQnfHiWXDxRvMuAWm5dyb9e2"], FLOOR = /^(poc|rotation|tables|tablelist|dealerSched|staffAdded|floorSettings|downs_[0-9-]+)$/;
let seer = null; const redo = new Set();   // redo: what a page listens to, started over when somebody signs in or out
async function look() { const A = await signIns(), p = person(A); if (!p) return {}; if (STAFF.includes(p.uid)) return { staff: true, uid: p.uid }; const t = await p.getIdTokenResult().catch(() => null); return { uid: p.uid, floor: (t && t.claims.ptFloor) || "" }; }
const viewer = () => seer || (seer = look().then(async v => { let last = v.uid || ""; for (const x of await signIns()) onAuthStateChanged(x, async () => { const n = await look(); if ((n.uid || "") === last) return; last = n.uid || ""; seer = Promise.resolve(n); redo.forEach(f => f()); }); return v; }));
const short = r => r.path.slice(PT.length + 1), raw = (v, n) => v.staff || (v.floor && n.startsWith(v.floor + "_") && FLOOR.test(n.slice(v.floor.length + 1)));
const seen = async r => { const n = short(r); if (r.type === "collection" || !VIEWED.test(n)) return real(r); const v = await viewer(); if (raw(v, n)) { post(n); return real(r); } return F.doc(r.db, PT + "/" + pubName(n)); };
/* The public copy: a moment after the last change, and only when it's different. */
const due = new Map(), put = new Map(); let names = null;
function post(n) { if (!VIEWED.test(n) || whole(n) || due.has(n)) return; due.set(n, setTimeout(async () => { due.delete(n); try {
  const v = await viewer(); if (!raw(v, n) || v.uid === STAFF[2]) return; const [, pre, b] = n.match(VIEWED), get = async x => { const s = await F.getDoc(F.doc(db0, PT + "/" + x)); return s.exists() ? s.data() : {}; };
  if (!names) names = Promise.all([import("./pt-people.js"), v.staff ? get("roster") : {}]).then(([P, roster]) => ({ ROSTER: P.ROSTER, TEST_ALIAS: P.TEST_ALIAS, roster })); const who = await names;
  const order = b === "poc" ? (await get((pre ? pre + "_" : "") + "rotation")).order || [] : [], D = await get(n), d = publicView(b, join(D, leftover(n, D, () => ({ __op: "del" }))), who, order), j = JSON.stringify(d); if (!put.has(n)) put.set(n, JSON.stringify(await get(pubName(n)))); if (put.get(n) === j) return;
  await F.setDoc(F.doc(db0, PT + "/" + pubName(n)), d); put.set(n, j); if (b === "rotation") post((pre ? pre + "_" : "") + "poc"); } catch (e) { put.delete(n); names = null; } }, 2500)); }
const wrote = r => { if (r && r.pt && r.type !== "collection") { const n = short(r); if (n === "roster") names = null; post(n); } }, after = (p, ...rs) => p.then(x => { rs.forEach(wrote); return x; });
/* A player's phone. Server: the front desk signs them in and checks what they ask for (local-server/desk.mjs). Google's database has nobody
   to check it, so it's closed there. Staff signed in here (testing), or the computer version: null, the page does it itself. */
const PASS = "ptPlayer", kept2 = () => { try { return JSON.parse(localStorage.getItem(PASS) || "null") || {}; } catch (e) { return {}; } };
export async function frontDesk(db) { await known0(db); if ((await viewer()).staff) return null; if (!mode) return { closed: true };
  const use = v => { try { v ? localStorage.setItem(PASS, JSON.stringify(v)) : localStorage.removeItem(PASS); } catch (e) {} L.again(); }, go = async (k, d) => { const v = await L.toDesk(k, d); use({ card: v.card, pass: v.pass }); return v.card; };
  const desk = { card: kept2().card || "", signIn: (name, phone) => go("signin", { name, phone }), signUp: (name, phone, alias) => go("signup", { name, phone, alias }), signOut: () => use(null) };
  return desk; }
L.asPlayer(() => kept2().pass || "", () => { try { localStorage.removeItem(PASS); localStorage.removeItem("playerTracker.card"); } catch (e) {} location.reload(); });   // the pass isn't good anymore: sign in again
const way = (r, server, fire) => !r.pt ? fire() : mode !== null ? (mode ? server() : fire()) : known.then(() => mode ? server() : fire());
/* Google's side of a save: the players' part stays in this tab, the rest goes online. */
const undot = d => { const o = {}; for (const [k, v] of Object.entries(d || {})) { const p = k.split("."); let t = o; p.slice(0, -1).forEach(s => t = t[s] = plainO(t[s]) ? t[s] : {}); t[p[p.length - 1]] = v; } return o; };
const halves = (r, d, merge, put) => { const n = short(r), [a, b] = split(n, d); if (b !== undefined || (!merge && mineToo(n))) keepMine(n, b || {}, merge); return a === undefined && (merge || whole(n)) ? Promise.resolve() : put(fb(a || {})); };
const mixed = r => r.pt && r.type !== "collection" && mineToo(short(r));
export const setDoc = (r, d, o) => { const m = !!(o && (o.merge || o.mergeFields)), f = r.pt && mixed(r) ? null : fb(d), c = f ? null : ms(d); return way(r, () => L.setDoc(r, d, o), () => f ? after(o ? F.setDoc(real(r), f, o) : F.setDoc(real(r), f), r) : halves(r, c, m, x => after(m ? F.setDoc(real(r), x, { merge: true }) : F.setDoc(real(r), x), r))); };
export const updateDoc = (r, d, ...m) => { if (r.pt && mixed(r)) return way(r, () => L.updateDoc(r, d), () => halves(r, undot(ms(d)), true, x => after(F.setDoc(real(r), x, { merge: true }), r))); const f = fb(d), x = m.map(fb); return way(r, () => L.updateDoc(r, d), () => after(F.updateDoc(real(r), f, ...x), r)); };
export const deleteDoc = r => way(r, () => L.deleteDoc(r), () => { if (mixed(r)) { keepMine(short(r), null); if (whole(short(r))) return Promise.resolve(); } return after(F.deleteDoc(real(r)), r); });
/* What a page gets back: the two put together again. An old copy online that still has players in it is cleaned when staff open it. */
const wiped = new Set(), made = (r, s) => { const n = short(r), m = mine(n), on = !!(s && s.exists()); let d = on ? s.data() : undefined;
  if (on) { const gone = leftover(n, d, () => ({ __op: "del" })); if (gone) { d = join(d, gone); if (!wiped.has(n)) { wiped.add(n); viewer().then(v => v.staff && F.setDoc(F.doc(r.db, r.path), fb(gone), { merge: true })).catch(() => {}); } } }
  const v = m === undefined ? d : join(d, m); return { id: r.id, ref: r, exists: () => v !== undefined, data: () => v === undefined ? undefined : join(v, {}), metadata: (s && s.metadata) || { hasPendingWrites: false, fromCache: false } }; };
const fetched = (r, how) => mixed(r) ? whole(short(r)) ? Promise.resolve(made(r)) : seen(r).then(how).then(s => made(r, s)) : seen(r).then(how);
export const addDoc = async (c, d) => { const r = doc(c); await setDoc(r, d); return r; };
export const getDoc = r => way(r, () => L.getDoc(r), () => fetched(r, F.getDoc));
export const getDocFromServer = r => way(r, () => L.getDoc(r), () => fetched(r, F.getDocFromServer));
export const getDocs = c => way(c, () => L.getDocs(c), () => F.getDocs(real(c)));
export function onSnapshot(r, ...a) { if (!r.pt) return F.onSnapshot(r, ...a); if (mode) return L.onSnapshot(r, ...a);
  if (mixed(r)) return both(r, ...a);
  let off = null, dead = false, turn = 0; const start = async () => { const mine = ++turn; await known; const to = mode ? null : await seen(r); if (dead || mine !== turn) return; if (off) off(); off = mode ? L.onSnapshot(r, ...a) : F.onSnapshot(to, ...a); };
  if (VIEWED.test(short(r))) redo.add(start); start(); return () => { dead = true; redo.delete(start); if (off) off(); }; }
/* The same for listening. Until it's known whether the server is used, wait. */
function both(r, next, error) { if (next && typeof next === "object") { error = next.error; next = next.next; } const n = short(r); let off = () => {}, dead = false, turn = 0, last = null, got = false; const say = () => { if (!dead && got) next(made(r, last)); };
  const start = async () => { const my = ++turn; await known; if (dead) return; if (mode) { off(); off = L.onSnapshot(r, next, error); return; } if (whole(n)) { if (!got) { got = true; off = hear(n, say); say(); } return; }
    const to = await seen(r); if (dead || my !== turn) return; off(); const a = F.onSnapshot(to, s => { last = s; got = true; say(); }, e => { if (error) error(e); }), b = hear(n, say); off = () => { a(); b(); }; };
  if (!whole(n) && VIEWED.test(n)) redo.add(start); start(); return () => { dead = true; redo.delete(start); off(); }; }
export async function runTransaction(db, fn, o) { await known0(db); if (mode) return L.runTransaction(db, fn);
  const rs = []; return after(F.runTransaction(db, t => { rs.length = 0; const tx = { get: async r => mixed(r) ? made(r, whole(short(r)) ? null : await t.get(real(r))) : t.get(real(r)), set: (r, d, m) => { if (mixed(r)) { halves(r, ms(d), !!m, x => { rs.push(r); m ? t.set(real(r), x, { merge: true }) : t.set(real(r), x); }); return tx; } rs.push(r); m ? t.set(real(r), fb(d), m) : t.set(real(r), fb(d)); return tx; }, update: (r, d) => { rs.push(r); t.update(real(r), fb(d)); return tx; }, delete: r => { rs.push(r); t.delete(real(r)); return tx; } }; return fn(tx); }, o)).then(x => { rs.forEach(wrote); return x; }); }
const known0 = db => { wake(db); return known; };
export function writeBatch(db) { wake(db); const ops = [], b = { set: (...a) => { ops.push(["set", a]); return b; }, update: (...a) => { ops.push(["update", a]); return b; }, delete: (...a) => { ops.push(["delete", a]); return b; },
  commit: async () => { await known; const w = mode ? L.writeBatch() : F.writeBatch(db); for (const [k, [r, ...a]] of ops) mode ? w[k](r, ...a) : w[k](real(r), ...a.map(fb)); await w.commit(); if (!mode) ops.forEach(([, [r]]) => wrote(r)); } }; return b; }
