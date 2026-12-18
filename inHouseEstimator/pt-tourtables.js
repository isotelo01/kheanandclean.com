/* Tournament tables picker, shared by Live Tournament Control and Tournament Sign-ups: a small floor plan.
   Only the poker (oval) tables show, zoomed in to just them; + adds the half-moon tables. Tap a table to make it a
   tournament table (blue), tap again to give it back: its game, stakes and seats come back. Seats follow the
   tournament's players per table (Tournament Creator; 9 if blank), a half-moon / table-game table never more than 7.
   On a tournament table, tap a seat (Sign-ups uses this to seat players and block seats). */
import { CASINO, casinoDoc } from "./pt-people.js";
import { doc as fsDoc } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { db, setDoc, deleteField, sub, esc, entries } from "./tourney.js";
import { tgPath, tgRailPath, rrPt, evenAng } from "./pt-tables.js";

const doc = casinoDoc(fsDoc);
export const LISTDOC = doc(db, "playerTracker", "tablelist");
const PLANREF = doc(db, "playerTracker", "floorplan");
export const isTT = x => !!(x && (x.tourney || x.simTourney || /tournament/i.test(x.variant || "")));
/* Same starter tables as the floor plan (EDH only); the table list holds the floor's edits and added tables. */
const BASE = CASINO !== "edh" ? {} : {
  1: { game: "Blackjack", seats: [1, 2, 3, 4, 5, 6, 7], shape: "half" }, 2: { game: "Baccarat", seats: [1, 2, 3, 5, 6, 7, 8], shape: "half" },
  3: { game: "Poker", seats: [1, 2, 3, 4, 5, 6, 7, 8, 9], shape: "oval" }, 4: { game: "Three Card Poker", seats: [1, 2, 3, 4, 5, 6, 7], shape: "half" },
  5: { game: "Ultimate Texas Hold'em", seats: [1, 2, 3, 4, 5, 6, 7], shape: "half" } };
const PLAN_AT = n => ({ 1: { x: 40, y: 30 }, 2: { x: 350, y: 30 }, 3: { x: 660, y: 30 }, 4: { x: 40, y: 300 }, 5: { x: 350, y: 300 } })[n]
  || { x: 40 + ((+n - 1) % 3) * 310, y: 30 + Math.floor((+n - 1) / 3) * 270 };

/* getT: the tournament being shown (or null). onSeat(n, seat): a seat on a tournament table was tapped.
   seatInfo(n, seat) -> { name, sel }: what to show in a seat. onList: called with the raw table list on each change. */
