/* The drop (collection) a table game charges on a hand. Entered once, in Game Profiles, as a chart by the bet (with day and
   night charts where the casino has them). Fees typed on the Cage page's Drop tab win over the chart for that game.
   Used by Dealer Control (the chart by the dealer), the game (pt-sim.js, what goes in the drop box) and Pit Boss. */
import { TABLE_GAMES } from "./pg-menu.js";
import { gameOf } from "./pt-mood.js";
const low = x => String(x || "").trim().toLowerCase(), PLAIN = { Blackjack: "tg_bj", Baccarat: "tg_bac", "Three Card Poker": "tg_3cp", "Ultimate Texas Hold'em": "tg_uth", "Pai Gow": "tg_pg" };
/* Which Game Profile a table goes by: the casino's own name for it ("Blackjack X 2 DK"), then the plain game it is. games: playerTracker/pokergames. */
export function dropId(game, profs = {}, games = {}) { const n = low(game), own = games.tcustom || {}, nm = games.rename || {};
  const L = [Object.keys(own).find(k => own[k] && low(own[k].name) === n), Object.keys(nm).find(k => low(nm[k]) === n), Object.keys(TABLE_GAMES).find(k => low(TABLE_GAMES[k]) === n), PLAIN[gameOf(game || "")]].filter(Boolean); return L.find(k => profs[k]) || L[0] || ""; }
/* The time at the casino (Pacific), in minutes since midnight. */
let wasM = 0, wasV = 0; const clock = at => { const k = Math.floor(at / 6e4); if (k !== wasM) { wasM = k; const [h, m] = new Date(at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Los_Angeles" }).split(":"); wasV = h * 60 + +m; } return wasV; };
/* The chart showing now: the one the floor picked, or (Auto) the one whose hours have the time now, else the one with no hours. */
export function chartNow(p = {}, at = Date.now()) { const S = p.actScheds && p.actScheds.length ? p.actScheds : [{ tiers: p.actTiers || [] }], m = clock(at), mins = t => { const [h, x] = String(t).split(":").map(Number); return h * 60 + (x || 0); };
  const on = c => c.start && c.end && (mins(c.start) <= mins(c.end) ? m >= mins(c.start) && m < mins(c.end) : m >= mins(c.start) || m < mins(c.end));
  return { S, sc: p.actShow != null && p.actShow !== "auto" && S[+p.actShow] ? S[+p.actShow] : S.find(on) || S.find(c => !c.start || !c.end) || S[0] }; }
const fit = (tiers, bet) => { const t = (tiers || []).filter(x => x && +x.fee > 0).sort((a, b) => (+a.upTo || 1e12) - (+b.upTo || 1e12)).find(x => !+x.upTo || bet <= +x.upTo); return t ? +t.fee : 0; };
export function dropFor(game, bet, { fees = {}, profs = {}, games = {} } = {}, at = Date.now()) {
  const f = fees[gameOf(game || "")]; if (f && ((f.tiers || []).some(x => x && +x.fee > 0) || +f.jp > 0)) return { fee: fit(f.tiers, bet), jp: +f.jp || 0 };
  const p = profs[dropId(game, profs, games)]; if (!p) return { fee: 0, jp: 0 }; return { fee: p.tgMode === "action" ? fit(chartNow(p, at).sc.tiers, bet) : +p.flatDrop || 0, jp: +p.jp || 0 }; }
/* What's in front of them after a hand: the win or loss, less the drop (when they have it to pay and still bet). */
export function afterDrop(bank, win, d) { const b = Math.max(0, Math.round(bank + win)), x = d.fee + d.jp; return x && b - x >= 5 ? { bank: b - x, paid: x } : { bank: b, paid: 0 }; }
