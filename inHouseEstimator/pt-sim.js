/* ---- Always-running casino (simulation). Any staff Player Tracker page that's open runs it (Floor, Waitlist,
   Player Tracker, Dealer Control, Casino Simulator); one page at a time drives it (playerTracker/simlock, the page
   that last checked in within 45 s). It fills the REAL pages: open tables, seated test players, dealers on the
   tables, wait lists. Everything it does is marked sim: true, and it only ever moves people/tables it put there.

   How busy: a target number of players for this hour and weekday (busier evenings and weekends; Cordova goes by how many dealers its schedule has on).
   Tables: table games open as needed (at least one always open, the casino never closes); a poker game opens when
   9 are waiting for it, and breaks when it's down to 3 players (they go back on the list).
   Players: picked by player type (pt-people.js PLAYER_TYPES): whales/high rollers rare, grinders often, weekend
   players mostly Fri-Sun. Poker players often call ahead (phoned-in on the list, show up 10-45 min later, some never
   do and fall off after an hour); walk-ins go on the list when the game is full. While seated they get up and walk
   around (break, seat held, hours stop) and come back; some never come back within 15 min and get logged out.
   Dealers: each open table gets a dealer who's on shift now (Dealer Schedule), else any free dealer.
   Turn it off: Casino Simulator page (playerTracker/simlock { off: true }). */
import { doc as fsDoc, setDoc, onSnapshot, arrayUnion, deleteField, getDoc, runTransaction, simHere } from "./pt-store.js";
import { POKER_GAMES } from "./pg-menu.js";
import { SIM_PERSONA, POKER_MIX, ROSTER, DEALERS, FLOOR, TDS, CAGE, TEST_TYPE, TEST_STORY, PLAYER_TYPES, CASINO, casinoDoc, clockStart, expired, jobFree, jobCurfew, asleep, bedtime, casinoToday, FRESH, mergeStaff } from "./pt-people.js";
import { runsOn, isoOf } from "./repeat.js";
import { handLen, playHand, lineup, gameKind, minNeed, after } from "./pt-hand.js";   // every hand, dealt and played out (the same one the 3D table shows)
import { dropFor, afterDrop } from "./pt-drop.js";
import { playOf, planOf, socialOf } from "./pt-stories.js";   // how each player plays, and what sends them home
import { d100, gameOf, habitsOf, pickGame, stayTimes, switchAt, careOf, feelOf, learn, withLikes } from "./pt-mood.js";   // their favorite game, and the rolls each visit
import { dayOf, needs, kindNow, splitDown } from "./pt-breaks.js";   // the dealers' break rules
import { pushLen, claimPush, lastPushAt, nextPushAt, isBrush, isHost, isRest, leftShift, longString, STRING_MAX } from "./pt-push.js";   // the dealer push clock
import { cashSettings, gameDay, cashDocName, newId, SAR_MIN, DEALER_MAX } from "./pt-cash.js";
import { watchAlerts, dealerCash, ALERTS_DOC } from "./pt-alerts.js";   // dealers' trays (est. cash since the last pickup)   // cash record for Title 31 (Cage page)

const BASE = CASINO !== "edh" ? {} : {
  1: { game: "Blackjack", seats: [1, 2, 3, 4, 5, 6, 7] }, 2: { game: "Baccarat", seats: [1, 2, 3, 5, 6, 7, 8] },
  3: { game: "Poker", seats: [1, 2, 3, 4, 5, 6, 7, 8, 9] }, 4: { game: "Three Card Poker", seats: [1, 2, 3, 4, 5, 6, 7] },
  5: { game: "Ultimate Texas Hold'em", seats: [1, 2, 3, 4, 5, 6, 7] } };
const HOUR_W = [1.25, .4, .2, .1, .05, .05, .05, .1, .2, .3, .45, .6, .75, .8, .8, .8, .9, 1.05, 1.5, 1.65, 1.7, 1.7, 1.6, 1.5];   // busiest 6 PM-1 AM, really slow overnight
const BIG_SCHED = CASINO === "parkwest";   // Cordova: the dealer schedule is the casino's real one
const DAY_W = [1.25, .7, .75, .85, 1, 1.45, 1.6];
/* Which poker game a test player signs up for: most play the casino's popular games; the rest is spread over other games.
   EDH: just 2/3 No-Limit (most players) and 1/2 No-Limit. */
const POKER_PICK = CASINO === "edh" ? [["2/3", "No-Limit Hold'em", 2], ["1/2", "No-Limit Hold'em", 1]]   // only these two: two thirds 2/3, one third 1/2
  : [["1/2", "No-Limit Hold'em", 45], ["1/3", "No-Limit Hold'em", 40], ["2/5", "No-Limit Hold'em", 6], ["1/2", "Pot-Limit Omaha (PLO)", 5], ["4/8", "Limit Hold'em", 2], ["1/2", "PLO Hi-Lo (PLO8)", 2]];
const pickPoker = () => { let r = Math.random() * POKER_PICK.reduce((a, g) => a + g[2], 0); const g = POKER_PICK.find(x => (r -= x[2]) < 0) || POKER_PICK[0]; return { stakes: g[0], variant: g[1], gname: g[0] + " " + g[1] }; };
const POKER_OPEN = 7, POKER_BREAK = 5;           // open a poker game at 7 waiting (walked in); it breaks when it gets down to 4 players
const TICK = 15000, LOCK_MS = 45000, MIN = 60000;
const SIM_VER = 2027010101;   // bump with every simulation change: the newest open page takes over driving
let reloading = false;
const me = Math.random().toString(36).slice(2);
const rnd = (a, b) => a + Math.random() * (b - a);
/* How a test player gambles: their personality (pt-people.js SIM_PERSONA) with any edits from the Player personalities page. */
let personaEdits = {};
const typeOf = c => { const b = PLAYER_TYPES[TEST_TYPE[c]] || PLAYER_TYPES.casual, P = { ...(SIM_PERSONA[c] || {}), ...(personaEdits[c] || {}) };
  if (!SIM_PERSONA[c]) return b;
  return { ...b, perWk: +P.perWk || b.perWk, hrs: P.hrs || b.hrs, bet: P.bet || b.bet, stakes: P.stakes || b.stakes, days: P.days === undefined ? b.days : P.days,
    games: [...(+P.poker > 0 ? ["Poker"] : []), ...(P.games || [])], poker: +P.poker || 0, night: !!P.night }; };
/* Their personality changes how they act at the table (traits and kind from their profile). */
const personaOf = c => ({ ...(SIM_PERSONA[c] || {}), ...(personaEdits[c] || {}) });
/* When they sleep (pt-people.js sleepOf). Asleep, they don't come in; at the table, they head home by bedtime. The everyday regulars keep their own shift. */
const nightOwl = c => !!typeOf(c).night, awakeFree = (c, d) => jobFree(c, d) * (!personaOf(c).lifer && asleep(c, d, nightOwl(c)) ? .01 : 1);
const headHome = (c, d) => Math.min(jobCurfew(c, d), personaOf(c).lifer ? Infinity : bedtime(c, d, nightOwl(c)));
const habitsBase = c => { const T = typeOf(c), P = personaOf(c); return habitsOf(c, { ...P, games: T.games.filter(g => g !== "Poker"), poker: SIM_PERSONA[c] ? +P.poker || 0 : T.games.includes("Poker") ? .35 : 0 }); };
const has = (c, re) => (personaOf(c).traits || []).some(t => re.test(t));
function stayHours(c, T) {   // how long this visit lasts
  const P = personaOf(c); let h = rnd(T.hrs[0], T.hrs[1]); if (P.lifer) return h;   // here for a shift, whatever happens
  if (P.kind === "Degenerate" || has(c, /chases losses/i)) h *= rnd(1.1, 1.7);       // can't walk away
  if (has(c, /quits when up/i) && Math.random() < .5) h *= rnd(.35, .7);            // hit their number, cashed out
  if (P.kind === "Professional") h *= rnd(1, 1.3);
  return h;
}
/* The everyday regulars come in at the start of their own shift (graveyard, day or swing), and hardly ever at another time. */
const SHIFTS = { grave: [22, 3], day: [7, 11], swing: [14, 18] };
const onShift = (c, h) => { const s = SHIFTS[personaOf(c).lifer]; return !s ? 1 : (s[0] < s[1] ? h >= s[0] && h < s[1] : h >= s[0] || h < s[1]) ? 5 : .05; };
/* Same table, same seat, when they're open. */
const spot = (c, n) => { let h = 7; for (const x of c + "|" + n) h = (h * 31 + x.charCodeAt(0)) % 99991; return h; };
const mySeat = (c, n, fs) => personaOf(c).lifer ? [...fs].sort((a, b) => spot(c, n + "s" + a) - spot(c, n + "s" + b))[0] : fs[Math.floor(Math.random() * fs.length)];
function breakTrip(c) {   // where they go when they get up, and for how long (minutes)
  const P = personaOf(c), smoker = has(c, /smoke/i), drinker = P.kind === "Drinker" || has(c, /drinks|round/i);
  if (smoker && Math.random() < .6) return ["smoke break", Math.random() < .5 ? rnd(6, 12) : rnd(3, 7)];
  if (drinker && Math.random() < .5) return ["getting a drink", rnd(2, 6)];
  if (P.kind === "Comp hunter" && Math.random() < .4) return ["food (comp)", rnd(8, 20)];
  const why = ["bathroom", "getting a drink", "to the car", "smoke break", "phone call", "ATM", "food"][Math.floor(Math.random() * 7)];
  if (P.lifer) return [why, rnd(1, 10)];   // never long enough to lose the seat
  const x = Math.random(); return [why, x < .85 ? rnd(1, 8) : x < .96 ? rnd(11, 25) : rnd(31, 45)];   // now and then someone is gone too long
}
const breakGap = c => { const P = personaOf(c); let lo = 20, hi = 70;   // minutes until they get up again
  if (+P.poker > 0) { lo = 45; hi = 120; }   // poker players sit and play: up about once an hour or two
  if (has(c, /smoke/i)) { lo = 12; hi = 35; } if (has(c, /headphones|plays every hand/i) || P.kind === "Professional") { lo = 40; hi = 110; }
  return rnd(lo, hi); };
/* ---- Money: each visit they bring a bankroll and the game is played out hand by hand (well, in bunches every tick).
   Table games: the house edge for that game, plus luck (a bell curve that grows with the number of hands).
   Poker: their skill (Professional wins over time, drinkers and degenerates lose) minus the rake, plus luck, so a good
   player can still have a bad night. They go home when they bust (loss chasers sometimes rebuy), hit their goal, or time's up. */
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || .5)) * Math.cos(2 * Math.PI * Math.random());
/* Real-world numbers: Three Card Poker ~3.4% of the ante (Ante/Play), UTH ~2.2%, Blackjack ~0.5-1.5% (players make mistakes), Baccarat ~1.1%. */
const EDGE = { "Blackjack": [.012, 1.15, 60], "Baccarat": [.011, .95, 70], "Three Card Poker": [.034, 1.35, 55], "Ultimate Texas Hold'em": [.022, 2.4, 45] };   // [house edge, spread per hand, hands an hour at a full table]
/* More players = slower game. Hands an hour with one player at the table (a full table is the last number in EDGE):
   blackjack about 200 heads-up down to about 60 full (7 spots), three card poker 150 down to 55, and so on. Poker: about
   90 hands an hour heads-up down to 20 full (9-handed), so a full poker hand takes about 3 minutes. */
const SOLO = { "Blackjack": 200, "Baccarat": 120, "Three Card Poker": 150, "Ultimate Texas Hold'em": 120 };
const handsAnHour = (game, n, full, poker) => { const one = poker ? 90 : SOLO[game] || 120, end = poker ? 20 : full, seats = poker ? 9 : 7;
  const k = Math.max(0, Math.min(1, (Math.max(1, n) - 1) / (seats - 1))); return one * Math.pow(end / one, k); };
const POKER_WR = { Professional: 7, "Semi-pro": 2.5, Recreational: -7, Drinker: -11, Degenerate: -13, "Comp hunter": -6 };   // big blinds won per 100 hands (after rake)
const bbOf = stakes => { const n = String(stakes || "1/3").split("/").map(Number); return n[1] || n[0] || 3; };
function moneyIn(c, T, t) {   // what they bring and bet this visit
  const P = personaOf(c);
  if (t.poker) { const bb = bbOf(t.stakes || T.stakes[0]); const buy = Math.round(bb * 100 * rnd(.6, 1.6) / 20) * 20; return { simBank: buy, simBuy: buy, simBet: bb }; }
  /* Table games: most buy in $50, $100, $200, $500 or $1,000 (a few $5 to $20, a few big ones); every hand they bet about
     5% of what they have in front of them, never under the $5 minimum (see playOut). */
  if (P.lifer) { const big = TEST_TYPE[c] === "high", buy = big ? [500, 1000, 1000, 2000][Math.floor(Math.random() * 4)] : [100, 100, 200, 200, 300][Math.floor(Math.random() * 5)]; return { simBank: buy, simBuy: buy, simBet: Math.max(5, Math.round(buy * .05 / 5) * 5), simRebuys: 6 + Math.floor(Math.random() * 7) }; }   // everyday regulars reach in again and again instead of going home
  const r = Math.random(), buy = r < .03 ? [5, 10, 20][Math.floor(Math.random() * 3)] : r < .2 ? 50 : r < .5 ? 100 : r < .7 ? 200 : r < .78 ? 300 : r < .92 ? 500 : r < .985 ? 1000 : [2000, 3000, 5000][Math.floor(Math.random() * 3)];
  const bet = Math.max(5, Math.round(buy * .05 / 5) * 5);
  return { simBank: buy, simBuy: buy, simBet: bet, simRebuys: P.kind === "Degenerate" || has(c, /chases losses/i) ? 2 : Math.random() < .5 ? 1 : 0 };   // about half will reach in once more if they bust
}
/* The drop (pt-drop.js): what the house charges per hand on a table game, by the bet, from its chart in Game Profiles (or the
   Cage page's Drop tab), plus a jackpot drop per hand. Nothing set for a game = nothing charged. */
const DROP = { fees: {}, profs: {}, games: {} };
const feeFor = (game, bet, at) => dropFor(game, bet, DROP, at);
/* The third-party bank pays or takes at most $50,000 on one hand: everybody's share comes down by the same amount. */
export function capHand(nets, max = 50000) { const tot = Object.values(nets).reduce((a, b) => a + b, 0); if (Math.abs(tot) <= max) return nets; const side = Object.keys(nets).filter(k => nets[k] * tot > 0), sum = side.reduce((a, k) => a + nets[k], 0), other = tot - sum, k = (Math.sign(tot) * max - other) / sum; for (const s of side) nets[s] = Math.trunc(nets[s] * k); return nets; }
/* minutes of play -> win/loss for this stretch */
function playOut(c, p, t, mins, n = 1) {   // n = players at the table
  const P = personaOf(c);
  if (t.poker) return 0;   // poker money moves between the players at the table, pot by pot (see "Poker pots" in the tick)
  if (false) { const hands = mins / 60 * handsAnHour("", n, 20, true), wr = (POKER_WR[P.kind] ?? -6) + (has(c, /plays every hand/i) ? -4 : 0) + (has(c, /folds everything/i) ? 1 : 0);
    return Math.round((hands / 100 * wr + Math.sqrt(hands) * 9 * gauss()) * p.simBet); }   // about 90 bb spread per 100 hands
  const [edge, sd, hph] = EDGE[t.game] || EDGE.Blackjack, skill = t.game === "Blackjack" && has(c, /never splits/i) ? .01 : 0;
  /* Hand by hand, at the table's real pace (fewer hands a minute with more players): each hand they bet 5% of what's in
     front of them (about 20 bets; at 10% the house kept over 60% of every buy-in, real tables keep about 13 to 25%), rounded to $5, never under the $5 minimum (or what's left). Each hand wins or loses around that bet,
     with the game's house edge. Leftover fractions of a hand carry to the next stretch. */
  p._hc = (p._hc || 0) + mins / 60 * handsAnHour(t.game, n, hph, false); let hands = Math.floor(p._hc); p._hc -= hands;
  let bank = p.simBank || 0, start = bank, last = 0;
  while (hands-- > 0 && bank >= 5) {
    if (Math.random() < .25) continue;   // sits one out: phone, drink, a shoe they don't like
    let bet = Math.max(5, Math.round(bank * .05 / 5) * 5); if (has(c, /shot-taker|plays up/i) && bank > p.simBuy * 1.3) bet = Math.round(bet * 1.5 / 5) * 5;   // presses when winning
    bet = Math.min(bet, bank); last = bet; p.simAvg = p.simAvg ? p.simAvg * .92 + bet * .08 : bet;   // simAvg: what they've been betting lately
    const { fee, jp } = feeFor(t.game, bet); if (fee + jp) { if (bank - fee - jp < 5) break; bank -= fee + jp; p._fee = (p._fee || 0) + fee; p._jp = (p._jp || 0) + jp; }   // collection fee + jackpot drop: into the table's drop box
    bank += Math.round(bet * (-(edge + skill) + sd * gauss()));
    bank = Math.max(0, bank);
  }
  if (last) p.simBet = last;   // the bet they're on now
  return bank - start;
}
/* What a dealer would type in for somebody's average wager: their recent bets, rounded the way a dealer does. */
const wagerOf = a => { const k = a < 100 ? 5 : a < 300 ? 25 : 50; return Math.max(5, Math.round(a / k) * k); };
/* Casino profile (Casino Simulator page, playerTracker simProfile): the simulation follows its hours and poker days.
   Hours: "24 hours", or like "11 AM to 3 AM". Poker days: like "Poker runs Friday through Sunday" (in Games). */
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const h24 = (h, ap) => { h = +h % 12; return /p/i.test(ap || "") ? h + 12 : h; };
export function profHours(txt) {   // null = open all day; else { o, c } in hours (c can be past midnight)
  const t = String(txt || ""); if (!t.trim() || /24/.test(t)) return null;
  const m = t.match(/(\d{1,2})(?::(\d\d))?\s*(am|pm|a|p)?\s*(?:to|-|until|till)\s*(\d{1,2})(?::(\d\d))?\s*(am|pm|a|p)?/i); if (!m) return null;
  return { o: h24(m[1], m[3] || "am") + (+m[2] || 0) / 60, c: h24(m[4], m[6] || "am") + (+m[5] || 0) / 60 };
}
export function profPokerDays(txt) {   // null = every day; else a Set of weekdays (0 = Sunday)
  const m = String(txt || "").match(/poker[^.]*?\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\s*(?:through|thru|to|-|and)\s*(sun|mon|tue|wed|thu|fri|sat)/i); if (!m) return null;
  const a = DAYS.indexOf(m[1].toLowerCase()), b = DAYS.indexOf(m[2].toLowerCase()), S = new Set(); for (let i = a; ; i = (i + 1) % 7) { S.add(i); if (i === b) break; } return S;
}
const isPokerName = g => /poker$|hold'?em|omaha|plo|stud/i.test(g || "") && !/three card|ultimate/i.test(g || "");

