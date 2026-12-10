/* ---- Always-running casino (simulation). Any staff Player Tracker page that's open runs it (Floor, Waitlist,
   Player Tracker, Dealer Control, Casino Simulator); one page at a time drives it (playerTracker/simlock, the page
   that last checked in within 45 s). It fills the REAL pages: open tables, seated test players, dealers on the
   tables, wait lists. Everything it does is marked sim: true, and it only ever moves people/tables it put there.

   How busy: a target number of players for this hour and weekday (busier evenings and weekends).
   Tables: table games open as needed (at least one always open, the casino never closes); a poker game opens when
   9 are waiting for it, and breaks when it's down to 3 players (they go back on the list).
   Players: picked by player type (pt-people.js PLAYER_TYPES): whales/high rollers rare, grinders often, weekend
   players mostly Fri-Sun. Poker players often call ahead (phoned-in on the list, show up 10-45 min later, some never
   do and fall off after an hour); walk-ins go on the list when the game is full. While seated they get up and walk
   around (break, seat held, hours stop) and come back; some never come back within 15 min and get logged out.
   Dealers: each open table gets a dealer who's on shift now (Dealer Schedule), else any free dealer.
   Turn it off: Casino Simulator page (playerTracker/simlock { off: true }). */
import { doc as fsDoc, setDoc, onSnapshot, arrayUnion, deleteField, getDoc } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { ROSTER, DEALERS, TEST_TYPE, PLAYER_TYPES, CASINO, casinoDoc, clockStart, expired } from "./pt-people.js";

const BASE = CASINO !== "edh" ? {} : {
  1: { game: "Blackjack", seats: [1, 2, 3, 4, 5, 6, 7] }, 2: { game: "Baccarat", seats: [1, 2, 3, 5, 6, 7, 8] },
  3: { game: "Poker", seats: [1, 2, 3, 4, 5, 6, 7, 8, 9] }, 4: { game: "Three Card Poker", seats: [1, 2, 3, 4, 5, 6, 7] },
  5: { game: "Ultimate Texas Hold'em", seats: [1, 2, 3, 4, 5, 6, 7] } };
const HOUR_W = [.5, .35, .2, .1, .05, .05, .05, .1, .2, .35, .5, .7, .9, 1, 1, 1, 1.05, 1.2, 1.45, 1.6, 1.6, 1.4, 1.1, .8];
const DAY_W = [1.25, .7, .75, .85, 1, 1.45, 1.6];
const POKER_OPEN = 9, POKER_BREAK = 4;           // open a poker game at 9 waiting; break it under 4 players
const TICK = 15000, LOCK_MS = 45000, MIN = 60000;
const me = Math.random().toString(36).slice(2);
const rnd = (a, b) => a + Math.random() * (b - a);
const typeOf = c => PLAYER_TYPES[TEST_TYPE[c]] || PLAYER_TYPES.casual;
const isPokerName = g => /poker$|hold'?em|omaha|plo|stud/i.test(g || "") && !/three card|ultimate/i.test(g || "");

