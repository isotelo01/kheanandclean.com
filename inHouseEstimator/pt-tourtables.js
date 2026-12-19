/* Tournament tables picker, shared by Live Tournament Control and Tournament Sign-ups: a small floor plan.
   Only the poker (oval) tables show, zoomed in to just them; + adds the half-moon tables. Tap a table to make it a
   tournament table (blue), tap again to give it back: its game, stakes and seats come back. Seats follow the
   tournament's players per table (Tournament Creator; 9 if blank), a half-moon / table-game table never more than 7.
   On a tournament table, tap a seat (Sign-ups uses this to seat players and block seats). */
import { CASINO, casinoDoc, DEALERS, tLbl } from "./pt-people.js";
const feltNo = n => String(tLbl(n)).replace(/^Table /, "");   // the label on the felt (BJ1), or just the number
import { doc as fsDoc } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { db, setDoc, deleteField, sub, esc, entries } from "./tourney.js";
import { tgPath, tgRailPath, rrPt, evenAng } from "./pt-tables.js";

const doc = casinoDoc(fsDoc);
export const LISTDOC = doc(db, "playerTracker", "tablelist");
const PLANREF = doc(db, "playerTracker", "floorplan");
const TBLDOC = doc(db, "playerTracker", "tables");
const POCDOC = doc(db, "playerTracker", "poc");   // who's logged in where (the dealer at each table)   // which tables are open: { n: { open, openAt } } (Floor Control)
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
export function tourTables(getT, { elId = "ttbl", onList, onSeat, onOpenSeat, seatInfo, savePlayer, breakOrder, dcLink, fail = () => alert("Not syncing with the server.") } = {}) {
  let tlist = {}, plan = {}, tabs = {}, poc = {}, flashT = [], more = false, bom = false, shut = false, blkN = 5;   // bom: Break order switch on
  /* Who's in a seat, from the tournament's sign-ups (Live Control uses this; Sign-ups passes its own). */
  if (!seatInfo) seatInfo = (n, st) => { const t = getT(), want = "Table " + n + ", seat " + st;
    const e = t && Object.values(t.players || {}).find(v => v && !v.out && v.seat === want);
    return { name: e ? String(e.name || "").split(/\s+/)[0] || "Seated" : "" }; };
  try { shut = localStorage.getItem("ptTTshut") === "1"; } catch (e) {}   // collapsed stays collapsed on this device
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
    const tt = isTT(x), busy = !tt && tabs[n] && tabs[n].open, felt = tt ? "#1d4e9e" : busy ? "#0f6b3a" : "#3a3f4b", pos = plan[n] || PLAN_AT(n), blocked = x.tBlocked || [];
    const seat = (sx, sy, s) => { const inf = (tt && seatInfo && seatInfo(n, s)) || {}, bl = tt && blocked.includes(s);
      const f = inf.name ? "#16a34a" : bl ? "#b91c1c" : "#0b1220";   // green = seated, red = closed
      return `<g ${tt ? `data-tseat="${n}|${s}" style="cursor:${inf.name && savePlayer ? "grab" : "pointer"};touch-action:none"` : ""}><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="13" fill="${f}" stroke="${inf.sel ? "#facc15" : "rgba(255,255,255,.6)"}" stroke-width="${inf.sel ? 3.5 : 1.3}"/>`
        + `<text x="${sx.toFixed(1)}" y="${(sy + 4.5).toFixed(1)}" font-size="13" font-weight="800" text-anchor="middle" fill="#fff" pointer-events="none">${bl ? "&#215;" : s}</text>`
        + (inf.name ? `<text x="${sx.toFixed(1)}" y="${(sy + 26).toFixed(1)}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" pointer-events="none">${esc(inf.name)}</text>` : "") + `</g>`; };
    /* Dealer seat: silver D with the dealer's first name when one is in, orange when a tournament table has no dealer. */
    const dk = Object.keys(DEALERS).find(k => poc[k] && poc[k].status === "seated" && +(poc[k].table || 1) === +n);
    const dSeat = (dx, dy) => `<g><circle cx="${dx}" cy="${dy}" r="13" fill="${dk ? "#e5e7eb" : tt ? "#f97316" : "#0b1220"}" stroke="rgba(255,255,255,.6)" stroke-width="1.3"/>`
      + `<text x="${dx}" y="${dy + 4.5}" font-size="13" font-weight="800" text-anchor="middle" fill="${dk || tt ? "#000" : "#fff"}" pointer-events="none">D</text>`
      + (dk ? `<text x="${dx}" y="${dy - 17}" font-size="11" font-weight="700" text-anchor="middle" fill="#e5e7eb" stroke="#000" stroke-width="3" paint-order="stroke" pointer-events="none">${esc(String(DEALERS[dk]).split(/\s+/)[0])}</text>` : "") + `</g>`;
    let s = "";
    if (!halfMoon(x)) {
      s += `<g data-tt="${n}" style="cursor:pointer"><rect x="12" y="24" width="176" height="76" rx="38" fill="#0a0a0a"/><rect x="21" y="32" width="158" height="60" rx="30" fill="${felt}"/>`
        + `<text x="100" y="72" fill="#fff" font-size="26" font-weight="700" text-anchor="middle">${feltNo(n)}</text>${busy ? `<text x="100" y="88" fill="#facc15" font-size="11" font-weight="800" text-anchor="middle">IN USE</text>` : ""}</g>`;
      x.seats.forEach((st, k) => { const a = evenAng((k + 1) / (x.seats.length + 1), 96, 50, 50), [px, py] = rrPt(a, 96, 50, 50); s += seat(100 + px, 62 + py, st); });
      s += dSeat(100, 10);   // dealer in the open spot at the top
    } else {
      s += `<g data-tt="${n}" style="cursor:pointer"><path d="${tgRailPath(100, 16, 77.5)}" fill="none" stroke="#0a0a0a" stroke-width="9"/><path d="${tgPath(100, 16, 73)}" fill="${felt}"/>`
        + `<text x="100" y="56" fill="#fff" font-size="26" font-weight="700" text-anchor="middle">${feltNo(n)}</text>${busy ? `<text x="100" y="72" fill="#facc15" font-size="11" font-weight="800" text-anchor="middle">IN USE</text>` : ""}</g>`;
      x.seats.forEach((st, k) => { const a = Math.PI * ((k + 1) / (x.seats.length + 1)); s += seat(100 + Math.cos(a) * 94, 16 + Math.sin(a) * 94, st); });
      s += dSeat(100, 0);   // dealer behind the flat rail
    }
    const fl = flashT.includes(+n) ? (flashT[1] === +n ? "ttShort" : "ttFrom") : "";   // balance: the short table flashes, and the one to move from
    /* Break order: a big numbered badge (1, 2, 3 ...) on the tables in the order they'll break. */
    const bo = breakOrder ? breakOrder.get().map(Number).indexOf(+n) : -1;
    /* The next table to break (first on the list still a tournament table) glows orange, pulsing. */
    const nextB = breakOrder ? breakOrder.get().map(Number).find(k => isTT(merged()[k] || {})) : null;
    if (nextB === +n) s = `<rect class="ttNext" x="-6" y="${halfMoon(x) ? -14 : 0}" width="212" height="${halfMoon(x) ? 132 : 124}" rx="40" fill="none" stroke="#f97316" stroke-width="7"/>` + s;
    /* Small badge in the table's bottom-right corner; it flashes when this table is about to break (breakOrder.soon()). */
    const [bx, by] = halfMoon(x) ? [146, 66] : [160, 80], soonN = breakOrder && breakOrder.soon ? breakOrder.soon() : null;
    if (bo >= 0) s += `<g pointer-events="none"${+soonN === +n ? ' class="ttSoon"' : ""}><circle cx="${bx}" cy="${by}" r="12" fill="#f97316" stroke="#000" stroke-width="1.5"/><text x="${bx}" y="${by + 5}" font-size="14" font-weight="900" text-anchor="middle" fill="#000">${bo + 1}</text></g>`;
    /* Dealer Control button on each tournament table (Live Control): opens that table's Dealer Control. */
    if (dcLink && tt) { const [dx, dy] = halfMoon(x) ? [34, 55] : [22, 68]; /* bottom-left of the felt (the break badge is bottom-right) */ s += `<a href="${dcLink(n)}" data-ttdc="${n}"><rect x="${dx}" y="${dy}" width="40" height="22" rx="6" fill="#0b1220" stroke="#facc15" stroke-width="1.5"/><text x="${dx + 20}" y="${dy + 15.5}" font-size="12" font-weight="800" text-anchor="middle" fill="#facc15">DC</text></a>`; }
    return `<g class="${fl}" transform="translate(${pos.x} ${pos.y}) translate(100 91) rotate(${pos.rot || 0}) scale(${pos.scale || 1}) translate(-100 -91)"${busy ? ' opacity=".55"' : ""}>${s}</g>`;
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
    const sum = on.length ? on.length + (on.length === 1 ? " table" : " tables") + ", " + seats + " seats" + (t ? " &middot; " + entries(t) + " signed up" : "") : "No tournament tables yet";
    if (shut) { el.innerHTML = `<div style="display:flex;align-items:center;gap:8px"><span class="hint" style="flex:1">${sum}${on.length ? " &middot; Tables " + on.map(([n]) => n).join(", ") : ""}</span><button class="btn ghost sm" data-ttshut>Show tables</button></div>`; return; }
    if (!document.getElementById("ttFlashCss")) { const st = document.createElement("style"); st.id = "ttFlashCss";
      st.textContent = "@keyframes ttS{0%,100%{opacity:1}50%{opacity:.15}} .ttSoon{animation:ttS .8s steps(1) infinite} @keyframes ttN{0%,100%{opacity:.25}50%{opacity:1}} .ttNext{animation:ttN 1.6s ease-in-out infinite;filter:drop-shadow(0 0 8px #f97316)} @keyframes ttF{0%,100%{opacity:1}50%{opacity:.25}} .ttShort > g:first-of-type rect:nth-child(2),.ttShort > g:first-of-type path:nth-child(2){animation:ttF 1s infinite} .ttFrom > g:first-of-type rect:nth-child(2),.ttFrom > g:first-of-type path:nth-child(2){animation:ttF 1s infinite .5s}";
      document.head.appendChild(st); }
    el.innerHTML = P.length ? `<div style="display:flex;justify-content:flex-end;gap:6px;margin-bottom:6px">${breakOrder ? `<button class="btn sm ${bom ? "ok" : "ghost"}" data-ttbom>Break order: ${bom ? "On" : "Off"}</button>` : ""}<button class="btn ghost sm" data-ttshut>Hide tables</button></div>${bom ? `<div class="hint" style="margin-bottom:6px">Tap the tournament tables in the order they'll break (1, 2, 3...). Tap one again to take it off. Turn the switch off when done.</div>` : ""}<div style="position:relative"><svg viewBox="${vb}" style="width:100%;max-height:70vh;display:block;background:rgba(255,255,255,.03);border-radius:12px">${P.map(([n, x]) => tableSVG(n, x)).join("")}</svg>
      ${half.length ? `<button class="btn ghost sm" data-ttmore style="position:absolute;top:8px;right:8px" title="${more ? "Hide half-moon tables" : "Show half-moon tables (7 seats max)"}">${more ? "&minus;" : "+"}</button>` : ""}</div>
      ${on.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px"><span class="hint">Every table:</span><select data-ttblkn>${Array.from({ length: Math.max(...on.map(([, x]) => (x.seats || []).length || 9)) }, (_, i) => `<option value="${i + 1}"${blkN === i + 1 ? " selected" : ""}>Seat ${i + 1}</option>`).join("")}</select>
        <button class="btn sm ghost" data-ttblkall="1">Close</button><button class="btn sm ghost" data-ttblkall="0">Open</button></div>` : ""}
      <div class="hint" style="margin-top:8px">${on.length ? on.length + (on.length === 1 ? " table" : " tables") + ", " + seats + " seats" + (t ? " &middot; " + entries(t) + " signed up" : "") + " &middot; tap a seat to close it (red), tap again to open it" : "Tap a closed table to make it a tournament table (a table running a game shows IN USE: close it on Floor Control first). Receipts wait until there are some."}</div>`
      : `<span class="hint">No poker tables on the floor plan yet.</span>`;
  }
  /* Drag a seated (green) seat onto another seat: open -> they move there; seated -> the two swap. Not onto a closed seat. */
  let drag = null, justDragged = 0;
  const seatStr = (n, st) => "Table " + n + ", seat " + st;
  document.addEventListener("pointerdown", e => {
    const g = e.target.closest && e.target.closest("[data-tseat]"); if (!g || !savePlayer) return;
    const [n, st] = g.dataset.tseat.split("|"); if (!(seatInfo(n, +st) || {}).name) return;
    drag = { n, st: +st, x: e.clientX, y: e.clientY, on: false, ghost: null };
  });
  document.addEventListener("pointermove", e => {
    if (!drag) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.on) { drag.on = true; const gh = document.createElement("div");
      gh.textContent = (seatInfo(drag.n, drag.st) || {}).name || "";
      gh.style.cssText = "position:fixed;z-index:9999;pointer-events:none;background:#16a34a;color:#fff;font:700 13px system-ui;padding:6px 10px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.5);transform:translate(-50%,-140%)";
      document.body.appendChild(gh); drag.ghost = gh; }
    drag.ghost.style.left = e.clientX + "px"; drag.ghost.style.top = e.clientY + "px"; e.preventDefault();
  }, { passive: false });
  document.addEventListener("pointerup", e => {
    const d = drag; drag = null; if (!d || !d.on) return;
    if (d.ghost) d.ghost.remove(); justDragged = Date.now();
    const tg = document.elementFromPoint(e.clientX, e.clientY), g = tg && tg.closest && tg.closest("[data-tseat]"); if (!g) return;
    const [n2, s2] = g.dataset.tseat.split("|"); if (n2 === d.n && +s2 === d.st) return;
    if (((tlist[n2] || {}).tBlocked || []).includes(+s2)) { alert("That seat is closed. Open it first."); return; }
    const t = getT(); if (!t) return;
    const P = Object.entries(t.players || {}).filter(([, v]) => v && !v.out), from = seatStr(d.n, d.st), to = seatStr(n2, +s2);
    const a = P.find(([, v]) => v.seat === from), b = P.find(([, v]) => v.seat === to); if (!a) return;
    savePlayer(a[0], { ...a[1], seat: to }, { seat: to });
    if (b) savePlayer(b[0], { ...b[1], seat: from }, { seat: from });   // swap
    draw();
  });
  document.addEventListener("pointercancel", () => { if (drag && drag.ghost) drag.ghost.remove(); drag = null; });
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("[data-ttdc]")) return;   // the DC button is a plain link
    if (Date.now() - justDragged < 400 && e.target.closest("[data-tseat]")) return;   // the drop isn't a tap
    if (e.target.closest("[data-ttmore]")) { more = !more; draw(); return; }
    const ba = e.target.closest("[data-ttblkall]");
    if (ba) { const close = ba.dataset.ttblkall === "1", upd = {}, busy = [];   // close / open this seat number on every tournament table
      for (const [n, x] of Object.entries(merged())) { if (!isTT(x) || !(x.seats || []).includes(blkN)) continue;
        if (close && seatInfo && (seatInfo(n, blkN) || {}).name) { busy.push("Table " + n); continue; }
        const cur = x.tBlocked || [], nb = close ? [...new Set([...cur, blkN])].sort((a, b) => a - b) : cur.filter(v => v !== blkN);
        upd[n] = { tBlocked: nb }; tlist = { ...tlist, [n]: { ...(tlist[n] || {}), tBlocked: nb } }; }
      if (Object.keys(upd).length) setDoc(LISTDOC, upd, { merge: true }).catch(fail);
      draw(); if (onList) onList(tlist);
      if (busy.length) alert("Seat " + blkN + " has someone in it at " + busy.join(", ") + ": left open there.");
      return; }
    if (e.target.closest("[data-ttbom]")) { bom = !bom; draw(); return; }
    if (e.target.closest("[data-ttshut]")) { shut = !shut; try { localStorage.setItem("ptTTshut", shut ? "1" : "0"); } catch (x) {} draw(); return; }
    /* A seat: someone in it -> the page's seat tools; empty -> one tap closes it (red), another opens it.
       (Sign-ups: with a name typed in, tapping an open seat signs them up into it.) */
    const st = e.target.closest("[data-tseat]");
    if (st) { const [n, s] = st.dataset.tseat.split("|"), sn = +s, inf = (seatInfo && seatInfo(n, sn)) || {};
      if (inf.name) { if (onSeat) onSeat(n, sn); return; }
      const cur = (tlist[n] || {}).tBlocked || [], on = cur.includes(sn);
      if (!on && onOpenSeat && onOpenSeat(n, sn)) return;
      const nb = on ? cur.filter(x => x !== sn) : [...cur, sn].sort((a, b) => a - b);
      tlist = { ...tlist, [n]: { ...(tlist[n] || {}), tBlocked: nb } }; draw(); if (onList) onList(tlist);
      setDoc(LISTDOC, { [n]: { tBlocked: nb } }, { merge: true }).catch(fail); return; }
    const b = e.target.closest("[data-tt]"); if (!b) return;
    if (bom && breakOrder) { const n0 = +b.dataset.tt; if (!isTT(merged()[n0] || {})) return;   // break order mode: tap = add / take off the list
      const cur = breakOrder.get().map(Number); breakOrder.set(cur.includes(n0) ? cur.filter(k => k !== n0) : [...cur, n0]); draw(); return; }
    const n = b.dataset.tt, x = merged()[n] || {}, tg = halfMoon(x) && x.game !== "Poker";
    if (!isTT(x) && tabs[n] && tabs[n].open) { alert("Table " + n + " is running a game. Close it on Floor Control first, then make it a tournament table."); return; }
    const v = isTT(x) ? { tourney: deleteField(), simTourney: deleteField(), variant: x.prevVariant || "", stakes: x.prevStakes || "", prevVariant: deleteField(), prevStakes: deleteField(),
          ...(x.prevSeats ? { seats: x.prevSeats, prevSeats: deleteField() } : {}), ...(x.prevGame ? { game: x.prevGame, prevGame: deleteField() } : {}), tBlocked: deleteField() }   // given back: its own game and seats again, blocked seats cleared
      : { tourney: true, variant: "Tournament", stakes: "", prevVariant: x.variant || "", prevStakes: x.stakes || "", mustMove: false, mmInto: "",
          seats: seatsOf(capOf(x)), prevSeats: x.seats || seatsOf(9), ...(tg ? { game: "Poker", prevGame: x.game } : {}) };
    setDoc(LISTDOC, { [n]: v }, { merge: true }).catch(fail);
    setOpen(n, !isTT(x));   // a tournament table is open while the tournament uses it; given back, it's closed
  });
  document.addEventListener("change", e => { if (e.target.matches && e.target.matches("[data-ttblkn]")) blkN = +e.target.value; });
  sub(LISTDOC, v => { tlist = v || {}; draw(); if (onList) onList(tlist); });
  sub(PLANREF, v => { plan = v || {}; draw(); });
  sub(TBLDOC, v => { tabs = v || {}; draw(); });
  sub(POCDOC, v => { const D = k => JSON.stringify(Object.keys(DEALERS).filter(d => (k || {})[d] && k[d].status === "seated").map(d => d + ":" + k[d].table));
    const ch = D(poc) !== D(v); poc = v || {}; if (ch) draw(); });   // redraw only when a dealer moves
  function setOpen(n, open) { tabs = { ...tabs, [n]: { ...(tabs[n] || {}), open } };
    setDoc(TBLDOC, { [n]: open ? { open: true, openAt: Date.now() } : { open: false, openAt: deleteField() } }, { merge: true }).catch(fail); }
  /* A tournament table that broke: give it back (its own game and seats) and close it, free for a cash game or another tournament. */
  function release(n) { const x = merged()[n] || {}; if (!isTT(x)) return;
    setDoc(LISTDOC, { [n]: { tourney: deleteField(), simTourney: deleteField(), variant: x.prevVariant || "", stakes: x.prevStakes || "", prevVariant: deleteField(), prevStakes: deleteField(),
      ...(x.prevSeats ? { seats: x.prevSeats, prevSeats: deleteField() } : {}), ...(x.prevGame ? { game: x.prevGame, prevGame: deleteField() } : {}), tBlocked: deleteField() } }, { merge: true }).catch(fail);
    setOpen(n, false); }
  /* Undo a table break (Live Control): make it a tournament table again and open it. */
  function retake(n) { const x = merged()[n] || {}; if (isTT(x)) return; const tg = halfMoon(x) && x.game !== "Poker";
    setDoc(LISTDOC, { [n]: { tourney: true, variant: "Tournament", stakes: "", prevVariant: x.variant || "", prevStakes: x.stakes || "", mustMove: false, mmInto: "",
      seats: seatsOf(capOf(x)), prevSeats: x.seats || seatsOf(9), ...(tg ? { game: "Poker", prevGame: x.game } : {}) } }, { merge: true }).catch(fail);
    setOpen(n, true); }
  const flash = a => { const v = (a || []).map(Number); if (JSON.stringify(v) === JSON.stringify(flashT)) return; flashT = v; draw(); };
  return { draw, list: () => tlist, ref: LISTDOC, release, retake, flash };
}
