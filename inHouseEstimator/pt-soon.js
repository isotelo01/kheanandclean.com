/* Two small helpers for the Player Tracker screens.
   soon(fn): redraw at most once per moment. Ten updates landing together make one redraw instead of ten, and a slow tablet
   gets more breathing room between redraws. Taps still draw right away (they call the page's own draw).
   toast(text, { undo }): the bar at the bottom that says what was just saved, with an Undo button for a few seconds. */
export function soon(fn) {
  let t = 0, cost = 0;
  return () => { if (t) return; t = setTimeout(() => { t = 0; const a = performance.now(); try { fn(); } finally { cost = performance.now() - a; } }, Math.min(700, Math.max(60, cost * 3))); };
}
let box = null, timer = 0;
export function toast(text, { undo, bad, ms = 7000 } = {}   /* bad: it did not happen (orange, no check mark) */) {
  if (box) box.remove(); clearTimeout(timer);
  box = document.createElement("div"); box.id = "ptToast"; box.setAttribute("role", "status");
  box.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99;display:flex;align-items:center;gap:14px;max-width:92%;background:#0b1220;color:#fff;border:2px solid #4ade80;border-radius:14px;padding:12px 16px;font:700 18px/1.25 system-ui,-apple-system,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.6)";
  const s = document.createElement("span"); s.textContent = (bad ? "" : "\u2713 ") + text; if (bad) box.style.borderColor = "#fb923c"; box.appendChild(s);
  if (undo) { const b = document.createElement("button"); b.type = "button"; b.textContent = "Undo"; b.style.cssText = "background:#E3B64A;color:#000;border:0;border-radius:999px;padding:10px 18px;min-height:44px;font:700 16px system-ui,sans-serif;cursor:pointer";
    b.onclick = () => { box && box.remove(); box = null; undo(); }; box.appendChild(b); }
  document.body.appendChild(box); timer = setTimeout(() => { if (box) box.remove(); box = null; }, ms);
}
/* Put html in a box only when it's different: nothing under a finger or an open drop-down gets swapped out for no reason. */
export const setH = (el, h) => { if (el && el._h !== h) { el._h = h; el.innerHTML = h; return true; } return false; };