let started = null;
/* db = the page's Firestore; call once the page is signed in. onStatus gets { driving, off, target, seated, waiting }. */
export function startSim(dbIn, onStatus) {
  if (started) return started;
  return started = (() => {
    const doc = casinoDoc(fsDoc), D = dbIn;
    const R = n => doc(D, "playerTracker", n);
    let state = {}, open = {}, tablelist = {}, games = {}, wait = {}, sched = {}, lock = {}, guests = {}, rot = {}, ready = 0, timer = 0;
    const fail = () => {};
    const on = (n, set) => onSnapshot(R(n), s => { set(s.exists() ? s.data() : {}); ready |= 1; }, fail);

    const TABLES = () => { const t = {}; for (const [n, b] of Object.entries(BASE)) t[n] = { ...b };
      for (const [n, x] of Object.entries(tablelist)) { if (!x) continue; if (x.deleted) { delete t[n]; continue; }
        const seats = Array.isArray(x.seats) ? x.seats.map(Number) : (BASE[n] || {}).seats, g = x.game || (BASE[n] || {}).game;
        if (g && seats) t[n] = { game: g, variant: x.variant || "", stakes: x.stakes || "", seats }; }
      for (const t2 of Object.values(t)) { t2.poker = isPokerName(t2.game) || !!t2.variant; t2.gname = t2.variant ? (t2.stakes ? t2.stakes + " " : "") + t2.variant : t2.game; }
      return t; };
    const isOpen = n => !!(open[n] && open[n].open);
    const seated = (n, s) => Object.entries(state).find(([c, p]) => p && p.status === "seated" && (p.table || 1) === +n && p.seat === s);
    const players = n => Object.entries(state).filter(([c, p]) => p && p.status === "seated" && (p.table || 1) === +n && p.seat && !DEALERS[c]);
    const freeSeats = (n, t) => t.seats.filter(s => !seated(n, s) && !Object.values(guests).some(g => g && !g.end && +g.t === +n && g.s === s));
    const log = (c, a, w) => setDoc(R("log"), { events: arrayUnion({ c, a, t: Date.now(), sim: true, ...(w || {}) }) }, { merge: true }).catch(fail);
    const save = (c, p) => { state[c] = p; setDoc(R("poc"), { [c]: p }, { merge: true }).catch(fail); };
    const liveMs = p => (p.totalMs || 0) + (p.status === "seated" && p.since ? Date.now() - p.since : 0);
    const gidFor = name => { let g = Object.entries(games).find(([, v]) => v && v.name === name); if (g) return g[0];
      const id = "g" + Date.now().toString(36); games[id] = { name, at: Date.now() }; setDoc(R("waitgames"), { [id]: games[id] }, { merge: true }).catch(fail); return id; };
    const onList = c => Object.entries(wait).filter(([, v]) => v && v.card === c);
    const listOf = gid => Object.entries(wait).filter(([, v]) => v && v.game === gid && !expired(v)).sort((a, b) => (a[1].ord ?? a[1].at) - (b[1].ord ?? b[1].at));
    const delWait = ids => { if (!ids.length) return; const u = {}; ids.forEach(id => { u[id] = deleteField(); delete wait[id]; }); setDoc(R("waitlist"), u, { merge: true }).catch(fail); };
    const addWait = (c, gid, call, front) => { const id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const v = { name: ROSTER[c], card: c, game: gid, at: Date.now(), sim: true, simGiveUp: Date.now() + rnd(30, 120) * MIN, ...(call ? { call: true, simArrive: Date.now() + rnd(10, 45) * MIN, simNoShow: Math.random() < .15 } : {}), ...(front ? { ord: front } : {}) };
      wait[id] = v; setDoc(R("waitlist"), { [id]: v }, { merge: true }).catch(fail); };
    const home = c => !state[c] || !state[c].status || state[c].status === "out";

    function sit(c, n, s, t) {
      const p = state[c] || { status: "out", totalMs: 0 }, T = typeOf(c);
      save(c, { ...p, status: "seated", seat: s, table: +n, since: clockStart(open, n), waitAt: null, breakAt: null, sessionMs: 0, chair: null, sim: true,
        simEnd: Date.now() + rnd(T.hrs[0], T.hrs[1]) * 60 * MIN, simNext: Date.now() + rnd(20, 70) * MIN });
      log(c, "Seated at seat " + s, { tb: +n, sn: s });
      if (!t.poker && T.bet[1]) { const b = Math.round(rnd(T.bet[0], T.bet[1]) / 5) * 5; log(c, "Wager $" + b + " (seat " + s + ")"); }
    }
    function leave(c, why) { const p = state[c]; if (!p || p.status !== "seated") return;
      save(c, { status: "out", totalMs: liveMs(p), seat: null, since: null, waitAt: null, breakAt: null, chair: null });
      log(c, "Logged out" + (why ? " (" + why + ")" : "")); }

    /* Dealers on shift right now (Dealer Schedule weeks: Monday's date -> dealer -> 0..6 (Mon..Sun) -> shift id). */
    function onShift() {
      const now = new Date(), out = new Set(), iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      for (const back of [0, 1]) {   // today's shifts, and yesterday's that run past midnight
        const d = new Date(now); d.setDate(d.getDate() - back); const wd = (d.getDay() + 6) % 7, mon = new Date(d); mon.setDate(d.getDate() - wd);
        const wk = (sched.weeks || {})[iso(mon)] || {};
        for (const [num, row] of Object.entries(wk)) {
          const sh = (sched.shifts || {})[row && row[wd]]; if (!sh || (sh.role || "dealer") !== "dealer" || !DEALERS[num]) continue;
          const [h1, m1] = sh.start.split(":").map(Number), [h2, m2] = sh.end.split(":").map(Number);
          const st = new Date(d); st.setHours(h1, m1, 0, 0); const en = new Date(d); en.setHours(h2, m2, 0, 0); if (en <= st) en.setDate(en.getDate() + 1);
          if (now >= st && now < en) out.add(num);
        }
      }
      return out;
    }

    function tick() {
      if (lock.off) { onStatus && onStatus({ off: true }); return; }
      if (lock.owner !== me && Date.now() - (lock.at || 0) < LOCK_MS) { onStatus && onStatus({ driving: false }); return; }
      lock = { ...lock, owner: me, at: Date.now() }; setDoc(R("simlock"), { owner: me, at: lock.at }, { merge: true }).catch(fail);
      const now = Date.now(), d = new Date(), T = TABLES(), events = [];
      const target = Math.max(2, Math.round(14 * DAY_W[d.getDay()] * HOUR_W[d.getHours()]));
      const simSeated = Object.entries(state).filter(([c, p]) => p && p.sim && p.status === "seated" && !DEALERS[c]);

      /* 1. Seated sim players: walk around (break), come back, or go home. */
      for (const [c, p] of simSeated) {
        if (p.breakAt) { if (now >= p.simBack) { if (p.simBack - p.breakAt > 15 * MIN) leave(c, "away 15 min"); else { save(c, { ...p, breakAt: null, simBack: null, since: clockStart(open, p.table), simNext: now + rnd(20, 70) * MIN }); log(c, "Back at seat " + p.seat + " (table " + p.table + ")", { tb: p.table, sn: p.seat }); } } continue; }
        if (now >= (p.simEnd || 0)) { leave(c); continue; }
        if (now >= (p.simNext || 0)) {
          if (Math.random() < .5) { const m = Math.random() < .8 ? rnd(2, 12) : rnd(16, 25); save(c, { ...p, totalMs: liveMs(p), sessionMs: (p.sessionMs || 0) + (p.since ? now - p.since : 0), since: null, breakAt: now, simBack: now + m * MIN }); log(c, "Left seat " + p.seat + " (walking around), seat held"); }
          else save(c, { ...p, simNext: now + rnd(20, 70) * MIN });
        }
      }

      /* 2. Tables: table games open to fit the crowd (one always open); close extra ones the sim opened once empty. */
      const tg = Object.entries(T).filter(([, t]) => !t.poker), openTg = tg.filter(([n]) => isOpen(n));
      const need = Math.max(1, Math.ceil(target * .7 / 5));
      if (openTg.length < need) { const nx = tg.find(([n]) => !isOpen(n)); if (nx) { open[nx[0]] = { ...(open[nx[0]] || {}), open: true, sim: true }; setDoc(R("tables"), { [nx[0]]: open[nx[0]] }, { merge: true }).catch(fail); } }
      else if (openTg.length > need + 1) { const cl = openTg.slice().reverse().find(([n]) => open[n].sim && !players(n).some(([, p]) => !p.sim)); if (cl) {
        players(cl[0]).forEach(([c]) => leave(c, "table closed")); open[cl[0]] = { ...open[cl[0]], open: false }; setDoc(R("tables"), { [cl[0]]: open[cl[0]] }, { merge: true }).catch(fail); } }

      /* 3. Poker: open at 9 waiting, break under 4 (players back on the list, up front). Poker tables need a game picked. */
      for (const [n, t] of Object.entries(T).filter(([, t]) => t.poker)) {
        if (!t.variant) { const v = { variant: "No-Limit Hold'em", stakes: "1/3" }; tablelist[n] = { ...(tablelist[n] || {}), ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); t.variant = v.variant; t.stakes = v.stakes; t.gname = "1/3 No-Limit Hold'em"; }
        const gid = gidFor(t.gname), L = listOf(gid).filter(([, v]) => !v.call), pl = players(n);
        if (!isOpen(n) && L.length >= POKER_OPEN) { open[n] = { ...(open[n] || {}), open: true, sim: true }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail); }
        else if (isOpen(n) && open[n].sim && pl.length < POKER_BREAK && pl.every(([, p]) => p.sim) && now - (open[n].simAt || 0) > 20 * MIN) {
          pl.forEach(([c], i) => { leave(c, "game broke"); addWait(c, gid, false, 1 + i); });
          open[n] = { ...open[n], open: false }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail);
        }
        if (isOpen(n) && !open[n].simAt) { open[n].simAt = now; setDoc(R("tables"), { [n]: { simAt: now } }, { merge: true }).catch(fail); }
        if (!isOpen(n) && open[n] && open[n].simAt) { delete open[n].simAt; setDoc(R("tables"), { [n]: { simAt: deleteField() } }, { merge: true }).catch(fail); }
        /* Seat from the list: walk-ins (and callers who showed up), top of the list first. */
        if (isOpen(n)) for (const s of freeSeats(n, t)) { const nx = listOf(gid).find(([, v]) => v.sim && !v.call && v.card && home(v.card)); if (!nx) break; delWait([nx[0]]); sit(nx[1].card, n, s, t); }
      }
      /* Callers: show up (Arrived: off the drop-off timer) or no-show (left to fall off after an hour). */
      for (const [id, v] of Object.entries(wait)) if (v && v.sim && v.call && !v.simNoShow && now >= v.simArrive) { const nv = { ...v }; delete nv.call; delete nv.simArrive; wait[id] = nv; setDoc(R("waitlist"), { [id]: { call: deleteField(), simArrive: deleteField() } }, { merge: true }).catch(fail); }

      /* Walk-ins who've waited too long give up and go home. */
      delWait(Object.entries(wait).filter(([, v]) => v && v.sim && !v.call && v.simGiveUp && now >= v.simGiveUp).map(([id]) => id));
      /* 4. New arrivals until the room hits the target (a few per tick when it's way under). */
      const inRoom = simSeated.length + Object.values(wait).filter(v => v && v.sim).length;
      let arrivals = inRoom < target ? Math.min(4, Math.ceil((target - inRoom) / 3)) : (Math.random() < .15 ? 1 : 0);
      const pool = Object.keys(ROSTER).filter(c => home(c) && !onList(c).length);
      while (arrivals-- > 0 && pool.length) {
        const wts = pool.map(c => { const Ty = typeOf(c); return Ty.perWk * (Ty.days && !Ty.days.includes(d.getDay()) ? .2 : 1); });
        let r = Math.random() * wts.reduce((a, b) => a + b, 0), i = 0; while ((r -= wts[i]) > 0 && i < pool.length - 1) i++;
        const c = pool.splice(i, 1)[0], Ty = typeOf(c), wantsPoker = Ty.games.includes("Poker") && Math.random() < (Ty.games.length === 1 ? 1 : .35);
        if (wantsPoker) {
          const pk = Object.entries(T).find(([, t]) => t.poker); if (!pk) continue;
          const [n, t] = pk, gid = gidFor(t.gname), fs = isOpen(n) ? freeSeats(n, t) : [];
          if (Math.random() < .5) addWait(c, gid, true);             // calls ahead
          else if (fs.length && !listOf(gid).length) sit(c, n, fs[0], t);
          else addWait(c, gid, false);                              // walk-in, game full or not running: on the list
          continue;
        }
        const opts = Object.entries(T).filter(([n, t]) => !t.poker && isOpen(n) && freeSeats(n, t).length);
        const pref = opts.filter(([, t]) => Ty.games.includes(t.game)), pick = (pref.length ? pref : opts)[Math.floor(Math.random() * (pref.length ? pref : opts).length)];
        if (pick) { const fs = freeSeats(pick[0], pick[1]); sit(c, pick[0], fs[Math.floor(Math.random() * fs.length)], pick[1]); }
      }

      /* 5. Dealers: one on each open table, on shift now if the schedule has anyone; sim dealers leave closed tables. */
      const shift = onShift(), dealerAt = n => Object.keys(DEALERS).find(dn => state[dn] && state[dn].status === "seated" && (state[dn].table || 1) === +n);
      for (const [n] of Object.entries(T)) {
        const dn = dealerAt(n);
        if (!isOpen(n)) { if (dn && state[dn].sim) save(dn, { ...state[dn], status: "out", seat: null, since: null }); continue; }
        if (dn && (!state[dn].sim || !shift.size || shift.has(dn))) continue;
        const busy = new Set(Object.keys(DEALERS).filter(x => state[x] && state[x].status === "seated"));
        const pickD = [...shift].find(x => !busy.has(x)) || (!shift.size ? Object.keys(DEALERS).find(x => !busy.has(x)) : null);
        if (!pickD) continue;
        if (dn) save(dn, { ...state[dn], status: "out", seat: null, since: null });
        save(pickD, { ...(state[pickD] || {}), status: "seated", seat: 0, table: +n, since: now, sim: true });
      }
      /* Off-shift sim dealers go home. */
      if (shift.size) for (const dn of Object.keys(DEALERS)) if (state[dn] && state[dn].sim && state[dn].status === "seated" && !shift.has(dn)) save(dn, { ...state[dn], status: "out", seat: null, since: null });

      /* Rotation (Waitlist page Dealers box): the dealers on the tables in table order, then on-shift dealers on break.
         Only filled in while it's empty or the sim set it, so a rotation built by hand is left alone. */
      if (!(rot.order || []).length || rot.sim) {
        const onT = Object.keys(T).map(n => Object.keys(DEALERS).find(x => state[x] && state[x].status === "seated" && (state[x].table || 1) === +n)).filter(Boolean);
        const order = [...onT, ...[...shift].filter(x => !onT.includes(x)).slice(0, Math.max(1, Math.ceil(onT.length / 3)))];
        if (order.join() !== (rot.order || []).join()) { rot = { order, sim: true }; setDoc(R("rotation"), rot, { merge: true }).catch(fail); }
      }
      /* Keep the log under Firestore's size limit: keep the newest 4000 when it passes 6000. */
      if (Math.random() < .05) getDoc(R("log")).then(s => { const ev = (s.exists() && s.data().events) || []; if (ev.length > 6000) setDoc(R("log"), { events: ev.slice(-4000) }).catch(fail); }).catch(fail);
      onStatus && onStatus({ driving: true, target, seated: Object.values(state).filter(p => p && p.sim && p.status === "seated" && p.seat).length, waiting: Object.values(wait).filter(v => v && v.sim).length });
    }

    on("poc", v => state = v); on("tables", v => open = v); on("tablelist", v => tablelist = v); on("waitgames", v => games = v);
    on("waitlist", v => wait = v); on("dealerSched", v => sched = v); on("simlock", v => lock = v); on("guests", v => guests = v); on("rotation", v => rot = v);
    setTimeout(() => { tick(); timer = setInterval(tick, TICK); }, 4000);   // give the listeners a moment to load
    return { stop: () => clearInterval(timer), setOff: off => { lock.off = off; setDoc(R("simlock"), { off }, { merge: true }).catch(fail); } };
  })();
}
