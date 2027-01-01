/* Big Blind watching the game. It looks at a casino's floor (who's in which seat, which tables are open, who's waiting), notices what changed,
   and writes the casino its report: playerTracker/<casino>pitReport. The casino's "What Happened" page and hub show it (pt-happened.js).
   Runs on the server, once per test casino (local-server/server.js), and inside Pit Boss's practice game. Never on the website.
   { day, at, on, open, wait, came, left, peak: { n, at }, best, worst: { c, n, a }, hours: { 18: 52 }, games: { Blackjack: 31 },
     ev: [{ k, at, c, n, t, f, g, a, by }] newest last }   k: in, home, wait (got up, on the poker list), move, open, close, up, down (a big swing), floor (came on the floor), brk (the floor man gave a dealer a break: f = him, r = who covered).  by: "boss" (Pit Boss) or "floor" */
import { doc as fsDoc, setDoc, onSnapshot, simHere } from "./pt-store.js";
import { ROSTER, DEALERS, FLOOR, casinoDoc } from "./pt-people.js";
import { gameOf } from "./pt-mood.js";
import { gameDay, cashSettings } from "./pt-cash.js";
const KEEP = 150, SWING = 1000, FRESH = { came: 0, left: 0, peak: { n: 0, at: 0 }, best: null, worst: null, hours: {}, games: {}, ev: [] };
const BASE = { 1: "Blackjack", 2: "Baccarat", 3: "Poker", 4: "Three Card Poker", 5: "Ultimate Texas Hold'em" };   // EDH's first five, before anybody changed them
export const netOf = p => p && p.simBuy ? Math.round((p.simBank || 0) - p.simBuy - (p.simRebought || 0)) : null;
export function startWatch(db, { every = 4000 } = {}) {
  if (!simHere()) return; const doc = casinoDoc(fsDoc), R = n => doc(db, "playerTracker", n);
  const waiting = {}; let rep = null, was = null, wasOpen = null, tables = {}, list = {}, wait = {}, guests = {}, cash = {}, poc = {}, loaded = false, dirty = false, timer = 0;
  const game = t => { const x = list[t] || {}; return x.variant ? "Poker" : gameOf(x.game || BASE[t] || ""); }, by = (x, t = 60000) => x && x.boss && Date.now() - x.boss < t ? { by: "boss" } : {};
  const today = () => { const day = gameDay(Date.now(), cashSettings(cash).dayStart); if (!rep || rep.day !== day) rep = { day, ...JSON.parse(JSON.stringify(FRESH)), ev: rep ? rep.ev.slice(-20) : [] }; return rep; };
  const say = e => { const r = today(); r.ev.push({ at: Date.now(), ...e }); if (r.ev.length > KEEP) r.ev = r.ev.slice(-KEEP); };
  const record = (c, n, a) => { if (a == null) return; const r = rep; if (a > 0 && (!r.best || a > r.best.a)) r.best = { c, n, a }; if (a < 0 && (!r.worst || a < r.worst.a)) r.worst = { c, n, a }; };
  function people() {   // who sat, moved, left, or had a big swing since the last look
    if (!loaded) return; const now = {}; for (const [c, p] of Object.entries(poc)) if (p && p.status === "seated" && p.seat && !DEALERS[c]) now[c] = { t: String(p.table || 1), net: netOf(p), step: 0, tour: !!p.tourney };
    for (const [id, g] of Object.entries(guests)) if (g && !g.end && g.t) now["guest_" + id] = { t: String(g.t), net: null, step: 0, name: g.n || "Guest" };
    const old = was; was = now; if (!old) return; today();
    const nm = c => (now[c] || old[c] || {}).name || ROSTER[c] || "Player", changes = []; for (const c in now) if (!old[c] || old[c].t !== now[c].t) changes.push(c); for (const c in old) if (!now[c]) changes.push(c);
    if (changes.length > 60) { dirty = true; return; }   // the whole room was swapped at once (started over): nothing to tell
    for (const c of changes) { const a = old[c], b = now[c], P = poc[c]; if (!a) { if (!waiting[c]) rep.came++; delete waiting[c]; const g = game(b.t); if (g) rep.games[g] = (rep.games[g] || 0) + 1; say({ k: "in", c, n: nm(c), t: b.t, ...by(P) }); }
      else if (!b && Object.values(wait).some(v => v && !v.call && v.card === c)) { waiting[c] = 1; say({ k: "wait", c, n: nm(c), t: a.t, ...(a.net == null ? {} : { a: a.net }) }); }   // got up to wait for a poker seat: still here
      else if (!b) { rep.left++; record(c, nm(c), a.net); say({ k: "home", c, n: nm(c), t: a.t, ...(a.net == null ? {} : { a: a.net }), ...by(P) }); }
      else say({ k: "move", c, n: nm(c), f: a.t, t: b.t, ...by(P) }); }
    for (const c in now) { const a = old[c], b = now[c]; if (!a || b.net == null) continue; b.step = a.step; record(c, nm(c), b.net); const s = Math.trunc(b.net / SWING); if (Math.abs(s) > Math.abs(a.step) || s * a.step < 0) { b.step = s; say({ k: s > 0 ? "up" : "down", c, n: nm(c), t: b.t, a: b.net }); } }
    dirty = true; }
  function floor() { const now = {}; for (const [n, x] of Object.entries(tables)) if (x && x.open) now[n] = 1; const old = wasOpen; wasOpen = now; if (!old) return; today();
    for (const n in now) if (!old[n]) say({ k: "open", t: n, g: game(n), ...by(tables[n]) }); for (const n in old) if (!now[n]) { const x = tables[n] || {}; say({ k: "close", t: n, g: game(n), ...(x.handShut ? { by: "floor" } : {}), ...by(x) }); } dirty = true; }
  function send() { if (!was || !loaded) return; const r = today(), on = Object.keys(was).length, h = new Date().getHours(); r.on = on; r.open = Object.keys(wasOpen || {}).length; r.wait = new Set(Object.values(wait).filter(v => v && !v.call && (v.card || v.name)).map(v => v.card || v.name)).size;
    if (on > r.peak.n) r.peak = { n: on, at: Date.now() }; r.hours[h] = Math.max(r.hours[h] || 0, on); if (!dirty && Date.now() - (r.at || 0) < 60000) return; dirty = false; r.at = Date.now(); setDoc(R("pitReport"), JSON.parse(JSON.stringify(r))).catch(() => {}); }
  let flr = null; const boss = id => FLOOR[id] || DEALERS[id] || "Floor";   // the floor man at work (pt-sim.js, rotation flr)
  const floorMan = F => { const old = flr; flr = { id: F.id || "", at: (F.job || {}).at || 0 }; if (!old || !F.id) return; if (old.id !== F.id) { today(); say({ k: "floor", c: "FLR" + F.id, n: boss(F.id) }); dirty = true; }
    else if (F.job && F.job.k === "break" && F.job.at !== old.at) { today(); say({ k: "brk", c: F.job.d, n: DEALERS[F.job.d] || "Dealer", t: F.job.t, f: boss(F.id), r: DEALERS[F.job.r] || "" }); dirty = true; } };
  const on = (n, f) => onSnapshot(R(n), s => f(s.exists() ? s.data() : null), () => {});
  on("rotation", v => floorMan((v || {}).flr || {})); on("tablelist", v => list = v || {}); on("waitlist", v => wait = v || {}); on("cash", v => cash = v || {}); on("tables", v => { tables = v || {}; floor(); }); on("guests", v => { guests = v || {}; people(); }); on("poc", v => { poc = v || {}; people(); });
  on("pitReport", v => { if (!loaded) { loaded = true; rep = v && v.ev ? { ...JSON.parse(JSON.stringify(FRESH)), ...v } : null; people(); } else if (!v) { rep = null; was = null; } });   // taken away: the demo started over
  timer = setInterval(send, every); return { stop: () => clearInterval(timer), report: () => rep }; }
