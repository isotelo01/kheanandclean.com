/* The front desk: everything a player's phone can ask for from outside (door.mjs). A phone never saves anything itself. It asks, this
   checks who they are and whether it's allowed, and writes the record with its own values, never the phone's.
   A player signs in with name and phone number, and gets a pass (signed here, so it can't be made up). */
import crypto from "node:crypto";
const PT = "playerTracker/", KEY = "local/desk", DAY = 864e5, sha = t => crypto.createHash("sha256").update(t).digest("hex");
const norm = v => String(v || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim(), digits = v => { let d = String(v || "").replace(/\D/g, ""); if (d.length === 11 && d[0] === "1") d = d.slice(1); return d; };
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const BASE = { 1: [1, 2, 3, 4, 5, 6, 7], 2: [1, 2, 3, 5, 6, 7, 8], 3: [1, 2, 3, 4, 5, 6, 7, 8, 9], 4: [1, 2, 3, 4, 5, 6, 7], 5: [1, 2, 3, 4, 5, 6, 7] };   // EDH's starter tables (player-tracker.html)
const MINE = ["status", "seat", "table", "since", "waitAt", "breakAt", "redBrk", "totalMs", "join", "leave", "tReceipts", "tourney", "page"];   // what a player sees of their own record
/* So many tries in so much time, for each name in a list. */
export function limiter(most, ms) { const m = new Map(); return k => { const now = Date.now(), v = m.get(k); if (!v || now - v.at > ms) { if (m.size > 5000) for (const [x, y] of m) if (now - y.at > ms) m.delete(x); if (m.size > 20000) return false; m.set(k, { at: now, n: 1 }); return true; } return ++v.n <= most; }; }
export function openDesk(S, people = () => ({})) {
  let secret = (S.read(KEY) || {}).secret; if (!secret) { secret = crypto.randomBytes(32).toString("base64url"); S.write(KEY, { secret }); }
  const sign = b => crypto.createHmac("sha256", secret).update(b).digest("base64url"), ro = () => S.read(PT + "roster") || {}, isP = c => !!(ro()[c] || (people().ROSTER || {})[c]);
  const nameOf = c => (ro()[c] || {}).name || (people().ROSTER || {})[c] || "Player", alias = c => (ro()[c] || {}).alias || (people().TEST_ALIAS || {})[c] || "";
  const pass = c => { const b = Buffer.from(JSON.stringify({ c, exp: Date.now() + 365 * DAY })).toString("base64url"); return b + "." + sign(b); };
  function who(t) { if (typeof t !== "string" || t.length > 400) return ""; const [b, s] = t.split("."), good = Buffer.from(sign(b || "")), got = Buffer.from(s || ""); if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return "";
    try { const v = JSON.parse(Buffer.from(b, "base64url")); return v.exp > Date.now() && isP(v.c) ? v.c : ""; } catch (e) { return ""; } }
  let test = null; const cardsFor = d => { const P = people(); if (!test && P.TEST_PHONES) { test = new Map(); for (const [c, p] of Object.entries(P.TEST_PHONES)) test.set(String(p), [...(test.get(String(p)) || []), c]); }   // (some made-up players share a number)
    const c = (S.read(PT + "phoneIndex") || {})["h_" + sha(d)]; return [...(c ? [c] : []), ...((test && test.get(d)) || [])]; };
  /* Wrong guesses are counted for the phone number, the address they come from, and everybody together. */
  const byPhone = limiter(6, 15 * 60000), byIp = limiter(40, 15 * 60000), all = limiter(600, 15 * 60000), newIp = limiter(20, 3600000), newAll = limiter(300, 3600000);
  const slow = { err: "Too many tries. Wait a few minutes, or see the floor." }, NO = { err: "That name and phone number don't match." };
  function signIn(m, ip) { const d = digits(m.phone), n = norm(clean(m.name, 60)); if (!n || d.length !== 10) return { err: "Enter your name and your 10-digit phone number." };
    if (!byPhone(d) || (ip && !byIp(ip)) || !all("*")) return slow;
    const P = people(), c = cardsFor(d).find(c => [(ro()[c] || {}).name, (P.ROSTER || {})[c]].some(x => x && norm(x) === n)); if (!c) return NO;
    if ((P.ROSTER || {})[c] && !(P.TEST_LOGIN || {})[c]) return { err: "This card doesn't have a login yet. See the floor to set one up." };
    return { card: c, pass: pass(c) }; }
  function signUp(m, ip) { const d = digits(m.phone), name = clean(m.name, 60), al = clean(m.alias, 20); if (!name || d.length !== 10) return { err: "Enter your name and your 10-digit phone number." };
    if ((ip && !newIp(ip)) || !newAll("*")) return slow; if (cardsFor(d).length) return { err: "You already have a login. Sign in with your name and phone number.", have: true };
    const id = "P" + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString("hex").toUpperCase(), r = al ? { name, alias: al } : { name };
    S.write(PT + "roster", { [id]: r }, true); S.write(PT + "phoneIndex", { ["h_" + sha(d)]: id, ["l4_" + d.slice(-4)]: { __op: "au", v: [id] } }, true); S.write(PT + "profiles", { [id]: { ...r, phone: d } }, true);
    return { card: id, pass: pass(id) }; }

  /* ---- what they see of their own ---- */
  const own = (c, n, D) => { D = D || {}; if (n === "poc") { const p = D[c], o = {}; if (p) for (const k of MINE) if (p[k] !== undefined) o[k] = p[k]; return p ? { [c]: o } : {}; }
    if (n === "roster") return { [c]: { name: nameOf(c), ...(alias(c) ? { alias: alias(c) } : {}) } };
    if (n === "requests") return D[c] ? { [c]: D[c] } : {};
    if (n === "log") return { events: (Array.isArray(D.events) ? D.events : []).filter(e => e && e.c === c).slice(-200) };
    if (n === "promoAvail" || n === "promoGiven") return Object.fromEntries(Object.entries(D).filter(([, a]) => a && a.card === c));
    return {}; };

  /* ---- what they can ask for ---- m: the save the page sent. Back: "" done, or why not. */
  const seatsAt = (P, t) => { const L = (S.read(P + "tablelist") || {})[t] || {}; return L.deleted ? null : { L, seats: Array.isArray(L.seats) ? L.seats : P === PT ? BASE[t] : null }; };
  function canSit(P, c, t, s) { const T = seatsAt(P, t); if (!T || !T.seats || !T.seats.includes(s)) return "There's no seat like that."; if (T.L.tourney || T.L.simTourney || /tournament/i.test(T.L.variant || "")) return "That's a tournament table. See the floor.";
    if (!((S.read(P + "tables") || {})[t] || {}).open) return "Table " + t + " is closed right now. The floor has to open it first.";
    if (Object.entries(S.read(P + "poc") || {}).some(([k, p]) => k !== c && p && (p.status === "seated" || p.status === "break") && (p.table || 1) === t && p.seat === s)) return "Someone's already seated there. Please pick another seat."; return ""; }
  const one = (m, k) => m.merge === true && !m.dotted && m.d && typeof m.d === "object" && Object.keys(m.d).length === 1 && Object.keys(m.d)[0] === k;
  const isInt = (n, z) => Number.isInteger(n) && n > 0 && n <= z, food = limiter(1, 60000), dispute = limiter(2, 600000), asks = limiter(30, 60000);
  function act(c, pre, n, m) { const P = PT + pre, now = Date.now(), v = m.d && m.d[c], me = () => (S.read(P + "poc") || {})[c] || {}, put = rec => S.write(P + "poc", { [c]: rec }, true);
    const log = (a, w) => S.write(P + "log", { events: { __op: "au", v: [{ c, a, t: now, ...(w || {}) }] } }, true);
    if (n === "log") return "";   // the desk writes the log itself: what a phone says happened isn't kept
    if (n === "profiles" && one(m, c)) return "";   // the alias, saved with the roster below
    if (!asks(c)) return "Slow down a little and try again.";
    if (n === "roster" && one(m, c) && v && typeof v === "object" && Object.keys(v).join() === "alias") { const al = v.alias && v.alias.__op === "del" ? "" : clean(typeof v.alias === "string" ? v.alias : "", 20), x = { alias: al || { __op: "del" } };
      S.write(PT + "roster", { [c]: (ro()[c] || {}).name ? x : { name: nameOf(c), ...x } }, true); S.write(PT + "profiles", { [c]: x }, true); log(al ? "Alias set to " + al : "Alias removed"); return ""; }
    if (n === "requests" && one(m, c) && v) { const t = v.t, s = v.s; if (!isInt(t, 999) || !isInt(s, 12)) return "There's no seat like that."; const no = canSit(P, c, t, s); if (no) return no;
      S.write(P + "requests", { [c]: { t, s, at: now } }, true); log("Asked for table " + t + " seat " + s); return ""; }
    if (n === "poc" && one(m, c) && v && typeof v === "object") { const ks = Object.keys(v), p = me();
      if (ks.length === 1 && (ks[0] === "join" || ks[0] === "leave")) { const L = v[ks[0]], G = S.read(P + "waitgames") || {}, a = L && L.__op === "au" && Array.isArray(L.v) ? L.v : []; if (a.length !== 1 || typeof a[0] !== "string" || !Object.hasOwn(G, a[0])) return "That list isn't there anymore."; if (Array.isArray(p[ks[0]]) && p[ks[0]].length > 12) return "That's a lot of lists. See the floor."; put({ [ks[0]]: { __op: "au", v: a } }); return ""; }
      const played = (p.totalMs || 0) + (p.status === "seated" && p.since && !p.tourney ? Math.max(0, now - p.since) : 0);
      if (v.status === "out") { if (p.status && p.status !== "out") log("Logged out"); put({ status: "out", totalMs: played, seat: null, since: null, waitAt: null }); return ""; }
      if (v.status === "seated") { const t = v.table || 1, s = v.seat; if (!isInt(t, 999) || !isInt(s, 12)) return "There's no seat like that."; const no = canSit(P, c, t, s); if (no) return no;
        put(p.status === "seated" ? { seat: s, table: t } : { status: "seated", seat: s, table: t, since: now, waitAt: null, breakAt: null, sim: null }); log("Seated at seat " + s, { tb: t, sn: s }); return ""; }
      return "Not allowed"; }
    if (n === "calls" || n === "floorAlerts") { if (m.merge !== true || m.dotted || Object.keys(m.d || {}).length !== 1) return "Not allowed"; const id = (n === "calls" ? "c" : "d") + now + crypto.randomBytes(2).toString("hex");
      if (n === "calls") { const p = me(); if (p.status !== "seated" || !p.seat) return "Food service is for players at a table."; if (!food(c)) return "The floor already has your request."; S.write(P + "calls", { [id]: { t: p.table || 1, kind: "service", at: now, seat: p.seat, card: c, n: alias(c) || nameOf(c), why: "Food service" } }, true); log("Requested food service (seat " + p.seat + ")"); return ""; }
      const x = Object.values(m.d)[0]; if (!x || x.k !== "dispute") return "Not allowed"; if (!dispute(c)) return "The floor already has that."; const ms = me(), h = Math.floor(((ms.totalMs || 0) + (ms.status === "seated" && ms.since && !ms.tourney ? now - ms.since : 0)) / 60000);
      S.write(P + "floorAlerts", { [id]: { k: "dispute", c, n: nameOf(c), hrs: Math.floor(h / 60) + "h " + String(h % 60).padStart(2, "0") + "m", at: now } }, true); log("Disputed hours"); return ""; }
    return "Not allowed"; }
  return { who, signIn, signUp, own, act };
}
