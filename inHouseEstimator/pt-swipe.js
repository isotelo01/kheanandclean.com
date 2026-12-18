/* Whole-screen swipe between pages (Dealer Control <-> the tournament Dealer Screen): the page follows the finger;
   let go past a third of the screen and it slides the rest of the way and opens the other page, else it springs back.
   swipeTo({ dir: -1 (swipe left) | 1 (swipe right), url: () => address or "" to ignore, skip: () => true to ignore }). */
export function swipeTo({ dir, url, skip }) {
  let x0 = null, y0 = 0, dx = 0, on = false, id = null;
  /* Sideways finger moves come to the page (not taken by the browser as a pan, which cancels the swipe); up-down scrolling still works. */
  document.documentElement.style.touchAction = "pan-y"; if (document.body) document.body.style.touchAction = "pan-y";
  const el = document.documentElement, set = (x, t) => { el.style.transition = t ? "transform .22s ease-out" : "none"; el.style.transform = x ? `translateX(${x}px)` : ""; };
  addEventListener("pointerdown", e => { if ((skip && skip(e)) || !url()) return; x0 = e.clientX; y0 = e.clientY; dx = 0; on = false; id = e.pointerId; }, { passive: true });
  addEventListener("pointermove", e => {
    if (x0 === null || e.pointerId !== id) return; dx = e.clientX - x0; const dy = e.clientY - y0;
    if (!on) { if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx)) { x0 = null; return; } if (Math.abs(dx) < 24 || Math.sign(dx) !== dir) return; on = true; }
    set(dir * Math.max(0, dir * dx));
  }, { passive: true });
  const end = () => {
    if (x0 === null) return; x0 = null; if (!on) return; on = false;
    if (dir * dx > innerWidth / 3) { const u = url(); set(dir * innerWidth, true); setTimeout(() => { location.href = u; }, 200); }
    else set(0, true);
  };
  addEventListener("pointerup", end); addEventListener("pointercancel", end);
  addEventListener("click", e => { if (Math.abs(dx) > 24) { e.stopPropagation(); e.preventDefault(); dx = 0; } }, true);   // a swipe isn't a tap
}
