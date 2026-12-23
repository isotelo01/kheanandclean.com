/* Staff sign-in and floor approval (PIN).
   - Every staff member signs in with their name and a PIN. Everyone's PIN is 0000 until they change it (Staff Logins page).
   - Signed in, they go straight to their own page (their preference): floor -> their Floor Control layout, chip runner ->
     the runner screen, cage -> Cage, dealer -> Dealers, and so on.
   - Floor approval: adding time to a player, or opening the MTL / SAR stuff, needs a floor person's PIN (floor managers,
     dual rates, shift managers, the GM). An approval lasts 10 minutes on that screen.
   Saved per casino:
     playerTracker/staffPins  { id: { h: sha256(casino|id|pin), at } }     the PIN itself is never saved
     playerTracker/staffPrefs { id: { home: "waitlist.html", layout: "<floor layout id>" } }
   Signed-in person on this device: localStorage "ptStaff_<casino>" = { id, name, role }. */
import { DEALERS, DUAL, RUNNERS, FLOOR, SHIFTMGR, CAGE, SERVERS, TDS, GM, CASINO } from "./pt-people.js";

export const DEFAULT_PIN = "0000", TEST_PASS = "test";   // until someone sets their own: "test" on the sign-in page, 0000 on the number-only approval keypad
export const FLOOR_ROLES = ["floor", "dual", "shiftmgr", "gm"];
export const ROLE_NAME = { floor: "Floor manager", dual: "Dual rate (dealer / floor)", shiftmgr: "Shift manager", gm: "General manager",
  runner: "Chip runner", cage: "Cage cashier", dealer: "Dealer", server: "Server", td: "Tournament director" };
/* Where each role goes after signing in, unless they picked their own. */
export const HOME = { floor: "waitlist.html", dual: "waitlist.html", shiftmgr: "waitlist.html", gm: "gm.html", runner: "floor-alerts.html?runner",
  cage: "cage.html", dealer: "dealers.html", server: "servers.html", td: "tournament-hub.html" };
export const HOME_PAGES = { "waitlist.html": "Floor Control", "floor.html": "Floor Plan", "floor-alerts.html": "Floor Alerts", "floor-alerts.html?runner": "Chip Runner",
  "cage.html": "Cage", "dealers.html": "Dealers", "dealer-table.html": "Dealer Control", "servers.html": "Servers", "tournament-hub.html": "Tournaments", "gm.html": "General Manager" };

/* Everyone on staff at this casino: id -> { name, role }. */
export function allStaff() {
  const out = {}, put = (o, role) => Object.entries(o || {}).forEach(([id, n]) => { if (!out[id]) out[id] = { name: n, role }; });
  (DUAL || []).forEach(id => { if (DEALERS && DEALERS[id]) out[id] = { name: DEALERS[id], role: "dual" }; });
  put(FLOOR, "floor"); put(SHIFTMGR, "shiftmgr"); put(GM, "gm"); put(RUNNERS, "runner"); put(CAGE, "cage"); put(DEALERS, "dealer"); put(SERVERS, "server"); put(TDS, "td");
  return out;
}
/* Who can change whose login (and add or remove them): the GM everybody, a shift manager everybody under them, a floor manager or dual rate everybody under them. */
const RANK = { gm: 3, shiftmgr: 2, floor: 1, dual: 1 };
export const canManage = (mine, theirs) => mine === "gm" || (RANK[mine] || 0) > (RANK[theirs] || 0);
export const isFloor = role => FLOOR_ROLES.includes(role);
export async function pinHash(id, pin) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(CASINO + "|" + id + "|" + pin));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
/* Is this the person's password / PIN? None set yet: test (or 0000). */
export async function pinOk(pins, id, pin) { const v = (pins || {})[id]; return v && v.h ? v.h === await pinHash(id, pin) : pin === DEFAULT_PIN || String(pin).toLowerCase() === TEST_PASS; }
/* Find a staff member by a typed name (exact first, then the only one it starts / is in). */
export function findStaff(typed) {
  const q = String(typed || "").trim().toLowerCase(); if (!q) return null;
  const S = Object.entries(allStaff());
  const hit = S.filter(([, p]) => p.name.toLowerCase() === q); if (hit.length) return hit[0][0];
  const part = S.filter(([id, p]) => p.name.toLowerCase().includes(q) || id.toLowerCase() === q); return part.length === 1 ? part[0][0] : null;
}

const KEY = "ptStaff_" + CASINO;
export function signedIn() { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && v.id ? v : null; } catch (e) { return null; } }
export function signIn(id) { const p = allStaff()[id]; if (!p) return null; const v = { id, name: p.name, role: p.role }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} return v; }
export function signOut() { try { localStorage.removeItem(KEY); } catch (e) {} }

