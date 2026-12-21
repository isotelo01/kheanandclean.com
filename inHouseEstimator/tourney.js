/* Tournament pages (hub, creator, calendar, sign-ups, clock, dealer screen) share this:
   Firebase, the tournament + clock documents, the blind structure and the clock math.
   Data: playerTracker/tournaments { id: { name, date, time, game, buyIn, fee, stack, level, max, rebuy, addon, notes,
           players: { card: { name, at, out (time busted), place } }, at } }
         playerTracker/tclock { id: { level (0-based), running, endsAt (ms, while running), left (ms, while paused) } } */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getFirestore as fsGetFirestore, initializeFirestore, doc as fsDoc, setDoc, onSnapshot as fsOnSnapshot, deleteField } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { ROSTER, casinoDoc } from "./pt-people.js";
export { setDoc, onSnapshot, deleteField, ROSTER };

const app = initializeApp({
  apiKey: "AIzaSyCC1AXsqeWVBS792gor4BA6MLmz1yLypqg",
  authDomain: "khean-estimator-78f3e.firebaseapp.com",
  projectId: "khean-estimator-78f3e",
  storageBucket: "khean-estimator-78f3e.firebasestorage.app",
  messagingSenderId: "581692353222",
  appId: "1:581692353222:web:21f62f057ac5506bbb45c7"
});
const getFirestore = a => { try { return initializeFirestore(a, /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? { experimentalForceLongPolling: true } : {}); } catch (e) { return fsGetFirestore(a); } };
export const db = getFirestore(app);
/* Listen only once sign-in has been checked: a page that listens before that gets refused by the server
   ("Not syncing with the server"). Same as Firestore's onSnapshot otherwise; the stop function works right away. */
const authReady = new Promise(res => { const u = onAuthStateChanged(getAuth(app), () => { u(); res(); }); });
const onSnapshot = (...a) => { let un = null, dead = false; authReady.then(() => { if (!dead) un = fsOnSnapshot(...a); }); return () => { dead = true; if (un) un(); }; };
const doc = casinoDoc(fsDoc);   // this casino's Player Tracker documents
export const TREF = doc(db, "playerTracker", "tournaments"), CLOCKREF = doc(db, "playerTracker", "tclock");
export const CALREF = doc(db, "playerTracker", "calendar");   // Casino Calendar: { id: { name, kind, date, repeat, from, to, note } }
export const PROMREF = doc(db, "playerTracker", "promos");   // promotions (their start / end / drawing dates show on the Casino Calendar)
export const ROSTREF = doc(db, "playerTracker", "roster"), PROFREF = doc(db, "playerTracker", "profiles");

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
export const money = n => "$" + Math.round(n || 0).toLocaleString();
export const chips = n => Math.round(n || 0).toLocaleString();
export const $ = id => document.getElementById(id);

/* Blind levels: each tournament keeps its own list (t.levels, built from a preloaded structure on the creator page).
   Older tournaments without one use this default ladder (big blind ante from level 3). A level is { sb, bb, ante } or a break { brk: minutes }. */
const BL = [[25,50],[50,100],[100,200],[100,300],[200,400],[300,600],[400,800],[500,1000],[600,1200],[800,1600],[1000,2000],[1200,2400],[1500,3000],
  [2000,4000],[2500,5000],[3000,6000],[4000,8000],[5000,10000],[6000,12000],[8000,16000],[10000,20000],[15000,30000],[20000,40000],[25000,50000]];
export const LEVELS = BL.map(([sb, bb], i) => ({ sb, bb, ante: i >= 4 ? bb : 0 }));
export const levelsOf = t => (t.levels && t.levels.length ? t.levels : LEVELS);
export const levelMs = (t, i) => { const L = levelsOf(t)[i || 0] || {}; return (L.brk ? L.brk : Math.max(1, +t.level || 20)) * 60000; };
/* "Level 5" counts only playing levels (breaks don't get a number). */
export const levelNo = (t, i) => levelsOf(t).slice(0, i + 1).filter(l => !l.brk).length;
export const anteText = (t, L) => !L.ante ? "No ante" : (t.ante === "classic" ? "Ante " : "Big blind ante ") + chips(L.ante);

