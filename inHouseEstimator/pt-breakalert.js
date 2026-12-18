/* Table break alert for the dealer screens (Dealer Control, the tournament Dealer Screen): when Live Control breaks this
   table, a big screen shows "TABLE BREAK" and where each player goes (their new table and seat). It stays up until the
   dealer holds the X for 3 seconds (the only way out); gone if the break is undone. From playerTracker/tclock brkUndo { key: { n, at, moves } }.
   watch(onClock): subscribe to the tclock doc and call back with its data. table(): this screen's table number.
   nameOf(c, key): a player's name. isOut(c, key): busted already? bust(c, key): bust them (busted on the last hand
   here: they don't go to the new seat). */
export function breakAlert({ watch, table, nameOf, isOut, bust }) {
  let clocks = {}, seenAt = 0, holding = false;
  try { seenAt = +localStorage.getItem("ptBrkSeen") || 0; } catch (e) {}
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.92);display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui;color:#fff";
  document.body.appendChild(box);
  const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function draw() {
    if (holding) return;   // don't rebuild under a finger holding the X
    const T = +table(), all = clocks.brkUndo || {};
    const hit = Object.entries(all).find(([, b]) => b && +b.n === T && b.at > seenAt && Date.now() - b.at < 3 * 3600000);
    if (!hit) { box.style.display = "none"; return; }
    const [key, b] = hit;
    const rows = (b.moves || []).slice().sort((x, y) => String(x.to).localeCompare(String(y.to), undefined, { numeric: true }));
    box.innerHTML = `<div style="max-width:720px;width:100%;text-align:center">
      <div style="font-size:clamp(40px,9vw,90px);font-weight:900;color:#f87171;letter-spacing:4px">TABLE BREAK</div>
      <div style="font-size:clamp(16px,3vw,24px);opacity:.8;margin-bottom:14px">Table ${T} is breaking. Send each player to their new seat:</div>
      <div style="max-height:60vh;overflow:auto;text-align:left;font-size:clamp(20px,3.6vw,34px)">${rows.map(m => `<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 6px;border-top:1px solid rgba(255,255,255,.15)">
        <b style="flex:1${isOut && isOut(m.c, key) ? ";opacity:.4;text-decoration:line-through" : ""}">${esc(nameOf(m.c, key) || m.c)}</b>
        ${isOut && isOut(m.c, key) ? `<span style="color:#f87171;font-weight:800">Busted</span>` : `<span style="color:#facc15;font-weight:800">${esc(String(m.to).replace(", seat ", " · Seat "))}</span>
        ${bust ? `<button data-bbust="${esc(m.c)}" style="position:relative;overflow:hidden;padding:6px 14px;border:0;border-radius:10px;background:#b91c1c;color:#fff;font:800 16px system-ui;touch-action:none;user-select:none;-webkit-user-select:none"><span class="bf" style="position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,255,255,.35)"></span><span style="position:relative">Bust</span></button>` : ""}`}</div>`).join("")}</div>
      ${bust ? `<div style="margin-top:6px;opacity:.6;font-size:14px">Busted on the last hand? Hold Bust 3 seconds.</div>` : ""}
      <div style="margin-top:10px;opacity:.6;font-size:14px">Hold the X for 3 seconds to close</div></div>
      <button id="brkX" aria-label="Close (hold 3 seconds)" style="position:absolute;top:calc(env(safe-area-inset-top) + 14px);right:14px;width:64px;height:64px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:#111;color:#fff;font:800 30px system-ui;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none">
        <span id="brkFill" style="position:absolute;left:0;bottom:0;width:100%;height:0;background:rgba(248,113,113,.7)"></span><span style="position:relative">&times;</span></button>`;
    box.style.display = "flex";
    /* Hold the X 3 seconds (the red fills up); let go early and it stays. */
    const x = box.querySelector("#brkX"), fill = box.querySelector("#brkFill"); let tm = null;
    const stop = () => { holding = false; clearTimeout(tm); fill.style.transition = "none"; fill.style.height = "0"; };
    x.addEventListener("pointerdown", e => { e.preventDefault(); holding = true; fill.style.transition = "height 3s linear"; fill.style.height = "100%";
      tm = setTimeout(() => { holding = false; seenAt = b.at; try { localStorage.setItem("ptBrkSeen", String(b.at)); } catch (er) {} draw(); }, 3000); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => x.addEventListener(ev, stop));
    /* Bust (hold 3 seconds): busted on the last hand at this table, so they don't go to their new seat. */
    box.querySelectorAll("[data-bbust]").forEach(bb => { const f = bb.querySelector(".bf"); let t2 = null;
      const st = () => { holding = false; clearTimeout(t2); f.style.transition = "none"; f.style.width = "0"; };
      bb.addEventListener("pointerdown", e => { e.preventDefault(); holding = true; f.style.transition = "width 3s linear"; f.style.width = "100%";
        t2 = setTimeout(() => { holding = false; bust(bb.dataset.bbust, key); setTimeout(draw, 300); }, 3000); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(ev => bb.addEventListener(ev, st)); bb.addEventListener("contextmenu", e => e.preventDefault()); });
    x.addEventListener("contextmenu", e => e.preventDefault());
  }
  watch(v => { clocks = v || {}; draw(); });
  setInterval(draw, 30000);
  return { draw };
}