const HOLD = 10 * 60000;
let approved = null;   // { id, name, until }
export const floorApproved = () => approved && approved.until > Date.now() ? approved : null;

/* Floor approval: askPin({ db, doc, getDoc }, "Add time to Jane S.") -> { id, name } or null.
   The floor person signed in on this screen just types their PIN; anyone else types their name too. */
export async function askPin(fb, why) {
  const a = floorApproved(); if (a) { a.until = Date.now() + HOLD; return a; }
  const snap = await fb.getDoc(fb.doc(fb.db, "playerTracker", "staffPins")).catch(() => null);
  const pins = (snap && snap.exists() && snap.data()) || {}, staff = allStaff(), me = signedIn();
  const mine = me && staff[me.id] && isFloor(staff[me.id].role) ? me.id : null;
  const floorNames = Object.entries(staff).filter(([, p]) => isFloor(p.role)).map(([, p]) => p.name).sort();
  return new Promise(done => {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:16px;font:16px/1.4 system-ui,-apple-system,sans-serif;color:#fff";
    const inp = "background:#000;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:10px;padding:10px;font:inherit;width:100%;box-sizing:border-box";
    box.innerHTML = `<div style="background:#172239;border:1px solid #E3B64A;border-radius:14px;padding:18px;width:100%;max-width:330px;text-align:center">
      <div style="color:#E3B64A;font-size:20px;font-weight:700">Floor approval</div><div style="font-size:14px;opacity:.75;margin-bottom:10px">${why || ""}</div>
      <div data-who style="margin-bottom:8px">${mine ? `<b>${staff[mine].name}</b> <a href="#" data-other style="color:#E3B64A;font-size:13px">Not you?</a>` : ""}</div>
      <div data-nm ${mine ? "hidden" : ""}><input data-n list="ptFloorNames" placeholder="Floor name" autocomplete="off" style="${inp}"><datalist id="ptFloorNames">${floorNames.map(n => `<option value="${n}">`).join("")}</datalist></div>
      <div data-d style="font:700 30px monospace;letter-spacing:10px;min-height:42px;margin-top:6px">&nbsp;</div>
      <div data-m style="color:#f87171;font-size:14px;min-height:20px"></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px">${["1","2","3","4","5","6","7","8","9","C","0","⌫"].map(k => `<button type="button" data-k="${k}" style="background:#0b1220;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:14px 0;font:700 22px system-ui,sans-serif;cursor:pointer">${k}</button>`).join("")}</div>
      <button type="button" data-go style="margin-top:10px;width:100%;background:#E3B64A;color:#000;border:0;border-radius:999px;padding:12px;font:700 16px system-ui,sans-serif;cursor:pointer">Approve</button>
      <button type="button" data-x style="margin-top:8px;width:100%;background:none;color:#E3B64A;border:1px solid #E3B64A;border-radius:999px;padding:10px;font:700 15px system-ui,sans-serif;cursor:pointer">Cancel</button></div>`;
    document.body.appendChild(box);
    let pin = "", who = mine;
    const D = box.querySelector("[data-d]"), M = box.querySelector("[data-m]"), N = box.querySelector("[data-n]");
    const show = () => { D.innerHTML = pin ? "&bull;".repeat(pin.length) : "&nbsp;"; };
    const end = v => { box.remove(); removeEventListener("keydown", key, true); done(v); };
    const go = async () => {
      const id = who || findStaff(N.value);
      if (!id || !staff[id]) { M.textContent = "Type your name."; return; }
      if (!isFloor(staff[id].role)) { M.textContent = staff[id].name + " isn't floor. A floor person has to approve."; return; }
      if (!(await pinOk(pins, id, pin))) { pin = ""; show(); M.textContent = "Wrong PIN."; return; }
      approved = { id, name: staff[id].name, until: Date.now() + HOLD }; end(approved);
    };
    const press = k => { M.textContent = ""; if (k === "C") pin = ""; else if (k === "⌫") pin = pin.slice(0, -1); else if (pin.length < 6) pin += k; show(); };
    const key = e => { if (e.target === N) { if (e.key === "Enter") { e.preventDefault(); go(); } return; }
      if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("⌫"); else if (e.key === "Enter") go(); else if (e.key === "Escape") end(null); };
    addEventListener("keydown", key, true);
    box.addEventListener("click", e => {
      if (e.target.closest("[data-other]")) { e.preventDefault(); who = null; box.querySelector("[data-who]").innerHTML = ""; box.querySelector("[data-nm]").hidden = false; N.focus(); return; }
      const k = e.target.closest("[data-k]"); if (k) { press(k.dataset.k); return; }
      if (e.target.closest("[data-go]")) go(); else if (e.target.closest("[data-x]") || e.target === box) end(null);
    });
    if (!mine) N.focus();
  });
}