/* Clock: time left in the level right now. */
export const timeLeft = (c, t) => !c ? levelMs(t, 0) : c.running ? Math.max(0, c.endsAt - Date.now()) : (c.left != null ? c.left : levelMs(t, c.level));
export const fmtClock = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

/* ---- Each date a tournament runs is its own event with its own sign-ups and records.
   A "key" is "id|YYYY-MM-DD". One-time tournaments keep sign-ups in t.players; repeating ones in t.runs[date].players. */
import { nextRun, runsOn, isoOf } from "./repeat.js";
export const isRepeat = t => !!(t.repeat && t.repeat.type && t.repeat.type !== "once");
const today = () => isoOf(new Date());
export const playersAt = (t, date) => isRepeat(t) ? ((t.runs && t.runs[date] && t.runs[date].players) || {}) : (t.players || {});
/* The tournament as it is on one date (players for that date), so the counts below work on it. */
export const view = (tours, key) => { const [id, date] = String(key).split("|"), t = tours[id]; return t ? { ...t, players: playersAt(t, date), _id: id, _date: date } : null; };
/* Firestore patch to save one player's sign-up on that date (v can be deleteField()). */
export const playerPatch = (tours, key, card, v) => { const [id, date] = key.split("|");
  return isRepeat(tours[id]) ? { [id]: { runs: { [date]: { players: { [card]: v } } } } } : { [id]: { players: { [card]: v } } }; };
/* Dates on offer: one-time on its date; repeats: recent past run plus the next few. */
export function occurrences(tours, ahead = 4) {
  const out = [];
  Object.entries(tours).forEach(([id, t]) => {
    if (!t || !t.name) return;
    if (!isRepeat(t)) { if (t.date) out.push([id + "|" + t.date, t, t.date]); return; }
    const d = new Date(today() + "T12:00"); d.setDate(d.getDate() - 7);
    let n = 0; for (let i = 0; i < 400 && n < ahead + 1; i++) { const k = isoOf(d); if (runsOn(t, k)) { if (k >= today() || Object.keys(playersAt(t, k)).length) { out.push([id + "|" + k, t, k]); if (k >= today()) n++; } } d.setDate(d.getDate() + 1); }
  });
  return out.sort((a, b) => (a[2] + (a[1].time || "")).localeCompare(b[2] + (b[1].time || "")));
}
export const keyLabel = (t, date) => t.name + " — " + new Date(date + "T" + (t.time || "12:00")).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/* Players in / out, prize pool, average stack (pass a view(), or a one-time tournament). */
export const entries = t => Object.keys(t.players || {}).length;
export const left = t => Object.values(t.players || {}).filter(p => !p.out).length;
/* Players left as shown on the screens: the dealers' count (from busts) or the TD's own count, whichever Live Control picked. */
export const shownLeft = (t, clocks, key) => shownCount("left", t, clocks, key);
/* Same for rebuys and add-ons: kind "left" | "rebuy" | "addon", picked on Live Control (clocks[kind + "Mode"][key], clocks[kind + "Manual"][key]). */
export function shownCount(kind, t, clocks, key) {
  t = t && t._ov ? { ...t, _ov: null } : t;   // the dealers' count
  const auto = kind === "left" ? left(t) : kind === "rebuy" ? rebuys(t) : kind === "dealer" ? dealerApps(t) : addons(t), m = (clocks || {})[kind + "Manual"] || {};
  return ((clocks || {})[kind + "Mode"] || {})[key] === "manual" && m[key] != null ? +m[key] : auto;
}
/* Rebuys / add-ons taken: each player's record has r (rebuys) and a (add-ons). */
export const rebuys = t => t._ov && t._ov.rebuy != null ? t._ov.rebuy : Object.values(t.players || {}).reduce((x, p) => x + (p.r || 0), 0);
export const addons = t => t._ov && t._ov.addon != null ? t._ov.addon : Object.values(t.players || {}).reduce((x, p) => x + (p.a || 0), 0);
/* The tournament with the TD's manual counts (Live Control "Manual", picked as main) standing in for the dealers' counts
   of rebuys / add-ons / dealer appreciation, so the prize pool, payouts, chips and house take follow the fixed numbers. */