let started = null;
/* db = the page's Firestore; call once the page is signed in. onStatus gets { driving, off, target, seated, waiting }. */
export function startSim(dbIn, onStatus) {
  if (started) return started;
  if (FRESH) return started = { stop() {}, setOff() {} };   // a real casino: no made-up players
  return started = (() => {
    const doc = casinoDoc(fsDoc), D = dbIn;
    const R = n => doc(D, "playerTracker", n);
    let slowNext = 0;   // slow room: when the next player drifts home
    const lastHand = {};   // poker tables: the hand last dealt
    const slotSeen = {};   // each table: the time its hands are settled up to
    let settledAt = 0;
    let state = {}, open = {}, tablelist = {}, games = {}, wait = {}, sched = {}, schedOn = false, pushing = false, lock = {}, guests = {}, rot = {}, ready = 0, timer = 0;
    const fail = () => {};
    const on = (n, set) => onSnapshot(R(n), s => { set(s.exists() ? s.data() : {}); ready |= 1; }, fail);

    const TABLES = () => { const t = {}; for (const [n, b] of Object.entries(BASE)) t[n] = { ...b };
      for (const [n, x] of Object.entries(tablelist)) { if (!x) continue; if (x.deleted) { delete t[n]; continue; }
        const seats = Array.isArray(x.seats) ? x.seats.map(Number) : (BASE[n] || {}).seats, g = x.game || (BASE[n] || {}).game;
        if (g && seats) t[n] = { game: g, variant: x.variant || "", stakes: x.stakes || "", seats: x.corpSeat ? seats.filter(st => +st !== +x.corpSeat) : seats, tourney: !!x.simTourney, mustMove: !!x.mustMove, mmInto: x.mmInto ? +x.mmInto : 0 }; }
      for (const t2 of Object.values(t)) { t2.poker = isPokerName(t2.game) || !!t2.variant; t2.gname = t2.variant ? (t2.stakes ? t2.stakes + " " : "") + t2.variant : t2.game; }
      return t; };
    const isOpen = n => !!(open[n] && open[n].open);
    let fset = {};   // floorSettings: maxOpen = the most tables open at once
    let simProf = {};   // this casino's profile (hours, poker days...)
    const atMax = () => +fset.maxOpen > 0 && Object.keys(open).filter(n => open[n] && open[n].open).length >= +fset.maxOpen;
    /* What a person changed (Pit Boss or the floor) stays that way for at least 30 minutes: x.boss / x.hand = when. */
    const held = x => !!x && Date.now() - Math.max(x.boss || 0, x.hand || 0) < 30 * MIN;
    const handShut = n => !!(open[n] && !open[n].open && open[n].handShut);   // the floor closed it by hand: the simulation doesn't reopen it
    const seated = (n, s) => Object.entries(state).find(([c, p]) => p && p.status === "seated" && (p.table || 1) === +n && p.seat === s);
    const players = n => Object.entries(state).filter(([c, p]) => p && p.status === "seated" && (p.table || 1) === +n && p.seat && !DEALERS[c]);
    const freeSeats = (n, t) => t.seats.filter(s => !seated(n, s) && !Object.values(guests).some(g => g && !g.end && +g.t === +n && g.s === s));
    /* Everything one pass of the simulation changes goes out together: one save per document instead of one per player
       (a busy minute used to be over 100 saves, and every screen redrew for each one). */
    let evs = [], out = new Map(), flushing = false;
    const flat = v => v && typeof v === "object" && !v.__op && Object.getPrototypeOf(v) === Object.prototype;
    const mix = (a, b) => { for (const k in b) a[k] = flat(a[k]) && flat(b[k]) ? mix({ ...a[k] }, b[k]) : b[k]; return a; };
    const flush = () => { flushing = false; const E = evs, O = out; evs = []; out = new Map();
      for (const [ref, v] of O.values()) try { setDoc(ref, v, { merge: true }).catch(fail); } catch (e) { fail(e); }   // one bad save never takes the others with it
      if (E.length) setDoc(R("log"), { events: arrayUnion(...E) }, { merge: true }).catch(fail); };
    const later = () => { if (!flushing) { flushing = true; queueMicrotask(flush); } };
    const put1 = (ref, v) => { const o = out.get(ref.path); if (o) mix(o[1], v); else out.set(ref.path, [ref, mix({}, v)]); later(); };
    const log = (c, a, w) => { evs.push({ c, a, t: Date.now(), sim: true, ...(w || {}) }); later(); };
    /* A blank (null) is taken off the record instead of saved: Firestore counts every field, blank or not, and refuses all saves to a
       document past 40,000 index entries (2 per field). Cordova's poc hit that on Dec 27 2026 and nobody's moves saved. An undefined
       (a dealer on break who hasn't had a table yet) is left out: one of those makes Firestore throw out the whole save. */
    const save = (c, p) => { if (p.simLike === undefined && state[c] && state[c].simLike) p = { ...p, simLike: state[c].simLike }; state[c] = p; put1(R("poc"), { [c]: Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined).map(([k, v]) => [k, v === null ? deleteField() : v])) }); };
    /* Blanks already saved (by other pages, or from before) come off people who aren't here, 150 at a time. */
    const tidy = () => { let n = 0; for (const [c, p] of Object.entries(state)) { if (n >= 150) break; if (!p || p.status !== "out") continue; const b = Object.keys(p).filter(k => p[k] === null); if (!b.length) continue; n++;
      state[c] = Object.fromEntries(Object.entries(p).filter(([, v]) => v !== null)); put1(R("poc"), { [c]: Object.fromEntries(b.map(k => [k, deleteField()])) }); } };
    /* Cash for Title 31 (pt-cash.js, Cage page): test players' buy-ins, re-buys and cash-outs of $500 or more go on the
       game day's cash record, like a dealer or the cage entering them. Now and then a big player buys in, barely plays and
       cashes out; the floor writes that up as a suspicious activity note. */
    let cashSet = {};
    const cashRef = () => R(cashDocName(gameDay(Date.now(), cashSettings(cashSet).dayStart)));
    /* the dealer working table n right now (their name logs the buy-in) */
    const dealerName = n => { const d = Object.keys(state).find(x => DEALERS[x] && state[x] && state[x].status === "seated" && (state[x].table || 1) === +n); return d ? DEALERS[d] : ""; };
    const dealt = n => isOpen(n) && !!dealerName(n);   // players only sit down and buy in where a dealer is working
    /* Buy-ins go in on the dealer's tablet like a real dealer would: $500 steps, $5,000 at most per entry (.5 to 5). */
    const atCage = (c, a, w) => setDoc(cashRef(), { tx: { [newId()]: { c, n: ROSTER[c] || c, k: "in", a: Math.round(a), at: Date.now(), by: "cage", sim: true, ...(w || {}) } } }, { merge: true }).catch(fail);   // bought at the cage window
    const cash = (c, k, a, w) => { if (!(a >= 1)) return;   // every buy-in and cash-out, any amount
      const who = k === "in" && w && w.tb ? dealerName(w.tb) : "", put = (amt, by = k === "in" ? "dealer" : "cage") => put1(cashRef(), { tx: { [newId()]: { c, n: ROSTER[c] || c, k, a: amt, at: Date.now(), by, sim: true, ...(who && by === "dealer" ? { who } : {}), ...(w || {}) } } });
      if (k !== "in") { put(Math.round(a)); return; }
      /* Over the dealer's limit ($5,000): the dealer calls the floor (a Floor call on the floor plan) and the buy-in goes through
         the cage, not the table, so it never touches the dealer's tray. */
      if (a > DEALER_MAX) { if (w && w.tb) setDoc(R("calls"), { ["c" + Date.now() + "b" + w.tb]: { t: +w.tb, kind: "floor", at: Date.now(), sim: true, why: "Buy-in over $" + DEALER_MAX.toLocaleString("en-US") } }, { merge: true }).catch(fail);   // the dealer calls the floor
        setDoc(cashRef(), { tx: { [newId()]: { c, n: ROSTER[c] || c, k: "in", a: Math.round(a), at: Date.now(), by: "cage", sim: true, ...(w || {}) } } }, { merge: true }).catch(fail); log(c, "Bought in $" + Math.round(a).toLocaleString("en-US") + " at the cage (over the $" + DEALER_MAX.toLocaleString("en-US") + " table limit)", w && w.tb ? { tb: w.tb } : undefined); return "cage"; }
      /* Smaller buy-ins: some players buy their chips at the cage first and bring them to the table (about half of poker
         players, about 1 in 5 at table games). That never touches the dealer's tray either. */
      { const tb = w && w.tb ? TABLES()[w.tb] : null;
        if (Math.random() < (tb && tb.poker ? .5 : .2)) { setDoc(cashRef(), { tx: { [newId()]: { c, n: ROSTER[c] || c, k: "in", a: Math.round(a), at: Date.now(), by: "cage", sim: true, ...(w || {}) } } }, { merge: true }).catch(fail); return "cage"; } }
      /* The dealer's keypad (Dealer Control) only does $500 steps, so that's all a dealer enters. Smaller cash, and the odd part of a bigger
         buy-in, still changes hands at the table and counts in the day's totals (by: "table"), but it isn't a dealer's entry and isn't on their tray. */
      let left = Math.floor(Math.round(a) / 500) * 500; { const odd = Math.round(a) - left; if (odd > 0) put(odd, "table"); }
      /* A tray never goes over the Dealers page's max ($5,000 to start): before it would, the floor picks up the cash. */
      const max = cashSettings(cashSet).trayMax; let held = who ? ((dealerCash(trayTx, trayAl)[who] || {}).amt || 0) : 0;
      while (left > 0) { const step = Math.min(5000, left);
        if (who && held + step > max) { const t = Date.now() - 1; trayAl = { ...trayAl, ["dclr_" + who]: t }; setDoc(R(ALERTS_DOC), { ["dclr_" + who]: t }, { merge: true }).catch(fail);
          log("dealer", "Floor picked up " + who + "'s cash (tray at the $" + max.toLocaleString() + " max)", { tb: w && w.tb }); held = 0; }
        put(step); held += step; trayTx = { ...trayTx, ["l" + Date.now() + left]: { k: "in", a: step, at: Date.now(), by: "dealer", who } }; left -= step; } };
    let heatDoc = {};   // the seat sensors as they read now
    let trayTx = {}, trayAl = {};   // kept current by watchAlerts (below)
    const trayHeld = who => (dealerCash(trayTx, trayAl)[who] || {}).amt || 0;
    const trayPickup = (who, tb) => { const t = Date.now() - 1; trayAl = { ...trayAl, ["dclr_" + who]: t }; setDoc(R(ALERTS_DOC), { ["dclr_" + who]: t }, { merge: true }).catch(fail);
      log("dealer", "Floor picked up " + who + "'s cash (tray total $" + cashSettings(cashSet).trayMax.toLocaleString() + ")", { tb }); };
    const sarNote = (c, amt, note) => setDoc(cashRef(), { sar: { [newId()]: { c, n: ROSTER[c] || c, amt: Math.round(amt), note, who: "Floor (test)", at: Date.now(), sim: true } } }, { merge: true }).catch(fail);
    const liveMs = p => (p.totalMs || 0) + (p.status === "seated" && p.since && !p.tourney ? Date.now() - p.since : 0);   // tournament play: no hours
    const gidFor = name => { let g = Object.entries(games).find(([, v]) => v && v.name === name); if (g) return g[0];
      const id = "g" + Date.now().toString(36); games[id] = { name, at: Date.now() }; setDoc(R("waitgames"), { [id]: games[id] }, { merge: true }).catch(fail); return id; };
    const onList = c => Object.entries(wait).filter(([, v]) => v && v.card === c);
    const listOf = gid => Object.entries(wait).filter(([, v]) => v && v.game === gid && !expired(v)).sort((a, b) => (a[1].ord ?? a[1].at) - (b[1].ord ?? b[1].at));
    const delWait = ids => { if (!ids.length) return; const u = {}; ids.forEach(id => { u[id] = deleteField(); delete wait[id]; }); setDoc(R("waitlist"), u, { merge: true }).catch(fail); };
    const addWait = (c, gid, call, front) => { if (onList(c).some(([, w]) => w.game === gid)) return;   // already on that list: never twice
      if (!front && listOf(gid).length >= (CASINO === "edh" ? 9 : 11)) return;   // a list that long: they see it and don't bother
      const id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const gname = (games[gid] || {}).name || "", nl = /no-?limit/i.test(gname);
      if (!front && Math.random() < (nl ? .5 : .4)) {   // players sign up for more than one game; no-limit players for other no-limit stakes (1/2, 1/3, 2/5)
        let other = Object.keys(games).filter(g => g !== gid && !onList(c).some(([, w]) => w.game === g) && (CASINO !== "edh" || POKER_PICK.some(x => x[0] + " " + x[1] === (games[g] || {}).name)));   // EDH: second list is one of its two games only
        if (nl) { const st = (CASINO === "edh" ? ["1/2", "2/3"] : ["1/2", "1/3", "2/5"]).filter(x => !gname.startsWith(x + " ")); other = [gidFor(st[Math.floor(Math.random() * st.length)] + " No-Limit Hold'em")].filter(g => g !== gid && !onList(c).some(([, w]) => w.game === g)); }
        const g2 = other.length ? other[Math.floor(Math.random() * other.length)] : ""; if (g2 && listOf(g2).length < 4) { const id2 = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
          wait[id2] = { name: ROSTER[c], card: c, game: g2, at: Date.now(), sim: true, simGiveUp: Date.now() + rnd(30, 120) * MIN }; setDoc(R("waitlist"), { [id2]: wait[id2] }, { merge: true }).catch(fail); } }
      const v = { name: ROSTER[c], card: c, game: gid, at: Date.now(), sim: true, simGiveUp: Date.now() + rnd(30, 120) * MIN, simRoam: !call && Math.random() < .45 ? Date.now() + rnd(4, 15) * MIN : 0, ...(call ? { call: true, simArrive: Date.now() + rnd(5, 25) * MIN, simNoShow: Math.random() < .12 } : {}), ...(front ? { ord: front } : {}) };
      wait[id] = v; setDoc(R("waitlist"), { [id]: v }, { merge: true }).catch(fail); };
    const home = c => !state[c] || !state[c].status || state[c].status === "out";
    /* Waiting for poker doesn't mean standing there: some play a table game until they're called (simRoam: when they get restless), and keep their
       place on the list. The rest walk around (pit-boss.html). */
    const atPit = c => { const p = state[c], t = p && p.status === "seated" && TABLES()[p.table || 1]; return !!(t && !t.poker && !t.tourney); };

    /* Heat sensors (simulated): same doc and keys the real seat sensors write ("<table>_<seat>": { warm, at }),
       so plugging in real sensors just takes over. Logged in = seat held, clock stopped; the clock starts when the
       sensor sees them sit down (warm). Get up = cold (break), sit back down = warm. */
    const realHeat = k => { const h = heatDoc[k]; return !!(h && h.sim === false && Date.now() - h.at < 11 * MIN); };   // a real sensor is reporting on that seat: the simulation leaves it alone
    const heatSet = (n, s, warm) => { if (!s || realHeat(n + "_" + s)) return; put1(fsDoc(D, "playerTracker", "heat"), { [n + "_" + s]: { warm, at: Date.now(), sim: true } }); };
    /* Poker players settle in: at least 45 minutes, most 1 to 3 hours, some up to 8 (and they don't hop tables). */
    const pokerStay = (r = Math.random()) => { return (r < .2 ? rnd(60, 75) : r < .8 ? rnd(60, 180) : rnd(180, 480)) * MIN; };
    const pokerNew = c => { const p = state[c]; if (!p) return false; const tb = TABLES()[p.table || 1]; return !!(tb && tb.poker) && Date.now() - (p.simSeatAt || p.simPlayed || 0) < 60 * MIN; };   // poker: nobody leaves on their own in their first hour
    /* Player accounts (the cage's Player accounts tab, playerTracker/accounts { card: { id: { k: "dep" | "wd", a, at } } }).
       Not many people bank at the cage: about 1 player in 25 has an account, most holding $5,000 to $10,000, a couple
       only $800 to $1,000. Only they use it: a buy-in sometimes comes out of their account, and leaving with $1,000 or
       more they sometimes put it back in instead of taking cash. */
    const hashOf = c => [...String(c)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const HOLDERS = Object.keys(ROSTER).filter(c => hashOf(c) % 25 === 0), smallAcct = c => hashOf(c) % 4 === 0;
    const isHolder = c => HOLDERS.includes(c);
    let accts = {}, acctsSeeded = false;
    function seedAccounts() {   // first time only: give each account holder their opening balance (no cash moves today)
      if (acctsSeeded) return; acctsSeeded = true; const add = {};
      for (const c of HOLDERS) if (!accts[c] || !Object.keys(accts[c]).length) { const id = newId() + c, a = smallAcct(c) ? Math.round(rnd(800, 1000) / 50) * 50 : Math.round(rnd(5000, 10000) / 500) * 500;
        add[c] = { [id]: { k: "dep", a, at: Date.now() - 30 * 24 * 3600000, sim: true, note: "Opening balance" } }; accts[c] = { ...(accts[c] || {}), ...add[c] }; }
      if (Object.keys(add).length) setDoc(R("accounts"), add, { merge: true }).catch(fail);
    }
    const acctBal = c => Object.values(accts[c] || {}).reduce((t, e) => t + (e && !e.void ? (e.k === "wd" ? -1 : 1) * (+e.a || 0) : 0), 0);
    const acctMove = (c, k, a, w) => { const id = newId(), at = Date.now(), e = { k, a: Math.round(a), at, sim: true };
      accts[c] = { ...(accts[c] || {}), [id]: e }; setDoc(R("accounts"), { [c]: { [id]: e } }, { merge: true }).catch(fail);
      setDoc(cashRef(), { tx: { [id]: { c, n: ROSTER[c] || c, k: k === "wd" ? "out" : "in", a: Math.round(a), at, by: "cage", acct: k, sim: true, ...(w || {}) } } }, { merge: true }).catch(fail);
      log(c, "Cage: " + (k === "wd" ? "withdrew $" + Math.round(a).toLocaleString("en-US") + " from their account" : "deposited $" + Math.round(a).toLocaleString("en-US") + " to their account")); };
    /* Table drop (playerTracker/drop { "YYYY-MM-DD": { grave|day|swing: { table: { fee, jp } } } }): the collection fee and
       jackpot drop every hand (table games, as set on the Cage page's Drop tab) and the poker rake go in the drop box. */
    let dropDoc = {}, dropDirty = {};
    const shiftOf = d => { const h = d.getHours(); return h < 8 ? "grave" : h < 16 ? "day" : "swing"; };
    const dropAdd = (tb, a, jp) => { const now = new Date(), d = isoOf(now), sh = shiftOf(now); const day = dropDoc[d] = dropDoc[d] || {}, S = day[sh] = day[sh] || {};
      const x = S[tb] = typeof S[tb] === "object" && S[tb] ? S[tb] : { fee: +S[tb] || 0, jp: 0 }; x.fee += a || 0; x.jp += jp || 0; (dropDirty[d] = dropDirty[d] || {})[sh] = S; };
    const dropFlush = () => { if (!Object.keys(dropDirty).length) return; setDoc(R("drop"), dropDirty, { merge: true }).catch(fail); dropDirty = {}; };
    /* Chips out: the third-party bank (TPP) banks the table games, and every table has its own bank. It buys chips from the cage with
       cash when the table opens ($10,000), wins what the players lose and pays what they win. Running low, it buys another $10,000 right
       away, so it can always pay. A table never holds more than $50,000 (the extra is sold back), and that's also the most it pays or
       takes on one hand. A table that closes sells its chips back. At midnight every table evens up to $10,000 and the day starts over.
       playerTracker/chipsOut { tpp: { bal: all of it, net: sold minus bought since the cage's last count, day, t: { table: { b: has now,
       i: put in today, o: taken out today } }, at }, log: { id: { k: "buy" | "sell", a, at, tb } } }. Won today = b + o - i. */
    const TPP_BUY = 10000, TPP_LOW = 3000, TPP_MAX = 50000;
    let tpp = { bal: 0, t: {} }, tppLoaded = false, tppDirty = false; const tppGone = {};
    const tppTrade = (n, a) => { const x = tpp.t[n], id = newId(), old = {}; a = Math.round(a); if (!a) return; x.b += a; if (a > 0) x.i += a; else x.o -= a; tpp.net = (tpp.net || 0) - a; tppDirty = true;
      for (const [k, e] of Object.entries(tppLog)) if (e && Date.now() - e.at > 3 * 864e5) { old[k] = deleteField(); delete tppLog[k]; }
      setDoc(R("chipsOut"), { log: { ...old, [id]: (tppLog[id] = { k: a > 0 ? "buy" : "sell", a: Math.abs(a), at: Date.now(), tb: +n }) } }, { merge: true }).catch(fail);
      log("cage", "Third-party bank " + (a > 0 ? "bought $" : "sold back $") + Math.abs(a).toLocaleString("en-US") + " in chips (table " + n + ")", { tb: +n }); }, tppLog = {};
    const tppMove = (n, d) => { const x = tpp.t && tpp.t[n]; if (!x || !d) return; x.b += d; tppDirty = true; if (x.b < TPP_LOW) tppTrade(n, Math.ceil((TPP_LOW - x.b) / TPP_BUY) * TPP_BUY || TPP_BUY); else if (x.b > TPP_MAX) tppTrade(n, TPP_BUY - x.b); };
    /* Once a pass: tables that opened or closed, and midnight. */
    function tppTables() { if (!tppLoaded) return; const T = TABLES(), today = isoOf(new Date());
      if (!tpp.t) { const had = Math.round(tpp.bal || 0); tpp = { bal: 0, net: had, t: {}, day: today }; tppDirty = true; }   // it used to be one bank for the whole room: that one is sold back
      if (tpp.day !== today) { for (const [n, x] of Object.entries(tpp.t)) { if (!(x.b > 0)) { delete tpp.t[n]; tppGone[n] = 1; continue; } tppTrade(n, TPP_BUY - x.b); x.i = x.b; x.o = 0; } tpp.day = today; tppDirty = true; }
      for (const [n, t] of Object.entries(T)) if (!t.poker && !t.tourney && isOpen(n)) { const x = tpp.t[n] || (tpp.t[n] = { b: 0, i: 0, o: 0 }); delete tppGone[n]; if (!x.b) tppTrade(n, TPP_BUY); }
      for (const [n, x] of Object.entries(tpp.t)) if (x.b > 0 && (!T[n] || T[n].poker || T[n].tourney || !isOpen(n))) tppTrade(n, -x.b); }
    const tppSave = () => { if (!tppDirty) return; tppDirty = false; tpp.bal = Object.values(tpp.t || {}).reduce((a, x) => a + x.b, 0); const gone = Object.fromEntries(Object.keys(tppGone).map(n => [n, deleteField()])); for (const n in tppGone) delete tppGone[n];
      setDoc(R("chipsOut"), { tpp: { bal: Math.round(tpp.bal), net: Math.round(tpp.net || 0), day: tpp.day, at: Date.now(), t: { ...gone, ...tpp.t } } }, { merge: true }).catch(fail); };
    let ccounts = {}, ccLoaded = false;
    const CHIP_MIX = [[5000, .1], [1000, .2], [500, .2], [100, .25], [25, .15], [5, .08]], BILL_MIX = [[100, .7], [50, .1], [20, .15], [10, .03], [5, .015]];
    const breakDown = (total, mix) => { const o = {}; let left = Math.max(0, Math.round(total)); for (const [v, sh] of mix) { const n = Math.floor(total * sh / v); if (n > 0 && n * v <= left) { o[v] = n; left -= n * v; } } if (left > 0) o[1] = left; return o; };
    function cageCount() {
      if (!ccLoaded) return;
      const now = new Date(), h = now.getHours(), sh = h < 8 ? "grave" : h < 16 ? "day" : "swing", d = isoOf(now);
      if ((ccounts[d] || {})[sh]) return;   // this shift is counted
      const order = ["grave", "day", "swing"], i = order.indexOf(sh), y = new Date(now); y.setDate(y.getDate() - 1);
      const pd = i ? d : isoOf(y), psh = order[(i + 2) % 3], prev = (ccounts[pd] || {})[psh];
      let chips = 250000, cashT = 60000, safe = 400000, dropIn = 0;
      const tn = tppLoaded ? Math.round(tpp.net || 0) : 0; if (tn) { tpp.net = 0; tppDirty = true; }   // the third party's chips sold back, minus bought, since the last count
      if (prev) {   // last count, then this past shift's cage cash
        const st = new Date(pd + "T" + ["00:00", "08:00", "16:00"][order.indexOf(psh)]).getTime(), en = st + 8 * 3600000;
        let inn = 0, out = 0; for (const t of Object.values(trayTx || {})) if (t && !t.void && t.at >= st && t.at < en) { if (t.k === "out") out += +t.a || 0; else if (t.by === "cage") inn += +t.a || 0; }
        chips = Math.max(0, (prev.chipTotal || 0) - inn + out + tn); cashT = (prev.cashTotal || 0) + inn - out - tn;
        /* The safe: the table drop boxes (cash bought in at the tables + the collection fees) come in each shift; the drawer
           keeps about $60,000 and the rest goes to the safe (or the safe tops the drawer up). */
        let tableCash = 0; for (const t of Object.values(trayTx || {})) if (t && !t.void && t.at >= st && t.at < en && t.k !== "out" && (t.by === "dealer" || t.by === "table")) tableCash += +t.a || 0;
        dropIn = Object.values(((dropDoc[pd] || {})[psh]) || {}).reduce((a, b) => a + (typeof b === "object" && b ? (+b.fee || 0) + (+b.jp || 0) : +b || 0), 0);
        safe = (prev.safeTotal ?? 400000) + tableCash + dropIn; const move = cashT - 60000; safe += move; cashT -= move;
      } else { chips += tn; safe -= tn; }
      const cashier = Object.values(CAGE)[Math.floor(Math.random() * Math.max(1, Object.keys(CAGE).length))] || "Cage";
      const rec = { chips: breakDown(chips, CHIP_MIX), cash: breakDown(cashT, BILL_MIX), chipTotal: Math.round(chips), cashTotal: Math.round(cashT), safeTotal: Math.round(safe), dropTotal: Math.round(dropIn), at: Date.now(), by: cashier, sim: true };
      ccounts[d] = { ...(ccounts[d] || {}), [sh]: rec }; setDoc(R("cageCounts"), { [d]: { [sh]: rec } }, { merge: true }).catch(fail);
    }
    /* Partway through a visit they feel like something else (pt-mood.js rolled it): another table game, or the poker list. Same chips, new table.
       From poker they cash out first and buy in again. Nowhere they'd rather be: they stay where they are. Gives back true if they went. */
    let pkShut = true;   // is the poker room closed right now (each tick says)
    /* Players ask for a game that's full or not open (asked), and the floor opens a table of it (step 2). asked: { game: { card: when } }. */
    const habits = c => withLikes(habitsBase(c), (state[c] || {}).simLike);   // who they are, plus how each game has treated them lately
    const liked = (c, p) => { const t = TABLES()[p.table || 1]; if (!t || t.poker || !p.simBuy) return p.simLike; const re = p.simRebought || 0, was = p.simFrom == null ? p.simBuy : p.simFrom, inn = was + re - (p.simFromRe || 0); return learn(p.simLike, gameOf(t.game), (p.simBank || 0) - inn, inn, careOf(c, personaOf(c))); };   // leaving a game: won or lost at it
    const asked = {}, askFor = (c, g) => { (asked[g] = asked[g] || {})[c] = Date.now(); }, askers = g => { const a = asked[g] || {}; for (const c of Object.keys(a)) if (Date.now() - a[c] > 30 * MIN) delete a[c]; return Object.keys(a); };
    const houseGames = () => Object.entries(TABLES()).filter(([n, t]) => !t.poker && !t.tourney && !handShut(n)).map(([, t]) => t.game);   // everything they could ask for
    /* The friends somebody brought in: guests with "by" = their card. */
    const friendsOf = c => Object.entries(guests).filter(([, g]) => g && !g.end && g.by === c);
    function guestIn(n, s, by = "") {   // a guest sits down; by: the player who brought them
      n = +n; const now = Date.now(), id = "g" + now + "s" + n + "_" + s, nm = by ? "Friend of " + (ROSTER[by] || "a player").split(" ")[0] : "", end = by && state[by] && state[by].simEnd ? state[by].simEnd + rnd(0, 20) * MIN : now + rnd(30, 150) * MIN;
      guests[id] = { t: n, s, chair: n === 1 ? s : n * 100 + s, start: now, end: null, to: null, sim: true, simEnd: end, ...(by ? { by, n: nm } : {}) };
      setDoc(R("guests"), { [id]: guests[id] }, { merge: true }).catch(fail);
      log("guest", (nm ? nm + " (guest)" : "Guest") + " sat down at table " + n + ", seat " + s, { tb: n, sn: s });   // guests' play goes in the log under "Guest"
      if (Math.random() < .4) { const a = Math.round(rnd(1, 4)) * 500, who = dealerName(n); if (who && trayHeld(who) + a > cashSettings(cashSet).trayMax) trayPickup(who, n);
        setDoc(cashRef(), { tx: { [newId()]: { c: "guest_" + id, n: "Guest (table " + n + ", seat " + s + ")", k: "in", a, at: now, by: "dealer", sim: true, tb: n, sn: s, ...(who ? { who } : {}) } } }, { merge: true }).catch(fail);
        guests[id].simIn = a; setDoc(R("guests"), { [id]: { simIn: a } }, { merge: true }).catch(fail);
        log("guest", "Guest bought in $" + a + " (table " + n + ", seat " + s + ")", { tb: n, sn: s }); }
    }
    /* Some players bring a friend or two (people who like company, more often). They sit down together where there's room, as guests. */
    function bringFriends(c, n, t) { const so = socialOf(c, personaEdits[c]); if (personaOf(c).lifer || so < 0 || Math.random() > (so > 0 ? .22 : .1)) return;
      for (let k = Math.random() < .7 ? 1 : 2; k--;) { const s = freeSeats(n, t)[0]; if (s) guestIn(n, s, c); } }
    function friendsFollow(c, n) { for (const [id, g] of friendsOf(c)) { const s = Math.random() < .7 && freeSeats(n, TABLES()[n])[0]; if (!s) continue; heatSet(g.t, g.s, false); const v = { t: +n, s, chair: +n === 1 ? s : n * 100 + s, wager: null }; guests[id] = { ...g, ...v }; setDoc(R("guests"), { [id]: v }, { merge: true }).catch(fail); heatSet(n, s, true); log("guest", (g.n || "Guest") + " went along to table " + n + ", seat " + s, { tb: +n, sn: s }); } }
    function wanderOff(c, p, why = "") {
      const from = TABLES()[p.table || 1], h = habits(c), now = Date.now(), hr = new Date().getHours(), T = TABLES(); if (!from || held(p)) return false;
      const spots = Object.entries(T).filter(([n, t]) => !t.poker && !t.tourney && gameOf(t.game) !== gameOf(from.game) && dealt(n) && freeSeats(n, t).length && (from.poker || (p.simBank || 0) >= (minNeed(gameKind(t)) || 5)));
      const L = spots.map(([, t]) => t.game); if (!from.poker && h.poker && Math.random() < .4 && !pkShut && !(hr >= 2 && hr < 9)) L.push("Poker");
      const g = p.simWant && L.some(x => gameOf(x) === p.simWant) ? p.simWant : pickGame(h, L); if (!g) return false;
      if (g === "Poker") { const want = pickPoker(); leave(c, "going to play " + want.gname); addWait(c, gidFor(want.gname), false); return true; }
      const O = spots.filter(([, t]) => gameOf(t.game) === g), [n, t] = O[Math.floor(Math.random() * O.length)], fs = freeSeats(n, t), s = fs[Math.floor(Math.random() * fs.length)];
      if (from.poker) { leave(c, "done with poker, going to play " + g); sit(c, n, s, t, .5); return true; }
      const mins = stayHours(c, typeOf(c)) * 60 * .6 * stayTimes(h, g, d100()), end = Math.min(now + Math.max(20, mins) * MIN, Math.max(now + 20 * MIN, headHome(c, new Date(now)))), sw = (p.simMoved || 0) < 2 ? switchAt(h, d100()) : 0;   // three games in a night at most
      heatSet(p.table, p.seat, false);
      save(c, { ...p, table: +n, seat: s, chair: null, totalMs: liveMs(p), sessionMs: 0, since: null, breakAt: now, simSit: now, simNext: null, simPlayed: now, simSeatAt: now, simEnd: end, simMove: sw ? now + (end - now) * sw : null, simMoved: (p.simMoved || 0) + 1, simWant: null, simTilt: null, simLike: liked(c, p) || null, simFrom: p.simBank || 0, simFromRe: p.simRebought || 0, wager: null, simAvg: null, simWg: null, simWgAt: null });
      log(c, "Changed games: " + gameOf(from.game) + " to " + g + ", table " + n + " seat " + s + (why ? " (" + why + ")" : ""), { tb: +n, sn: s }); friendsFollow(c, n); return true;
    }
    function sit(c, n, s, t, part = 1) {   // part: how much of a full visit (they already played something else)
      const p = state[c] || { status: "out", totalMs: 0 }, T = typeOf(c), now = Date.now();
      const money = moneyIn(c, T, t);
      if (!t.poker && money.simBuy >= SAR_MIN && Math.random() < .12) { money.simQuickMin = Math.round(rnd(6, 14)); money.simQuick = now + money.simQuickMin * MIN; }   // buys in big, leaves after a few minutes
      const h = habits(c), g = t.poker ? "Poker" : t.game, roll = d100(), stay = personaOf(c).lifer ? stayHours(c, T) * part * 60 * MIN : (t.poker ? pokerStay(roll / 100) : Math.min(now + stayHours(c, T) * stayTimes(h, g, roll) * part * 60 * MIN, Math.max(now + 30 * MIN, headHome(c, new Date(now)))) - now), sw = t.poker || part < 1 ? 0 : switchAt(h, d100());
      const need = money.simBuy - (p.simKeep || 0); let window = "";   // "cage": they stop at the cage window for chips on the way in
      if (isHolder(c) && need > 0 && acctBal(c) >= need && Math.random() < .6) { acctMove(c, "wd", need, { tb: +n }); window = "cage"; }   // account holder: the buy-in comes out of their account
      else window = cash(c, "in", need, { tb: +n, sn: s });   // chips they kept when their last table closed aren't new cash
      save(c, { ...p, ...money, simAvg: null, wager: null, simWg: null, simWgAt: null, simKeep: null, simPlayed: now, status: "seated", seat: s, table: +n, since: null, waitAt: null, breakAt: now, sessionMs: 0, chair: null, sim: true,
        simCage: window ? now : null, simSit: window ? now + rnd(1, 2) * MIN : now,   /* sits down right after logging in (next tick), or after the cage */ simEnd: now + Math.max(stay, 15 * MIN), simMove: sw ? now + Math.max(20 * MIN, stay * sw) : null, simMoved: part < 1 ? 1 : null, simWant: null, simTilt: null, simFeel: null, simFrom: null, simFromRe: null, simNext: null, simSeatAt: now, simSoc: 0, simSocMin: 0, simSocAt: null });   // work in the morning: they head home by their usual time
      log(c, "Logged in at seat " + s + ", walking to the seat", { tb: +n, sn: s });
      log(c, (t.poker ? "Bought in $" : "Brought $") + money.simBank + (t.poker ? "" : ", betting about $" + money.simBet + " a hand"), { tb: +n, sn: s });
    }
    function leave(c, why) { const p = state[c]; if (!p || p.status !== "seated") return;
      if (held(p) && !p.bossOut && !/^(table closed|table taken|game broke|closing time|busted)/.test(why || "")) return;   // put there by hand: they play at least 30 minutes
      const keep = /^(game broke|table closed|table taken)/.test(why || "");   // the table went away: they keep their chips, no cash changes hands
      if (p.simBuy) { if (!keep) { const b = Math.max(0, p.simBank || 0); if (isHolder(c) && b >= 1000 && Math.random() < .4) acctMove(c, "dep", b, { tb: p.table }); else cash(c, "out", b); }   // account holders sometimes bank their chips
        if (p.simQuick && !keep && (p.simBank || 0) >= SAR_MIN) sarNote(c, p.simBank, "Bought in $" + p.simBuy.toLocaleString("en-US") + " at table " + (p.table || 1) + ", played about " + (p.simQuickMin || 10) + " minutes with very little action, then cashed out $" + Math.round(p.simBank).toLocaleString("en-US") + ".");
        const net = (p.simBank || 0) - p.simBuy - (p.simRebought || 0); log(c, "Cashed out $" + Math.max(0, p.simBank || 0) + " (" + (net >= 0 ? "up $" + net : "down $" + -net) + ")", { net, tb: p.table }); }
      if (!DEALERS[c]) heatSet(p.table || 1, p.seat, false);   // they get up and go: the seat's sensor goes cold
      save(c, { status: "out", totalMs: liveMs(p), seat: null, since: null, waitAt: null, wager: null, simAvg: null, simWg: null, simWgAt: null, breakAt: null, chair: null, sim: null, simHand: null, simEnd: null, simSit: null, simQuick: null, simQuickMin: null, simMove: null, simMoved: null, simWant: null, simTilt: null, simFeel: null, simFrom: null, simFromRe: null, simLike: liked(c, p) || null, simLeft: keep ? null : Date.now(), simLuck: null, simKeep: keep && p.simBuy ? Math.max(0, p.simBank || 0) : null });
      log(c, "Logged out" + (why ? " (" + why + ")" : ""));
      for (const [id, g] of friendsOf(c)) if (Math.random() < .8) { const v = { simEnd: Math.min(g.simEnd || Infinity, Date.now() + rnd(1, 5) * MIN) }; guests[id] = { ...g, ...v }; setDoc(R("guests"), { [id]: v }, { merge: true }).catch(fail); } }   // they came together, most leave together

    /* Dealers on shift right now (Dealer Schedule weeks: Monday's date -> dealer -> 0..6 (Mon..Sun) -> shift id). */
    function onShift(when = Date.now()) {
      const now = new Date(when), out = new Set(), iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      for (const back of [0, 1]) {   // today's shifts, and yesterday's that run past midnight
        const d = new Date(now); d.setDate(d.getDate() - back); const wd = (d.getDay() + 6) % 7, mon = new Date(d); mon.setDate(d.getDate() - wd);
        const wk = (sched.weeks || {})[iso(mon)] || {};
        for (const [num, row] of Object.entries(wk)) {
          const sh = (sched.shifts || {})[row && row[wd]]; if (!sh || (sh.role || "dealer") !== "dealer" || !DEALERS[num]) continue;
          const [h1, m1] = sh.start.split(":").map(Number), [h2, m2] = sh.end.split(":").map(Number);
          const st = new Date(d); st.setHours(h1, m1, 0, 0); const en = new Date(d); en.setHours(h2, m2, 0, 0); if (en <= st) en.setDate(en.getDate() + 1);
          if (now >= st && now < en) { out.add(num); (out.times = out.times || {})[num] = { st: +st, en: +en }; }
          else if (now >= en && now - en < 3 * 60 * MIN) (out.ended = out.ended || {})[num] = { st: +st, en: +en };   // shift just ended
        }
      }
      return out;
    }

    /* ---- Day-shift tournament. Today's tournament that starts between 8 AM and 4 PM (if there isn't one, it makes a
       daily "Noon Daily (test)"). Players register from an hour before; late registration runs an hour after the
       start; when it's full, extra players are alternates and get in as seats open (alternates left at the end of late
       reg are sent home). At the start the clock starts and the tournament takes over tables: the poker table first,
       then table-game tables (one table game always stays open for cash). Players bust out over time (about half the
       field an hour), tables break as the field shrinks (players move to open seats), and it ends with a winner. ---- */
    let tours = {}, clocks = {}, mmAl = {};
    /* Poker hands: each running poker game deals about 30 hands an hour; every hand's drop and jackpot drop
       (from its Game Profile, or the usual by-players amounts) adds up per table per day, for the money side.
       Data: playerTracker/pokerHands { "2026-12-13": { "3": { game, hands, drop, jp } } }. */
    const HANDS_HR = 30, TIERS0 = [{ p: 4, drop: 1, jp: 0 }, { p: 5, drop: 2, jp: 1 }, { p: 6, drop: 4, jp: 1 }, { p: 7, drop: 5, jp: 1 }];
    let profiles = {}, hands = {}, lastHandTick = 0;
    const handAcc = {};
    const pgId = name => Object.keys(POKER_GAMES).find(k => POKER_GAMES[k] === name) || "";
    function dropFor(t, nPl) {
      const p = profiles[pgId(t.variant) + "|" + (t.stakes || "")] || {}, mode = p.dropMode || (p.dropPct ? "pct" : "players");
      if (mode === "pct") { const bb = +String(t.stakes || "1/2").split("/").pop() || 2, pot = 20 * bb;   // a typical pot: about 20 big blinds
        return { drop: Math.min(pot * (+p.dropPct || 10) / 100, +p.dropCap || 5), jp: +p.jp || 1 }; }
      const T = (p.dropTiers && p.dropTiers.length ? p.dropTiers : TIERS0).slice().sort((a, b) => a.p - b.p);
      const tier = T.filter(x => nPl >= +x.p).pop() || T[0];
      return { drop: +tier.drop || 0, jp: +tier.jp || 0 };
    }
    function dealHands(now, T) {
      const dt = lastHandTick ? Math.min(now - lastHandTick, 5 * MIN) : 0; lastHandTick = now; if (!dt) return;
      const day = isoOf(new Date()), patch = {};
      for (const [n, t] of Object.entries(T)) {
        if (!t.poker || !isOpen(n) || t.tourney) { delete handAcc[n]; continue; }
        const pl = players(n).length; if (pl < 2) continue;   // no game with fewer than 2
        handAcc[n] = (handAcc[n] || 0) + HANDS_HR * dt / 3600000;
        const k = Math.floor(handAcc[n]); if (!k) continue; handAcc[n] -= k;
        const d = dropFor(t, pl), cur = ((hands[day] || {})[n]) || { game: t.gname, hands: 0, drop: 0, jp: 0 };
        const nx = { game: t.gname, hands: cur.hands + k, drop: Math.round((cur.drop + d.drop * k) * 100) / 100, jp: Math.round((cur.jp + d.jp * k) * 100) / 100 };
        (hands[day] = hands[day] || {})[n] = nx; (patch[day] = patch[day] || {})[n] = nx;
      }
      if (Object.keys(patch).length) setDoc(R("pokerHands"), patch, { merge: true }).catch(fail);
    }
    const tourneyCards = () => { const k = todayKey(); return new Set(k ? Object.entries(tPlayers(k[0], k[1])).filter(([, p]) => !p.out).map(([c]) => c) : []); };
    const startOfT = t => +new Date(isoOf(new Date()) + "T" + (t.time || "12:00"));
    function todayKey() {
      const iso = isoOf(new Date()), e = Object.entries(tours).find(([, t]) => t && t.name && t.time >= "08:00" && t.time <= "16:00" && runsOn(t, iso));
      return e ? [e[0], iso] : null;
    }
    const tPlayers = (id, iso) => { const t = tours[id] || {}; return t.repeat && t.repeat.type && t.repeat.type !== "once" ? (((t.runs || {})[iso] || {}).players || {}) : (t.players || {}); };
    const tPatch = (id, iso, card, v) => { const t = tours[id] || {}, rep = t.repeat && t.repeat.type && t.repeat.type !== "once";
      const P = rep ? ((((t.runs = t.runs || {})[iso] = t.runs[iso] || {}).players = t.runs[iso].players || {})) : (t.players = t.players || {});
      if (v === null) delete P[card]; else P[card] = { ...(P[card] || {}), ...v };
      const val = v === null ? deleteField() : v;
      setDoc(R("tournaments"), rep ? { [id]: { runs: { [iso]: { players: { [card]: val } } } } } : { [id]: { players: { [card]: val } } }, { merge: true }).catch(fail); };
    const levelLen = (t, i) => { const L = (t.levels || [])[i]; return (L && L.brk ? L.brk : Math.max(1, +t.level || 20)) * MIN; };
    const nLevels = t => (t.levels && t.levels.length) || 24;
    function takeTable(n, T) {   // the tournament takes this table
      const x = tablelist[n] || {}, v = { variant: "Tournament", stakes: "", simTourney: true, prevVariant: x.variant || "", prevStakes: x.stakes || "" };
      tablelist[n] = { ...x, ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail);
      players(n).forEach(([c]) => leave(c, "table taken for the tournament"));
      open[n] = { ...(open[n] || {}), open: true, sim: true }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail);
      T[n].tourney = true;
    }
    function giveBack(n) {   // the tournament is done with this table: back to its own game
      const x = tablelist[n] || {}, v = { variant: x.prevVariant || deleteField(), stakes: x.prevStakes || deleteField(), simTourney: deleteField(), ...(x.prevSeats ? { seats: x.prevSeats, prevSeats: deleteField() } : {}), prevVariant: deleteField(), prevStakes: deleteField() };
      tablelist[n] = { ...x, variant: x.prevVariant || "", stakes: x.prevStakes || "", ...(x.prevSeats ? { seats: x.prevSeats } : {}) }; delete tablelist[n].simTourney; delete tablelist[n].prevSeats;   // its own seats back
      setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail);
      open[n] = { ...(open[n] || {}), open: false }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail);
    }
    /* The tournament director: comes in an hour before the start for sign-ups, starts it, and runs it to the end: calls the blinds and the breaks,
       breaks tables, crowns the winner. Whoever's scheduled as tournament director right now, else one of the casino's own. rotation td
       { id, since, name, start, lv, blinds, left, job: { k: "start" | "blinds" | "break" | "table" | "out" | "win", at, t: table } }. Pit Boss shows them. */
    const tdSave = p => { rot = { ...rot, td: { ...(rot.td || {}), ...p } }; setDoc(R("rotation"), { td: p }, { merge: true }).catch(fail); }, tdGone = () => { if ((rot.td || {}).id) { log("floor", (TDS[rot.td.id] || "Tournament director") + " went home"); tdSave({ id: null, job: null }); } }, tdJob = (k, t) => { if ((rot.td || {}).id) tdSave({ job: { k, at: Date.now(), t: t ? String(t) : null } }); };
    function tdPick(iso) { const d = new Date(), wd = (d.getDay() + 6) % 7, mon = new Date(d); mon.setDate(d.getDate() - wd); const wk = (sched.weeks || {})[isoOf(mon)] || {}, on = Object.keys(TDS).find(id => ((sched.shifts || {})[(wk[id] || {})[wd]] || {}).role === "td"), L = Object.keys(TDS); return on || L[+iso.replace(/-/g, "") % L.length] || ""; }
    function tourneyTick(now, T) {
      /* Each casino runs only the tournaments on its own schedule. The made-up daily test tournament is EDH's only; one that
         got made at another casino is taken off, and any table it took goes back to its game. */
      if (CASINO !== "edh" && tours.simdaily) { delete tours.simdaily; setDoc(R("tournaments"), { simdaily: deleteField() }, { merge: true }).catch(fail); }
      if (CASINO !== "edh") Object.keys(T).filter(n => (tablelist[n] || {}).simTourney && (tablelist[n] || {}).variant !== "Tournament").forEach(n => {
        tablelist[n] = { ...(tablelist[n] || {}) }; delete tablelist[n].simTourney; T[n].tourney = false;
        setDoc(R("tablelist"), { [n]: { simTourney: deleteField(), prevVariant: deleteField(), prevStakes: deleteField() } }, { merge: true }).catch(fail); });
      let k = todayKey();
      if (!k && CASINO === "edh" && !Object.values(tours).some(t => t && t.sim)) {   // no day tournament at all: make a daily one (EDH only)
        const id = "simdaily", t = { name: "Noon Daily (test)", date: isoOf(new Date()), time: "12:00", game: "No-Limit Hold'em", buyIn: 100, fee: 20, stack: 20000, level: 20, max: 30, repeat: { type: "daily", days: [] }, sim: true, at: now };
        tours[id] = t; setDoc(R("tournaments"), { [id]: t }, { merge: true }).catch(fail); k = todayKey();
      }
      const held = Object.keys(T).filter(n => T[n].tourney);
      if (!k || (lock.tdone || {})[k.join("|")]) { if (now - (((rot.td || {}).job || {}).at || 0) > 5 * MIN) tdGone(); held.forEach(giveBack); return; }
      const [id, iso] = k, t = tours[id], key = id + "|" + iso, st = startOfT(t), P = tPlayers(id, iso);
      if (now < st - 60 * MIN) { tdGone(); held.forEach(giveBack); return; }
      if ((rot.td || {}).key !== key || !(rot.td || {}).id) { const who = tdPick(iso); if (who) { tdSave({ id: who, key, since: now, name: t.name || "Tournament", start: st, lv: 0, blinds: "", left: 0, job: null }); log("floor", TDS[who] + " is here to run " + (t.name || "the tournament")); } }
      const blindsAt = i => { const L = (t.levels || [])[i]; return !L ? "" : L.brk ? "Break" : (L.sb ?? L.small ?? "") + "/" + (L.bb ?? L.big ?? ""); };
      const lateEnd = st + 60 * MIN, cash1 = Object.keys(T).find(n => !T[n].poker && !T[n].tourney);   // one table game stays for cash
      const realPoker = n => isPokerName(T[n].game) || (T[n].poker && !T[n].tourney && T[n].variant);   // a real poker table (not one the tournament borrowed)
      const cand = [...Object.keys(T).filter(realPoker)].filter(n => !handShut(n) || T[n].tourney);   // poker tables only (it doesn't borrow table games), not one the floor closed by hand   // poker table(s) first, so the final table is on poker
      const per = Math.max(2, Math.min(12, Math.round(+t.perTable) || 9)), chairs = Array.from({ length: per }, (_, i) => i + 1);   // players per table: the tournament's own number (Tournament Creator), 9 if it's blank
      for (const n of cand) T[n].seats = chairs;
      const capacity = [...new Set(cand)].reduce((a, n) => a + T[n].seats.length, 0), cap = Math.min(+t.max || capacity, capacity);
      let x2 = +iso.replace(/-/g, ""); const field = 18 + (x2 * 7919) % 20;   // how many show up today (18-37)
      /* Registration closes after the tournament's "registration through level" (else an hour after the start): no new players after that. */
      const regClosed = (() => { const c0 = clocks[key]; if (t.regLevel && c0) { let n0 = 0; for (let i = 0; i <= c0.level; i++) if (!((t.levels || [])[i] || {}).brk) n0++;
        return n0 > +t.regLevel || (n0 === +t.regLevel && c0.endsAt <= now); } return now >= lateEnd; })();
      const reg = Object.entries(P), active = reg.filter(([, p]) => !p.out && !p.alt && p.place !== 1), alts = reg.filter(([, p]) => p.alt && !p.out);
      /* Registration (an hour before to the end of late reg). */
      if (!regClosed && reg.length < field && Math.random() < .5) {
        const names = new Set(Object.values(P).map(p => p && p.name));   // no duplicates (same card or same name)
        const pool = Object.keys(ROSTER).filter(c => !P[c] && !names.has(ROSTER[c]) && home(c) && !onList(c).length && typeOf(c).games.includes("Poker"));
        const c = pool[Math.floor(Math.random() * pool.length)];
        if (c) { const alt = active.length >= cap; tPatch(id, iso, c, { name: ROSTER[c], at: now, sim: true, ...(alt ? { alt: true } : {}) }); log(c, alt ? "Registered as an alternate: " + t.name : "Registered: " + t.name); }
      }
      if (now < st) return;
      /* Clock: start it at the start time; move up a level when one runs out. */
      let c = clocks[key];
      if (!c) { c = { level: 0, running: true, endsAt: st + levelLen(t, 0), left: null, sim: true }; clocks[key] = c; setDoc(R("tclock"), { [key]: c }, { merge: true }).catch(fail); tdJob("start"); }
      else if (c.sim && c.running && c.endsAt <= now && c.level < nLevels(t) - 1) { c = { ...c, level: c.level + 1, endsAt: c.endsAt + levelLen(t, c.level + 1) }; clocks[key] = c; setDoc(R("tclock"), { [key]: c }, { merge: true }).catch(fail); tdJob(((t.levels || [])[c.level] || {}).brk ? "break" : "blinds"); }
      /* Busts (from 20 minutes in): about half the field an hour. Alternates get the open seats during late reg. */
      const live = Object.entries(tPlayers(id, iso)).filter(([, p]) => !p.out && !p.alt && p.place !== 1);
      if (now > st + 20 * MIN && live.length > 1) {
        const rate = 1 - Math.pow(.5, TICK / (70 * MIN));
        let left = live.length;
        for (const [card] of live) if (left > 1 && Math.random() < rate) {
          if (now - (((rot.td || {}).job || {}).at || 0) > 20000) tdJob("out", (state[card] || {}).table);
          tPatch(id, iso, card, { out: now, place: left }); log(card, "Busted out of " + t.name + " in " + left + (left === 2 ? "nd" : left === 3 ? "rd" : "th") + " place");
          if (state[card] && state[card].tourney) save(card, { status: "out", totalMs: liveMs(state[card]), seat: null, since: null, breakAt: null, tourney: null });
          if (Math.random() < .55) { const g = pickPoker(); addWait(card, gidFor(g.gname), false); log(card, "Stayed for cash: on the list for " + g.gname); }   // about half stay and play cash
          left--;
          const a = Object.entries(tPlayers(id, iso)).filter(([, p]) => p.alt && !p.out).sort((x, y) => x[1].at - y[1].at)[0];
          if (a && !regClosed) { tPatch(id, iso, a[0], { alt: deleteField() }); delete tPlayers(id, iso)[a[0]].alt; log(a[0], "Alternate got a seat in " + t.name); left++; }
        }
      }
      if (regClosed) for (const [card] of Object.entries(tPlayers(id, iso)).filter(([, p]) => p.alt && !p.out)) { tPatch(id, iso, card, null); log(card, "Alternate didn't get in; went home"); }
      const still = Object.entries(tPlayers(id, iso)).filter(([, p]) => !p.out && !p.alt && p.place !== 1);
      /* Winner: last one standing once late reg is over. */
      if (regClosed && still.length === 1) {
        const [w] = still[0]; tPatch(id, iso, w, { place: 1, out: now }); log(w, "Won " + t.name + "!"); tdJob("win", (state[w] || {}).table);
        if (state[w] && state[w].tourney) save(w, { status: "out", totalMs: liveMs(state[w]), seat: null, since: null, tourney: null });
        lock.tdone = { ...(lock.tdone || {}), [key]: true }; setDoc(R("simlock"), { tdone: { [key]: true } }, { merge: true }).catch(fail);
        if (c.sim) setDoc(R("tclock"), { [key]: { ...c, running: false, left: 0 } }, { merge: true }).catch(fail);
        Object.keys(T).filter(n => T[n].tourney).forEach(giveBack); return;
      }
      /* Tables: as many as the field needs (9 to the poker table, 7 to a table game); break the extras. */
      const order = [...new Set(cand)];
      let need = 0, seats = 0; for (const n of order) { if (seats >= still.length) break; seats += T[n].seats.length; need++; }
      const want = order.slice(0, Math.max(1, need));
      for (const n of want) if (!T[n].tourney && !players(n).some(([, p]) => !p.sim)) takeTable(n, T);
      for (const n of Object.keys(T).filter(n => T[n].tourney && !want.includes(n))) {   // break this table: its players move
        players(n).forEach(([card, p]) => { save(card, { ...p, status: "seated", seat: null }); });
        giveBack(n); T[n].tourney = false; tdJob("table", n);
      }
      if ((rot.td || {}).id && (rot.td.lv !== c.level || rot.td.left !== still.length || rot.td.blinds !== blindsAt(c.level))) tdSave({ lv: c.level, left: still.length, blinds: blindsAt(c.level) });
      /* A tournament table has the tournament's number of chairs, whatever it has for cash games (giveBack puts its own back). Fewer now than
         before: whoever was in a chair that's gone gets another one. */
      for (const n of want) if (T[n].tourney) { const x = tablelist[n] || {}, had = Array.isArray(x.seats) ? x.seats : (BASE[n] || {}).seats || [];
        if (had.length !== per) { const v = { seats: chairs, ...(x.prevSeats ? {} : { prevSeats: had }) }; tablelist[n] = { ...x, ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); }
        for (const [card, tp] of still) { const m = /^Table (\d+), seat (\d+)$/.exec(tp.seat || ""); if (m && m[1] === String(n) && +m[2] > per) { tPatch(id, iso, card, { seat: deleteField() }); tp.seat = ""; if (state[card] && state[card].tourney) save(card, { ...state[card], seat: null }); } } }
      /* Seat everyone still in at the seat the tournament gave them ("Table N, seat S" from Sign-ups / Live Control),
         so the floor and Live Control agree. No tournament seat yet: a random open seat, saved to the tournament too. */
      for (const [card, tp] of still) {
        const p = state[card], m = /^Table (\d+), seat (\d+)$/.exec((tp && tp.seat) || ""), at = p && p.status === "seated" && p.seat && T[p.table] && T[p.table].tourney;
        if (m && T[m[1]] && T[m[1]].tourney) {   // the tournament's seat
          if (at && +p.table === +m[1] && +p.seat === +m[2]) continue;
          if (!freeSeats(m[1], T[m[1]]).includes(+m[2]) && !freeSeats(m[1], T[m[1]]).includes(m[2])) continue;   // someone's still there: next tick
          const sn = freeSeats(m[1], T[m[1]]).find(x => +x === +m[2]);
          save(card, { ...(p || { totalMs: 0 }), status: "seated", table: +m[1], seat: sn, since: null, breakAt: null, sim: true, tourney: key });
          log(card, "Seated for " + t.name + ": table " + m[1] + ", seat " + sn, { tb: +m[1], sn }); continue;
        }
        if (at) { tPatch(id, iso, card, { seat: "Table " + p.table + ", seat " + p.seat }); continue; }   // sitting at a tournament table: the tournament takes that seat
        const n = want.find(n => T[n].tourney && freeSeats(n, T[n]).length); if (!n) break;
        const fs = freeSeats(n, T[n]), sn = fs[Math.floor(Math.random() * fs.length)];
        tPatch(id, iso, card, { seat: "Table " + n + ", seat " + sn });
        save(card, { ...(p || { totalMs: 0 }), status: "seated", table: +n, seat: sn, since: null, breakAt: null, sim: true, tourney: key });   // tournament play: no hours counted
        log(card, (p && p.tourney ? "Moved to table " + n + ", seat " + sn : "Seated for " + t.name + ": table " + n + ", seat " + sn), { tb: +n, sn });
      }
    }

    /* A casino running its own schedule (imported on Dealer Schedule, "repeat"): the tables have to fit the dealers who are here,
       with enough of them left over that nobody deals more than 3 tables in a row (3 tables need 1 dealer on break). */
    let closeNext = 0, openNext = 0, overAt = 0, downsK = "", runs = null, runsBusy = false, DD = {};   // runs: tables dealt in a row since the last break, by dealer
    const hereNow = when => { const s = onShift(when); return [...s].filter(dn => (rot.order || []).includes(dn) || !leftShift(state[dn], s.times[dn].st)).length; };
    const tableCap = when => sched.repeat ? Math.max(1, Math.floor(hereNow(when) * STRING_MAX / (STRING_MAX + 1))) : Infinity;
    /* A real casino stacks its dealers where it's busy, so on its own schedule the schedule says how busy it is: how many dealers are
       there at that time (8 hours from the start if a shift has no end), against the most there ever are that week. -> { on, top }, or null */
    let staffC = null; function staffAt(t) { if (!BIG_SCHED || !sched.repeat || !sched.weeks || !sched.shifts) return null; const mon = new Date(t); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
      const k = isoOf(mon), row = sched.weeks[k]; if (!row) return null; if (!staffC || staffC.k !== k || staffC.row !== row || staffC.sh !== sched.shifts) { const H = Array(336).fill(0), m = x => +x.slice(0, 2) * 60 + +x.slice(3, 5);
        for (const [dn, r] of Object.entries(row)) if (DEALERS[dn]) for (const [i, id] of Object.entries(r || {})) { const x = sched.shifts[id]; if (!x || !x.start || (x.role || "dealer") !== "dealer") continue; const a = +i * 1440 + m(x.start), len = x.end ? (m(x.end) - m(x.start) + 1440) % 1440 || 480 : 480; for (let q = Math.ceil((a - 15) / 30); q * 30 + 15 < a + len; q++) H[(q + 336) % 336]++; }
        staffC = { k, row, sh: sched.shifts, H, top: Math.max(...H) }; }
      if (staffC.top < 5) return null; const q = (((t.getDay() + 6) % 7) * 1440 + t.getHours() * 60 + t.getMinutes()) / 30 - .5, i = Math.floor(q), f = q - i, h = n => staffC.H[(n + 336) % 336]; return { on: (h(i - 1) + 2 * h(i) + h(i + 1)) / 4 * (1 - f) + (h(i) + 2 * h(i + 1) + h(i + 2)) / 4 * f, top: staffC.top }; }   // eased over an hour, so nobody floods in at 10:45 on the dot
    const openAll = () => Object.keys(open).filter(n => open[n] && open[n].open).length;
    const roomFor = () => !atMax() && openAll() < Math.min(tableCap(), tableCap(Date.now() + 60 * MIN));   // there's a dealer for it now, and still one in an hour: at the change of shift both shifts are here for a few minutes
    /* The schedule repeats: next week and the two after it are copies of the week before, for everybody on it. */
    function repeatWeeks() { if (!sched.repeat || !sched.weeks) return; const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7);
      let src = null; for (let w = -4; w < 4; w++) { const x = new Date(m); x.setDate(m.getDate() + 7 * w); const k = iso(x), wk = sched.weeks[k]; if (wk && Object.keys(wk).length) src = wk; else if (src && w >= 0) { sched.weeks[k] = src; setDoc(R("dealerSched"), { weeks: { [k]: src } }, { merge: true }).catch(fail); } } }
    /* The daily downs report (Downs grid, Rotation Demo): where every dealer is right after each push, so a day is complete even
       when nobody has the floor's pages open. */
    function saveDowns() { const len = pushLen(sched), slot = lastPushAt(len), k = String(Math.round(slot / MIN) * MIN), age = Date.now() - slot; if (!schedOn || age < MIN || age > Math.min(30, len) * MIN || downsK === k) return;
      const s = {}; for (const dn of rot.order || []) { const p = state[dn] || {}; if (!DEALERS[dn]) continue; if (p.status === "seated") s[dn] = ((tablelist || {})[p.table || 1] || {}).label || "T" + (p.table || 1); else if (isHost(p)) s[dn] = "HOST"; else if (p.status === "break" && !p.redBrk) s[dn] = isBrush(p) ? "BR" : "B"; }
      if (!Object.keys(s).length) return; downsK = k; const N = {}; for (const [dn, v] of Object.entries(s)) N[dn] = isRest(v) ? 0 : (runs[dn] || 0) + 1; runs = N; DD[k] = s; for (const x of Object.keys(DD)) if (Date.now() - x > 20 * 3600000) delete DD[x]; setDoc(R("downs_" + isoOf(new Date(+k))), { [k]: s }, { merge: true }).catch(() => { downsK = ""; }); }
    /* Taking over mid-shift: the tables in a row so far come from the saved downs. */
    async function loadRuns() { runsBusy = true; const R1 = {}; try { const now = Date.now(), D1 = DD; for (const t of [now - 864e5, now]) { const q = await getDoc(R("downs_" + isoOf(new Date(t)))); if (q.exists()) Object.assign(D1, q.data()); }
        for (const k of Object.keys(D1).filter(k => now - k < 4 * 3600000).sort()) { for (const [dn, v] of Object.entries(D1[k])) R1[dn] = isRest(v) ? 0 : (R1[dn] || 0) + 1; downsK = k; } } catch (e) {} runs = R1; }
    /* ---- The floor man. Whoever has the floor on the Dealer Schedule (or was picked for that shift: rotation fm) runs the rotation. His job:
       - The push: on time, and he walks the string while it happens.
       - Breaks: he checks everybody against the break rules (pt-breaks.js). A dealer the rotation won't get to a break in time gets
         relieved by somebody who's rested: brush first, then whoever's been off the longest. 10 minutes to rest first, 30 when it's their lunch.
       rotation flr { id, since, slot, push, brk, late, job: { k: "push" | "break", at, t: table, d: who got the break, r: who covers } }. Pit Boss shows him. */
    function floorOn() { const now = Date.now(), L = []; for (const back of [0, 1]) { const d = new Date(now); d.setDate(d.getDate() - back); const wd = (d.getDay() + 6) % 7, mon = new Date(d); mon.setDate(d.getDate() - wd); const wk = (sched.weeks || {})[isoOf(mon)] || {};
        for (const [id, row] of Object.entries(wk)) { const x = (sched.shifts || {})[row && row[wd]]; if (!x || x.role !== "floor" || !x.start || !x.end || !(FLOOR[id] || DEALERS[id])) continue; const at = (hm, n) => { const [h, m] = hm.split(":").map(Number); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h, m).getTime(); }, st = at(x.start, 0), en = at(x.end, x.end <= x.start ? 1 : 0); if (now >= st && now < en) L.push({ id: (rot.fm || {})[id + "_" + st] || id, st }); } }
      return L.sort((a, b) => b.st - a.st)[0] || null; }
    let looked = 0; const flrSave = p => { rot = { ...rot, flr: { ...(rot.flr || {}), ...p } }; setDoc(R("rotation"), { flr: p }, { merge: true }).catch(fail); };
    function floorJob(now, T, times) { const f = floorOn(), had = rot.flr || {}; if (!f) { if (had.id) flrSave({ id: null, job: null }); return; }
      const len = pushLen(sched), slot = lastPushAt(len), next = nextPushAt(len); if (had.id !== f.id || had.since !== f.st) { flrSave({ id: f.id, since: f.st, slot, push: 0, brk: 0, late: 0, job: null }); return; }
      const sp = dn => { const q = state[dn] || {}; return q.status === "seated" ? (isOpen(q.table || 1) ? "T" : "") : q.status === "break" && !q.redBrk && !isHost(q) ? (isBrush(q) ? "BR" : "B") : ""; };
      if (schedOn && slot && slot !== had.slot) { flrSave({ slot, ...(now - slot < 5 * MIN && (rot.order || []).filter(sp).length > 1 ? { push: (had.push || 0) + 1, job: { k: "push", at: now, t: null, d: null, r: null } } : {}) }); return; }
      if (now - slot < 90000 || now - looked < 30000 || (had.job && now - had.job.at < 2 * MIN)) return; looked = now;
      const live = (rot.order || []).filter(sp), S = live.map(sp), step = rot.dir === "up" ? -1 : 1, startOf = dn => { const p = state[dn] || {}; return p.inAt && now - p.inAt < 16 * 3600000 ? p.inAt : (times[dn] || {}).st || 0; }, rec = dn => { const st = startOf(dn); return st ? dayOf(DD, dn, len, st - MIN) : null; };
      const want = live.map((dn, i) => { if (S[i] !== "T" || held(state[dn]) || (T[state[dn].table || 1] || {}).tourney || !startOf(dn)) return null; let k = 1; while (k <= S.length && !isRest(S[(((i + step * k) % S.length) + S.length) % S.length])) k++; const n = needs({ x: rec(dn), start: startOf(dn), end: (times[dn] || {}).en || 0, next: k > S.length ? 0 : next + (k - 1) * len * MIN, onBreak: 0, now });
        return n && (n.late || n.by - now < len * MIN) ? { dn, ...n } : null; }).filter(Boolean).sort((a, b) => b.late - a.late || a.by - b.by);
      const late = want.filter(x => x.late).length; if (late !== (had.late || 0)) flrSave({ late });
      const rested = live.filter((dn, i) => { if (!isRest(S[i]) || held(state[dn])) return false; const p = state[dn], t = now - (p.breakAt || now), st = startOf(dn); return S[i] === "BR" || t >= (kindNow(rec(dn), p.breakAt, st, p.lun) === "l" ? 30 : 10) * MIN; }).sort((a, b) => (sp(b) === "BR") - (sp(a) === "BR") || (state[a].breakAt || 0) - (state[b].breakAt || 0));
      for (const w of want) { if (next - now < (w.kind === "lunch" ? Math.min(30, len - 3) : 10) * MIN) { if (w.kind === "lunch") runs[w.dn] = Math.max(runs[w.dn] || 0, STRING_MAX + 1); continue; }   // no time for a whole lunch before the push: next in line for the break spot instead
        const r = rested.find(x => x !== w.dn); if (!r) return;   // nobody to cover: they wait, and it shows
        const d = w.dn, n = state[d].table || 1, lbl = (tablelist[n] || {}).label || "T" + n, was = sp(r), qd = state[d], qr = state[r], k = Math.round(slot / MIN) * MIN, order = (rot.order || []).map(x => x === d ? r : x === r ? d : x), who = FLOOR[f.id] || DEALERS[f.id] || "the floor";
        save(d, { ...qd, status: "break", seat: null, since: null, breakAt: now, brush: null, redBrk: null, totalMs: (qd.totalMs || 0) + (qd.since ? now - qd.since : 0) }); log(d, "On break (sent by " + who + ")");
        save(r, { ...qr, status: "seated", seat: 0, table: n, since: now, breakAt: null, brush: null, redBrk: null, sim: true }); log(r, "Dealing table " + n + " (covering for " + DEALERS[d] + ")", { tb: +n });
        rot = { ...rot, order }; setDoc(R("rotation"), { order }, { merge: true }).catch(fail); const c = {}, was0 = DD[k] || {}; for (const [x, a, b] of [[d, lbl, "B"], [r, was, lbl]]) { const v = splitDown([[was0[x] || a, k], [b, now]], k, next); c[x] = v || deleteField(); if (DD[k]) { if (v) DD[k][x] = v; else delete DD[k][x]; } } if (DD[k]) setDoc(R("downs_" + isoOf(new Date(k))), { [k]: c }, { merge: true }).catch(fail);
        runs[d] = 0; runs[r] = 1; flrSave({ brk: (had.brk || 0) + 1, late: late - (w.late ? 1 : 0), job: { k: "break", at: now, t: String(n), d, r } }); return; } }

    function tick() {
      if (!simHere()) { onStatus && onStatus({ driving: false, server: true }); return; }   // only the server PC (Big Blind) runs the simulation, never a page on the website: saving every move to Google's database costs money
      if (!runs) { if (!runsBusy) loadRuns(); return; }
      if (lock.off) { onStatus && onStatus({ off: true }); return; }
      /* Newest code drives: a page with a newer simulation version takes over right away; an older page that sees a
         newer one running stops and reloads itself (so a fix goes live without hunting down the tab that was driving). */
      if ((lock.ver || 0) > SIM_VER) { onStatus && onStatus({ driving: false }); if (lock.owner !== me && !reloading) { reloading = true; setTimeout(() => location.reload(), 3000 + Math.random() * 5000); } return; }
      if (lock.owner !== me && Date.now() - (lock.at || 0) < LOCK_MS && (lock.ver || 0) >= SIM_VER) { onStatus && onStatus({ driving: false }); return; }
      lock = { ...lock, owner: me, at: Date.now(), ver: SIM_VER }; setDoc(R("simlock"), { owner: me, at: lock.at, ver: SIM_VER }, { merge: true }).catch(fail);
      tidy();
      const now = Date.now(), d = new Date(), T = TABLES(), events = [];
      /* Nobody sits at a closed game: anyone still in a seat at a table that isn't open gets up (they keep their chips), however it
         was closed. Their dealer goes on a red break in step 5. A tournament table with its players in it is the tournament's. */
      const tourLive = n => !!(T[n] && T[n].tourney) || !!(tablelist[n] || {}).tourney || players(n).some(([, p]) => p.tourney), shutT = n => !isOpen(n) && !tourLive(n);
      for (const [c, p] of Object.entries(state)) if (p && p.status === "seated" && !DEALERS[c] && !p.tourney && shutT(p.table || 1)) leave(c, "table closed");
      for (const [c, p] of Object.entries(state)) if (p && p.bossOut) { if (p.status === "seated" && !DEALERS[c] && !p.tourney) leave(c, "sent home by the pit boss"); save(c, { ...state[c], bossOut: null }); }   // Pit Boss: Send home
      for (const [id, g] of Object.entries(guests)) if (g && !g.end && shutT(g.t)) { if (g.sim) { g.simEnd = now; continue; }   // the simulation's guests cash out just below
        guests[id] = { ...g, end: now }; setDoc(R("guests"), { [id]: { end: now } }, { merge: true }).catch(fail); heatSet(g.t, g.s, false); log("guest", "Guest left table " + g.t + " (table closed)", { tb: g.t, sn: g.s }); }
      /* Fills: now and then a working table runs low on chips and the dealer calls for a fill (about once every 4 hours a table).
         It shows on the floor plan and Floor Alerts like a real Chips call. */
      for (const n of Object.keys(T)) if (dealt(n) && Math.random() < TICK / (4 * 3600000))
        setDoc(R("calls"), { ["c" + now + n]: { t: +n, kind: "chips", at: now, sim: true } }, { merge: true }).catch(fail);
      /* Some days are busier than others, at random but on a bell curve: most days near normal (about 1 in 3 more than
         15% off), a few big outliers (about 1 in 30 days a rush or a dead day). Fixed for the day (picked from the date), plus a small drift through the day. */
      const ds = +isoOf(d).replace(/-/g, ""), rr = k => { const x = Math.sin(ds * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
      const bell = Math.sqrt(-2 * Math.log(rr(1) || .5)) * Math.cos(2 * Math.PI * rr(2));   // normal curve, middle = 0
      const dayMood = Math.min(1.8, Math.max(.5, 1 + .15 * bell + (rr(3) < .033 ? (rr(4) < .5 ? -.4 : .5) : 0)));
      const drift = 1 + .12 * Math.sin(d.getHours() / 3 + rr(5) * 6.28);
      /* The casino profile: closed hours = nobody new comes in and the room empties; poker only on its days (a night past
         midnight still counts as the day before, until 6 AM). */
      const pH = profHours(simProf.hours || (CASINO === "edh" ? "11 AM to 3 AM" : "")), hf0 = d.getHours() + d.getMinutes() / 60;
      const profClosed = !!pH && !(pH.o < pH.c ? hf0 >= pH.o && hf0 < pH.c : hf0 >= pH.o || hf0 < pH.c);
      const pDays = profPokerDays(simProf.games || (CASINO === "parkwest" ? "Poker runs Friday through Sunday" : "")), gDow = (d.getDay() + (hf0 < 6 ? 6 : 0)) % 7, pokerOffDay = !!pDays && !pDays.has(gDow);
      /* How many table-game players on a normal busy hour. EDH is a small room; Cordova is staffed for 12 tables and has a lot
         of table-game players every night (12 full tables at most). Its poker fills on its own (4b below). */
      const BIG = CASINO === "parkwest", CROWD = BIG ? 38 : 4, staff = staffAt(d);
      const target = profClosed ? 0 : Math.max(2, Math.min(54, Math.round((staff ? staff.on * 3.1 : CROWD * DAY_W[d.getDay()] * HOUR_W[d.getHours()]) * dayMood * drift)));   // 3 of every 4 dealers are on a table, about 4 players each
      /* EDH poker: a smooth evening taper (no steps) that starts at a different time each day (about 5 to 8 PM) and fades
         toward a quarter of the daytime crowd; plus its own busy/slow day on a bell curve, so no two days look the same. */
      const hf = d.getHours() + d.getMinutes() / 60, hx = hf < 6 ? hf + 24 : hf, taperAt = 17 + rr(7) * 3;
      const pBell = Math.sqrt(-2 * Math.log(rr(8) || .5)) * Math.cos(2 * Math.PI * rr(9)), pokerDay = Math.min(1.5, Math.max(.6, 1 + .2 * pBell));
      /* Graveyard: poker dies down after midnight and the poker room closes completely from 3 AM until the daily tournament
         (registration opens at 11 AM). While the tournament runs, cash games build back up (busted players stay, others come in). */
      const pokerShut = profClosed || pokerOffDay || (CASINO === "edh" && hf >= 3 && hf < 11), tRunning = Object.values(T).some(t => t.tourney); pkShut = pokerShut;
      const pokerEve = pokerShut ? 0 : pokerDay * (hx < taperAt ? 1 : .25 + .75 * Math.exp(-(hx - taperAt) / 2)) * (hx >= 24 ? Math.max(0, (27 - hx) / 3) : 1) * (tRunning ? 1.6 : 1);   // slow room: about 2 to 10 players; fades to nothing by 3 AM
      /* Seated by hand (a dealer, the floor or the player, not the simulation): the simulation takes them over but leaves them
         in the seat for at least an hour (1 to 3 hours), then they get up and go home like everyone else. No cash in or out for them. */
      for (const [c, p] of Object.entries(state)) {
        if (!p || p.sim || p.status !== "seated" || !p.seat || DEALERS[c] || p.tourney) continue;
        heatSet(p.table, p.seat, true);   // sitting in the seat: sensor warm, clock running
        save(c, { ...p, sim: true, simHand: true, simSeatAt: now, simEnd: now + rnd(120, 240) * MIN, simNext: now + rnd(40, 90) * MIN, simSit: null, simBack: null, breakAt: null, since: p.breakAt || !p.since ? clockStart(open, p.table) : p.since,
          simBuy: null, simBank: null, simQuick: null, simQuickMin: null, simRebuys: null, simRebought: null, simPlayed: now });
        log(c, "Seated by hand: stays at least 2 hours, sitting (simulation)", { tb: p.table, sn: p.seat });
      }
      { const mx = cashSettings(cashSet).trayMax; for (const [who, d] of Object.entries(dealerCash(trayTx, trayAl))) if (d.amt > mx || d.amt % 500) trayPickup(who); }   // nobody's tray over the total; odd amounts left from before the $500 steps get cleared
      /* The third-party player keeps their seat the whole time a table's open. Anybody else in it (seated before it was theirs)
         moves to an open seat at that table, or heads out if it's full. */
      for (const [n, x] of Object.entries(tablelist)) { const cs = x && +x.corpSeat, t = T[n]; if (!cs || !t || t.tourney || !isOpen(n)) continue; const fs = freeSeats(n, t);
        for (const [c, p] of Object.entries(state)) if (p && p.sim && p.status === "seated" && !DEALERS[c] && +(p.table || 1) === +n && +p.seat === cs) { heatSet(n, cs, false); const s = fs.shift(); if (s) save(c, { ...p, seat: s }); else leave(c); }
        for (const [id, g] of Object.entries(guests)) if (g && !g.end && +g.t === +n && +g.s === cs) { heatSet(n, cs, false); const s = fs.shift(), v = s ? { s, chair: n * 100 + s } : { end: now }; guests[id] = { ...g, ...v }; setDoc(R("guests"), { [id]: v }, { merge: true }).catch(fail); } }
      /* Seat sensors match who's really in the seat: warm for anyone sitting there (player or guest, logged in by hand or not),
         cold when they're on break or the seat's empty. Only real changes are written. */
      { const want = {};
        for (const [c, p] of Object.entries(state)) if (p && p.status === "seated" && p.seat && !p.breakAt && !p.simSit && !DEALERS[c] && !p.tourney) want[(p.table || 1) + "_" + p.seat] = true;
        for (const g of Object.values(guests)) if (g && !g.end) want[g.t + "_" + g.s] = true;
        const upd = {};
        for (const k of Object.keys(want)) if (!(heatDoc[k] && heatDoc[k].warm) && !realHeat(k)) upd[k] = { warm: true, at: now, sim: true };
        for (const [k, v] of Object.entries(heatDoc)) if (v && v.warm && !want[k] && !realHeat(k)) upd[k] = { warm: false, at: now, sim: true };
        if (Object.keys(upd).length) { Object.assign(heatDoc, upd); setDoc(fsDoc(D, "playerTracker", "heat"), upd, { merge: true }).catch(fail); } }
      const simSeated = Object.entries(state).filter(([c, p]) => p && p.sim && p.status === "seated" && !DEALERS[c] && !p.tourney);
      tourneyTick(now, T);   // the day-shift tournament (below): takes over tables while it runs
      for (const k of Object.keys(T)) if (T[k].tourney) delete T[k];   // the cash game logic leaves tournament tables alone
      /* Guests (people who sit without logging in): about 1 in 4 of the people seated. Each stays 30 minutes to 2.5 hours.
         Now and then (4 in 10) the dealer enters a guest's buy-in, so the dealer's cash and the cage see it. */
      { const openG = Object.entries(guests).filter(([, g]) => g && !g.end);
        /* Guests seated by hand: the simulation takes them over like hand-seated players (1 to 3 more hours); ones left over from an old day go now. */
        for (const [id, g] of openG) if (!g.sim) { g.sim = true; g.simEnd = now - (g.start || 0) > 12 * 60 * MIN ? now : now + rnd(60, 180) * MIN;
          setDoc(R("guests"), { [id]: { sim: true, simEnd: g.simEnd } }, { merge: true }).catch(fail); }
        for (const [id, g] of openG) if (g.sim && now >= (g.simEnd || 0)) { guests[id] = { ...g, end: now }; setDoc(R("guests"), { [id]: guests[id] }, { merge: true }).catch(fail);
          log("guest", "Guest left table " + g.t + ", seat " + g.s + " after " + Math.round((now - g.start) / MIN) + " min", { tb: g.t, sn: g.s });
          if (g.simIn) { const r = Math.random(), a = Math.round(g.simIn * (r < .3 ? 0 : r < .65 ? rnd(.2, .9) : rnd(1.1, 2)) / 5) * 5;   // what they bought in for, they cash out at the cage: some bust, some lose a bit, about a third win
            if (a > 0) { setDoc(cashRef(), { tx: { [newId()]: { c: "guest_" + id, n: "Guest (table " + g.t + ", seat " + g.s + ")", k: "out", a, at: now, by: "cage", sim: true, tb: g.t, sn: g.s } } }, { merge: true }).catch(fail); log("guest", "Guest cashed out $" + a, { tb: g.t, sn: g.s }); } } }
        /* Guests at the table games: the dealer enters their wager too, once, a minute or two after they sit. */
        for (const [id, g] of openG) if (g.sim && !g.end && !g.wager && now < (g.simEnd || 0) && now - (g.start || now) >= (1.2 + (parseInt(id.slice(-4).replace(/\D/g, ""), 10) % 10) / 8) * MIN && T[g.t] && !T[g.t].poker && !T[g.t].tourney) { const dlr = dealerName(g.t); if (!dlr) continue;
          const w = String(wagerOf(g.simIn ? g.simIn * .05 : [5, 10, 10, 15, 25, 25, 50][Math.floor(Math.random() * 7)])); guests[id] = { ...g, wager: w }; setDoc(R("guests"), { [id]: { wager: w } }, { merge: true }).catch(fail);
          log("guest", "Wager $" + w + " (seat " + g.s + ")", { tb: g.t, sn: g.s, by: dlr }); }
        const live = openG.filter(([, g]) => !g.end && !(g.sim && now >= (g.simEnd || 0))).length;
        const seatedNow = Object.entries(state).filter(([c, p]) => p && p.status === "seated" && !DEALERS[c] && !p.tourney).length;
        if (live < Math.round(seatedNow / 3) && Math.random() < .5) {   // guests ÷ (guests + players) ≈ 25%
          const spots = []; const listWaiting = nm => { const g = Object.keys(games).find(k => games[k] && games[k].name === nm); return !!g && listOf(g).some(([, v]) => !v.call); };
          for (const [n, t] of Object.entries(T)) if (dealt(n) && !t.tourney && !(t.poker && listWaiting(t.gname))) freeSeats(n, t).forEach(s => spots.push([+n, s, t]));   // never take a poker seat the list is waiting for
          if (spots.length) { const [n, s] = spots[Math.floor(Math.random() * spots.length)]; guestIn(n, s); }
        }
      }

      /* 0. The room got slower. The target is the table-game crowd, so only table-game players count (poker fills and empties on
         its own; counting it here used to push everybody out within minutes). They drift off like real people: one every 5 to 10
         minutes, and only somebody who has already had an hour. Closed for the night: everyone goes, a couple at a time. */
      const tgSeated = simSeated.filter(([, p]) => { const t = T[p.table || 1]; return t && !t.poker; });
      if (profClosed) simSeated.filter(([, p]) => !p.simHand).slice(0, 2).forEach(([c]) => leave(c, "closing time"));
      else if (tgSeated.length > target + 2 && now >= slowNext) { slowNext = now + rnd(5, 10) * MIN;
        const L = tgSeated.filter(([c, p]) => !p.simHand && !personaOf(c).lifer && now - (p.simSeatAt || now) > 60 * MIN).sort((a, b) => (a[1].simEnd || 0) - (b[1].simEnd || 0)); if (L.length) leave(L[0][0], "slow night"); }
      /* 1. Seated sim players: walk around (break), come back, or go home. */
      /* Every hand is dealt and played out (pt-hand.js), the same hand the 3D table shows; how long one lasts goes by the game and the players. Once a minute the
         chips are settled here: who won what, from the cards and from how each player plays (pt-stories.js). Nobody gets up in the middle of one. */
      const settle = Math.floor(now / MIN) !== settledAt, turned = {}, played = {}, plays = c => playOf(c, personaEdits[c]);
      for (const n of Object.keys(T)) { const t = T[n], kind = !t.tourney && gameKind(t); if (!kind) continue; if (!settle) continue; let from = slotSeen[n]; const isD = c => !!DEALERS[c], ms = handLen({ ...t, n }, state, guests, isD), cur = Math.floor(now / ms);
        if (from == null) { const L = players(n).map(([, p]) => +p.simPlayed || 0); from = L.length ? Math.max(...L) : now; } from = Math.max(from, now - 10 * MIN); slotSeen[n] = Math.max(from, cur * ms); if (!dealt(n)) continue;
        for (let h = Math.floor(from / ms); h < cur; h++) { if ((h + 1) * ms <= from) continue; turned[n] = h; const lu = lineup({ ...t, n, key: CASINO }, state, guests, h, plays, isD, ms), H = lu && playHand(lu); if (!H) continue; if (!t.poker) capHand(H.nets); if (H.rake) dropAdd(n, H.rake, 0);
          for (const s of lu.seats) { const p = state[s.who]; if (!p || s.bank == null || !p.simBuy) continue; const win = H.nets[s.n] || 0; let bank = Math.max(0, Math.round((+p.simBank || 0) + win));
            if (t.poker) { save(s.who, { ...after(p, bank, win), simPlayed: now }); if (win >= 100 * lu.bb) log(s.who, "Won a $" + win.toLocaleString("en-US") + " pot (table " + n + ")", { tb: +n }); continue; }
            const bet = (H.items["b" + s.n + ".0"] || {}).amt || 5, D = feeFor(t.game, bet, h * ms), { fee, jp } = D, q = played[s.who] = played[s.who] || { won: 0, fee: 0, jp: 0 }; q.won += win; const A = afterDrop(+p.simBank || 0, win, D); bank = A.bank; if (A.paid) { q.fee += fee; q.jp += jp; }   // collection fee + jackpot drop: into the table's drop box
            state[s.who] = { ...after(p, bank, win), simBet: bet, simAvg: p.simAvg ? p.simAvg * .92 + bet * .08 : bet }; } } }
      settledAt = Math.floor(now / MIN);
      /* Poker is played hand by hand (one to two minutes a hand): players only get up, come back or leave between hands,
         so each poker table changes at most once every 3 minutes instead of people popping in and out all the time. */
      const handTurn = {}; for (const [n, t] of Object.entries(T)) if (t.poker && gameKind(t)) { if (turned[n] != null && (turned[n] + +n) % 2 === 0) handTurn[n] = true; } else if (t.poker) { const h = Math.floor((now + n * 37000) / (3 * MIN)); if (lastHand[n] !== h) { lastHand[n] = h; handTurn[n] = true; } }
      /* Poker pots: real money between the players. Each hand, two or three players get involved and put chips in; one wins
         the pot minus the rake (10%, at most $5). Better players win pots more often, but everyone has a luck streak for the
         session, and now and then a bad player runs hot and wins big. What the table loses = what the table wins + the rake. */
      for (const n of Object.keys(handTurn)) {
        if (!isOpen(n) || T[n].tourney || gameKind(T[n])) continue;   // dealt out above; this is for the games that aren't (stud, mixed games)
        const bb = bbOf(T[n].stakes || "1/3"), live = players(n).filter(([c, p]) => p.sim && p.simBuy && !p.breakAt && !p.simSit && (p.simBank || 0) > 0);
        if (live.length < 2) continue;
        live.forEach(([c, p]) => { if (p.simLuck == null) { const bad = (POKER_WR[personaOf(c).kind] ?? -6) < 0; p.simLuck = bad && Math.random() < .2 ? rnd(1.5, 2.5) : gauss() * .7; save(c, { ...p }); } });
        const hands = Math.max(1, Math.round(3 * handsAnHour("", live.length, 20, true) / 60)), delta = {};
        for (let h = 0; h < hands; h++) {
          const inHand = live.filter(([c]) => Math.random() < (has(c, /plays every hand/i) ? .7 : has(c, /folds everything/i) ? .15 : .35)).slice(0, 4);
          if (inHand.length < 2) continue;
          let pot = 0; const bank = ([c, p]) => (p.simBank || 0) + (delta[c] || 0);
          const put = inHand.map(e => { const x = Math.min(bank(e), Math.round(bb * (Math.random() < .12 ? rnd(25, 120) : rnd(2, 18)))); pot += x; return [e, x]; }).filter(([, x]) => x > 0);
          if (put.length < 2) continue;
          const w = put.map(([[c, p]]) => Math.exp((POKER_WR[personaOf(c).kind] ?? -6) / 9 + (p.simLuck || 0) * .8)), sum = w.reduce((a, b) => a + b, 0);
          let k = 0, roll = Math.random() * sum; while (k < w.length - 1 && (roll -= w[k]) > 0) k++;
          const rake = Math.min(5, Math.round(pot * .1)), win = put[k][0][0]; dropAdd(n, rake, 0);   // the rake goes in the drop box
          put.forEach(([[c], x]) => { delta[c] = (delta[c] || 0) - x; }); delta[win] = (delta[win] || 0) + pot - rake;
          if (pot - rake >= 100 * bb) log(win, "Won a $" + (pot - rake).toLocaleString("en-US") + " pot (table " + n + ")", { tb: +n });
        }
        for (const [c, d] of Object.entries(delta)) if (d) { const p = state[c]; save(c, { ...p, simBank: Math.max(0, (p.simBank || 0) + d) }); }
      }
      for (const [c] of simSeated) {
        const p = state[c]; if (!p || p.status !== "seated" || p.tourney) continue;   // (the tournament may have just moved them)
        if (p.simSit) {   // logged in, not sitting yet: they sit down, the sensor goes warm, the clock starts
          if (now >= p.simSit) { heatSet(p.table, p.seat, true); save(c, { ...p, simSit: null, breakAt: null, since: clockStart(open, p.table), simNext: now + breakGap(c) * MIN, simWgAt: now + rnd(1.2, 2.5) * MIN }); log(c, "Heat sensor: sat down at seat " + p.seat + " (table " + p.table + "), clock started", { tb: p.table, sn: p.seat }); }
          continue; }
        if (T[p.table] && T[p.table].poker && !handTurn[p.table]) continue;   // mid-hand: nobody moves
        if (T[p.table] && !T[p.table].poker && gameKind(T[p.table]) && !turned[p.table]) continue;   // the same at a table game
        if (p.breakAt) { if (now >= p.simBack) { const pk = !!(T[p.table] && T[p.table].poker), lim = pk ? 30 : 15;   // poker: away over 30 minutes and the seat gets picked up
          if (p.simBack - p.breakAt > lim * MIN && !pokerNew(c)) leave(c, pk ? "away over 30 min, seat picked up" : "away 15 min"); else { heatSet(p.table, p.seat, true); save(c, { ...p, breakAt: null, simBack: null, since: clockStart(open, p.table), simNext: now + breakGap(c) * MIN }); log(c, "Heat sensor: back at seat " + p.seat + " (table " + p.table + ")", { tb: p.table, sn: p.seat }); } } continue; }
        if (p.simHand) {   // seated by hand: stays 2 to 4 hours, sitting; one short walk (bathroom, about 5 min) partway through, never right away
          if (p.breakAt) { if (now >= (p.simBack || 0)) { heatSet(p.table, p.seat, true); save(c, { ...p, breakAt: null, simBack: null, since: clockStart(open, p.table) }); log(c, "Heat sensor: back at seat " + p.seat + " (table " + p.table + ")", { tb: p.table, sn: p.seat }); } continue; }
          if (now >= (p.simEnd || 0)) { leave(c); continue; }
          if (p.simNext && now >= p.simNext && now < p.simEnd - 15 * MIN) { heatSet(p.table, p.seat, false); save(c, { ...p, totalMs: liveMs(p), sessionMs: (p.sessionMs || 0) + (p.since ? now - p.since : 0), since: null, breakAt: now, simBack: now + rnd(4, 7) * MIN, simNext: null }); log(c, "Heat sensor: left seat " + p.seat + " (bathroom), seat held"); }
          continue; }
        if (now >= (p.simEnd || 0)) { if (T[p.table] && T[p.table].poker && !p.simMoved && headHome(c, new Date(now)) > now + 45 * MIN && switchAt(habits(c), d100()) && wanderOff(c, p)) continue;   // had enough poker: some try a table game on the way out
          leave(c, onList(c).length ? "back to waiting for poker" : planOf(c, personaEdits[c]).timeWhy); continue; }
        if (p.simMove && now >= p.simMove && !p.simQuick && T[p.table] && !T[p.table].poker) { if (wanderOff(c, p)) continue; save(c, { ...p, simMove: now + rnd(10, 25) * MIN }); continue; }   // no seat anywhere they'd like: look again in a bit
        if (p.simQuick && now >= p.simQuick) { leave(c, "left after a few minutes"); continue; }
        /* play the hands since last tick */
        const tb = TABLES()[p.table || 1];
        if (p.simBuy && tb && p.since) {
          const mins = (now - (p.simPlayed || now)) / MIN, P = personaOf(c);
          const kind = gameKind(tb), q = played[c]; if (kind ? tb.poker || q : mins >= .2) {   // a game that's dealt out (pt-hand.js): settled above, already in their chips
            p._fee = q ? q.fee : 0; p._jp = q ? q.jp : 0; let bank = (p.simBank || 0) + (kind ? 0 : playOut(c, p, tb, mins, players(p.table || 1).length));
            if (p._fee || p._jp) dropAdd(p.table || 1, p._fee, p._jp);
            if (!tb.poker) tppMove(p.table || 1, -(q ? q.won : bank - (p.simBank || 0)));   // the third-party bank wins what the player loses, pays what they win
            let extra = { simPlayed: now, ...(tb.poker ? {} : { simBet: p.simBet, ...(kind ? {} : { _hc: p._hc || 0 }) }) };
            /* Company (pt-stories.js socialOf). People who like people stay longer the fuller the table is, up to 2.5 hours more, and go sooner when they're
               by themselves; people who'd rather be alone are the other way around. simSoc: the good time they're having, shown as hearts in Pit Boss. */
            { const so = socialOf(c, personaEdits[c]), near = players(p.table || 1).length - 1, m = Math.min(5, (now - (p.simSocAt || now)) / MIN), k = so > 0 ? near >= 2 ? Math.min(near, 6) / 9 : near ? 0 : -.3 : so < 0 ? near >= 4 ? -.3 : near <= 1 ? .3 : 0 : near >= 3 ? .2 : 0;
              const was = p.simSocMin || 0, ext = Math.max(-45, Math.min(150, was + m * k)); extra = { ...extra, simSocAt: now, simSocMin: ext, simSoc: (p.simSoc || 0) + (so > 0 ? m * Math.min(near, 6) / 12 : so < 0 && near <= 1 ? m / 8 : 0), ...(p.simEnd && !p.tourney ? { simEnd: p.simEnd + (ext - was) * MIN } : {}) }; }
            const up = bank - p.simBuy - (p.simRebought || 0);
            const Pl = planOf(c, personaEdits[c]), inFor = p.simBuy + (p.simRebought || 0), sat = now - (p.simSeatAt || now) > 20 * MIN;
            if (bank < (kind ? minNeed(kind) : 1)) {
              if (((p.simRebuys || 0) > 0 && Math.random() < (personaOf(c).lifer ? .97 : .6) || pokerNew(c) || held(p)) && dealerName(p.table || 1)) { extra = { ...extra, simBank: p.simBuy, simRebuys: Math.max(0, (p.simRebuys || 0) - 1), simRebought: (p.simRebought || 0) + p.simBuy };
                if (Math.random() < .5) {   // half of them walk to the cage for it and come back; the seat's held
                  heatSet(p.table, p.seat, false); save(c, { ...p, ...extra, totalMs: liveMs(p), sessionMs: (p.sessionMs || 0) + (p.since ? now - p.since : 0), since: null, breakAt: now, simCage: now, simBack: now + rnd(2, 4) * MIN });
                  log(c, "Busted, walked to the cage and bought $" + p.simBuy + " more"); atCage(c, p.simBuy, { tb: p.table, sn: p.seat }); continue; }
                save(c, { ...p, ...extra }); log(c, "Busted, rebought $" + p.simBuy + " (chasing it)"); cash(c, "in", p.simBuy, { tb: p.table, sn: p.seat }); continue; }
              save(c, { ...p, simBank: bank }); leave(c, "busted"); continue;
            }
            if (has(c, /quits when up/i) && up >= 200 && !pokerNew(c)) { save(c, { ...p, simBank: bank }); leave(c, "up $" + up + ", quitting while ahead"); continue; }
            /* Their own plan (pt-stories.js): the number that sends them home happy, and how much they'll lose before they quit. Chasers don't have one. */
            if (sat && !pokerNew(c) && Pl.win && up >= Pl.win * .7 * inFor && Math.random() < .35) { save(c, { ...p, simBank: bank }); leave(c, "up $" + up.toLocaleString("en-US") + ", " + Pl.winWhy); continue; }
            if (sat && !pokerNew(c) && Pl.stop && up <= -Pl.stop * inFor && Math.random() < .35) { save(c, { ...p, simBank: bank }); leave(c, "down $" + (-up).toLocaleString("en-US") + ", " + Pl.stopWhy); continue; }
            /* How they feel about it (pt-mood.js feelOf): some shrug off a loss, some don't. The moment it changes they roll for what they do:
               happy, they stay a while longer, or take the money and go; sad, they try another game, or call it a night, or sit there and keep playing. */
            const feel = feelOf(careOf(c, P), up, inFor); if (sat && !p.tourney && feel !== (p.simFeel || 0)) { extra.simFeel = p.simFeel = feel; const d = d100(), stay = p.simQuick || P.lifer || pokerNew(c);
              if (feel > 0 && !stay && !p.simHand && d <= 50) { save(c, { ...p, ...extra, simBank: bank }); leave(c, "up $" + up.toLocaleString("en-US") + ", going home a winner"); continue; }
              if (feel > 0 && p.simEnd && !stay) { extra.simEnd = (extra.simEnd || p.simEnd) + Math.round(d * .5) * MIN; }
              if (feel < 0 && !stay && !p.simTilt) { extra.simTilt = p.simTilt = 1; const q = { ...p, ...extra, simBank: bank }; if (!tb.poker && (p.simMoved || 0) < 2 && d <= 30 + habits(c).wander * 100) { if (wanderOff(c, q, "was losing")) continue; } else if (d > 88) { save(c, q); leave(c, "had enough, not their night"); continue; } } }
            if (up > p.simBuy * 2 && Math.random() < .08) log(c, "Running hot: up $" + up);
            /* Table games: the dealer enters their average wager a minute or two after they sit (before Dealer Control has to ask), and
               again every half hour or so if it's changed. Nobody dealing: nobody enters it. A wager somebody typed in on Dealer
               Control is left alone (typed ones are saved as text). */
            const typed = typeof p.wager === "string" && p.wager && p.wager !== p.simWg, dlr = tb.poker ? "" : dealerName(p.table || 1);
            if (dlr && !typed && p.simAvg && now >= (p.simWgAt || 0)) { const w = String(wagerOf(p.simAvg)); extra = { ...extra, simWgAt: now + rnd(25, 45) * MIN };
              if (w !== p.wager) { extra.wager = extra.simWg = w; log(c, "Wager $" + w + " (seat " + p.seat + ")", { tb: p.table, sn: p.seat, by: dlr }); } }
            save(c, { ...p, ...extra, simBank: bank }); Object.assign(p, extra, { simBank: bank });
          }
        }
        if (now >= (p.simNext || 0)) {
          if (Math.random() < .5) {   // quick trips mostly (bathroom, drink, car, smoke, call); now and then a long one (over 10 min = red)
            const [why, m] = breakTrip(c); heatSet(p.table, p.seat, false); save(c, { ...p, totalMs: liveMs(p), sessionMs: (p.sessionMs || 0) + (p.since ? now - p.since : 0), since: null, breakAt: now, simBack: now + m * MIN }); log(c, "Heat sensor: left seat " + p.seat + " (" + why + "), seat held"); }
          else save(c, { ...p, simNext: now + breakGap(c) * MIN });
        }
      }

      /* Cage counts (Cage page, Counts tab): the cage has a bankroll, chips and a cash drawer. At each shift change
         (12 AM, 8 AM, 4 PM) the cashier counts: last count, plus the cash that came in at the cage this shift (buy-ins
         there, account deposits), minus the cash paid out (cash-outs, withdrawals); chips go the other way. The first
         count ever starts the bankroll: $250,000 in chips, $60,000 in the drawer. Broken down by chip color and bill. */
      tppTables(); cageCount(); dropFlush(); tppSave();

      /* Third man up (poker, full game): only two players can be away from the table at once; when a third gets up,
         the first one who left has their seat picked up. */
      for (const [n, t] of Object.entries(T)) {
        if (!t.poker || t.tourney || !isOpen(n) || freeSeats(n, t).length) continue;
        const away = Object.entries(state).filter(([c, p]) => p && p.status === "seated" && +p.table === +n && p.seat && p.breakAt && !DEALERS[c]).sort((a, b) => a[1].breakAt - b[1].breakAt);
        while (away.length > 2) { const [c] = away.shift(); leave(c, "third man up, seat picked up"); }
      }

      /* 2. Tables: table games open to fit the crowd (one always open) and stay open. */
      const tg = Object.entries(T).filter(([, t]) => !t.poker), openTg = tg.filter(([n]) => isOpen(n));
      const need = Math.max(1, Math.ceil(BIG ? target / 4.5 : target * .7 / 5));
      /* The floor opens for the players: a game two or more asked for, or the tables are about full (three seats in four), or the crowd calls for it.
         The most asked-for game goes first. One every couple of minutes, while there's a dealer for it. */
      const openTable = (n, why) => { open[n] = { ...(open[n] || {}), open: true, sim: true }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail); if (why) log("floor", "Opened table " + n + " (" + why + ")", { tb: +n }); };
      const shutTg = tg.filter(([n]) => !isOpen(n) && !handShut(n)), asks = ([, t]) => askers(gameOf(t.game)).length, most = [...shutTg].sort((x, y) => asks(y) - asks(x))[0];
      const spare = Number.isFinite(tableCap());   // the dealers on shift need a game to deal: open one for them, even if it's a dead spread for a while
      if (most && roomFor() && target > 0) { const k = asks(most), sts = openTg.reduce((x, [, t]) => x + t.seats.length, 0), free = openTg.reduce((x, [n, t]) => x + freeSeats(n, t).length, 0), full = sts && free / sts < .25;
        if (openTg.length < need && !k) openTable(most[0], "");
        else if ((k >= 2 || k && (full || openTg.length < need) || full || spare) && now >= openNext) { openNext = now + 2 * MIN; const g = gameOf(most[1].game); openTable(most[0], k ? k + (k > 1 ? " players" : " player") + " asking for " + g : full ? "the other tables are full" : "a dealer's free to deal it");
          for (const c of askers(g).slice(0, most[1].seats.length)) { const p = state[c]; if (p && p.status === "seated" && p.sim && !p.simHand && T[p.table] && !T[p.table].poker && gameOf(T[p.table].game) !== g) save(c, { ...p, simWant: g, simMove: now + rnd(1, 4) * MIN }); } delete asked[g]; } }
      /* Table games it opened stay open (players can walk in and play); only the floor closes them by hand. On its own schedule the
         floor also closes one when there aren't enough dealers here for it: the quietest one, players move to another table. */
      const over = openAll() > Math.max(tableCap(), tableCap(now + 20 * MIN)); if (!over) overAt = 0; else if (!overAt) overAt = now;   // really short, not just between shifts: for 5 minutes straight, and nobody due in
      if (over && now - overAt >= 5 * MIN && openTg.length > 1 && now >= closeNext) { closeNext = now + 2 * MIN;
        const n = (L => L.length ? L : openTg)(openTg.filter(([n]) => !held(open[n]))).map(([n]) => n).sort((a, b) => players(a).length - players(b).length)[0];
        for (const [c, p] of players(n)) { const O = openTg.filter(([m, t]) => m !== n && dealt(m) && freeSeats(m, t).length), same = O.filter(([, t]) => gameOf(t.game) === gameOf(T[n].game)), g = same.length ? "" : pickGame(habits(c), O.map(([, t]) => t.game)), o = same[0] || O.find(([, t]) => gameOf(t.game) === g), s = o && freeSeats(o[0], o[1])[0];   // their own pick: the same game if there is one, or the one they like next
          if (o) { heatSet(n, p.seat, false); save(c, { ...p, table: +o[0], seat: s }); log(c, "Table " + n + " closed, moved to table " + o[0] + " seat " + s, { tb: +o[0], sn: s }); } else leave(c, "table closed"); }
        for (const [id, g] of Object.entries(guests)) if (g && !g.end && +g.t === +n) { const o = openTg.find(([m, t]) => m !== n && gameOf(t.game) === gameOf(T[n].game) && dealt(m) && freeSeats(m, t).length) || openTg.find(([m, t]) => m !== n && dealt(m) && freeSeats(m, t).length), s = o && freeSeats(o[0], o[1])[0], v = s ? { t: +o[0], s, chair: +o[0] === 1 ? s : o[0] * 100 + s, wager: null } : { end: now }; heatSet(n, g.s, false); guests[id] = { ...g, ...v }; setDoc(R("guests"), { [id]: v }, { merge: true }).catch(fail); if (s) { heatSet(o[0], s, true); log("guest", (g.n || "Guest") + " moved to table " + o[0] + ", seat " + s + " (table " + n + " closed)", { tb: +o[0], sn: s }); } }
        open[n] = { ...open[n], open: false }; setDoc(R("tables"), { [n]: { open: false } }, { merge: true }).catch(fail); log("floor", "Closed table " + n + " (not enough dealers on shift)", { tb: +n }); }

      /* 3. Poker: open at 9 waiting, break under 4 (players back on the list, up front). Poker tables need a game picked. */
      const hr = d.getHours(), marathon = (+isoOf(d).replace(/-/g, "")) % 4 === 0;   // about one day in four a poker game runs all night
      const breakAt = POKER_BREAK;   // down to 4 players, the game breaks (day or night)
      for (const [n, t] of Object.entries(T).filter(([, t]) => t.poker)) {
        if (!t.variant) { const v = { variant: "No-Limit Hold'em", stakes: CASINO === "edh" ? "1/2" : "1/3" }; tablelist[n] = { ...(tablelist[n] || {}), ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); t.variant = v.variant; t.stakes = v.stakes; t.gname = v.stakes + " No-Limit Hold'em"; }
        /* Closed and empty: if another game's list has enough to start (and this one doesn't), switch the table to that game. */
        const walkIns = nm => { const g = Object.keys(games).find(k => games[k] && games[k].name === nm); return g ? listOf(g).filter(([, v]) => !v.call).length : 0; };   // looks only, never makes a list
        const ownGame = CASINO === "edh" && POKER_PICK.some(x => x[0] + " " + x[1] === t.gname);   // EDH: a 1/2 or 2/3 table keeps its game
        if (!isOpen(n) && !players(n).length && !ownGame && walkIns(t.gname) < POKER_OPEN) {
          const go = POKER_PICK.map(g => g[0] + " " + g[1]).find(nm => walkIns(nm) >= POKER_OPEN);
          if (go) { const g = POKER_PICK.find(x => x[0] + " " + x[1] === go), v = { variant: g[1], stakes: g[0] };
            tablelist[n] = { ...(tablelist[n] || {}), ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); t.variant = v.variant; t.stakes = v.stakes; t.gname = go; }
        }
        const gid = gidFor(t.gname), L = listOf(gid).filter(([, v]) => !v.call), pl = players(n);
        if (!isOpen(n) && !handShut(n) && roomFor() && L.length >= POKER_OPEN) { open[n] = { ...(open[n] || {}), open: true, sim: true }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail);
          /* Must move: a second table opening for a game that's already running becomes its must-move game, feeding the main game. */
          const main = Object.keys(T).filter(k => +k !== +n && T[k].poker && T[k].gname === t.gname && isOpen(k) && !T[k].mustMove)
            .sort((a, b) => !!(tablelist[b] || {}).mainGame - !!(tablelist[a] || {}).mainGame || ((open[a].openAt || open[a].simAt || 0) - (open[b].openAt || open[b].simAt || 0)))[0];   // the main game: marked, else the one running longest
          if (main) { const v = { mustMove: true, mmInto: String(main) }; tablelist[n] = { ...(tablelist[n] || {}), ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); t.mustMove = true; t.mmInto = +main; } }
        else if (isOpen(n) && open[n].sim && pl.length < breakAt && pl.every(([, p]) => p.sim) && now - (open[n].simAt || 0) > 45 * MIN)   /* a new game gets 45 minutes to fill before it can break */ {
          pl.forEach(([c], i) => { leave(c, "game broke"); addWait(c, gid, false, 1 + i); });
          open[n] = { ...open[n], open: false }; setDoc(R("tables"), { [n]: open[n] }, { merge: true }).catch(fail);
          if (t.mustMove) { const v = { mustMove: false, mmInto: "" }; tablelist[n] = { ...(tablelist[n] || {}), ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); t.mustMove = false; t.mmInto = 0; }   // must move broke
        }
        if (isOpen(n) && !open[n].simAt) { open[n].simAt = now; setDoc(R("tables"), { [n]: { simAt: now } }, { merge: true }).catch(fail); }
        if (!isOpen(n) && open[n] && open[n].simAt) { delete open[n].simAt; setDoc(R("tables"), { [n]: { simAt: deleteField() } }, { merge: true }).catch(fail); }
        /* Seat from the list: walk-ins (and callers who showed up), top of the list first. */
        /* Must move: when the main game drops below 8 players (7 left), the must-move player who's been there longest moves in (first in, first out). */
        const mmGuests = k => Object.entries(guests).filter(([, g]) => g && !g.end && +g.t === +k);   // guests (no account) ride the must move too
        const feeder = Object.keys(T).find(k => T[k].mustMove && +T[k].mmInto === +n && isOpen(k) && (players(k).length || mmGuests(k).length));
        if (isOpen(n) && feeder) for (const s of freeSeats(n, t)) {
          /* The main game never goes below 8: at 7 the must move sends one over, always.
             Once the list is gone, the games balance too: the main game also takes one whenever the must move has more players. */
          const listGone = !listOf(gid).some(([, v]) => !v.call), mainN = players(n).length;
          if (!(mainN < t.seats.length || (listGone && mainN < players(feeder).length + mmGuests(feeder).length))) break;   // the main game fills every seat from the must move
          /* First in, first out: players and guests together, by when they sat down at the must move. */
          const cands = [...players(feeder).filter(([, p]) => p.sim).map(([c, p]) => ({ c, p, at: p.simSeatAt || p.since || 0 })), ...mmGuests(feeder).map(([gid, g]) => ({ gid, g, at: g.start || 0 }))].sort((a, b) => a.at - b.at);
          const first = cands[0]; if (!first) break;
          if (first.gid) {   // a guest: their guest time moves with them to the main game (same record, new table and seat)
            const g = first.g; heatSet(feeder, g.s, false); guests[first.gid] = { ...g, t: +n, s, chair: +n === 1 ? s : n * 100 + s }; setDoc(R("guests"), { [first.gid]: guests[first.gid] }, { merge: true }).catch(fail); heatSet(n, s, true);
            log("guest", (g.n || "Guest") + " (guest) moved from must move (Table " + feeder + ") to the main game, Table " + n + " seat " + s, { tb: +n, sn: s });
            const gaid = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
            setDoc(R("mmalerts"), { [gaid]: { name: (g.n || "Guest") + " (guest)", from: +feeder, fromSeat: g.s, to: +n, toSeat: s, at: Date.now(), sim: true } }, { merge: true }).catch(fail);
            continue;
          }
          const { c, p } = first; heatSet(feeder, p.seat, false); save(c, { ...p, table: +n, seat: s, simPlayed: Date.now() }); heatSet(n, s, true);
          log(c, "Moved from must move (Table " + feeder + ") to the main game, Table " + n + " seat " + s, { tb: +n, sn: s });
          const aid = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);   // "Move a player" pop-up on the Waitlist board (floor clears it with the X)
          setDoc(R("mmalerts"), { [aid]: { name: ROSTER[c] || c, card: c, from: +feeder, fromSeat: p.seat, to: +n, toSeat: s, at: Date.now(), sim: true } }, { merge: true }).catch(fail);
        }
        if (isOpen(n) && t.mustMove && !isOpen(t.mmInto)) { const v = { mustMove: false, mmInto: "" }; tablelist[n] = { ...(tablelist[n] || {}), ...v }; setDoc(R("tablelist"), { [n]: v }, { merge: true }).catch(fail); t.mustMove = false; t.mmInto = 0; }   // main game broke: this one is the main game now
        /* Anyone on the list gets seated, top first: a player with a card sits as themselves; a name with no card
           (not a known customer yet) sits as a guest under that name. */
        /* No open seat while anyone's on the list. The floor pages them first (the Page light on the list), they walk
           over in 1 to 4 minutes and sit. Walk-ins are paged first; if only callers are left, the next caller is paged
           and shows up. Each open seat is held for one paged person. */
        if (dealt(n)) {
          const free = freeSeats(n, t), ok = v => v.card ? home(v.card) || atPit(v.card) : !!v.name;
          let k = 0;
          for (const [id, v] of listOf(gid).filter(([, v]) => v.page && ok(v))) {   // paged (by the floor or here): sit when they get there
            if (k >= free.length) break; const s = free[k++]; if (now < (v.simComeAt || (+v.page || now) + 2 * MIN)) continue;   // still walking over: seat held
            const at = v.card && atPit(v.card) ? state[v.card].table || 1 : 0; if (at && gameKind(T[at]) && !turned[at]) continue;   // playing a table game: they finish the hand first
            delWait([id]);
            if (Math.random() < .04) { log(v.card || "guest", (v.card ? "C" : v.name + " c") + "hanged their mind about the seat at table " + n, { tb: +n }); continue; }   // not often: the next one on the list gets called
            if (at) leave(v.card, "called for a poker seat");
            if (v.card) { sit(v.card, n, s, t); continue; }
            const gidN = "g" + now + "s" + n + "_" + s;
            guests[gidN] = { t: +n, s, chair: +n === 1 ? s : n * 100 + s, start: now, end: null, to: null, n: v.name, sim: true, simEnd: now + rnd(60, 180) * MIN };
            setDoc(R("guests"), { [gidN]: guests[gidN] }, { merge: true }).catch(fail);
            log("guest", v.name + " (guest, from the list) sat down at table " + n + ", seat " + s, { tb: +n, sn: s });
          }
          while (k < free.length) {   // page the next ones for the seats still open
            let nx = listOf(gid).find(([, v]) => !v.page && !v.call && ok(v)) || listOf(gid).find(([, v]) => !v.page && v.call && !v.simNoShow && ok(v));
            if (!nx) break; k++;
            const [id, v] = nx, upd = { page: now, simComeAt: now + rnd(1, 4) * MIN, ...(v.call ? { call: deleteField(), simArrive: deleteField() } : {}) };
            wait[id] = { ...v, page: now, simComeAt: upd.simComeAt }; delete wait[id].call; delete wait[id].simArrive;
            setDoc(R("waitlist"), { [id]: upd }, { merge: true }).catch(fail);
            log(v.card || "guest", "Paged for table " + n + (v.name ? " (" + v.name + ")" : ""), { tb: +n });
          }
        }
      }
      /* Callers: show up (Arrived: off the drop-off timer) or no-show (left to fall off after an hour). */
      for (const [id, v] of Object.entries(wait)) if (v && v.sim && v.call && !v.simNoShow && now >= v.simArrive) { const nv = { ...v }; delete nv.call; delete nv.simArrive; wait[id] = nv; setDoc(R("waitlist"), { [id]: { call: deleteField(), simArrive: deleteField() } }, { merge: true }).catch(fail); }

      /* Same player twice on the same list (left over from before): keep the earliest, drop the rest. */
      { const seen = {}, dup = []; Object.entries(wait).filter(([, v]) => v && v.sim && v.card).sort((a, b) => (a[1].at || 0) - (b[1].at || 0))
          .forEach(([id, v]) => { const k = v.card + "|" + v.game; if (seen[k]) dup.push(id); else seen[k] = 1; }); delWait(dup); }
      /* Walk-ins who've waited too long give up and go home. */
      delWait(Object.entries(wait).filter(([, v]) => v && v.sim && !v.call && v.simGiveUp && now >= v.simGiveUp).map(([id]) => id));
      /* Keep the lists honest (test casino): names left over from another day (8+ hours on the list) go, and anyone
         already sitting in a game comes off the other lists, so the list never looks like people are being skipped. */
      delWait(Object.entries(wait).filter(([, v]) => v && !v.page && (now - (v.at || now) > 8 * 60 * MIN || (v.card && state[v.card] && state[v.card].status === "seated" && !atPit(v.card) && !v.call))).map(([id]) => id));
      /* Waiting and restless: into an open seat at a table game they like, until they're called. */
      for (const [id, v] of Object.entries(wait)) { if (!v || !v.sim || !v.card || v.call || v.page || !v.simRoam || now < v.simRoam || !home(v.card) || !typeOf(v.card).games.some(g => g !== "Poker")) continue;
        const O = Object.entries(T).filter(([n, t]) => !t.poker && !t.tourney && dealt(n) && freeSeats(n, t).length), g = O.length && pickGame(habits(v.card), O.map(([, t]) => t.game)), L = O.filter(([, t]) => gameOf(t.game) === g); if (!L.length) continue;
        const [n, t] = L[Math.floor(Math.random() * L.length)], fs = freeSeats(n, t); wait[id] = { ...v, simRoam: 0 }; setDoc(R("waitlist"), { [id]: { simRoam: 0 } }, { merge: true }).catch(fail);
        log(v.card, "Playing " + g + " while they wait for poker", { tb: +n }); sit(v.card, n, fs[Math.floor(Math.random() * fs.length)], t, .5); }
      /* 4. New arrivals until the room hits the target (a few per tick when it's way under). */
      const inRoom = Object.values(state).filter(p => p && p.sim && p.status === "seated" && p.seat && T[p.table || 1] && !T[p.table || 1].poker && !T[p.table || 1].tourney).length;   // the table-game crowd, both casinos
      let arrivals = inRoom < target ? Math.min(BIG ? 5 : 2, Math.ceil((target - inRoom) / 3)) : (target && inRoom < target + 2 && Math.random() < .008 ? 1 : 0);   // a stray walk-in about every half hour
      const inT = tourneyCards(), gone = c => now - ((state[c] || {}).simLeft || 0) < 6 * 60 * MIN,   // went home: not back in a few minutes
        pool = Object.keys(ROSTER).filter(c => home(c) && !gone(c) && !onList(c).length && !inT.has(c) && casinoToday(c, d) === CASINO);   // players go to different casinos on different days
      const inWin = c => { const w = (TEST_STORY[c] || {}).when; if (!w) return true; const h = hr < w[0] && hr + 24 < w[1] ? hr + 24 : hr; return h >= w[0] && h < w[1]; };
      /* Graveyard at the big room: its own everyday people come in between 10 PM and 3 AM, slow night or not, until about eight of them are there. */
      const grave = c => personaOf(c).lifer === "grave"; let owls = 0;
      if (BIG && target > 0 && (hr >= 22 || hr < 3) && Object.entries(state).filter(([c, p]) => p && p.status === "seated" && p.sim && grave(c)).length < 8 && Math.random() < .02) { owls = 1; arrivals = Math.max(arrivals, 1); }
      while (arrivals-- > 0 && pool.length) {
        const wts = pool.map(c => { const Ty = typeOf(c); return Ty.perWk * (Ty.days && !Ty.days.includes(d.getDay()) ? .2 : 1) * awakeFree(c, d) * (Ty.night && (hr >= 23 || hr < 6) ? 4 : 1) * onShift(c, hr) * (owls && !grave(c) ? .001 : 1); }); owls = 0;   // their job decides when they're free (pt-people.js JOBS)   // night owls show up overnight   // they come in at their usual time
        let r = Math.random() * wts.reduce((a, b) => a + b, 0), i = 0; while ((r -= wts[i]) > 0 && i < pool.length - 1) i++;
        const c = pool.splice(i, 1)[0], Ty = typeOf(c), wantsPoker = !(BIG && (pokerShut || Math.random() < .8)) && Ty.games.includes("Poker") && Math.random() < (Ty.poker * POKER_MIX || (Ty.games.length === 1 ? 1 : .35)) * (hr >= 2 && hr < 9 && !Ty.night ? .1 : 1) * (CASINO === "edh" ? pokerEve : 1);   // poker players don't come in overnight; EDH poker tapers off in the evening
        if (wantsPoker) {
          const want = pickPoker(), pk = Object.entries(T).find(([, t]) => t.poker && t.gname === want.gname);   // a table running the game they want (if any)
          if (!pk) { addWait(c, gidFor(want.gname), Math.random() < .25); continue; }   // not running: on its list (starts an interest list)
          const [n, t] = pk, gid = gidFor(t.gname), fs = dealt(n) ? freeSeats(n, t) : [];
          if (Math.random() < .25) addWait(c, gid, true);            // calls ahead (most just walk in)
          else if (fs.length && !listOf(gid).length) sit(c, n, fs[0], t);
          else addWait(c, gid, false);                              // walk-in, game full or not running: on the list
          continue;
        }
        const opts = Object.entries(T).filter(([n, t]) => !t.poker && dealt(n) && freeSeats(n, t).length);
        const hb = habits(c), wish = personaOf(c).lifer ? "" : pickGame(hb, houseGames()), no = wish && !opts.some(([, t]) => gameOf(t.game) === wish); if (no) { askFor(c, wish); log(c, "Asked for " + wish + " (no seat open)"); }
        const g = no || !wish ? pickGame(hb, opts.map(([, t]) => t.game)) : wish, go = opts.filter(([, t]) => !g || gameOf(t.game) === g), pick = personaOf(c).lifer ? [...go].sort((a, b) => spot(c, a[0]) - spot(c, b[0]))[0] 
          : (so => so && Math.random() < .8 ? [...go].sort((a, b) => so * (players(b[0]).length - players(a[0]).length))[0] : go[Math.floor(Math.random() * go.length)])(socialOf(c, personaEdits[c]));   // people who like company take the fuller table; the others look for an empty one   // their favorite most of the time; a big roll for another game and they play that
        if (pick) { if (g && hb.top && g !== hb.top) log(c, "In the mood for " + g + " (usually " + hb.top + ")"); const fs = freeSeats(pick[0], pick[1]); sit(c, pick[0], mySeat(c, pick[0], fs), pick[1]); bringFriends(c, pick[0], pick[1]); }
      }

      /* 4b. Busy hours: poker games stay full with a list. Extra poker players come in for each poker game until it has
         every seat filled and about 3 on the list; a game that isn't running gets people on its list so it opens. */
      const busy = !pokerShut && ((staff ? staff.on / staff.top >= .6 : HOUR_W[hr] * DAY_W[d.getDay()] >= .95) || marathon && (hr >= 22 || hr < 4) || tRunning);   // the tournament fills the cash games too
      if (pokerShut) for (const [n, t] of Object.entries(T)) if (t.poker && !t.tourney) {   // poker room closed for the night: everyone goes home, lists clear
        players(n).forEach(([c, p]) => { if (p.sim) leave(c, "poker room closed for the night"); });
        delWait(listOf(gidFor(t.gname)).filter(([, v]) => v.sim).map(([id]) => id));
      }
      if (busy) for (const [n, t] of Object.entries(T).filter(([, t]) => t.poker && !t.tourney)) {
        const gid = gidFor(t.gname), L = listOf(gid), fs = isOpen(n) ? freeSeats(n, t) : [];
        if (isOpen(n) && !fs.length && L.length >= 3) continue;
        if (!isOpen(n) && L.length >= POKER_OPEN) continue;
        if (fs.length && L.length) continue;   // a seat is open and somebody's already being called for it: nobody extra signs up
        const pk = pool.filter(c => typeOf(c).games.includes("Poker")); if (!pk.length) continue;
        const wts = pk.map(c => typeOf(c).perWk * (typeOf(c).poker || .35) * awakeFree(c, d) * onShift(c, hr));
        let r2 = Math.random() * wts.reduce((a, b) => a + b, 0), j = 0; while ((r2 -= wts[j]) > 0 && j < pk.length - 1) j++;
        const c = pk[j]; pool.splice(pool.indexOf(c), 1);
        if (fs.length && !L.length && dealt(n)) sit(c, n, fs[0], t); else addWait(c, gid, Math.random() < .3);   // some call ahead; no dealer yet: on the list
      }

      /* 5. Dealers: one on each open table, on shift now if the schedule has anyone; sim dealers leave closed tables. */
      const shift = onShift(); for (const dn of [...shift]) if (!(rot.order || []).includes(dn) && leftShift(state[dn], shift.times[dn].st)) shift.delete(dn);   // EO'd or sent home today: not coming back
      /* Two dealers on one table (a mix-up on the floor): the one who got there last keeps it; the other goes on break. */
      { const byT = {}; for (const dn of Object.keys(DEALERS)) { const q = state[dn]; if (q && q.status === "seated") (byT[q.table || 1] = byT[q.table || 1] || []).push(dn); }
        for (const [n, ds] of Object.entries(byT)) if (ds.length > 1) ds.sort((a, b) => (state[b].since || 0) - (state[a].since || 0)).slice(1).forEach(dn => {
          const q = state[dn]; save(dn, { ...q, status: "break", seat: null, since: null, breakAt: now, totalMs: (q.totalMs || 0) + (q.since ? now - q.since : 0) }); log(dn, "On break (table " + n + " already had a dealer)"); }); }
      const dealerAt = n => Object.keys(DEALERS).find(dn => state[dn] && state[dn].status === "seated" && (state[dn].table || 1) === +n);
      for (const [n] of Object.entries(T)) {
        const dn = dealerAt(n);
        const ttT = tourLive(n);
        if (!isOpen(n) && ttT && dn) continue;   // a tournament table always keeps its dealer (never sent on a red break)
        if (!isOpen(n) && !ttT) { if (dn) { save(dn, { ...state[dn], status: "break", seat: null, since: null, breakAt: now, redBrk: true }); log(dn, "Red break (table " + n + " closed)"); trayPickup(DEALERS[dn], +n); } continue; }   // out of the rotation till the floor puts them back
        if (dn && (!state[dn].sim || !shift.size || shift.has(dn))) continue;
        const busy = new Set(Object.keys(DEALERS).filter(x => state[x] && state[x].status === "seated"));
        const rk = x => isBrush(state[x]) ? 0 : (state[x] || {}).status === "break" ? 1 : 2, pickD = [...shift].filter(x => !busy.has(x) && !isHost(state[x])).sort((a, b) => rk(a) - rk(b) || ((state[a] || {}).breakAt || 0) - ((state[b] || {}).breakAt || 0))[0] || (!shift.size ? Object.keys(DEALERS).find(x => !busy.has(x)) : null);
        if (!pickD) continue;
        if (dn) save(dn, { ...state[dn], status: "out", seat: null, since: null });
        save(pickD, { ...(state[pickD] || {}), status: "seated", seat: 0, table: +n, since: now, sim: true, breakAt: null, redBrk: null });
      }
      /* Dealers come and go like a real floor runs them (the rotation on Floor Control):
         - Coming in: when a dealer's shift starts on the Dealer Schedule, they're added to the rotation.
         - Going off: only the floor takes a dealer off. At the end of a shift the floor sends them home on time to keep
           off overtime; if it's busy (not enough dealers for the open tables) they're held up to 30 minutes.
         - EO (early out): everybody works at least six hours. After that, once in a while, when it's slow (extra dealers or a couple of
           dead spreads), somebody asks for it and the floor lets them go, whoever's been here longest first. */
      { const order = [...(rot.order || [])], today = isoOf(new Date()), times = shift.times || {}, ended = shift.ended || {};
        const openN = Object.keys(T).filter(n => isOpen(n)).length, need = openN + Math.max(1, Math.ceil(openN / 3));
        const offD = (dn, why) => { const p = state[dn] || {}; save(dn, { ...p, status: "out", seat: null, since: null, breakAt: null, offAt: now, offDay: today, ...(why === "EO" ? { eoDay: today } : {}) });
          const i = order.indexOf(dn); if (i >= 0) order.splice(i, 1); log(dn, why === "EO" ? "EO (early out: asked for it, it's slow, the floor let them go)" : "Off (shift over, sent home by the floor)"); };
        if (now - (rot.preAt || 0) > 90000) for (const dn of shift) if (!order.includes(dn) && !((state[dn] || {}).inDay && (state[dn].inAt || 0) >= times[dn].st - 3 * 60 * MIN)) {   // once a shift: if the floor takes them off the rotation by hand, they stay off. Not while the floor has the pre-shift screen up (rotation preAt): they place them
          order.push(dn); { const p = state[dn] || {}; save(dn, { ...p, inDay: today, inAt: now, ...(p.status === "seated" ? {} : { status: "break", seat: null, since: null, breakAt: now, brush: null, redBrk: null }) }); }   // in line right away: on break till the next push
           log(dn, "Came in (Dealer Schedule): on the rotation"); }
        /* The dice: everybody starting at the same time cuts for the EO, once, when they come in (a random place nobody else in the group has). */
        for (const dn of order) { const st = (times[dn] || {}).st, p = state[dn] || {}; if (!st || (p.eo && p.eo.st === st)) continue;
          const G = [...shift].filter(x => (times[x] || {}).st === st), used = new Set(G.map(x => (state[x] || {}).eo).filter(e => e && e.st === st).map(e => e.n)), free = G.map((x, i) => i + 1).filter(n => !used.has(n));
          if (free.length) { const n = free[Math.floor(Math.random() * free.length)]; save(dn, { ...p, eo: { n, st } }); log(dn, "Dice cut: " + n + " of " + G.length + " for the EO"); } }
        /* The floor puts dealers back in line after their table closes (or if they're on the list with no spot). */
        for (const dn of order) { const p = state[dn] || {}; if (!isHost(p) && shift.has(dn) && (p.status === "break" ? p.redBrk && now - (p.breakAt || 0) > 2 * MIN : p.status !== "seated")) { save(dn, { ...p, status: "break", seat: null, since: null, breakAt: p.breakAt || now, brush: null, redBrk: null }); log(dn, "Back in the rotation (break)"); } }
        /* Left on break from an old shift, not on the rotation and not on now: they went home. */
        if (shift.size) for (const dn of Object.keys(DEALERS)) { const p = state[dn]; if (p && p.status === "break" && !order.includes(dn) && !shift.has(dn) && !isHost(p) && p.handAdd !== today) save(dn, { ...p, status: "out", since: null, breakAt: null, brush: null, redBrk: null }); }
        for (const [dn, t] of Object.entries(ended)) if (order.includes(dn) && !shift.has(dn)) {
          const short = order.length - 1 < openN; if (short && now - t.en < 30 * MIN) continue;   // busy: held over, up to 30 minutes
          offD(dn, "off"); }
        /* Not on the schedule now at all (their shift ended hours ago, they're off today, or they were on the rotation from
           before the schedule was filled in): the floor sends them home. Dealers the floor added by hand today stay. */
        if (shift.size) for (const dn of [...order]) if (!shift.has(dn) && !ended[dn] && (state[dn] || {}).handAdd !== today && order.length - 1 >= openN) offD(dn, "off");
        const dead = Object.entries(T).filter(([n, t]) => !t.tourney && isOpen(n) && !players(n).length && !Object.values(guests).some(g => g && !g.end && +g.t === +n)).length;   // dead spreads: a dealer and nobody playing
        if ((order.length > need + 1 || dead >= 2) && order.length > 2 && now - (rot.lastEO || 0) > 45 * MIN && Math.random() < TICK / (45 * MIN) && !Object.keys(T).some(n => T[n].tourney)) {   // once in a while somebody asks; it's slow, so the floor lets them
          const pick = order.filter(dn => times[dn] && now - times[dn].st >= 6 * 60 * MIN && !(state[dn] && state[dn].status === "seated" && players(state[dn].table || 1).length)).sort((a, b) => times[a].st - times[b].st || (((state[a] || {}).eo || {}).n || 99) - (((state[b] || {}).eo || {}).n || 99) || Math.random() - .5)[0];   // six hours in at least; came in at the same time: the dice cut decides
          if (pick) { offD(pick, "EO"); rot.lastEO = now; setDoc(R("rotation"), { lastEO: now }, { merge: true }).catch(fail); } }
        /* The floor sets the rotation so dealers get a break every 3 tables: down the list it goes table, table, table,
           break (each push moves everyone one spot down). Only redone when some dealer would deal more than 3 tables
           in a row and there are break dealers to put in between. */
        { const sp = dn => { const q = state[dn] || {}; return q.status === "seated" && isOpen(q.table || 1) ? "T" : q.status === "break" && !q.redBrk ? (isBrush(q) ? "BR" : "B") : ""; };
          const live = order.filter(dn => sp(dn)), S = live.map(sp), R0 = live.filter(dn => isRest(sp(dn))), needB = Math.ceil((live.length - R0.length) / STRING_MAX);
          /* Brush: more dealers than tables and breaks need. Up to two of them stay on the floor and help instead of sitting on break. */
          const brs = R0.filter(dn => isBrush(state[dn])), want = Math.max(0, Math.min(2, R0.length - needB));
          if (brs.length < want) R0.filter(dn => !isBrush(state[dn])).sort((a, b) => (state[b].breakAt || 0) - (state[a].breakAt || 0)).slice(0, want - brs.length).forEach(dn => { const at = state[dn].breakAt || now; save(dn, { ...state[dn], breakAt: at, brush: at }); log(dn, "On brush (helping on the floor)"); });
          else brs.slice(want).forEach(dn => { save(dn, { ...state[dn], brush: null }); log(dn, "On break (off brush)"); });
          /* Whoever has dealt the most tables since their last break goes next to a break spot, so nobody really deals more than 3 in a row
             even when people come and go. Only redone when somebody would go over. */
          const step = rot.dir === "up" ? -1 : 1, away = i => { let k = 1; while (k <= S.length && !isRest(S[(((i + step * k) % S.length) + S.length) % S.length])) k++; return k; };   // pushes until their break
          if (Date.now() - (rot.hand || 0) > 30 * MIN && live.length > 2 && R0.length && (R0.length >= needB ? live.some((dn, i) => !isRest(S[i]) && (runs[dn] || 1) + away(i) - 1 > STRING_MAX)
              : longString(S) > Math.ceil((live.length - R0.length) / R0.length))) {   // too few on break for 3 tables each: spread out what there is
            const G = R0.map(dn => [dn]); live.filter(dn => !isRest(sp(dn))).sort((a, b) => (runs[b] || 1) - (runs[a] || 1)).forEach((dn, i) => G[i % G.length].unshift(dn));
            const out = G.flat(); if (step < 0) out.reverse(); const rest = order.filter(dn => !sp(dn)); order.length = 0; order.push(...out, ...rest);
          } }
        if (order.join() !== (rot.order || []).join()) { rot = { ...rot, order }; setDoc(R("rotation"), { order }, { merge: true }).catch(fail); } }

      /* Pushes: on the same clock as Floor Control (the casino's rotation time, pt-push.js) the floor pushes the rotation. Down the list everyone moves one spot: each dealer
         goes to the next table, the one off the last spot goes on break, and the one on break comes in. With the list set
         table, table, table, break, each dealer deals 3 tables and then gets a break. Tournament tables too. */
      { const line = () => (rot.order || []).filter(dn => sp(dn) != null);
        const sp = dn => { const q = state[dn] || {}; return q.status === "seated" && (isOpen(q.table || 1) || (T[q.table || 1] || {}).tourney || /tournament/i.test(((tablelist[q.table || 1]) || {}).variant || "")) ? +(q.table || 1) : q.status === "break" && !q.redBrk ? (isBrush(q) ? "BR" : "B") : null; };
        if (schedOn && !pushing && line().length >= 2) { pushing = true; claimPush(runTransaction, D, R("rotation"), pushLen(sched)).then(mine => { if (!mine) return;   // false: not time yet, or a page already pushed
          const live = line(), slots = live.map(sp), now = Date.now();
          live.forEach((dn, i) => { const to = slots[(i + (rot.dir === "up" ? slots.length - 1 : 1)) % slots.length], q = state[dn] || {};   // the floor's arrow: down = to the spot below, up = the spot above
            if (isRest(to)) { save(dn, { ...q, status: "break", seat: null, table: q.table, since: null, breakAt: now, brush: to === "BR" ? now : null, redBrk: null, totalMs: (q.totalMs || 0) + (q.since ? now - q.since : 0) }); log(dn, to === "BR" ? "Push: on brush" : "Push: on break"); }
            else { save(dn, { ...q, status: "seated", seat: 0, table: to, since: now, breakAt: null, redBrk: null, sim: true }); log(dn, "Push: to table " + to, { tb: to }); } });
        }).catch(fail).finally(() => { pushing = false; }); } }
      floorJob(now, T, shift.times || {});
      saveDowns(); if (Math.random() < .02) repeatWeeks();
      /* Rotation (Waitlist page Dealers box): the dealers on the tables in table order, then on-shift dealers on break.
         Only filled in while it's empty or the sim set it, so a rotation built by hand is left alone. */
      if (!(rot.order || []).length || (rot.sim && !schedOn)) {   // with a Dealer Schedule the line is kept above (3 tables, then a break)
        const onT = Object.keys(T).map(n => Object.keys(DEALERS).find(x => state[x] && state[x].status === "seated" && (state[x].table || 1) === +n)).filter(Boolean);
        const order = [...onT, ...[...shift].filter(x => !onT.includes(x)).slice(0, Math.max(1, Math.ceil(onT.length / 3)))];
        if (order.join() !== (rot.order || []).join()) { rot = { ...rot, order, sim: true }; setDoc(R("rotation"), { order, sim: true }, { merge: true }).catch(fail); }
      }
      dealHands(now, T);   // poker hands and their drop
      /* Keep the log under Firestore's size limit: keep the newest 4000 when it passes 6000. */
      if (Math.random() < .05) getDoc(R("log")).then(s => { const ev = (s.exists() && s.data().events) || []; if (ev.length > 6000) setDoc(R("log"), { events: ev.slice(-4000) }).catch(fail); }).catch(fail);
      /* The floor gets to the "Move a player" pop-ups: each one is cleared 2 to 8 minutes after it went up (not right away). */
      { const del = {}; for (const [id, a] of Object.entries(mmAl || {})) { if (!a || !a.sim) continue;
          const wait = (2 + (parseInt(id.slice(-4), 36) % 7)) * 60000; if (Date.now() - (a.at || 0) > wait) del[id] = deleteField(); }
        if (Object.keys(del).length) { Object.keys(del).forEach(id => delete mmAl[id]); setDoc(R("mmalerts"), del, { merge: true }).catch(fail); } }
      onStatus && onStatus({ driving: true, target, seated: Object.values(state).filter(p => p && p.sim && p.status === "seated" && p.seat).length, waiting: Object.values(wait).filter(v => v && v.sim).length });
    }

    on("poc", v => state = v); on("tables", v => open = v); on("floorSettings", v => fset = v || {}); on("tablelist", v => tablelist = v); on("waitgames", v => games = v);
    on("accounts", v => { accts = v; seedAccounts(); }); on("cageCounts", v => { ccounts = v; ccLoaded = true; }); on("chipsOut", v => { if (!tppDirty && !tppLoaded) { tpp = JSON.parse(JSON.stringify((v && v.tpp) || { bal: 0 })); Object.assign(tppLog, (v && v.log) || {}); } tppLoaded = true; }); on("drop", v => { for (const [d, x] of Object.entries(v || {})) { dropDoc[d] = dropDoc[d] || {}; for (const [sh, S] of Object.entries(x || {})) if (!((dropDirty[d] || {})[sh])) dropDoc[d][sh] = S; } }); on("waitlist", v => wait = v); on("dealerSched", v => { sched = v; schedOn = true; }); on("staffAdded", v => mergeStaff(v)); on("cash", v => { cashSet = v; DROP.fees = (v && v.fees) || {}; }); on("simlock", v => lock = v); watchAlerts({ db: D, doc, onSnapshot, nameOf: c => ROSTER[c] || c, cb: (l, d2) => { trayTx = d2.tx || {}; trayAl = d2.alerts || {}; } }); on("guests", v => guests = v); on("rotation", v => rot = v);
    on("mmalerts", v => mmAl = v); on("heat", v => heatDoc = v); on("tournaments", v => tours = v); on("tclock", v => clocks = v);
    on("simProfile", v => simProf = v || {}); on("simPersonas", v => personaEdits = v); on("gameProfiles", v => { profiles = v; DROP.profs = v || {}; }); on("pokergames", v => DROP.games = v || {}); on("pokerHands", v => hands = v);
    setTimeout(() => { tick(); timer = setInterval(tick, TICK); }, 4000);   // give the listeners a moment to load
    return { stop: () => clearInterval(timer), setOff: off => { lock.off = off; setDoc(R("simlock"), { off }, { merge: true }).catch(fail); } };
  })();
}
