/* What a test player feels like doing. Everybody has a baseline that doesn't change: a favorite game, the other games they play, and how
   easily they get bored of one. Every visit rolls 1 to 100 on top of it. A big number does more of it, a small number does less:
     which game    how much they like it x a roll for each game with a seat, highest wins. The favorite usually wins, not always.
     how long      a small roll is a short sit, a big one is a long one. A game they don't usually play gets a shorter one.
     losing        down a good piece of what they brought, some of them go try another game (pt-sim.js wanderOff).
     another game  roll high enough and partway through they get up and try something else, with a new roll for how long.
   pt-sim.js asks. The baseline comes from their profile (Player personalities page: Favorite game, Changes games). */
import { dice } from "./pt-hand.js";
export const d100 = (rand = Math.random) => 1 + Math.floor(rand() * 100);
export const WANDER = { rarely: .08, sometimes: .28, often: .55 };
/* A casino's own name for a table ("Blackjack X 2 DK") is still the game people like ("Blackjack"). */
export const gameOf = g => /blackjack/i.test(g) ? "Blackjack" : /baccarat/i.test(g) ? "Baccarat" : /three card/i.test(g) ? "Three Card Poker" : /ultimate/i.test(g) ? "Ultimate Texas Hold'em" : /pai gow/i.test(g) ? "Pai Gow" : g || "";
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
/* P: their profile. love: 0 to 1 for each table game (0 = won't play it). poker: the same for poker. wander: how many visits in 100 they switch. */
export function habitsOf(c, P = {}) {
  const G = (P.games || []).slice(), fav = P.fav && (G.includes(P.fav) || P.fav === "Poker" && +P.poker > 0) ? P.fav : +P.poker >= .5 || !G.length ? "Poker" : G[Math.floor(dice("fav", c) * G.length)];
  const top = fav === "Poker" ? G[Math.floor(dice("fav", c) * G.length)] : fav, love = {}; for (const g of G) love[g] = g === top ? 1 : .25 + dice("like", c, g) * .3;
  const rest = G.filter(g => g !== top).sort((a, b) => love[b] - love[a]), next = fav === "Poker" ? top || "" : rest[0] || ""; if (rest[0]) love[rest[0]] = .7;   // next: their second favorite
  const only = P.style === "One game" || P.style === "Poker only", k = P.kind;
  const w = WANDER[P.wander] ?? cl(.14 + dice("wander", c) * .24 + (k === "Drinker" ? .16 : k === "Degenerate" ? .12 : k === "Comp hunter" ? .05 : k === "Professional" ? -.12 : k === "Semi-pro" ? -.06 : 0), .04, .6);
  return { fav, top, next, love, other: only ? 0 : .15, poker: +P.poker > 0 ? (fav === "Poker" ? 1 : .3 + .5 * Math.min(1, +P.poker)) : 0, wander: only ? Math.min(w, .04) : w };
}
export const wanderWord = w => w < .15 ? "rarely" : w < .4 ? "sometimes" : "often";
export const likes = (h, g) => g === "Poker" ? h.poker : h.love[gameOf(g)] ?? h.other;
/* Winning feels good and losing doesn't, but not the same for everybody. care: .2 (takes it in stride) to about 1.6 (every chip counts).
   feel: 1 happy, -1 sad, 0 in between, from how far up or down they are against what they're in for. */
export const careOf = (c, P = {}) => cl(.3 + dice("care", c) * 1.1 + (P.kind === "Degenerate" ? .3 : P.kind === "Drinker" ? .2 : P.kind === "Semi-pro" ? -.2 : P.kind === "Professional" ? -.5 : 0), .2, 1.7);
export const feelOf = (care, net, inFor) => inFor > 0 ? (x => x >= .35 ? 1 : x <= -.35 ? -1 : 0)(net / inFor * care) : 0;
/* What a game did for them last time: a win there and they like it more, a loss and they like it less. It fades as they keep playing. like: { game: -.35 to .35 }. */
export const learn = (like, g, net, inFor, care) => ({ ...(like || {}), [g]: Math.round(cl(((like || {})[g] || 0) * .8 + cl(net / (inFor || 1), -1, 1) * care * .15, -.35, .35) * 100) / 100 });
export const withLikes = (h, like) => { if (like) { h = { ...h, love: { ...h.love } }; for (const [g, x] of Object.entries(like)) if (h.love[g]) h.love[g] = cl(h.love[g] + x, .1, 1.3); } return h; };
/* Which one tonight: games = what there's a seat at. Nothing they'd play: "". */
export function pickGame(h, games, rand = Math.random) { let best = "", top = 0; for (const g of new Set(games.map(gameOf))) { const x = likes(h, g) * d100(rand); if (x > top) { top = x; best = g; } } return best; }
/* How long: times their usual visit. Averages about 1 on a game they play, .4 at the bottom to 1.7 at the top. */
export const stayTimes = (h, g, roll) => (.4 + 1.3 * roll / 100) * (likes(h, g) >= .3 ? 1 : .55);
/* Will they switch, and how far in? 0 = they stay put. */
export const switchAt = (h, roll, rand = Math.random) => roll > 100 - h.wander * 100 ? .3 + rand() * .5 : 0;