export function withCounts(t, clocks, key) {
  if (!t) return t; const ov = {};
  for (const k of ["rebuy", "addon", "dealer"]) if (((clocks || {})[k + "Mode"] || {})[key] === "manual" && ((clocks || {})[k + "Manual"] || {})[key] != null) ov[k] = +clocks[k + "Manual"][key];
  return Object.keys(ov).length ? { ...t, _ov: ov } : t;
}
/* Prize pool: buy-ins + rebuys + add-ons (their prize-pool part) + added money; never less than the guarantee. */
export const pool = t => Math.max(t.gtd || 0, (t.buyIn || 0) * entries(t) + (t.rebuy || 0) * rebuys(t) + (t.addon || 0) * addons(t) + (t.added || 0));
/* What the house keeps: house fees and extra fees on each buy-in, rebuy and add-on. */
const extra = a => (a || []).reduce((x, f) => x + (f.amt || 0), 0);
export const houseTake = t => ((t.fee || 0) + extra(t.buyFees)) * entries(t) + ((t.rebuyFee || 0) + extra(t.rebuyFees)) * rebuys(t) + ((t.addonFee || 0) + extra(t.addonFees)) * addons(t);
/* Bubble payouts (Live Control's + under Payouts): pay `extra` more places with money taken off the paid places.
   b: { extra, mode, val, pay, sel } — sel: the places that chip in (all when empty);
   mode "pct": val % off each of them; "amt": $val off each; "split": the bubble places' total (pay x extra) split evenly
   over them. What's taken is split evenly over the new places (leftover dollars to 1st). Returns { place, amt, bubble }. */
