/* Tournament pages (hub, creator, calendar, sign-ups, clock, dealer screen) share this:
   Firebase, the tournament + clock documents, the blind structure and the clock math.
   Data: playerTracker/tournaments { id: { name, date, time, game, buyIn, fee, stack, level, max, rebuy, addon, notes,
           players: { card: { name, at, out (time busted), place } }, at } }
         playerTracker/tclock { id: { level (0-based), running, endsAt (ms, while running), left (ms, while paused) } } */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getFirestore as fsGetFirestore, initializeFirestore, doc as fsDoc, setDoc, onSnapshot, deleteField } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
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
const doc = casinoDoc(fsDoc);   // this casino's Player Tracker documents
export const TREF = doc(db, "playerTracker", "tournaments"), CLOCKREF = doc(db, "playerTracker", "tclock");
export const ROSTREF = doc(db, "playerTracker", "roster"), PROFREF = doc(db, "playerTracker", "profiles");

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
export const money = n => "$" + Math.round(n || 0).toLocaleString();
export const chips = n => Math.round(n || 0).toLocaleString();
export const $ = id => document.getElementById(id);

/* Blind levels (small / big, big blind ante from level 3). Same for every tournament for now. */
const BL = [[100,200],[100,300],[200,400],[300,600],[400,800],[500,1000],[600,1200],[800,1600],[1000,2000],[1200,2400],[1500,3000],
  [2000,4000],[2500,5000],[3000,6000],[4000,8000],[5000,10000],[6000,12000],[8000,16000],[10000,20000],[15000,30000],[20000,40000],[25000,50000]];
export const LEVELS = BL.map(([sb, bb], i) => ({ sb, bb, ante: i >= 2 ? bb : 0 }));
export const levelMs = t => Math.max(1, +t.level || 20) * 60000;

/* Clock: time left in the level right now. */
export const timeLeft = (c, t) => !c ? levelMs(t) : c.running ? Math.max(0, c.endsAt - Date.now()) : (c.left != null ? c.left : levelMs(t));
export const fmtClock = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

/* Players in / out, prize pool, average stack. */
export const entries = t => Object.keys(t.players || {}).length;
export const left = t => Object.values(t.players || {}).filter(p => !p.out).length;
export const pool = t => (t.buyIn || 0) * entries(t);
export const avgStack = t => left(t) ? (t.stack || 0) * entries(t) / left(t) : 0;
import { nextRun } from "./repeat.js";
/* When it runs next (repeats: the next day it repeats; one-time: its date). */
export const whenOf = t => { const d = t.repeat && t.repeat.type && t.repeat.type !== "once" ? nextRun(t) : t.date; return d ? new Date(d + "T" + (t.time || "00:00")) : null; };

/* Tournament picker: today's first, then upcoming, then past. */
export const sorted = tours => Object.entries(tours).filter(([, t]) => t && t.name)
  .sort((a, b) => ((a[1].date || "") + (a[1].time || "")).localeCompare((b[1].date || "") + (b[1].time || "")));
export const pickDefault = tours => {
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const T = Object.entries(tours).filter(([, t]) => t && t.name).map(([id, t]) => [id, whenOf(t)]).sort((a, b) => (a[1] || 0) - (b[1] || 0));
  return ((T.find(([, w]) => w && isoOfLocal(w) >= today)) || T[T.length - 1] || [])[0] || "";
};
const isoOfLocal = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export const sub = (ref, set, fail) => onSnapshot(ref, s => set(s.exists() ? s.data() : {}), fail || (() => {}));