export function tourTables(getT, { elId = "ttbl", onList, onSeat, seatInfo, fail = () => alert("Not syncing with the server.") } = {}) {
  let tlist = {}, plan = {}, more = false;
  const seatsOf = k => Array.from({ length: k }, (_, i) => i + 1);
  const merged = () => { const T = {};   // tables 1-5 with the floor's edits, plus added tables, minus deleted ones
    for (const n of new Set([...Object.keys(BASE), ...Object.keys(tlist)])) { const b = BASE[n] || {}, x = tlist[n] || {};
      if (x.deleted || !(x.game || b.game)) continue; T[n] = { ...b, ...x, shape: x.shape || b.shape || "half", seats: Array.isArray(x.seats) ? x.seats : b.seats || seatsOf(9) }; }
    return T; };
  const halfMoon = x => x.shape !== "oval" && !((x.prevGame || x.game) === "Poker" && !x.shape);
  const capOf = x => { const t = getT(), per = (t && +t.perTable) || 9, own = (x.prevSeats || x.seats || []).length || 9;
    return halfMoon(x) ? Math.min(per, 7, own) : per; };
  function syncSeats(T) {
    const upd = {};
    for (const [n, x] of Object.entries(T)) if (isTT(x) && (x.seats || []).length !== capOf(x))
      upd[n] = { seats: seatsOf(capOf(x)), ...(x.prevSeats ? {} : { prevSeats: x.seats || seatsOf(9) }) };
    if (Object.keys(upd).length) setDoc(LISTDOC, upd, { merge: true }).catch(fail);
  }
  function tableSVG(n, x) {
    const tt = isTT(x), felt = tt ? "#1d4e9e" : "#3a3f4b", pos = plan[n] || PLAN_AT(n), blocked = x.tBlocked || [];
    const seat = (sx, sy, s) => { const inf = (tt && seatInfo && seatInfo(n, s)) || {}, bl = tt && blocked.includes(s);
      const f = inf.name ? "#E3B64A" : bl ? "#4b5563" : "#0b1220";
      return `<g ${tt && onSeat ? `data-tseat="${n}|${s}" style="cursor:pointer"` : ""}><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="13" fill="${f}" stroke="${inf.sel ? "#facc15" : "rgba(255,255,255,.6)"}" stroke-width="${inf.sel ? 3.5 : 1.3}"/>`
        + `<text x="${sx.toFixed(1)}" y="${(sy + 4.5).toFixed(1)}" font-size="13" font-weight="800" text-anchor="middle" fill="${inf.name ? "#000" : "#fff"}" pointer-events="none">${bl ? "&#215;" : s}</text>`
        + (inf.name ? `<text x="${sx.toFixed(1)}" y="${(sy + 26).toFixed(1)}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" pointer-events="none">${esc(inf.name)}</text>` : "") + `</g>`; };
    let s = "";
    if (!halfMoon(x)) {
      s += `<g data-tt="${n}" style="cursor:pointer"><rect x="12" y="24" width="176" height="76" rx="38" fill="#0a0a0a"/><rect x="21" y="32" width="158" height="60" rx="30" fill="${felt}"/>`
        + `<text x="100" y="72" fill="#fff" font-size="26" font-weight="700" text-anchor="middle">${n}</text></g>`;
      x.seats.forEach((st, k) => { const a = evenAng((k + 1) / (x.seats.length + 1), 96, 50, 50), [px, py] = rrPt(a, 96, 50, 50); s += seat(100 + px, 62 + py, st); });
    } else {
      s += `<g data-tt="${n}" style="cursor:pointer"><path d="${tgRailPath(100, 16, 77.5)}" fill="none" stroke="#0a0a0a" stroke-width="9"/><path d="${tgPath(100, 16, 73)}" fill="${felt}"/>`
        + `<text x="100" y="56" fill="#fff" font-size="26" font-weight="700" text-anchor="middle">${n}</text></g>`;
      x.seats.forEach((st, k) => { const a = Math.PI * ((k + 1) / (x.seats.length + 1)); s += seat(100 + Math.cos(a) * 94, 16 + Math.sin(a) * 94, st); });
    }
    return `<g transform="translate(${pos.x} ${pos.y}) translate(100 91) rotate(${pos.rot || 0}) scale(${pos.scale || 1}) translate(-100 -91)">${s}</g>`;
  }
  function draw() {
    const el = document.getElementById(elId); if (!el) return;
    const T = merged(); syncSeats(T);
    const all = Object.entries(T).sort((a, b) => a[0] - b[0]);
    const half = all.filter(([, x]) => halfMoon(x));
    const P = [...all.filter(([, x]) => !halfMoon(x)), ...half.filter(([, x]) => more || isTT(x))];
    const on = P.filter(([, x]) => isTT(x)), t = getT(), seats = on.reduce((a, [, x]) => a + ((x.seats || []).length || 9), 0);
    /* Zoom in to just the tables shown: their boxes on the plan, plus a margin. */
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [n] of P) { const p = plan[n] || PLAN_AT(n), r = 140 * (p.scale || 1);
      x0 = Math.min(x0, p.x + 100 - r); y0 = Math.min(y0, p.y + 91 - r); x1 = Math.max(x1, p.x + 100 + r); y1 = Math.max(y1, p.y + 91 + r); }
    const vb = P.length ? `${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}` : "0 0 1 1";
    el.innerHTML = P.length ? `<div style="position:relative"><svg viewBox="${vb}" style="width:100%;max-height:70vh;display:block;background:rgba(255,255,255,.03);border-radius:12px">${P.map(([n, x]) => tableSVG(n, x)).join("")}</svg>
      ${half.length ? `<button class="btn ghost sm" data-ttmore style="position:absolute;top:8px;right:8px" title="${more ? "Hide half-moon tables" : "Show half-moon tables (7 seats max)"}">${more ? "&minus;" : "+"}</button>` : ""}</div>
      <div class="hint" style="margin-top:8px">${on.length ? on.length + (on.length === 1 ? " table" : " tables") + ", " + seats + " seats" + (t ? " &middot; " + entries(t) + " signed up" : "") + (onSeat ? " &middot; tap a seat to seat a player or block it" : "") : "Tap a table to make it a tournament table. Receipts wait until there are some."}</div>`
      : `<span class="hint">No poker tables on the floor plan yet.</span>`;
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-ttmore]")) { more = !more; draw(); return; }
    const st = e.target.closest("[data-tseat]"); if (st && onSeat) { const [n, s] = st.dataset.tseat.split("|"); onSeat(n, +s); return; }
    const b = e.target.closest("[data-tt]"); if (!b) return;
    const n = b.dataset.tt, x = merged()[n] || {}, tg = halfMoon(x) && x.game !== "Poker";
    const v = isTT(x) ? { tourney: deleteField(), simTourney: deleteField(), variant: x.prevVariant || "", stakes: x.prevStakes || "", prevVariant: deleteField(), prevStakes: deleteField(),
          ...(x.prevSeats ? { seats: x.prevSeats, prevSeats: deleteField() } : {}), ...(x.prevGame ? { game: x.prevGame, prevGame: deleteField() } : {}), tBlocked: deleteField() }   // given back: its own game and seats again, blocked seats cleared
      : { tourney: true, variant: "Tournament", stakes: "", prevVariant: x.variant || "", prevStakes: x.stakes || "", mustMove: false, mmInto: "",
          seats: seatsOf(capOf(x)), prevSeats: x.seats || seatsOf(9), ...(tg ? { game: "Poker", prevGame: x.game } : {}) };
    setDoc(LISTDOC, { [n]: v }, { merge: true }).catch(fail);
  });
  sub(LISTDOC, v => { tlist = v || {}; draw(); if (onList) onList(tlist); });
  sub(PLANREF, v => { plan = v || {}; draw(); });
  return { draw, list: () => tlist, ref: LISTDOC };
}