/* One bubble place: what each paid place gives. P [{ place, amt }], one { get, cuts }. Returns { get, takes: { place: $ } }. */
export function bubTakes(P, one) {
  const cuts = one.cuts || {}, isSet = p => { const c = cuts[p.place] || {}; return +c.pct > 0 || +c.amt > 0; };
  const sumAmt = P.reduce((a, p) => a + (+(cuts[p.place] || {}).amt || 0), 0), get = Math.round(+one.get > 0 ? +one.get : sumAmt), takes = {};
  let used = 0;
  P.filter(isSet).forEach(p => { const c = cuts[p.place], v = Math.min(p.amt, Math.round(+c.pct > 0 ? get * c.pct / 100 : +c.amt)); takes[p.place] = v; used += v; });
  const rest = P.filter(p => !isSet(p)), need = Math.max(0, get - used), each = rest.length ? Math.floor(need / rest.length) : 0;
  let odd = need - each * rest.length;
  rest.forEach(p => { const v = Math.min(p.amt, each + (odd > 0 ? odd : 0)); odd = 0; if (v) takes[p.place] = v; });
  return { get, takes };
}
export function bubbleRows(rows, b) {
  const P = []; (rows || []).forEach(r => { for (let k = r.from; k <= r.to; k++) P.push({ place: k, amt: r.amt }); });
  const x = b && +b.extra; if (!x || !P.length) return P;
  if (b.pcts) {   /* House bubble: the house payout structure paying more places. pcts [{ from, to, pct }] (saved when it was
                     applied); the pool is today's, rounded down to whole dollars like the payouts, leftover to 1st. */
    const pool = P.reduce((a, q) => a + q.amt, 0), n0 = P.length, out = [];
    b.pcts.forEach(r => { for (let k = r.from; k <= r.to; k++) out.push({ place: k, amt: Math.floor(pool * r.pct / 100), ...(k > n0 ? { bubble: true } : {}) }); });
    if (out.length) out[0].amt += pool - out.reduce((a, q) => a + q.amt, 0);
    out.taken = 0; return out;
  }
  if (b.per) {   /* Step by step (Live Control's custom bubble): per [{ get, cuts: { place: { pct } | { amt } } }, ...], one for
                    each bubble place. get = what that bubble place is paid. A % is that place's share of it, a $ is a set amount;
                    whatever's left comes off the other paid places evenly (odd dollars off the first of them). */
    const n0 = P.length, B = [];
    for (let i = 0; i < x; i++) { const tk = bubTakes(P, b.per[i] || {}); let got = 0;
      P.forEach(p => { const cut = Math.min(p.amt, tk.takes[p.place] || 0); p.amt -= cut; got += cut; });
      B.push({ place: n0 + i + 1, amt: got, bubble: true }); }
    const R = P.concat(B); R.taken = B.reduce((a, q) => a + q.amt, 0); return R;
  }
  if (b.pcts) {   /* House bubble: the house payout structure paying more places. pcts [{ from, to, pct }] (saved when it was
                     applied); the pool is today's, rounded down to whole dollars like the payouts, leftover to 1st. */
    const pool = P.reduce((a, q) => a + q.amt, 0), n0 = P.length, out = [];
    b.pcts.forEach(r => { for (let k = r.from; k <= r.to; k++) out.push({ place: k, amt: Math.floor(pool * r.pct / 100), ...(k > n0 ? { bubble: true } : {}) }); });
    if (out.length) out[0].amt += pool - out.reduce((a, q) => a + q.amt, 0);
    out.taken = 0; return out;
  }
  if (b.per) {   /* Step by step (Live Control's custom bubble): per [{ cuts: { place: { pct } | { amt } } }, ...], one for each
                    bubble place: what comes off each paid place (worked out on its payout before any bubble) pays that bubble place. */
    const base = P.map(q => q.amt), n0 = P.length, B = [];
    for (let i = 0; i < x; i++) { const cuts = ((b.per[i] || {}).cuts) || {}; let got = 0;
      P.forEach((p, j) => { const c = cuts[p.place] || {}, want = +c.pct ? Math.round(base[j] * c.pct / 100) : Math.round(+c.amt || 0), cut = Math.min(p.amt, Math.max(0, want)); p.amt -= cut; got += cut; });
      B.push({ place: n0 + i + 1, amt: got, bubble: true }); }
    const R = P.concat(B); R.taken = B.reduce((a, q) => a + q.amt, 0); return R;
  }
  if (b.cuts) {   /* Per place (Live Control's bubble calculator): cuts { place: { pct } or { amt } } off each paid place;
                     bamt { bubble place: $ } fixed pay for a bubble place, the rest split evenly over the others; leftover to 1st. */
    let taken = 0;
    P.forEach(p => { const c = b.cuts[p.place] || {}, want = +c.pct ? Math.round(p.amt * c.pct / 100) : Math.round(+c.amt || 0), cut = Math.min(p.amt, Math.max(0, want)); p.amt -= cut; taken += cut; });
    const n0 = P.length, B = [], fixed = b.bamt || {};
    /* Bubble places with a $ typed in need more than the cuts took: the rest comes off the paid places evenly (the ones
       with no cut typed; all of them if every place has one). Odd dollars come off 1st. */
    let fx = 0; for (let i = 1; i <= x; i++) fx += Math.round(+fixed[n0 + i] || 0);
    if (fx > taken) { let need = fx - taken; const C = P.filter(p => !b.cuts[p.place] || !(+b.cuts[p.place].pct || +b.cuts[p.place].amt)), G = C.length ? C : P;
      for (let pass = 0; pass < 3 && need > 0; pass++) { const live = G.filter(p => p.amt > 0); if (!live.length) break; const each = Math.floor(need / live.length);
        live.forEach(p => { const cut = Math.min(p.amt, each); p.amt -= cut; taken += cut; need -= cut; }); }
      if (need > 0) for (const p of P) { const cut = Math.min(p.amt, need); p.amt -= cut; taken += cut; need -= cut; if (!need) break; } }
    for (let i = 1; i <= x; i++) B.push({ place: n0 + i, amt: 0, bubble: true });
    let left = taken; B.filter(q => +fixed[q.place] > 0).forEach(q => { q.amt = Math.min(left, Math.round(+fixed[q.place])); left -= q.amt; });
    const free = B.filter(q => !(+fixed[q.place] > 0)); if (free.length) { const each = Math.floor(left / free.length); free.forEach(q => q.amt = each); left -= each * free.length; }
    P[0].amt += left; const R = P.concat(B); R.taken = taken; return R;
  }
  const sel = b.sel && b.sel.length ? new Set(b.sel.map(Number)) : null, C = P.filter(p => !sel || sel.has(p.place)); if (!C.length) return P;
  let taken = 0;
  const each0 = b.mode === "split" ? Math.ceil((+b.pay || 0) * x / C.length) : 0;
  C.forEach(p => { const want = b.mode === "pct" ? Math.round(p.amt * (+b.val || 0) / 100) : b.mode === "split" ? each0 : Math.round(+b.val || 0);
    const cut = Math.min(p.amt, Math.max(0, want)); p.amt -= cut; taken += cut; });
  const each = Math.floor(taken / x), rem = taken - each * x, n0 = P.length;
  for (let i = 1; i <= x; i++) P.push({ place: n0 + i, amt: each, bubble: true });
  P[0].amt += rem;
  return P;
}
/* Chips in play and the average stack (everyone gets the starting stack; rebuys and add-ons add theirs). */
export const startOf = t => t.startStack || ((t.stack || 0) + (t.dealerChips || 0) + (t.feeChips || 0));
/* Dealer appreciation: optional, checked off per player (p.dealer) on Dealer Control / Live Control. It adds its
   chips (dealerChips) to that player's stack and its money goes to the dealers, not the prize pool. */
