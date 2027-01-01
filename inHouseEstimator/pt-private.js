/* What the website never saves online: players, their money and the reports. Those belong on the casino's own server (local-server/).
   On the website's pages they stay in this browser tab, so everything can still be tried, and are gone when the tab is closed.
   Saved online as before: the setup (floor plans, tables, rates, games), the tournament list, the dealers' schedule and rotation.
   WHOLE: records that are only that. PART: records that are mixed: a player's spot in poc (a dealer's stays), who's in a tournament.
   Used by pt-store.js, and only for Google's database: on the server everything is saved on the server. */
const WHOLE = /^(?:(?!pub_)[a-z]+_)?(?:accounts|cageCounts|calls|casinoNums|cash_\d{4}-\d\d-\d\d|chipsOut|closeSnaps|drop|fills|floorAlerts|guests|log|mmalerts|phoneIndex|pitReport|pokerHands|profiles|promoAvail|promoGiven|promoSignup|requests|roster|security|securityRounds|tLog|waitHistory|waitlist)$/;
const CARD = /^(?:\d{6}|P[0-9A-Z]{6,})$/;   // a player's card. Staff numbers are shorter.
const PART = { poc: p => CARD.test(p[0]), tournaments: p => p[1] === "players" || (p[1] === "runs" && p[3] === "players"), tclock: p => p[0] === "seatMoves" || p[0] === "brkUndo" };
const base = n => n.replace(/^(?!pub_)[a-z]+_(?=poc$|tournaments$|tclock$)/, "");
export const whole = n => WHOLE.test(n), part = n => !!PART[base(n)], mineToo = n => whole(n) || part(n);
const isO = v => v && typeof v === "object" && !Array.isArray(v) && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null), bad = k => k === "__proto__" || k === "constructor" || k === "prototype", J = JSON.stringify;
/* A change, in two: [what goes online, what stays here]; undefined when there's nothing for that side. Deleting something takes it off both. */
export function split(n, d) { if (whole(n)) return [undefined, d]; const is = PART[base(n)]; if (!is) return [d, undefined];
  const go = (v, p) => { if (p.length && is(p)) return [undefined, v]; if (isO(v) && v.__op === "del") return [v, v]; if (!isO(v) || v.__op || !Object.keys(v).length) return [v, undefined];
    const a = {}, b = {}; for (const [k, x] of Object.entries(v)) { const [o, m] = go(x, [...p, k]); if (o !== undefined) a[k] = o; if (m !== undefined) b[k] = m; } return [Object.keys(a).length ? a : undefined, Object.keys(b).length ? b : undefined]; };
  return go(d, []); }
/* What an old copy online still has of the players: the change that takes it off. null: nothing. */
export function leftover(n, d, del) { const is = PART[base(n)]; if (!is) return null; const go = (v, p) => { if (p.length && is(p)) return del(); if (!isO(v) || p.length > 4) return undefined; const o = {}; for (const [k, x] of Object.entries(v)) { const r = go(x, [...p, k]); if (r !== undefined) o[k] = r; } return Object.keys(o).length ? o : undefined; }; return go(d, []) || null; }

/* ---- kept in this tab ---- */
const KEY = "ptMine", ears = new Map(); let mem = null;
const all = () => { if (!mem) try { mem = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {}; } catch (e) { mem = {}; } return mem; };
const tell = n => { for (const f of [...(ears.get(n) || [])]) setTimeout(() => (ears.get(n) || new Set()).has(f) && f(), 0); };
globalThis.addEventListener && addEventListener("storage", e => { if (e.key === KEY && e.storageArea === sessionStorage) { mem = null; for (const n of ears.keys()) tell(n); } });   // a page inside this one changed it
function op(cur, v) { const A = Array.isArray(cur) ? cur : []; if (v.__op === "del") return undefined; if (v.__op === "au") { const h = new Set(A.map(J)); return [...A, ...v.v.filter(x => !h.has(J(x)))]; } if (v.__op === "ar") { const h = new Set(v.v.map(J)); return A.filter(x => !h.has(J(x))); } if (v.__op === "inc") return (+cur || 0) + (+v.v || 0); if (v.__op === "ts") return Date.now(); }
export function join(cur, d) { const o = isO(cur) ? { ...cur } : {}; for (const [k, v] of Object.entries(d || {})) { if (bad(k)) continue; if (isO(v) && !v.__op) o[k] = join(o[k], v); else { const r = isO(v) ? op(o[k], v) : v; if (r === undefined) delete o[k]; else o[k] = r; } } return o; }
export const mine = n => { const v = all()[n]; return v === undefined ? undefined : JSON.parse(J(v)); };
export function keep(n, d, merge) { const m = all(); if (d === null) delete m[n]; else m[n] = JSON.parse(J(join(merge ? m[n] : {}, d))); try { sessionStorage.setItem(KEY, J(m)); } catch (e) {} tell(n); }
export const hear = (n, f) => { if (!ears.has(n)) ears.set(n, new Set()); ears.get(n).add(f); return () => ears.get(n).delete(f); };
