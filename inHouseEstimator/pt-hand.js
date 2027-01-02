/* One hand of any game, played out card by card by the people at the table. Nothing is saved from here: the hand comes from the
   table, the minute and who's sitting, so every screen that looks at the table works out the very same hand, and the simulation
   (pt-sim.js) works it out too when it settles the chips. How long a hand lasts goes by the game and how many are playing (handLen).
   playHand({ game, seats: [{ n, bank, buy, bet, play }], seed, bb, hole, hand }) ->
     { len, items: { id: { k: "card", n } or { k: "chips", amt }, f: [{ t, d, p, up }] }, says: [{ t, who, text }], stacks: [{ t, n, add }], nets: { seat: dollars }, rake }
   p = a place: ["shoe"] ["muck"] ["tray"] ["pot"] ["box"] ["dealer", i, of, row] ["board", i] ["hand", "P"/"B", i] ["cards", seat, i, of, row] ["bet", seat, spot, next to] ["stack", seat]. */
/* Seconds from one hand to the next, for 1, 2, 3... players: dealing, thinking, paying, and everybody setting their next bets.
   Blackjack one on one is about 200 hands an hour, a full table about 50; baccarat 60 to 80, Three Card 60 to 90, Ultimate 40 to 55, Pai Gow 30 to 40, hold'em 30 full. */
