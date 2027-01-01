/* What the public side may see (TVs, players' phones: nobody signed in). The real records stay with staff; this makes a cut-down copy:
   alias or first name and last initial, no card numbers, no hours, no money. Used by the server (local-server/door.mjs) for every
   visitor, and by the website (pt-store.js), where a staff screen saves the copy as playerTracker/pub_<name>. */
export const VIEWED = /^(?:([a-z]+)_)?(poc|waitlist|guests|rotation|tournaments|tclock)$/;
export const pubName = n => "pub_" + n;
export const shortName = n => { const p = String(n || "").trim().split(/\s+/).filter(Boolean); return !p.length ? "" : p.length > 1 ? p[0] + " " + p[p.length - 1][0].toUpperCase() + "." : p[0]; };
const some = (v, keys) => { const o = {}; for (const k of keys) if (v[k] !== undefined && v[k] !== null) o[k] = v[k]; return o; };
const rows = o => Object.entries(o && typeof o === "object" ? o : {}).filter(([, v]) => v && typeof v === "object");
const players = P => Object.fromEntries(rows(P).map(([, v], i) => ["p" + i, some(v, ["out", "place", "r", "a", "dealer"])]));
/* who: { roster, ROSTER, TEST_ALIAS }, order: the dealer rotation (their numbers) */
export function publicView(name, D, who = {}, order = []) {
  const { roster = {}, ROSTER = {}, TEST_ALIAS = {} } = who, isP = c => !!(ROSTER[c] || roster[c]);
  const shown = (c, n) => (c && ((roster[c] && roster[c].alias) || TEST_ALIAS[c])) || shortName(n || (c && ((roster[c] && roster[c].name) || ROSTER[c])) || "") || "Player";
  const out = {}; let i = 0;
  if (name === "poc") for (const [c, p] of rows(D)) {
    if (order.includes(c)) out[c] = some(p, ["status", "table", "breakAt", "redBrk", "brush"]);
    else if (isP(c) && ["seated", "wait", "break"].includes(p.status)) out["v" + i++] = { v: 1, name: shown(c), ...some(p, ["status", "seat", "table", "waitAt", "since", "breakAt", "simSeatAt", "page"]) }; }
  else if (name === "waitlist") for (const [, w] of rows(D)) { if (w.name) out["v" + i++] = { v: 1, name: shown(w.card, w.name), ...some(w, ["game", "at", "ord", "call", "page", "seatReq"]) }; }
  else if (name === "guests") for (const [, g] of rows(D)) { if (!g.end) out["v" + i++] = { ...some(g, ["t", "s", "start"]), ...(g.n ? { n: shortName(g.n) } : {}) }; }
  else if (name === "rotation") return { ...some(D || {}, ["dir", "lastPush"]), order: Array.isArray((D || {}).order) ? D.order : [] };
  else if (name === "tournaments") for (const [id, t] of rows(D)) { const { players: P, runs, notes, ...rest } = t;
    out[id] = { ...rest, ...(P ? { players: players(P) } : {}), ...(runs ? { runs: Object.fromEntries(rows(runs).map(([d, r]) => [d, { players: players(r.players) }])) } : {}) }; }
  else if (name === "tclock") { const { seatMoves, brkUndo, ...rest } = D || {}; return rest; }
  return out;
}
