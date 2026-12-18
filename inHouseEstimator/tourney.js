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
/* Rebuys / add-ons taken: each player's record has r (rebuys) and a (add-ons). */
export const rebuys = t => Object.values(t.players || {}).reduce((x, p) => x + (p.r || 0), 0);
export const addons = t => Object.values(t.players || {}).reduce((x, p) => x + (p.a || 0), 0);
/* Prize pool: buy-ins + rebuys + add-ons (their prize-pool part) + added money; never less than the guarantee. */
export const pool = t => Math.max(t.gtd || 0, (t.buyIn || 0) * entries(t) + (t.rebuy || 0) * rebuys(t) + (t.addon || 0) * addons(t) + (t.added || 0));
/* What the house keeps: house fees and extra fees on each buy-in, rebuy and add-on. */
const extra = a => (a || []).reduce((x, f) => x + (f.amt || 0), 0);
export const houseTake = t => ((t.fee || 0) + extra(t.buyFees)) * entries(t) + ((t.rebuyFee || 0) + extra(t.rebuyFees)) * rebuys(t) + ((t.addonFee || 0) + extra(t.addonFees)) * addons(t);
/* Chips in play and the average stack (everyone gets the starting stack; rebuys and add-ons add theirs). */
export const startOf = t => t.startStack || ((t.stack || 0) + (t.dealerChips || 0) + (t.feeChips || 0));
export const chipsInPlay = t => startOf(t) * entries(t) + (t.rebuyChips || 0) * rebuys(t) + (t.addonChips || 0) * addons(t);
export const avgStack = t => left(t) ? chipsInPlay(t) / left(t) : 0;
/* When it runs next (repeats: the next day it repeats; one-time: its date). */
export const whenOf = t => { const d = isRepeat(t) ? nextRun(t) : t.date; return d ? new Date(d + "T" + (t.time || "00:00")) : null; };

/* Tournament picker: names in date order. */
export const sorted = tours => Object.entries(tours).filter(([, t]) => t && t.name)
  .sort((a, b) => ((a[1].date || "") + (a[1].time || "")).localeCompare((b[1].date || "") + (b[1].time || "")));
/* Default pick: the first date today or later (else the last one). Returns a key. */
export const pickDefault = tours => { const O = occurrences(tours, 1); return ((O.find(o => o[2] >= today())) || O[O.length - 1] || [])[0] || ""; };
export const sub = (ref, set, fail) => onSnapshot(ref, s => set(s.exists() ? s.data() : {}), fail || (() => {}));

/* Tournament entry receipts (80 mm receipt paper). The layout is set in the Tournament Creator's Receipt builder and
   saved in playerTracker/tourneyReceipt { show: { field: true|false }, header, footer }. Fields left unset show. */
export const RECEIPT_FIELDS = [["casino", "Casino name"], ["tournament", "Tournament"], ["player", "Player name"], ["seat", "Table and seat"],
  ["entry", "Entry #"], ["buyin", "Buy-in"], ["fee", "Fee"], ["paid", "Total paid"], ["date", "Date"], ["time", "Time"]];
export const RECEIPTREF = doc(db, "playerTracker", "tourneyReceipt");
export function receiptHTML(R, d) {   // R = the saved layout; d = { casino, tournament, player, guest, seat, entry, buyin, fee, at }
  const on = k => !R.show || R.show[k] !== false, row = (k, x) => `<tr><td>${k}</td><td style="text-align:right"><b>${x}</b></td></tr>`, at = new Date(d.at || Date.now());
  return `<style>.rc{width:72mm;padding:3mm 4mm;box-sizing:border-box;font:12px/1.35 system-ui,sans-serif;color:#000;background:#fff}.rc td{padding:1px 0}.rc hr{border:0;border-top:1px dashed #000}</style>
  <div class="rc"><div style="text-align:center">${on("casino") ? `<b style="font-size:15px">${esc(d.casino)}</b><br>` : ""}${on("tournament") ? `<b>${esc(d.tournament || "Tournament")}</b><br>` : ""}${R.header ? esc(R.header) : "Tournament entry"}</div><hr>
  <table style="width:100%;border-collapse:collapse">${on("player") ? row("Player", esc(d.player) + (d.guest ? " (guest)" : "")) : ""}${on("seat") ? row("Seat", d.seat ? esc(d.seat) : "To be drawn") : ""}
  ${on("entry") ? row("Entry #", d.entry) : ""}${on("buyin") && d.buyin ? row("Buy-in", money(d.buyin)) : ""}${on("fee") && d.fee ? row("Fee", money(d.fee)) : ""}${on("paid") ? row("Total paid", money((d.buyin || 0) + (d.fee || 0))) : ""}
  ${on("date") ? row("Date", at.toLocaleDateString("en-US")) : ""}${on("time") ? row("Time", at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })) : ""}</table><hr>
  <div style="text-align:center">${esc(R.footer || "Good luck! Thank you")}</div></div>`;
}
