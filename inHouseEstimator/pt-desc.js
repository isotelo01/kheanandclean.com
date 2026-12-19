/* Player Tracker: describe a player (MTL descriptions). A quick form like an ID: fill in whatever you can see,
   skip the rest. askDesc("Name") resolves to one line ("Hair: brown · Height: about 5'10" · ...") or null if cancelled. */
const FIELDS = [
  ["Gender", ""], ["Age (about)", "like 40s"], ["Height", "like 5'10\""], ["Build", "like heavy, thin"],
  ["Hair", "color and style"], ["Eyes", ""], ["Skin", ""], ["Facial hair", ""],
  ["Glasses / makeup", ""], ["Hat", ""], ["Top", "shirt, jacket, color"], ["Bottoms", "pants, shorts, color"],
  ["Shoes", ""], ["Tattoos / marks", ""], ["Jewelry", ""], ["Other", "anything else"]
];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function askDesc(name, start = "") {
  return new Promise(done => {
    const bg = document.createElement("div");
    bg.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px";
    bg.innerHTML = `<div style="background:#0b1220;border:1px solid #E3B64A;border-radius:14px;padding:14px 16px;max-width:620px;width:100%;max-height:92vh;overflow:auto;color:#fff;font:15px/1.4 system-ui,sans-serif">
      <div style="display:flex;align-items:center;margin-bottom:6px"><b style="flex:1;color:#E3B64A;font-size:18px">Describe ${esc(name || "the player")}</b><button type="button" data-x style="background:none;border:0;color:rgba(255,255,255,.7);font-size:26px;cursor:pointer">&times;</button></div>
      <div style="font-size:13px;color:rgba(255,255,255,.6);margin-bottom:8px">Fill in what you can see. Skip the rest.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px">${FIELDS.map(([k, ph], i) =>
        `<label style="display:grid;gap:2px;font-size:12px;color:#E3B64A;font-weight:700">${esc(k)}<input data-f="${i}" placeholder="${esc(ph)}" autocomplete="off" style="background:#000;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:8px;padding:7px 9px;font:15px system-ui,sans-serif"></label>`).join("")}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" data-x style="background:none;color:#E3B64A;border:1px solid #E3B64A;border-radius:999px;padding:8px 14px;font:700 14px system-ui,sans-serif;cursor:pointer">Cancel</button>
        <button type="button" data-ok style="background:#E3B64A;color:#000;border:0;border-radius:999px;padding:8px 16px;font:700 14px system-ui,sans-serif;cursor:pointer">Save description</button></div></div>`;
    document.body.appendChild(bg);
    /* An earlier description ("Hair: brown · Top: red hoodie") fills its boxes back in. */
    String(start || "").split(" · ").forEach(part => { const m = part.match(/^([^:]+):\s*(.*)$/), i = m ? FIELDS.findIndex(([k]) => k === m[1]) : -1;
      const el = bg.querySelector(`[data-f="${i >= 0 ? i : FIELDS.length - 1}"]`); if (el && (m ? m[2] : part).trim()) el.value = el.value ? el.value + ", " + (m ? m[2] : part) : (m ? m[2] : part); });
    const first = bg.querySelector("input"); if (first) first.focus();
    const close = v => { bg.remove(); done(v); };
    const ok = () => { const v = FIELDS.map(([k], i) => [k, bg.querySelector(`[data-f="${i}"]`).value.trim()]).filter(([, x]) => x).map(([k, x]) => k + ": " + x).join(" · ");
      if (!v) { first.focus(); return; } close(v); };
    bg.addEventListener("click", e => { if (e.target.closest("[data-x]") || e.target === bg) close(null); else if (e.target.closest("[data-ok]")) ok(); });
    bg.addEventListener("keydown", e => { if (e.key === "Enter") ok(); if (e.key === "Escape") close(null); });
  });
}