export const dealerApps = t => !t.dealer ? 0 : t._ov && t._ov.dealer != null ? t._ov.dealer : Object.values(t.players || {}).filter(p => p && p.dealer).length;
export const dealerTake = t => (+t.dealer || 0) * dealerApps(t);
export const chipsInPlay = t => (startOf(t) - (t.dealer ? (t.dealerChips || 0) : 0)) * entries(t) + (t.dealer ? (t.dealerChips || 0) * dealerApps(t) : 0)
  + (t.rebuyChips || 0) * rebuys(t) + (t.addonChips || 0) * addons(t);
export const avgStack = t => left(t) ? chipsInPlay(t) / left(t) : 0;
/* When it runs next (repeats: the next day it repeats; one-time: its date). */
export const whenOf = t => { const d = isRepeat(t) ? nextRun(t) : t.date; return d ? new Date(d + "T" + (t.time || "00:00")) : null; };

/* Tournament picker: names in date order. */
export const sorted = tours => Object.entries(tours).filter(([, t]) => t && t.name)
  .sort((a, b) => ((a[1].date || "") + (a[1].time || "")).localeCompare((b[1].date || "") + (b[1].time || "")));
/* Default pick: the first date today or later (else the last one). Returns a key. */
export const pickDefault = tours => { const O = occurrences(tours, 1); return ((O.find(o => o[2] >= today())) || O[O.length - 1] || [])[0] || ""; };
export const sub = (ref, set, fail) => onSnapshot(ref, s => set(s.exists() ? s.data() : {}), fail || (() => {}));

/* Tournament entry receipts: layout and drawing live in pt-receipt.js (the customer app uses it too). */
export { RECEIPT_FIELDS, receiptHTML } from "./pt-receipt.js";
export const RECEIPTREF = doc(db, "playerTracker", "tourneyReceipt");

/* Level-change beep for the clock screens (Tournament Clock, Dealer Screen). Turned on/off from Live Tournament
   Control (tclock doc: beep[tournament key], on unless set to false). Browsers only allow sound after a tap on the
   page, so the first tap anywhere turns sound on for that screen. get() -> { level, on } for the tournament shown. */
export function levelBeep(get) {
  let ac = null, last = null;
  const unlock = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {} };
  document.addEventListener("pointerdown", unlock); document.addEventListener("keydown", unlock);
  const beep = () => { if (!ac) return;
    [0, .35, .7].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + d;
      o.type = "square"; o.frequency.value = 880; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.3, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .25);
      o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + .3); }); };
  setInterval(() => { const s = get(); if (!s || s.level == null) { last = null; return; }
    if (last !== null && s.level !== last && s.on) beep(); last = s.level; }, 500);
}
