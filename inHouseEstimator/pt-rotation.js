/* The dealer rotation: who's on which table, on break or on brush, and every move the floor makes with it. Shared by Dealer
   Rotation (dealer-rotation.html) and the phone version (rotation-demo.html). Same data as the rotation box on Floor Control:
   playerTracker rotation (the order), poc (where each dealer is), dealerSched, log and downs_<day>. */
import { doc as fsDoc, getDoc, arrayUnion, runTransaction, deleteField } from "./pt-store.js";
import { CASINO, DEALERS, casinoDoc, tLbl, setLabels, mergeStaff, nextStaffId, staffAdded, FLOOR, UP_NAME } from "./pt-people.js";
import { db, setDoc, onSnapshot } from "./tourney.js";
import { watchAlerts, dealerCash, ALERTS_DOC } from "./pt-alerts.js";
import { toast } from "./pt-soon.js"; import { splitDown } from "./pt-breaks.js";
import { pushLen, nextPushAt, lastPushAt, claimPush, isBrush, isHost, isRest, longString, spaceOut, leftShift, STRING_MAX } from "./pt-push.js";
const doc = casinoDoc(fsDoc), D = n => doc(db, "playerTracker", n);
const REF = D("poc"), ROTREF = D("rotation"), LOGREF = D("log");
/* The page fills these in: draw = something changed, moved = a move was saved (let go of who was tapped), fail = not saving, dragging = hold still, quiet = no "saved, Undo" bar after a move. */
export const ui = { draw() {}, moved() {}, fail() {}, dragging: false, quiet: false };
const fail = () => ui.fail(), draw = () => ui.draw();
export let state = {}, rot = [], up = false, tables = {}, tlist = {}, sched = {}, cash = {}, trayRed = 2000, ROT_MIN = 40;
const loaded = new Set();
export const ready = () => ["poc", "rotation", "tables", "tablelist", "dealerSched"].every(k => loaded.has(k));
export const MIN = 60000, HR = 60 * MIN;
export const name = d => DEALERS[d] || (staffAdded[d] || {}).name || d, first = d => { const p = name(d).trim().split(/\s+/); return Object.keys(DEALERS).some(x => x !== d && name(x).trim().split(/\s+/)[0] === p[0]) && p[1] ? p[0] + " " + p[1][0] + "." : p[0].replace(/,$/, ""); };
export const isoDay = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
export const tm = t => new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export const dur = ms => { const m = Math.max(0, Math.floor(ms / MIN)); return m < 60 ? m + "m" : Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m"; };
const log = (c, a) => setDoc(LOGREF, { events: arrayUnion({ c, a, t: Date.now() }) }, { merge: true }).catch(() => {});

/* ---- tables (the same starter tables as the Floor Plan, plus the ones added or changed there) ---- */
const BASE = CASINO !== "edh" ? {} : { 1: { game: "Blackjack" }, 2: { game: "Baccarat" }, 3: { game: "Poker", shape: "oval" }, 4: { game: "Three Card Poker" }, 5: { game: "Ultimate Texas Hold'em" } };
export const allT = () => { const T = {}; for (const n of new Set([...Object.keys(BASE), ...Object.keys(tlist)])) { const t = { ...BASE[n], ...tlist[n] }; if (!t.deleted && t.game) T[n] = t; } return T; };
export const isOpen = n => !!(tables[n] && tables[n].open);
export const dT = d => { const p = state[d]; return p && p.status === "seated" ? +(p.table || 1) : 0; };
export const dealerAt = n => Object.keys(DEALERS).find(d => dT(d) === +n);
export const running = n => isOpen(n) || !!((tlist[n] || {}).tourney && dealerAt(n));   // a tournament table is running while it has a dealer
export const gameOf = t => t.tourney ? "Tournament" : t.variant ? (t.stakes ? t.stakes + " " : "") + t.variant : t.game;
export const onBrk = d => (state[d] || {}).status === "break", host = d => isHost(state[d]), red = d => onBrk(d) && !!state[d].redBrk && !host(d);
/* A dealer's spot: "T5" = dealing table 5, "B" = break, "BR" = brush (on the floor, helping), "H" = host and "" = out of the rotation (red break: their table closed). */
export const brush = d => isBrush(state[d]);
export const spotNow = d => dT(d) ? (running(dT(d)) ? "T" + dT(d) : "B") : onBrk(d) && !red(d) && !host(d) ? (brush(d) ? "BR" : "B") : "";

/* ---- the Dealer Schedule: every dealer shift that starts on a day ---- */
export function shiftsOn(day) {   // day = "YYYY-MM-DD" -> [{ d, st, en, name, color, id }]
  const [y, m, dd] = day.split("-").map(Number), wd = (new Date(y, m - 1, dd).getDay() + 6) % 7, mon = isoDay(new Date(y, m - 1, dd - wd, 12)), out = [];
  for (const [d, row] of Object.entries((sched.weeks || {})[mon] || {})) { const id = row && row[wd], s = (sched.shifts || {})[id]; if (!DEALERS[d] || !s || !s.start || !s.end || (s.role || "dealer") !== "dealer") continue;
    const at = (hm, x) => { const [h, mi] = hm.split(":").map(Number); return new Date(y, m - 1, dd + x, h, mi).getTime(); };
    out.push({ d, id, st: at(s.start, 0), en: at(s.end, s.end <= s.start ? 1 : 0), name: s.name || "", color: s.color || "#E3B64A" }); }
  return out.sort((a, b) => a.st - b.st || name(a.d).localeCompare(name(b.d)));
}
export const yest = () => { const d = new Date(); d.setDate(d.getDate() - 1); return isoDay(d); };
export let SH = {}, near = [];   // SH: the shift each dealer is on (or was last on); near: yesterday's and today's shifts, and tomorrow's early ones
export function readSched() {
  const now = Date.now(), tom = new Date(); tom.setDate(tom.getDate() + 1); SH = {};
  near = [...shiftsOn(yest()), ...shiftsOn(isoDay(now)), ...shiftsOn(isoDay(tom))];
  for (const s of near) if (s.st <= now + 90 * MIN && (now < s.en + 4 * HR) && (!SH[s.d] || SH[s.d].en <= now || s.st <= now)) SH[s.d] = s;   // the current one; one that just ended stays (staying late) until the next begins
}
export const goneToday = (d, st) => !rot.includes(d) && leftShift(state[d], st);   // already worked (or was sent home from) the shift that started at st

/* ---- the push clock (pt-push.js): the rotation time typed above the list, the same clock as Floor Control ---- */
export const nextPush = () => nextPushAt(ROT_MIN);
/* Where everybody goes: dealer -> [spot after push 1, after push 2, ...]. Down = to the spot below, up = the spot above. */
export function ahead(k) { const live = rot.filter(spotNow), S = live.map(spotNow), n = live.length, o = {};
  live.forEach((d, i) => { o[d] = Array.from({ length: k }, (_, j) => S[(((i + (up ? -1 : 1) * (j + 1)) % n) + n) % n]); }); return o; }
export const spotTxt = s => s === "B" ? "Break" : s === "BR" ? UP_NAME : s === "H" ? "Host" : s ? tLbl(+s.slice(1)) : "";

const offT = s => isRest(s) || s === "H", onW = s => s === "H" ? "posted as host" : s === "RB" ? "on a red break" : s === "BR" ? (UP_NAME === "Up" ? "up" : "on brush") : "on break", cap = t => t[0].toUpperCase() + t.slice(1);   // off the tables, in words

/* ---- saving moves ---- */
let last = null;   // the last move, for Undo
/* ids = the rotation's new order, spots = the spot for each dealer in recs. Saves everything at once. */
function commit(order, recs, msg, notes) {
  const before = { order: rot.slice(), recs: {} };
  const now = Date.now(); for (const d of Object.keys(recs)) { before.recs[d] = { ...(state[d] || {}) }; recs[d].dn = track(d, recs[d], now); state[d] = recs[d]; }
  if (order.join() !== rot.join()) { rot = order; setDoc(ROTREF, { order }, { merge: true }).catch(fail); }
  if (Object.keys(recs).length) setDoc(REF, recs, { merge: true }).catch(fail);
  (notes || []).forEach(([d, a]) => log(d, a));
  last = { before, after: { order: rot.slice(), recs } }; const saved = saveDown(Object.keys(recs), now); ui.moved(); draw();
  if (msg && !ui.quiet) toast(msg, { undo }); return saved;
}
export function undo() {
  if (!last) return; const { before, after } = last; last = null;
  const same = after.order.join() === rot.join() && Object.entries(after.recs).every(([d, r]) => { const p = state[d] || {}; return p.status === r.status && (p.table || 0) === (r.table || 0) && (p.since || 0) === (r.since || 0) && (p.breakAt || 0) === (r.breakAt || 0); });
  if (!same) { toast("Not undone: the rotation has moved since then", { bad: true }); return; }
  const back = {}; for (const [d, r] of Object.entries(after.recs)) { back[d] = { ...Object.fromEntries(Object.keys(r).map(k => [k, null])), ...before.recs[d] }; state[d] = back[d]; log(d, "Last move undone by the floor"); }
  rot = before.order.slice(); setDoc(ROTREF, { order: rot }, { merge: true }).catch(fail); if (Object.keys(back).length) setDoc(REF, back, { merge: true }).catch(fail);
  saveDown(Object.keys(back)); draw(); toast("Undone");
}
const bank = (p, now) => (p.totalMs || 0) + (p.status === "seated" && p.since ? now - p.since : 0);   // the time dealt so far (their hours)
const recAt = (d, spot, now) => { const p = state[d] || {}; if (spot === "RB") return { ...p, status: "break", seat: null, since: null, breakAt: now, brush: null, host: null, redBrk: now, totalMs: bank(p, now) };   // red break: off the tables and out of the rotation, till the floor moves them
  if (spot === "H") return { ...p, status: "break", seat: null, since: null, breakAt: now, brush: null, host: now, redBrk: now, totalMs: bank(p, now) };
  return isRest(spot) ? { ...p, status: "break", seat: null, since: null, breakAt: now, brush: spot === "BR" ? now : null, redBrk: null, totalMs: bank(p, now) }
  : { ...p, status: "seated", seat: 0, table: +spot.slice(1), since: now, breakAt: null, brush: null, redBrk: null, totalMs: bank(p, now) }; };
const recOut = (d, now) => ({ ...(state[d] || {}), status: "out", seat: null, since: null, breakAt: null, redBrk: null, totalMs: bank(state[d] || {}, now), offAt: now, offDay: isoDay(now) });
const recIn = (d, spot, now) => ({ ...recAt(d, spot, now), inAt: now, inDay: isoDay(now), handAdd: isoDay(now) });
export const hereTxt = d => { const t = (state[d] || {}).inAt; return t && Date.now() - t < 16 * HR ? dur(Date.now() - t) : ""; };

/* Two dealers trade spots: table for table, or table for break. The line of spots stays as it is. */
export function swap(a, b) {
  const now = Date.now(), sa = spotNow(a) || "B", sb = spotNow(b) || "B", order = rot.map(d => d === a ? b : d === b ? a : d), recs = {}, notes = [];
  for (const [d, s] of [[a, sb], [b, sa]]) if (s !== spotNow(d)) { recs[d] = recAt(d, s, now); notes.push([d, isRest(s) ? cap(onW(s)) + " (swapped)" : "Dealing table " + s.slice(1) + " (swapped)"]); }
  commit(order, recs, first(a) + " and " + first(b) + " traded spots", notes);
}
/* The same, but the dealers keep their places in line: only the tables (or the break) switch. */
export function swapTables(a, b) { const now = Date.now(), sa = spotNow(a) || "B", sb = spotNow(b) || "B", recs = {}, notes = []; if (sa === sb) return draw();
  for (const [d, s] of [[a, sb], [b, sa]]) { recs[d] = recAt(d, s, now); notes.push([d, isRest(s) ? cap(onW(s)) + " (tables switched)" : "Dealing table " + s.slice(1) + " (tables switched)"]); }
  commit(rot.slice(), recs, first(a) + " to " + spotTxt(sb) + ", " + first(b) + " to " + spotTxt(sa), notes); }
export function toTable(d, n) { const now = Date.now(); commit(rot.slice(), { [d]: recAt(d, "T" + n, now) }, first(d) + " to " + tLbl(n), [[d, "Dealing table " + n + " (put there by the floor)"]]); }
export function toBreak(d, br) {   // br = true: brush (off the tables like a break, but on the floor helping); "H": host; "RB": red break, out of the rotation
  const s = br === "H" || br === "RB" ? br : br ? "BR" : "B", w = onW(s); if (s === "H" ? host(d) : s === "RB" ? red(d) && !host(d) : spotNow(d) === s && onBrk(d)) { ui.moved(); draw(); return; }
  const t = dT(d), now = Date.now(); commit(rot.slice(), { [d]: recAt(d, s, now) }, first(d) + (s === "BR" && UP_NAME === "Up" ? " is " : " ") + w + (t && running(t) ? ". " + tLbl(t) + " needs a dealer" : ""), [[d, cap(w) + (t ? " (off table " + t + ")" : "")]]);
  setDoc(D(ALERTS_DOC), { ["dclr_" + name(d)]: now }, { merge: true }).catch(fail);   // off the table: the tray is dropped, their cash starts over
}
export function sendHome(d) {
  const t = dT(d); if (!confirm("Send " + name(d) + " home?" + (hereTxt(d) ? " (here " + hereTxt(d) + ")" : ""))) return;
  commit(rot.filter(x => x !== d), { [d]: recOut(d, Date.now()) }, first(d) + " sent home" + (t && running(t) ? ". " + tLbl(t) + " needs a dealer" : ""), [[d, "Off (sent home by the floor)" + (hereTxt(d) ? ", here " + hereTxt(d) : "")]]);
}
/* The floor man's shift is over (Rotation Buddy): everybody still on goes home now, and the rotation is empty. */
export const endAll = () => { const now = Date.now(); return commit([], Object.fromEntries(rot.map(d => [d, recOut(d, now)])), "", rot.map(d => [d, "Off (shift ended)"])); };
/* The floor's standing rule: a table breaks, and its dealer (d) picks up the one who's going home (g), wherever they are. */
export function pickUp(g, d) { const now = Date.now(), s = spotNow(g) || "B", here = hereTxt(g) ? ", here " + hereTxt(g) : "", out = [g, "Off (sent home by the floor)" + here]; setDoc(D(ALERTS_DOC), { ["dclr_" + name(g)]: now }, { merge: true }).catch(fail);
  if (!d || g === d) return commit(rot.filter(x => x !== g), { [g]: recOut(g, now) }, first(g) + " sent home", [out]);
  commit(rot.filter(x => x !== d).map(x => x === g ? d : x), { [d]: recAt(d, s, now), [g]: recOut(g, now) }, first(d) + " picked up " + first(g), [out, [d, (offT(s) ? cap(onW(s)) : "Dealing table " + s.slice(1)) + " (picked up " + name(g) + ")"]]); }
/* On the schedule but not coming, and never put on: goes with the sent-home dealers. Never here, so nothing goes on their hours. */
export function clearOff(d) { if (!rot.includes(d)) commit(rot.slice(), { [d]: recOut(d, Date.now()) }, first(d) + " is off the list", []); }
/* A dealer who isn't on the staff list yet, by name. Gives back their number, ready to check in. */
export function newDealer(nm) { const id = nextStaffId("dealer"), who = { name: nm, role: "dealer", at: Date.now() }; mergeStaff({ ...staffAdded, [id]: who }, true); setDoc(D("staffAdded"), { [id]: who }, { merge: true }).catch(fail); return id; }
/* Somebody not on the rotation yet: on break at the end of the line, on an empty table, or in place of a dealer who goes home. */
export function checkIn(d, where, old, fit) {   // fit: puts the new order in the place planned for them (the phone version's empty spots)
  const now = Date.now(), recs = {}, notes = [[d, "Arrived (checked in by the floor)"]]; let order = rot.filter(x => x !== d);
  if (old) {
    where = spotNow(old) || "B"; if (!isRest(where)) { recs[old] = recAt(old, "B", now); notes.push([old, "On break (" + name(d) + " took over)"]); }   // whoever had the spot goes on break, at the end of the line (not home: that sent dealers home by accident)
    if (order.includes(old)) order = order.map(x => x === old ? d : x).concat(old); else order.push(d, old);
  } else order.push(d);
  recs[d] = recIn(d, where, now); notes.push([d, offT(where) ? cap(onW(where)) + " (came on shift)" : "Dealing table " + where.slice(1) + " (came on shift)"]);
  commit(fit ? fit(order) : order, recs, "", notes);   // no message: they show up in the rotation
}
/* EO order: the pre-shift dice cut. 1 goes home first when it's slow. Good for the shift that started at st. */
export const eoRank = d => { const e = (state[d] || {}).eo; return e && e.n && Date.now() - e.st < 14 * HR ? e.n : 0; };
export function setEo(d, n) { const st = (SH[d] || {}).st || Date.now(), eo = n ? { n, st } : null; state[d] = { ...(state[d] || {}), eo }; setDoc(REF, { [d]: { eo } }, { merge: true }).catch(fail); draw(); }
/* The floor says the break they're on is (or isn't) their lunch. */
export function setLunch(d, v) { const lun = { at: (state[d] || {}).breakAt || 0, v: !!v }; state[d] = { ...(state[d] || {}), lun }; setDoc(REF, { [d]: { lun } }, { merge: true }).catch(fail); draw(); }
/* Pre-shift: everybody coming in goes on at once. L = [{ d, to, stay, eo, st }]. to = "T5" a table, "D3040" the spot of a dealer on break who's
   going home, "B", "BR", "H", or "EO" (home right now). stay = whoever was on that table goes on break instead of home. eo = their place in the cut. */
export function preShift(L, fit) { const now = Date.now(), recs = {}, notes = []; let order = rot.slice(), n = 0, home = 0;
  for (const { d, to, stay, eo, st } of L) { if (rot.includes(d)) continue; n++; const cut = { eo: eo ? { n: eo, st } : null };
    if (to === "EO") { const at = Math.max(now, st); recs[d] = { ...(state[d] || {}), ...cut, status: "out", seat: null, since: null, breakAt: null, redBrk: null, inAt: now, inDay: isoDay(now), offAt: at, offDay: isoDay(at) }; notes.push([d, "EO (won the cut at pre-shift)"]); home++; continue; }
    const old = to[0] === "D" ? to.slice(1) : to[0] === "T" ? dealerAt(to.slice(1)) : "", where = to[0] === "D" ? spotNow(old) || "B" : to;
    order = order.filter(x => x !== d); if (old && order.includes(old)) order = order.map(x => x === old ? d : x); else order.push(d);
    if (old) { if (stay) { recs[old] = recAt(old, "B", now); order.push(old); notes.push([old, "On break (" + name(d) + " took over)"]); } else { recs[old] = recOut(old, now); notes.push([old, "Off (relieved by " + name(d) + ")" + (hereTxt(old) ? ", here " + hereTxt(old) : "")]); } }
    recs[d] = { ...recIn(d, where, now), ...cut }; notes.push([d, "Arrived (pre-shift)"], [d, (offT(where) ? cap(onW(where)) : "Dealing table " + where.slice(1)) + " (came on shift)"]); }
  if (!n) return false; const olds = Object.keys(recs).filter(x => !L.some(y => y.d === x)); if (olds.length) setDoc(D(ALERTS_DOC), Object.fromEntries(olds.map(x => ["dclr_" + name(x), now])), { merge: true }).catch(fail);   // off the table: their tray starts over
  commit(fit ? fit(order) : order, recs, n - home + (n - home === 1 ? " dealer" : " dealers") + " started" + (home ? ", " + home + " EO" : ""), notes); return true; }
/* Up or down the line without changing tables: changes who they follow, and when their break comes. */
/* A dealer's whole line (with their table) to another place in the rotation: before or after somebody. Nobody changes tables, only who follows who. */
export function moveLine(d, by, after) { if (d === by || !rot.includes(d) || !rot.includes(by)) return draw(); const o = rot.filter(x => x !== d); o.splice(o.indexOf(by) + (after ? 1 : 0), 0, d); if (o.join() === rot.join()) return draw(); commit(o, {}, first(d) + "'s line moved " + (after ? "after " : "before ") + first(by), []); }
export function shiftLine(d, by) { const i = rot.indexOf(d), j = i + by; if (i < 0 || j < 0 || j >= rot.length) return; const o = rot.slice(); o.splice(i, 1); o.splice(j, 0, d);
  rot = o; last = null; setDoc(ROTREF, { order: o }, { merge: true }).catch(fail); draw(); }

/* More than 3 tables in a row before a break: 0 = fine, else how many. spaceBreaks puts the breaks after every 3 tables (nobody
   changes tables now, only who follows who); shortBrk = how many more dealers on break (or brush) it takes to get there. */
export const tooLong = () => { const S = rot.map(spotNow).filter(Boolean), n = S.length > 1 ? longString(S) : 0; return n > STRING_MAX ? n : 0; };
export const shortBrk = () => { const S = rot.map(spotNow).filter(Boolean), r = S.filter(isRest).length; return Math.max(0, Math.ceil((S.length - r) / STRING_MAX) - r); };
export function spaceBreaks() { const live = rot.filter(spotNow); commit([...spaceOut(live.map(d => [d, spotNow(d)])).map(x => x[0]), ...rot.filter(d => !spotNow(d))], {}, "Breaks spread out", []); }

/* ---- the push: everybody moves one spot (the same move Floor Control makes) ---- */
export function doPush(now = Date.now()) {   // now: when that push was (the standalone app makes up the ones it slept through)
  const spot = d => dT(d) ? (isOpen(dT(d)) ? "T" + dT(d) : "B") : onBrk(d) && !red(d) && !host(d) ? (brush(d) ? "BR" : "B") : "";
  const idx = rot.map((d, i) => spot(d) ? i : -1).filter(i => i >= 0); if (idx.length < 2) return false;
  const spots = idx.map(i => spot(rot[i])), ds = idx.map(i => rot[i]), upd = {}, clr = {}, order = rot.slice(); if (up) ds.push(ds.shift()); else ds.unshift(ds.pop());
  idx.forEach((i, k) => { const d = ds[k], s = spots[k]; order[i] = d; if (s === spot(d)) return; upd[d] = recAt(d, s, now); upd[d].dn = track(d, upd[d], now); log(d, isRest(s) ? cap(onW(s)) + " (rotation)" : "Dealing table " + s.slice(1) + " (rotation)"); if (isRest(s)) clr["dclr_" + name(d)] = now; });
  Object.assign(state, upd); rot = order; last = null; setDoc(ROTREF, { order }, { merge: true }).catch(fail);
  if (Object.keys(upd).length) setDoc(REF, upd, { merge: true }).catch(fail); if (Object.keys(clr).length) setDoc(D(ALERTS_DOC), clr, { merge: true }).catch(fail);
  if (Object.values(upd).some(r => r.dn)) saveDown(Object.keys(upd), now); draw(); return true;   // pushed by hand in the middle of a down
}
export function setDir(v) { up = v; setDoc(ROTREF, { dir: up ? "up" : "down" }, { merge: true }).catch(fail); draw(); }
export function setLen(v) { ROT_MIN = v; sched.rotation = v; setDoc(D("dealerSched"), { rotation: v }, { merge: true }).catch(fail); draw(); }
/* The first push (a moment, 0 = back to the 1 AM clock) and the minutes at each table, together. */
export function setPush(from, len) { ROT_MIN = len; sched.rotation = len; sched.rotationFrom = from; pushLen(sched); setDoc(D("dealerSched"), { rotation: len, rotationFrom: from }, { merge: true }).catch(fail); draw(); }
export function clearCash(d) { delete cash[name(d)]; setDoc(D(ALERTS_DOC), { ["dclr_" + name(d)]: Date.now() }, { merge: true }).catch(fail); draw(); }
let pushes = true;   // false: only moves dealers (the Floor Plan), the push is left to the pages that show the rotation
/* On its own every push. Any open Floor Control or Dealer Rotation page can do it; claimPush makes sure only one does. */
setInterval(async () => { if (!ready() || ui.dragging || !pushes) return;
  try { if (await claimPush(runTransaction, db, ROTREF, ROT_MIN)) doPush(); } catch (e) {} }, 15000);
/* The daily downs report (Floor Control's Downs grid): where everybody is right after each push. */
const lblOf = (d, p) => p && p.status === "seated" ? (t => (tlist[t] || {}).label || "T" + t)(+(p.table || 1)) : isHost(p) ? "HOST" : p && p.status === "break" && !p.redBrk ? (isBrush(p) ? "BR" : "B") : "";
const slotAt = t => { const s = lastPushAt(ROT_MIN, t); return s ? Math.round(s / MIN) * MIN : 0; };
/* Switched in the middle of a down: where they've been since the push, kept on the dealer (dn) so any page can finish the report. A move in the first
   minute is the push itself. */
function track(d, rec, now) { const k = slotAt(now); if (!k || now - k < MIN) return null; const was = lblOf(d, state[d]), to = lblOf(d, rec), o = (state[d] || {}).dn, L = o && o.k === k && o.L.length && o.L[o.L.length - 1].s === was ? o.L.slice() : [{ s: was, t: k }]; if (to !== was) L.push({ s: to, t: now }); return L.length > 1 ? { k, L } : null; }
const downOf = (d, k) => { const s = lblOf(d, state[d]), o = (state[d] || {}).dn; return o && o.k === k && o.L[o.L.length - 1].s === s ? splitDown(o.L.map(x => [x.s, x.t]), k, nextPushAt(ROT_MIN, k + MIN)) : s; };
export const spotsNow = (k = slotAt(Date.now())) => { const snap = {}; rot.forEach(d => { const v = downOf(d, k); if (v) snap[d] = v; }); return snap; };
/* After a move: this down on the report again, for whoever moved (everybody, if this push isn't saved yet). */
async function saveDown(ids, now = Date.now()) { const k = slotAt(now); if (!k || now - k < MIN) return; const day = "downs_" + isoDay(k);
  try { const s = await getDoc(D(day)), had = s.exists() && Object.keys(s.data()[k] || {}).length, v = had ? {} : spotsNow(k); for (const d of ids) { const x = downOf(d, k); if (x) v[d] = x; else if (had) v[d] = deleteField(); } if (Object.keys(v).length) await setDoc(D(day), { [k]: v }, { merge: true }); } catch (e) { fail(); } }
/* The floor fixes the report by hand: what a dealer was doing at one push ("" = not here). */
export async function editDown(k, d, v) { await setDoc(D("downs_" + isoDay(+k)), { [k]: { [d]: v || deleteField() } }, { merge: true }); log(d, "Report fixed by the floor: " + tm(+k) + " is now " + (v || "empty")); }
const done = new Set();
setInterval(async () => { if (!ready() || !pushes) return; const slot = lastPushAt(ROT_MIN), k = String(Math.round(slot / MIN) * MIN), age = Date.now() - slot; if (age < MIN || age > 30 * MIN || done.has(k)) return;
  const snap = spotsNow(+k); if (!Object.keys(snap).length) return;
  done.add(k); try { const s = await getDoc(D("downs_" + isoDay(+k))); if (s.exists() && Object.keys(s.data()[k] || {}).length) return; } catch (e) { done.delete(k); return; }   // already saved: a half down or a fix stays
  setDoc(D("downs_" + isoDay(+k)), { [k]: snap }, { merge: true }).catch(() => done.delete(k)); }, 30000);
/* The floor managers on the schedule: every floor shift that starts on a day. key = that shift, so somebody else can be put on it (rotation doc, fm). */
export function floorOn(day) { const [y, m, dd] = day.split("-").map(Number), wd = (new Date(y, m - 1, dd).getDay() + 6) % 7, mon = isoDay(new Date(y, m - 1, dd - wd, 12)), out = [], at = (hm, x) => { const [h, mi] = hm.split(":").map(Number); return new Date(y, m - 1, dd + x, h, mi).getTime(); };
  for (const [id, row] of Object.entries((sched.weeks || {})[mon] || {})) { const s = (sched.shifts || {})[row && row[wd]]; if (!s || s.role !== "floor" || !s.start || !s.end || !(FLOOR[id] || DEALERS[id])) continue; const st = at(s.start, 0); out.push({ id, st, en: at(s.end, s.end <= s.start ? 1 : 0), key: id + "_" + st }); }
  return out.sort((a, b) => a.st - b.st); }
export const openTable = (n, on) => { tables[n] = { ...(tables[n] || {}), open: on, handShut: !on }; setDoc(D("tables"), { [n]: { open: on, openAt: on ? Date.now() : deleteField(), handShut: on ? deleteField() : true } }, { merge: true }).catch(fail); draw(); };
/* Closing a table for good, the same as on the Floor Plan: its dealer goes on break, its players are logged out with their time kept, guests' time ends,
   a copy is kept so the Floor Plan can restore it, and the simulation leaves it closed. */
export const playersAt = n => Object.keys(state).filter(c => { const p = state[c]; return p && p.status === "seated" && !DEALERS[c] && +(p.table || 1) === +n; });
export const guestsAt = async n => { const s = await getDoc(D("guests")).catch(() => null), G = s && s.exists() ? s.data() : {}; return Object.fromEntries(Object.entries(G).filter(([, g]) => g && !g.end && +g.t === +n)); };
export async function closeTable(n, how) {   // how: where its dealer goes, like toBreak (nothing = a break in the rotation)
  const now = Date.now(), d = dealerAt(n), G = await guestsAt(n), P = Object.fromEntries(playersAt(n).map(c => [c, { ...state[c] }])), upd = {};
  setDoc(D("closeSnaps"), { [n]: { at: now, players: { ...P, ...(d ? { [d]: { ...state[d] } } : {}) }, guests: G } }, { merge: true }).catch(() => {});
  tables[n] = { ...(tables[n] || {}), open: false, handShut: true }; setDoc(D("tables"), { [n]: { open: false, openAt: deleteField(), handShut: true } }, { merge: true }).catch(fail); if (d) toBreak(d, how);
  for (const [c, p] of Object.entries(P)) { state[c] = upd[c] = { ...p, status: "out", seat: null, chair: null, breakAt: null, waitAt: null, since: null, totalMs: bank(p, now), sessionMs: 0 }; log(c, "Logged out (table " + n + " closed)"); }
  if (Object.keys(upd).length) setDoc(REF, upd, { merge: true }).catch(fail);
  if (Object.keys(G).length) setDoc(D("guests"), Object.fromEntries(Object.entries(G).map(([id, g]) => [id, { ...g, end: now }])), { merge: true }).catch(() => toast(tLbl(n) + " closed, but its guests are still on the clock. End their time on the Floor Plan", { bad: true }));
  draw();
}
/* The day's report: { time of a push: { dealer: table label, "B" or "BR" } }, saved at every push. */
export async function dayDowns(day) { const s = await getDoc(D("downs_" + day)); return s.exists() ? s.data() : {}; }

/* ---- live data ---- (more = extra documents the page wants: [name, fn]) */
export function start(more = [], push = true) {
  pushes = push;
  const on = (k, set) => onSnapshot(D(k), s => { set(s.exists() ? s.data() : {}); loaded.add(k); draw(true); }, fail);
  let order = []; const keep = () => { rot = order.filter(d => DEALERS[d]); };
  onSnapshot(D("staffAdded"), s => { mergeStaff(s.exists() ? s.data() : {}, true); keep(); draw(true); }, () => {});   // the casino's own people (names), before anybody is left out for not being one of them
  on("poc", v => state = v); on("rotation", v => { order = Array.isArray(v.order) ? v.order : []; keep(); up = v.dir === "up"; }); on("tables", v => tables = v); on("tablelist", v => { tlist = v; setLabels(v); });
  on("dealerSched", v => { sched = v; ROT_MIN = pushLen(v); }); more.forEach(([k, f]) => on(k, f));
  watchAlerts({ db, doc, onSnapshot, nameOf: name, cb: (l, x) => { cash = dealerCash(x.tx, x.alerts); trayRed = (x.S && x.S.trayRed) || 2000; draw(true); } });
}