const PACE = { bj: [17, 26, 34, 43, 51, 60, 69], bac: [45, 47, 49, 51, 53, 55, 57, 60], tcp: [40, 43, 47, 50, 53, 57, 60], uth: [65, 70, 75, 80, 85, 90, 95], pg: [85, 92, 99, 106, 113, 120], holdem: [60, 60, 68, 77, 85, 94, 102, 111, 120], omaha: [72, 72, 82, 92, 102, 113, 122, 133, 144] };
export const handMs = (kind, players) => { const L = PACE[kind] || [60]; return L[Math.max(1, Math.min(L.length, players)) - 1] * 1000; };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 0x45d9f3b); h = Math.imul(h ^ h >>> 13, 0x45d9f3b); return (h ^ h >>> 16) >>> 0; };
export const dice = (...k) => hash(k.join("|")) / 4294967296;
const deckOf = (seed, size = 52) => { const D = Array.from({ length: size }, (_, i) => i); for (let i = size - 1; i > 0; i--) { const j = Math.floor(dice(seed, "d", i) * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; } return D; };
const rk = n => n === 52 ? 14 : n % 13 === 0 ? 14 : n % 13 + 1, su = n => n / 13 | 0, r5 = x => Math.round(x / 5) * 5, usd = x => "$" + Math.round(x).toLocaleString("en-US");
const NM = { 14: "ace", 13: "king", 12: "queen", 11: "jack", 10: "ten", 9: "nine", 8: "eight", 7: "seven", 6: "six", 5: "five", 4: "four", 3: "three", 2: "two" }, PL = r => r === 6 ? "sixes" : NM[r] + "s";

/* ---- which game it is, and the least chips it takes to be dealt in ---- */
export function gameKind(t) {   // t = { game, variant, shape }
  const g = String((t.variant || "") + " " + (t.game || ""));
  if (/ultimate/i.test(g)) return "uth"; if (/three card/i.test(g)) return "tcp"; if (/pai\s*gow/i.test(g)) return /tile/i.test(g) ? "" : "pg"; if (/baccarat/i.test(g)) return "bac"; if (/black\s*jack/i.test(g)) return "bj";
  if (/hi.?.?lo|stud|draw|razz|badugi|horse|mix|o8/i.test(g)) return "";   // not dealt out here
  if (/omaha|plo/i.test(g)) return "omaha"; if (/hold'?em|poker/i.test(g)) return "holdem"; return "";
}
export const minNeed = kind => ({ uth: 15, tcp: 10 })[kind] || (kind === "holdem" || kind === "omaha" ? 1 : 5);
/* What somebody bets this hand at a table game: about a twentieth of what they bought in for, bent by who they are. */
/* Bets people really make: by $5 up to $100, by $25 up to $500, then by $100. */
export const betStep = (x, max = Infinity) => { const k = x < 100 ? 5 : x < 500 ? 25 : 100; let b = Math.max(5, Math.round(x / k) * k); if (b > max) b = Math.max(5, Math.floor(max / 5) * 5); return b; };
/* The jackpot side bet: some people bet it nearly every hand, most never do, the pros never. $5, or more from the big players. */
export function jackpotBet(s, seed) { const P = s.play || {}, d = dice("jackpot", s.who ?? s.n); if ((P.skill ?? .6) > .85 || d > .28 + (P.party ? .25 : 0) + (P.chase ? .12 : 0) - (P.careful ? .15 : 0) || dice(seed, s.n, "jp") > .92) return 0;
  const a = (s.buy || 0) >= 2000 ? 25 : (s.buy || 0) >= 1000 ? 10 : 5; return s.bank == null || s.bank >= Math.max(40, a * 8) ? a : 0; }
export function tableBet(s, seed) {
  if (s.bank == null) return betStep(s.bet || 10);
  const P = s.play || {}, buy = s.buy || s.bank, down = s.bank < buy * .85, up = s.bank > buy * 1.25; let b = buy * .05;
  if (P.chase && down) b *= 1.9; if (P.press && up) b *= 1.6; if (P.careful) b *= down ? .5 : .8; if (P.party) b *= .6 + dice(s.who ?? s.n, "party", Math.floor(s.bank / (buy * .15))) * 1.4;   // all over the place, but not every single hand
  /* How people really bet: more with every win in a row, a little more right after a loss to get it back, and less once they're down a lot and the money's running out. The pros bet the same either way. */
  const r = s.run || 0; if ((P.skill ?? .6) < .9) { if (r > 1) b *= 1 + Math.min(.6, .1 * r); else if (r < 0 && r > -4) b *= 1.1; if (!P.chase && s.bank < buy * .5) b *= .75; }
  return betStep(Math.min(b, s.bank * .3), Math.max(5, s.bank));
}

/* ---- hands ranked: a bigger number wins ---- */
const pack = (c, L) => L.reduce((a, r) => a * 15 + r, c), LEN = 759375;   // 15^5
export function rank5(C) {   // 5 cards (52 = the joker: an ace, or whatever finishes a straight or a flush)
  if (C.includes(52)) { let best = rank5plain(C.map(n => n === 52 ? 0 : n)); const o = C.filter(n => n !== 52); for (let n = 0; n < 52; n++) if (!o.includes(n)) { const v = rank5plain([...o, n]), c = v / LEN | 0; if ((c === 4 || c === 5 || c === 8) && v > best) best = v; } return best; }
  return rank5plain(C); }
function rank5plain(C) {
  const R = C.map(rk).sort((a, b) => b - a), cn = {}; R.forEach(r => cn[r] = (cn[r] || 0) + 1);
  const G = Object.entries(cn).map(([r, n]) => [n, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), L = G.flatMap(([n, r]) => Array(n).fill(r)), fl = C.every(n => su(n) === su(C[0]));
  let st = 0; if (G.length === 5) st = R[0] - R[4] === 4 ? R[0] : R[0] === 14 && R[1] === 5 ? 5 : 0;
  if (st) return pack(fl ? 8 : 4, [st, 0, 0, 0, 0]); if (G[0][0] === 4) return pack(7, L); if (G[0][0] === 3 && G[1][0] === 2) return pack(6, L); if (fl) return pack(5, L);
  return pack(G[0][0] === 3 ? 3 : G[0][0] === 2 ? (G[1][0] === 2 ? 2 : 1) : 0, L); }
const cat = v => v / LEN | 0, top = v => Math.floor(v % LEN / 50625);   // 15^4
const combos = (A, k) => { const out = [], go = (i, c) => { if (c.length === k) { out.push(c); return; } for (let j = i; j <= A.length - (k - c.length); j++) go(j + 1, [...c, A[j]]); }; go(0, []); return out; };
export const best = C => C.length === 5 ? rank5(C) : Math.max(...combos(C, 5).map(rank5));
const bestOmaha = (H, B) => { let m = 0; const b3 = combos(B, 3); for (const h of combos(H, 2)) for (const b of b3) m = Math.max(m, rank5plain([...h, ...b])); return m; };
export function rank3(C) { const R = C.map(rk).sort((a, b) => b - a), fl = C.every(n => su(n) === su(C[0])), st = R[0] - R[2] === 2 && R[0] !== R[1] && R[1] !== R[2] ? R[0] : R[0] === 14 && R[1] === 3 && R[2] === 2 ? 3 : 0;
  const p = (c, L) => L.reduce((a, r) => a * 15 + r, c); if (st && fl) return p(5, [st, 0, 0]); if (R[0] === R[2]) return p(4, R); if (st) return p(3, [st, 0, 0]); if (fl) return p(2, R); if (R[0] === R[1]) return p(1, [R[0], R[0], R[2]]); if (R[1] === R[2]) return p(1, [R[1], R[1], R[0]]); return p(0, R); }
const name5 = v => { const c = cat(v), t = top(v), b = Math.floor(v % 50625 / 225 % 15 | 0); return ["High card " + NM[t], "Pair of " + PL(t), "Two pair", "Three " + PL(t), "Straight", "Flush", "Full house", "Four " + PL(t), t === 14 ? "Royal flush" : "Straight flush"][c]; };
const NAME3 = ["high", "Pair", "Flush", "Straight", "Three of a kind", "Straight flush"];

/* ---- the clock: what moves, when ---- */
function reel() {
  let t = .4; const items = {}, says = [], stacks = [];
  const Z = { items, says, stacks, get t() { return t; }, set t(x) { t = x; }, wait: s => { t += s; },
    card(id, n, p, up, step = .3, from = ["shoe"]) { items[id] = { k: "card", n, f: [{ t, d: 0, p: from, up: false }, { t, d: .42, p, up: !!up }] }; t += step; },
    move(id, p, up, d = .4) { const f = items[id].f, l = f[f.length - 1]; f.push({ t: Math.max(t, l.t + l.d), d, p, up: up == null ? l.up : up }); },
    flip(id) { const f = items[id].f, l = f[f.length - 1]; Z.move(id, l.p, true, .35); },
    chips(id, amt, from, to, d = .5) { if (!(amt > 0)) return; items[id] = { k: "chips", amt, f: [{ t, d: 0, p: from }, { t, d, p: to }] }; },
    gone(id, p, d = .45) { const i = items[id]; if (!i || i.end) return; Z.move(id, p, null, d); const l = i.f[i.f.length - 1]; i.end = l.t + l.d; },
    say(who, text, d = 1.7) { says.push({ t, d, who, text }); }, stack(n, add, at = t) { if (add) stacks.push({ t: at, n, add }); } };
  return Z;
}
/* Fits the hand in its time (handMs): a slow one is sped up, a quick one is left with time for the next bets. */
let LIM = 56;
function finish(Z, nets, rake = 0) { const end = Z.t + .3, lim = LIM, k = end > lim ? lim / end : Math.min(2.5, lim / end);
  for (const i of Object.values(Z.items)) { i.f.forEach(q => { q.t *= k; q.d *= Math.min(1.1, k); }); if (i.end) i.end *= k; } Z.says.forEach(q => { q.t *= k; q.d *= Math.min(1.2, Math.max(.7, k)); }); Z.stacks.forEach(q => { q.t *= k; });
  return { len: end * k, items: Z.items, says: Z.says, stacks: Z.stacks, nets, rake }; }
/* Bets go out, and at the end the dealer takes the losers and pays the winners. */
function money(Z, seats) {
  const nets = {}, B = {}; seats.forEach(s => { nets[s.n] = 0; B[s.n] = []; if (s.jp) { Z.stack(s.n, -s.jp); Z.chips("j" + s.n, s.jp, ["stack", s.n], ["bet", s.n, 6, 0]); } });
  const M = { nets, B,
    /* The jackpot bets, paid by what they were dealt, win or lose against the dealer. odds: what it pays to 1 (0 = it loses). */
    jackpot(odds) { for (const s of seats) { if (!s.jp) continue; const x = odds(s), id = "j" + s.n; if (!x) { nets[s.n] -= s.jp; Z.gone(id, ["tray"]); continue; }
      const w = s.jp * x; nets[s.n] += w; Z.say(s.n, "Jackpot bet wins " + usd(w) + "!", 2.4); Z.chips(id + "w", w, ["tray"], ["bet", s.n, 6, 1]); Z.t += .55; Z.gone(id, ["stack", s.n]); Z.gone(id + "w", ["stack", s.n]); Z.stack(s.n, s.jp + w, Z.t + .45); Z.t += .3; } },
    bet(s, amt, spot = 0, d) { const id = "b" + s.n + "." + B[s.n].length; Z.stack(s.n, -amt); Z.chips(id, amt, ["stack", s.n], ["bet", s.n, spot, 0], d); const b = { id, amt, spot }; B[s.n].push(b); return b; },
    take(s, b) { if (b.done) return; b.done = 1; nets[s.n] -= b.amt; Z.gone(b.id, ["tray"]); },
    pay(s, b, amt) { if (b.done) return; b.done = 1; amt = Math.floor(amt); nets[s.n] += amt; Z.chips(b.id + "w", amt, ["tray"], ["bet", s.n, b.spot, 1]); Z.t += .55; Z.gone(b.id, ["stack", s.n]); Z.gone(b.id + "w", ["stack", s.n]); Z.stack(s.n, b.amt + amt, Z.t + .45); },
    push(s, b) { if (b.done) return; b.done = 1; Z.gone(b.id, ["stack", s.n]); Z.stack(s.n, b.amt, Z.t + .45); } };
  return M;
}
const muckAll = Z => { for (const id of Object.keys(Z.items)) if (Z.items[id].k === "card" && !Z.items[id].end) Z.gone(id, ["muck"], .5); Z.t += .6; };
const left = (s, nets, M) => (s.bank == null ? 1e9 : s.bank) - (M.B[s.n] || []).reduce((a, b) => a + (b.done ? 0 : b.amt), 0) + Math.min(0, nets[s.n]);

/* ---- Blackjack: six decks, dealer stands on every 17, blackjack pays 6 to 5 (suited pays 2 to 1), double any two cards, split once ---- */
const bjv = C => { let v = 0, a = 0; for (const n of C) { const r = rk(n); if (r === 14) { a++; v += 11; } else v += Math.min(10, r); } while (v > 21 && a) { v -= 10; a--; } return [v, a > 0]; };
export function bjMove(C, up, P, can, d) {   // basic strategy, less of it for people who don't know it. d = a roll of the dice for this decision
  const [v, soft] = bjv(C), u = up === 14 ? 11 : Math.min(10, up), a = Math.min(10, rk(C[0])) , ten = n => rk(n) >= 10 && rk(n) < 14, pair = C.length === 2 && (rk(C[0]) === rk(C[1]) || ten(C[0]) && ten(C[1])), r = rk(C[0]);   // any two tens or faces are a pair
  if (can.split && pair) { if (P.splitTens && a === 10 && r !== 14 && d < .6) return "split"; if (!P.noSplit && (r === 14 || r === 8 || (r === 9 && u !== 7 && u < 10) || (r === 7 && u < 8) || (r === 6 && u < 7) || (r < 4 && u < 8 && u > 3))) return "split"; }
  if (d > .72 + (P.skill ?? .6) * .28) { if (v >= 12 && v <= 16 && (u >= 7 || d > 1 - (1 - .72 - (P.skill ?? .6) * .28) * .4)) return u >= 7 ? "stand" : "hit"; }   // the mistakes everybody makes: mostly standing scared (about 8 in 10 of them at real tables), now and then hitting into a dealer's six
  if (can.dbl && !P.noSplit) { if (!soft && (v === 11 || (v === 10 && u < 10) || (v === 9 && u > 2 && u < 7))) return "double"; if (soft && v >= 13 && v <= 18 && u > 3 && u < 7 && (v > 16 || u > 4)) return "double"; }
  if (soft) return v >= 19 || (v === 18 && u < 9) ? "stand" : "hit"; return v >= 17 || (v >= 13 && u < 7) || (v === 12 && u > 3 && u < 7) ? "stand" : "hit"; }
function blackjack({ seats, seed }) {
  const Z = reel(), M = money(Z, seats), draw = (who, i) => Math.floor(dice(seed, "bj", who, i) * 52), H = {}, D = [draw("D", 0), draw("D", 1)];
  seats.forEach(s => { H[s.n] = [{ C: [draw(s.n, 0), draw(s.n, 1)], b: M.bet(s, tableBet(s, seed), 0), row: 0 }]; Z.t += .18; }); Z.t += .5;
  const put = (s, h, i, up = true) => Z.card("c" + s.n + "." + h.row + "." + i, h.C[i], ["cards", s.n, i, 2, h.sp ? (h.row ? 2 : 1) : 0], up);
  seats.forEach(s => put(s, H[s.n][0], 0)); Z.card("d0", D[0], ["dealer", 0, 2], true); seats.forEach(s => put(s, H[s.n][0], 1)); Z.card("d1", D[1], ["dealer", 1, 2], false); Z.t += .5;
  const S3 = Object.fromEntries(seats.map(s => [s.n, [...H[s.n][0].C, D[0]]])), up = rk(D[0]), dbj = bjv(D)[0] === 21, bj = h => !h.sp && h.C.length === 2 && bjv(h.C)[0] === 21;
  if (dbj) { if (up === 14 || up >= 10) Z.t += .5; Z.flip("d1"); Z.say("D", "Dealer blackjack"); Z.t += 1.2; }
  else for (const s of seats) { const P = s.play || {};
    if (bj(H[s.n][0])) { const h = H[s.n][0]; const st = su(h.C[0]) === su(h.C[1]); Z.say(s.n, st ? "Suited blackjack!" : "Blackjack!"); Z.t += .5; M.pay(s, h.b, h.b.amt * (st ? 2 : 1.2)); Z.t += .4; h.out = 1; h.C.forEach((_, i) => Z.gone("c" + s.n + ".0." + i, ["muck"])); continue; }
    let k = 2; for (let q = 0; q < H[s.n].length; q++) { const h = H[s.n][q];
      if (h.sp && h.C.length === 1) { h.C.push(draw(s.n, k++)); put(s, h, 1); Z.t += .3; if (rk(h.C[0]) === 14) continue; }   // split aces: one card each
      for (let g = 0; g < 9; g++) { const [v] = bjv(h.C); if (v >= 21) break; const room = left(s, M.nets, M) >= h.b.amt, m = bjMove(h.C, up, P, { split: !h.sp && room && h.C.length === 2, dbl: room && h.C.length === 2 }, dice(seed, s.n, "m", k, q)); Z.t += .45;
        if (m === "stand") { Z.say(s.n, "Stand on " + v); Z.t += .55; break; }
        if (m === "split") { Z.say(s.n, "Split " + (rk(h.C[0]) >= 10 && rk(h.C[0]) < 14 ? "tens" : PL(rk(h.C[0])))); const c2 = h.C.pop(), b2 = M.bet(s, h.b.amt, 1); h.sp = 1; H[s.n].push({ C: [c2], b: b2, row: 1, sp: 1 }); Z.items["c" + s.n + ".1.0"] = Z.items["c" + s.n + ".0.1"]; delete Z.items["c" + s.n + ".0.1"];
          Z.move("c" + s.n + ".0.0", ["cards", s.n, 0, 2, 1]); Z.move("c" + s.n + ".1.0", ["cards", s.n, 0, 2, 2]); Z.t += .8; h.C.push(draw(s.n, k++)); put(s, h, 1); if (rk(h.C[0]) === 14) break; continue; }
        if (m === "double") { Z.say(s.n, "Double"); const extra = h.b.amt; h.b2 = M.bet(s, extra, h.row ? 3 : 2); Z.t += .6; h.C.push(draw(s.n, k++)); put(s, h, h.C.length - 1); break; }
        Z.say(s.n, "Hit"); h.C.push(draw(s.n, k++)); Z.t += .1; put(s, h, h.C.length - 1); Z.t += .2; }
      const [v] = bjv(h.C); if (v > 21) { Z.t += .25; Z.say(s.n, "Bust, " + v); Z.t += .5; M.take(s, h.b); if (h.b2) M.take(s, h.b2); h.C.forEach((_, i) => Z.gone("c" + s.n + "." + h.row + "." + i, ["muck"])); h.out = 1; Z.t += .3; } } }
  const alive = seats.filter(s => H[s.n].some(h => !h.out)); let dv = bjv(D)[0];
  if (!dbj && alive.length) { Z.t += .3; Z.flip("d1"); Z.t += .6; let i = 2; while (bjv(D)[0] < 17) { D.push(draw("D", i)); Z.card("d" + i, D[i], ["dealer", i, 2], true, .75); i++; } dv = bjv(D)[0]; Z.say("D", dv > 21 ? "Dealer busts, " + dv : "Dealer has " + dv, 2.4); Z.t += .7; }
  for (const s of alive.slice().reverse()) for (const h of H[s.n]) { if (h.out) continue; const v = bjv(h.C)[0], pj = bj(h), bs = [h.b, h.b2].filter(Boolean);
    if (dbj ? pj : v === dv) { bs.forEach(b => M.push(s, b)); Z.say(s.n, "Push", 1.3); } else if (!dbj && (dv > 21 || v > dv)) bs.forEach(b => M.pay(s, b, b.amt)); else bs.forEach(b => M.take(s, b)); Z.t += .45; }
  M.jackpot(s => { const C = S3[s.n]; return C[0] % 13 === C[1] % 13 && C[1] % 13 === C[2] % 13 && su(C[0]) === su(C[1]) && su(C[1]) === su(C[2]) ? 100 : [0, 0, 5, 10, 20, 40][Math.floor(rank3(C) / 3375)]; });   // their first two cards with the dealer's up card, as a three-card hand
  Z.t += .3; muckAll(Z); return finish(Z, M.nets);
}

/* ---- Baccarat, no commission: a banker win with a three-card 7 is a push ---- */
const bv = C => C.reduce((a, n) => a + (rk(n) === 14 ? 1 : rk(n) >= 10 ? 0 : rk(n)), 0) % 10;
export function bacHand(seed) { const c = i => Math.floor(dice(seed, "bac", i) * 52), P = [c(0), c(2)], B = [c(1), c(3)]; let p = bv(P), b = bv(B), i = 4;
  if (p < 8 && b < 8) { let t = null; if (p < 6) { P.push(c(i++)); t = rk(P[2]) === 14 ? 1 : rk(P[2]) >= 10 ? 0 : rk(P[2]); } if (t == null ? b < 6 : b < 3 || (b === 3 && t !== 8) || (b === 4 && t > 1 && t < 8) || (b === 5 && t > 3 && t < 8) || (b === 6 && (t === 6 || t === 7))) B.push(c(i++)); p = bv(P); b = bv(B); }
  return { P, B, p, b, win: p > b ? "P" : b > p ? "B" : "T", push: b > p && b === 7 && B.length === 3 }; }
function baccarat({ seats, seed, hand, table }) {
  const Z = reel(), M = money(Z, seats), H = bacHand(seed), side = {}; let run = hand != null ? bacHand(table + "#" + (hand - 1)).win : "T";
  seats.forEach(s => { const P = s.play || {}, d = dice(seed, s.n, "side"); side[s.n] = run !== "T" && d < .5 ? (P.chase || P.careful ? (run === "P" ? "B" : "P") : run) : d < .78 ? "B" : "P"; M.bet(s, tableBet(s, seed), side[s.n] === "P" ? 0 : 4); Z.say(s.n, side[s.n] === "P" ? "Player" : "Banker", 1.5); Z.t += .4; }); Z.t += 1;
  Z.say("D", "No more bets"); Z.t += 1.2;
  const deal = (w, i) => { Z.card(w + i, H[w][i], ["hand", w, i], false, .8); }; deal("P", 0); deal("B", 0); deal("P", 1); deal("B", 1); Z.t += .8;
  const two = w => bv(H[w].slice(0, 2)); Z.flip("P0"); Z.t += .6; Z.flip("P1"); Z.t += .5; Z.say("D", "Player has " + two("P")); Z.t += 1.5; Z.flip("B0"); Z.t += .6; Z.flip("B1"); Z.t += .5; Z.say("D", "Banker has " + two("B")); Z.t += 1.5;
  for (const [w, nm] of [["P", "Player"], ["B", "Banker"]]) if (H[w].length === 3) { Z.say("D", nm + " draws"); Z.t += .8; deal(w, 2); Z.t += .4; Z.flip(w + "2"); Z.t += 1.2; }
  Z.say("D", H.win === "T" ? "Tie, " + H.p + " to " + H.b : H.push ? "Banker wins with a three-card 7: push" : H.win === "P" ? "Player wins, " + H.p + " to " + H.b : "Banker wins, " + H.b + " to " + H.p, 3.4); Z.t += 1.6;
  for (const s of seats.slice().reverse()) { const b = M.B[s.n][0]; if (H.win === "T" || (H.push && side[s.n] === "B")) M.push(s, b); else if (side[s.n] === H.win) M.pay(s, b, b.amt); else M.take(s, b); Z.t += .45; }
  Z.t += .6; muckAll(Z); return finish(Z, M.nets);
}

/* ---- Three Card Poker: ante, then play (another ante) or fold. Dealer needs a queen or better. ---- */
function threeCard({ seats, seed }) {
  const Z = reel(), M = money(Z, seats), K = deckOf(seed), H = {}, live = [], ord = [...seats]; const slot = n => (n - 1) % 16 * 3;
  const used = new Set(), D = [51, 50, 49].map(i => K[i]); seats.forEach((s, i) => { H[s.n] = [0, 1, 2].map(j => K[(slot(s.n) + j)]); H[s.n].forEach(c => used.add(c)); M.bet(s, Math.min(tableBet(s, seed), s.bank == null ? 1e9 : betStep(s.bank / 2, Math.max(5, s.bank / 2))), 0); Z.t += .2; }); Z.t += .5;
  for (let j = 0; j < 3; j++) { seats.forEach(s => Z.card("c" + s.n + "." + j, H[s.n][j], ["cards", s.n, j, 3, 0], false, .22)); Z.card("d" + j, D[j], ["dealer", j, 3], false, .22); } Z.t += .8;
  for (const s of seats) { const P = s.play || {}, v = rank3(H[s.n]), good = v >= rank3([11, 5 + 13, 3 + 26]) , a = M.B[s.n][0], d = dice(seed, s.n, "play"), go = left(s, M.nets, M) >= a.amt && (good ? d > (1 - (P.skill ?? .6)) * .05 : d < (P.loose ?? .4) * .55); Z.t += .8;   // queen-six-four or better plays
    if (go) { Z.say(s.n, "Play " + usd(a.amt)); M.bet(s, a.amt, 4); live.push(s); Z.t += .8; } else { Z.say(s.n, "Fold"); H[s.n].forEach((_, j) => Z.gone("c" + s.n + "." + j, ["muck"])); M.take(s, a); Z.t += .7; } }
  if (live.length) { const dv = rank3(D), q = dv >= rank3([11, 1 + 13, 2 + 26]) ; for (let j = 0; j < 3; j++) { Z.flip("d" + j); Z.t += .3; } Z.t += .3; const c = Math.floor(dv / 3375), hi = Math.floor(dv % 3375 / 225); Z.say("D", !q ? "Dealer doesn't qualify" : c ? "Dealer: " + NAME3[c].toLowerCase() : "Dealer: " + NM[hi] + " high", 2.8); Z.t += 1.4;
    for (const s of live.reverse()) { const v = rank3(H[s.n]), [a, p] = M.B[s.n], vc = Math.floor(v / 3375); H[s.n].forEach((_, j) => Z.flip("c" + s.n + "." + j)); Z.t += .8; Z.say(s.n, vc ? NAME3[vc] : NM[Math.floor(v % 3375 / 225)].replace(/^./, x => x.toUpperCase()) + " high", 1.8); Z.t += .5;
      const bonus = vc === 5 ? 5 : vc === 4 ? 4 : vc === 3 ? 1 : 0;   // the ante bonus pays no matter what the dealer has
      if (!q) { M.push(s, p); M.pay(s, a, a.amt * (1 + bonus)); } else if (v > dv) { M.pay(s, a, a.amt * (1 + bonus)); M.pay(s, p, p.amt); } else if (v === dv) { M.push(s, p); bonus ? M.pay(s, a, a.amt * bonus) : M.push(s, a); }
      else { M.take(s, p); if (bonus) { M.pay(s, a, a.amt * (bonus - 1) || 0); } else M.take(s, a); }
      Z.t += .4; } }
  M.jackpot(s => [0, 1, 3, 6, 30, 40][Math.floor(rank3(H[s.n]) / 3375)]);
  Z.t += .4; muckAll(Z); return finish(Z, M.nets);
}

/* ---- Ultimate Texas Hold'em: ante and blind, raise 4 times before the flop, twice on the flop, once at the river, or fold ---- */
export function uthPre([a, b]) { let h = rk(a), l = rk(b); if (l > h) [h, l] = [l, h]; const s = su(a) === su(b); if (h === l) return h > 2; return h === 14 || (h === 13 && (s || l > 4)) || (h === 12 && (s ? l > 5 : l > 7)) || (h === 11 && (s ? l > 7 : l > 9)); }
const flushDraw = (H, B) => { for (let s = 0; s < 4; s++) { const h = H.filter(n => su(n) === s), b = B.filter(n => su(n) === s); if (h.length && h.length + b.length === 4 && Math.max(...h.map(rk)) >= 10) return true; } return false; };
const hidden = (H, B, v) => { const bd = B.length >= 5 ? best(B) : 0, br = B.map(rk); return cat(v) > (bd ? cat(bd) : new Set(br).size < br.length ? 1 : 0) || (cat(v) >= 1 && H.some(h => br.includes(rk(h)))) || (cat(v) >= 1 && rk(H[0]) === rk(H[1])); };
function ultimate({ seats, seed }) {
  const Z = reel(), M = money(Z, seats), K = deckOf(seed), H = {}, D = [K[51], K[50]], B = [45, 46, 47, 48, 49].map(i => K[i]), played = {}, out = {};
  seats.forEach(s => { H[s.n] = [K[(s.n - 1) % 22 * 2], K[(s.n - 1) % 22 * 2 + 1]]; const t = tableBet(s, seed), a = betStep(Math.min(t * .6, s.bank == null ? 1e9 : s.bank / 4), Math.max(5, s.bank == null ? 1e9 : s.bank / 3)); M.bet(s, a, 0); M.bet(s, a, 5); Z.t += .25; }); Z.t += .4;
  for (let i = 0; i < 5; i++) Z.card("b" + i + "x", B[i], ["board", i], false, .22);
  for (let j = 0; j < 2; j++) { seats.forEach(s => Z.card("c" + s.n + "." + j, H[s.n][j], ["cards", s.n, j, 2, 0], false, .24)); Z.card("d" + j, D[j], ["dealer", j, 2, 1], false, .24); } Z.t += .6;
  const raise = (s, x) => { const a = M.B[s.n][0].amt, have = left(s, M.nets, M), k = have >= a * x ? x : x > 1 ? Math.floor(have / a) : 0, amt = a * k; if (k < 1) return false; Z.say(s.n, "Raise " + usd(amt)); M.bet(s, amt, 4); played[s.n] = 1; Z.t += .75; return true; };
  const round = (want, x) => { for (const s of seats) { if (played[s.n]) continue; const P = s.play || {}, d = dice(seed, s.n, "r" + x), w = want(H[s.n]), k = (1 - (P.skill ?? .6)) * .35; Z.t += .45; if (!((w ? d > k * (P.careful ? 1.4 : .6) : d < k * (P.loose ?? .4)) && raise(s, x))) { Z.say(s.n, "Check", 1.1); Z.t += .3; } } };
  round(uthPre, 4); Z.t += .3; for (let i = 0; i < 3; i++) { Z.flip("b" + i + "x"); Z.t += .28; } Z.t += .6;
  round(h => { const v = best([...h, ...B.slice(0, 3)]), F = B.slice(0, 3); return cat(v) >= 2 && hidden(h, F, v) || (cat(v) === 1 && hidden(h, F, v)) || flushDraw(h, F); }, 2); Z.t += .3; Z.flip("b3x"); Z.t += .3; Z.flip("b4x"); Z.t += .8;
  for (const s of seats) { if (played[s.n]) continue; const h = H[s.n], v = best([...h, ...B]), P = s.play || {}, d = dice(seed, s.n, "river"), bd = best(B), ok = hidden(h, B, v) || (v > bd && Math.max(...h.map(rk)) >= 12); Z.t += .5;
    if ((ok ? d > (1 - (P.skill ?? .6)) * .05 : d < (P.loose ?? .4) * .4) && raise(s, 1)) continue; Z.say(s.n, "Fold"); out[s.n] = 1; h.forEach((_, j) => Z.gone("c" + s.n + "." + j, ["muck"])); M.B[s.n].forEach(b => M.take(s, b)); Z.t += .6; }
  const live = seats.filter(s => !out[s.n]); if (live.length) { const dv = best([...D, ...B]), q = cat(dv) >= 1; Z.flip("d0"); Z.t += .35; Z.flip("d1"); Z.t += .6; Z.say("D", q ? "Dealer: " + name5(dv).toLowerCase() : "Dealer doesn't open", 2.8); Z.t += 1.4;
    for (const s of live.reverse()) { const v = best([...H[s.n], ...B]), [a, b, p] = M.B[s.n], c = cat(v); H[s.n].forEach((_, j) => Z.flip("c" + s.n + "." + j)); Z.t += .7; Z.say(s.n, name5(v), 1.9); Z.t += .5;
      if (v > dv) { q ? M.pay(s, a, a.amt) : M.push(s, a); M.pay(s, p, p.amt); const x = c === 8 ? (top(v) === 14 ? 500 : 50) : c === 7 ? 10 : c === 6 ? 3 : c === 5 ? 1.5 : c === 4 ? 1 : 0; x ? M.pay(s, b, b.amt * x) : M.push(s, b); }
      else if (v === dv) [a, b, p].forEach(x => M.push(s, x)); else { q ? M.take(s, a) : M.push(s, a); M.take(s, b); M.take(s, p); } Z.t += .4; } }
  M.jackpot(s => { const v = best([...H[s.n], ...B]), c = cat(v); return c === 8 ? (top(v) === 14 ? 50 : 40) : [0, 0, 0, 3, 4, 7, 8, 30][c]; });
  Z.t += .3; muckAll(Z); return finish(Z, M.nets);
}

/* ---- Pai Gow Poker: seven cards (with the joker) set into five and two. Win both to win, win one to push; the bank wins ties. ---- */
const rank2 = C => { const R = C.map(rk).sort((a, b) => b - a); return (R[0] === R[1] ? 1000 : 0) + R[0] * 15 + R[1]; };
export function setPg(C) { let bst = null; for (const L of combos(C, 2)) { const five = C.filter(n => !L.includes(n)), h = rank5(five), l = rank2(L), lc = l >= 1000 ? pack(1, [top2(l), 0, 0, 0, 0]) : pack(0, [top2(l), 0, 0, 0, 0]); if (h < lc) continue; const q = cat(h) * 9 + top(h) * .35 + (l >= 1000 ? 26 + top2(l) * .6 : top2(l) * 1.45); if (!bst || q > bst.q) bst = { q, lo: L, hi: five, h, l }; } return bst; }
const top2 = l => Math.floor(l % 1000 / 15);
function paiGow({ seats, seed }) {
  const Z = reel(), K = deckOf(seed, 53), sl = [...seats].slice(0, 6), M = money(Z, sl), S = {}, order = [...sl]; sl.forEach((s, i) => { M.bet(s, tableBet(s, seed), 0); Z.t += .2; }); Z.t += .4;
  const HC = Object.fromEntries(sl.map((s, i) => [s.n, K.slice(7 + i * 7, 14 + i * 7)])), D = K.slice(0, 7);
  for (let j = 0; j < 7; j++) { sl.forEach(s => Z.card("c" + s.n + "." + j, HC[s.n][j], ["cards", s.n, j, 7, 0], false, .11)); Z.card("d" + j, D[j], ["dealer", j, 7], false, .11); } Z.t += 1.2;
  sl.forEach(s => { S[s.n] = setPg(HC[s.n]); let a = 0, b = 0; HC[s.n].forEach((c, j) => { const lo = S[s.n].lo.includes(c); Z.move("c" + s.n + "." + j, ["cards", s.n, lo ? a++ : b++, lo ? 2 : 5, lo ? 3 : 4]); }); Z.say(s.n, "Set", 1.1); Z.t += .7; }); Z.t += .8;
  const d = setPg(D), dn = name5(d.h); D.forEach((_, j) => Z.flip("d" + j)); Z.t += 1.1; { let a = 0, b = 0; D.forEach((c, j) => { const lo = d.lo.includes(c); Z.move("d" + j, ["dealer", lo ? a++ : b++, lo ? 2 : 5, lo ? 3 : 2]); }); } Z.t += .8; Z.say("D", "Dealer: " + dn.toLowerCase() + ", " + (d.l >= 1000 ? "pair of " + PL(top2(d.l)) : NM[top2(d.l)] + " high") + " up front", 3.6); Z.t += 1.8;
  for (const s of sl.slice().reverse()) { const p = S[s.n], w = (p.h > d.h ? 1 : 0) + (p.l > d.l ? 1 : 0), b = M.B[s.n][0]; HC[s.n].forEach((_, j) => Z.flip("c" + s.n + "." + j)); Z.t += 1; Z.say(s.n, w === 2 ? "Wins both" : w ? "Push" : "Loses both", 1.8); Z.t += .5; w === 2 ? M.pay(s, b, b.amt) : w ? M.push(s, b) : M.take(s, b); Z.t += .5; }
  M.jackpot(s => { const v = Math.max(...combos(HC[s.n], 5).map(rank5)), c = cat(v); return c === 8 ? (top(v) === 14 ? 150 : 50) : [0, 0, 0, 3, 2, 4, 5, 25][c]; });
  Z.t += .5; muckAll(Z); return finish(Z, M.nets);
}

/* ---- Poker: no-limit hold'em (two cards) and Omaha (four, use two). Button, blinds, four rounds of betting, side pots, the rake (10%, $5 at most, none without a flop). ---- */
const preScore = H => { if (H.length === 4) return Math.max(...combos(H, 2).map(preScore)) * .72 + H.reduce((a, n) => a + rk(n), 0) / 56 * .22; let h = rk(H[0]), l = rk(H[1]); if (l > h) [h, l] = [l, h]; const s = su(H[0]) === su(H[1]); if (h === l) return .42 + h * .041; return Math.max(0, h * .026 + l * .018 + (s ? .07 : 0) + (h - l === 1 ? .05 : h - l === 2 ? .025 : h - l > 4 ? -.06 : 0) - .03); };
const madeScore = (H, B) => { const v = H.length === 4 ? bestOmaha(H, B) : best([...H, ...B]), c = cat(v), br = B.map(rk), mx = Math.max(...br), mine = H.length === 4 ? c > 0 : hidden(H, B, v); let q;
  if (c === 0) q = .1 + (Math.max(...H.map(rk)) - 8) * .012; else if (!mine) q = .16; else if (c === 1) { const t = top(v); q = t > mx ? .68 : t === mx ? .6 : .36; } else q = [0, 0, .76, .85, .9, .94, .98, 1, 1][c];
  if (B.length < 5) { let dr = 0; for (let s = 0; s < 4; s++) if (H.filter(n => su(n) === s).length >= (H.length === 4 ? 2 : 1) && [...H, ...B].filter(n => su(n) === s).length === 4) dr = .3; const U = [...new Set([...H, ...B].map(rk))]; for (let r = 2; r < 12; r++) if ([0, 1, 2, 3].every(i => U.includes(r + i))) dr = Math.max(dr, .26); q = Math.max(q, dr + .08); } return [q, v]; };
function poker({ seats, seed, bb, hand, hole = 2, chips = true }) {
  const Z = reel(), n = seats.length, K = deckOf(seed), nets = {}, btn = (hand || 0) % n, sb = Math.max(1, Math.floor(bb / 2)), at = i => seats[(btn + 1 + i) % n], P = seats.map((_, i) => at(i)), H = {}, stack = {}, inn = {}, fold = {}, bn = {}; let pot = 0, raked = 0;
  P.forEach((s, i) => { nets[s.n] = 0; inn[s.n] = 0; stack[s.n] = s.bank == null ? bb * 100 : Math.floor(s.bank); H[s.n] = Array.from({ length: hole }, (_, j) => K[i + j * n]); }); const B = [0, 1, 2, 3, 4].map(i => K[n * hole + i]);
  Z.items.btn = { k: "button", f: [{ t: 0, d: 0, p: ["button", seats[btn].n] }] };
  let round = {}, k = 0; const put = (s, amt) => { amt = Math.min(amt, stack[s.n]); if (!(amt > 0)) return 0; stack[s.n] -= amt; inn[s.n] += amt; round[s.n] = (round[s.n] || 0) + amt; pot += amt; if (chips) { Z.stack(s.n, -amt); Z.chips("r" + k++ + "." + s.n, amt, ["stack", s.n], ["bet", s.n, 0, 0], .4); } return amt; };
  const act = () => P.filter(s => !fold[s.n]), sweep = () => { if (!chips) return; let any = false; for (const [id, i] of Object.entries(Z.items)) if (id[0] === "r" && !i.end) { Z.gone(id, ["pot"], .5); any = true; } if (any) { Z.t += .5; Z.items["pot" + k++] = { k: "chips", amt: pot, pot: 1, f: [{ t: Z.t, d: 0, p: ["pot"] }] }; const L = Object.entries(Z.items).filter(([, i]) => i.pot && !i.end); L.slice(0, -1).forEach(([, i]) => { i.end = Z.t; }); Z.t += .1; } round = {}; };
  const [s1, s2] = n === 2 ? [P[1], P[0]] : [P[0], P[1]]; put(s1, sb); put(s2, bb); Z.t += .5; for (let j = 0; j < hole; j++) for (const s of P) Z.card("c" + s.n + "." + j, H[s.n][j], ["cards", s.n, j, hole, 0], false, .17); Z.t += .5;
  const drop = s => { fold[s.n] = 1; Z.say(s.n, "Fold", 1); for (let j = 0; j < hole; j++) Z.gone("c" + s.n + "." + j, ["muck"], .4); };
  let lead = null; const bet = (street, first) => { let hi = street ? 0 : bb, rs = 0, todo = new Set(act().filter(s => stack[s.n] > 0).map(s => s.n)), i = first, inc = bb, guard = 0;
    while (todo.size && guard++ < 60) { const s = P[i % n]; i++; if (!todo.has(s.n)) continue; if (act().length < 2) break; todo.delete(s.n); const G = s.play || {}, loose = G.loose ?? .42, ag = G.aggr ?? .4, need = hi - (round[s.n] || 0), d = dice(seed, s.n, street, guard), others = act().length - 1; if (!need && act().filter(x => stack[x.n] > 0).length < 2) continue; let q;
      if (!street) q = preScore(H[s.n]); else { q = madeScore(H[s.n], B.slice(0, street + 2))[0]; q -= Math.max(0, others - 2) * .03; } q += (d - .5) * .16 * (1.25 - (G.skill ?? .6)); Z.t += .28;
      const odds = need / (pot + need), callAt = street ? .2 + odds * 1.05 - loose * .22 : (.66 - loose * .42) + Math.min(.3, need / bb * .016) - (s === s2 && !rs ? .3 : 0), raiseAt = street ? .72 - ag * .2 + rs * .14 : .84 - ag * .16 + rs * .13, bluff = street && !need && others < 3 && dice(seed, s.n, "bl", street) < ag * .14;
      if (rs < 3 && stack[s.n] > need && (q > raiseAt || bluff)) { let to = street ? hi ? hi * 2.6 : Math.max(bb, pot * (.4 + ag * .35)) : hi * (rs ? 2.7 : 2.5 + (G.party ? 1.5 : 0)); to = Math.max(hi + inc, Math.round(to)); if (hole === 4) to = Math.min(to, hi + pot + need); if (bb >= 5 || street || to >= 15) to = Math.max(Math.ceil((hi + inc) / 5) * 5, r5(to)); const all = (round[s.n] || 0) + stack[s.n]; if (to > all * .7) to = all; const was = hi; put(s, to - (round[s.n] || 0)); inc = Math.max(inc, round[s.n] - hi); hi = Math.max(hi, round[s.n]); rs++; lead = s;
        Z.say(s.n, stack[s.n] ? (was || !street ? "Raise" : "Bet") + (chips ? " " + (was || !street ? "to " : "") + usd(round[s.n]) : "") : "All in" + (chips ? ", " + usd(round[s.n]) : "")); Z.t += .75; act().forEach(x => { if (x !== s && stack[x.n] > 0) todo.add(x.n); }); }
      else if (!need) { Z.say(s.n, "Check", .9); Z.t += .22; } else if (q > callAt) { const c = put(s, need); Z.say(s.n, stack[s.n] ? "Call" + (chips ? " " + usd(c) : "") : "Call, all in", 1.2); Z.t += .5; } else { drop(s); Z.t += .3; } }
    /* A bet nobody could call all of comes back. */
    const L = act().map(s => [round[s.n] || 0, s]).sort((a, b) => b[0] - a[0]), hiOut = Math.max(0, ...P.filter(s => fold[s.n]).map(s => round[s.n] || 0)); if (L.length && L[0][0] > Math.max(L[1] ? L[1][0] : 0, hiOut)) { const x = L[0][0] - Math.max(L[1] ? L[1][0] : 0, hiOut), s = L[0][1]; stack[s.n] += x; inn[s.n] -= x; pot -= x; if (chips) { Z.chips("back" + k++, x, ["bet", s.n, 0, 0], ["stack", s.n], .4); const id = "back" + (k - 1); Z.items[id].end = Z.t + .4; Z.stack(s.n, x, Z.t + .4); const ids = Object.keys(Z.items).filter(q => q[0] === "r" && q.endsWith("." + s.n) && !Z.items[q].end); const last = ids[ids.length - 1]; if (last) { const o = Z.items[last]; if (o.amt - x > 0) { Z.items[last + "k"] = { k: "chips", amt: o.amt - x, f: [{ t: Z.t, d: 0, p: ["bet", s.n, 0, 0] }] }; } o.end = Z.t; } } } sweep(); };
  bet(0, n === 2 ? 1 : 2); let flop = false;
  for (let st = 1; st < 4 && act().length > 1; st++) { flop = true; Z.t += .3; for (const i of st === 1 ? [0, 1, 2] : [st + 1]) Z.card("b" + i + "x", B[i], ["board", i], true, .24); Z.t += .5; if (act().filter(s => stack[s.n] > 0).length > 1) { lead = null; bet(st, 0); } else Z.t += .8; }
  const L = act(); if (chips && flop) { raked = Math.min(5, Math.floor(pot * .1)); if (raked) { Z.chips("rake", raked, ["pot"], ["box"], .5); Z.items.rake.end = Z.t + .55; Z.t += .5; } }
  const V = {}, won = {}; if (L.length > 1) { let o = lead && !fold[lead.n] ? P.indexOf(lead) : 0, bestV = -1; for (let i = 0; i < n; i++) { const s = P[(o + i) % n]; if (fold[s.n]) continue; V[s.n] = hole === 4 ? bestOmaha(H[s.n], B) : best([...H[s.n], ...B]); if (V[s.n] >= bestV || !stack[s.n]) { bestV = Math.max(bestV, V[s.n]); for (let j = 0; j < hole; j++) Z.flip("c" + s.n + "." + j); Z.say(s.n, name5(V[s.n]), 2.6); Z.t += 1; } else { Z.say(s.n, "Mucks", 1.2); for (let j = 0; j < hole; j++) Z.gone("c" + s.n + "." + j, ["muck"]); Z.t += .5; } } } else V[L[0].n] = 1;
  /* The pot, and side pots when somebody was all in for less. */
  const C = { ...inn }; let owe = raked; while (Object.values(C).some(x => x > 0)) { const hs = L.filter(s => C[s.n] > 0); if (!hs.length) break; const lv = Math.min(...hs.map(s => C[s.n])); let p = 0; for (const s of P) { const x = Math.min(C[s.n], lv); C[s.n] -= x; p += x; } const cut = Math.min(owe, p); p -= cut; owe -= cut; const mx = Math.max(...hs.map(s => V[s.n])), W = hs.filter(s => V[s.n] === mx), each = Math.floor(p / W.length); W.forEach((s, i) => { won[s.n] = (won[s.n] || 0) + each + (i ? 0 : p - each * W.length); }); }
  { const rest = Object.values(C).reduce((a, b) => a + b, 0); if (rest > 0) won[L[0].n] = (won[L[0].n] || 0) + rest; }   // folded chips above everybody's all-in
  Z.t += .4; for (const id of Object.keys(Z.items)) if (Z.items[id].pot && !Z.items[id].end) Z.items[id].end = Z.t; for (const [m, x] of Object.entries(won)) if (x > 0) { if (chips) { Z.chips("win" + m, x, ["pot"], ["stack", +m], .8); Z.items["win" + m].end = Z.t + .85; Z.stack(+m, x, Z.t + .8); } Z.say(+m, Object.keys(won).length > 1 && L.length > 1 ? "Gets " + (chips ? usd(x) : "a share") : "Wins " + (chips ? usd(x) : "the pot"), 2.4); } Z.t += 1.4;
  P.forEach(s => { nets[s.n] = (won[s.n] || 0) - inn[s.n]; }); muckAll(Z); return finish(Z, nets, raked);
}
export function playHand(o) {
  if (!o.seats.length) return null; LIM = (o.ms || 60000) / 1000 * .93; const f = { bj: blackjack, bac: baccarat, tcp: threeCard, uth: ultimate, pg: paiGow }[o.kind]; if (f) return f(o.kind === "bac" ? o : { ...o, seats: o.seats.map(s => { const jp = jackpotBet(s, o.seed); return jp ? { ...s, jp, bank: s.bank == null ? null : s.bank - jp } : s; }) });
  if ((o.kind === "holdem" || o.kind === "omaha") && o.seats.length > 1) return poker({ ...o, seats: o.seats.slice(0, 10), hole: o.kind === "omaha" ? 4 : 2 }); return null;
}

/* ---- who's in the hand ---- The same answer on every screen and in the simulation: sitting in the chair when the hand began, not on a
   break, with enough chips. t = { n, game, variant, stakes, seats, tourney }, state = everybody (poc), play(card) = how they play (pt-stories.js). */
export const BB = stakes => { const n = String(stakes || "1/3").split("/").map(Number); return n[1] || n[0] || 3; };
/* How long a hand lasts at this table right now (ms), from how many are in their seats. Hand h starts at h * that. */
export function handLen(t, state, guests, isDealer = () => false) { const S = new Set(), ok = new Set(t.seats.map(String));
  for (const [c, p] of Object.entries(state || {})) if (p && p.status === "seated" && +(p.table || 1) === +t.n && ok.has(String(p.seat)) && !p.breakAt && !isDealer(c)) S.add(+p.seat);
  for (const g of Object.values(guests || {})) if (g && !g.end && +g.t === +t.n && ok.has(String(g.s))) S.add(+g.s);
  return handMs(gameKind(t), S.size); }
/* Somebody after a hand: their chips, and how many they've won (+) or lost (-) in a row. */
export const after = (p, bank, net) => ({ ...p, simBank: bank, simRun: net > 0 ? Math.max(0, p.simRun || 0) + 1 : net < 0 ? Math.min(0, p.simRun || 0) - 1 : p.simRun || 0 });
export function lineup(t, state, guests, h, play, isDealer = () => false, ms = handLen(t, state, guests, isDealer)) {
  const kind = gameKind(t); if (!kind) return null; const T0 = h * ms, at = {}, poker = kind === "holdem" || kind === "omaha", bb = BB(t.stakes);
  for (const [c, p] of Object.entries(state || {})) if (p && p.status === "seated" && +(p.table || 1) === +t.n && p.seat && !isDealer(c)) at[p.seat] = { c, p };
  for (const [id, g] of Object.entries(guests || {})) if (g && !g.end && +g.t === +t.n && !at[g.s]) at[g.s] = { g: id, p: g };
  const seats = []; for (const s of t.seats) { const x = at[s]; if (!x) continue; const p = x.p; if (p.breakAt || +(x.g ? p.start : p.since) > T0 || (!x.g && !p.since)) continue;
    const has = !x.g && p.simBuy && p.simBank != null, bank = has ? Math.max(0, +p.simBank) : null; if (has && bank < minNeed(kind)) continue;
    seats.push({ n: +s, who: x.c || x.g, bank: poker && !has ? null : bank, buy: has ? +p.simBuy + (+p.simRebought || 0) : 0, run: +p.simRun || 0, bet: +p.wager || +p.simAvg || [10, 15, 20, 25][hash(String(x.c || x.g)) % 4], play: x.c ? play(x.c) : { skill: .5, loose: .45, aggr: .3 } }); }
  return { kind, seats, bb, hand: h, ms, table: (t.key || "") + t.n, seed: (t.key || "") + t.n + "#" + h + "." + ms };
}
