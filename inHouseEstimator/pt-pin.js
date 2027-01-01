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
export const HOME = { floor: "player-tracker-hub.html", dual: "player-tracker-hub.html", shiftmgr: "player-tracker-hub.html", gm: "player-tracker-hub.html", runner: "floor-alerts.html?runner",
  cage: "cage.html", dealer: "dealers.html", server: "servers.html", td: "tournament-hub.html" };
export const HOME_PAGES = { "player-tracker-hub.html": "Hub", "waitlist.html": "Floor Control", "floor.html": "Floor Plan", "floor-alerts.html": "Floor Alerts", "floor-alerts.html?runner": "Chip Runner",
  "cage.html": "Cage", "dealers.html": "Dealers", "dealer-table.html": "Dealer Control", "servers.html": "Servers", "tournament-hub.html": "Tournaments", "gm.html": "General Manager" };

/* Their own pick, else their role's page. Managers go to the hub: a pick of theirs counts once it's made since then (hub: 1). */
export const landsOn = (role, pr = {}) => (pr.home && (pr.hub || !FLOOR_ROLES.includes(role)) ? pr.home : HOME[role]) || "player-tracker-hub.html";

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
/* What each job can open. null = everything. Only pages on the hub are limited, and only while somebody is signed in on the
   screen (nobody signed in = open, for testing). Everybody can always open the hub and Staff. pt-gate.js does the stopping. */
const NOT_FLOOR = ["gm.html", "data-sheets.html", "last-year.html", "labor.html", "shifts.html", "player-import.html", "player-analytics.html", "casino-sim.html", "player-tracker.html", "test-logins.html", "demo-script.html", "player-tracker-hardware.html", "network.html", "install.html", "pt-settings.html"];
const HUB_PAGES = [...NOT_FLOOR, "cage.html", "dealer-rotation.html", "rotation-demo.html", "dealer-schedule.html", "dealer-table.html", "dealers.html", "floor-alerts.html", "floor-display.html", "floor.html", "game-map.html", "happened.html", "game-profiles.html", "games.html", "kitchen.html",
  "lucky-chip.html", "players.html", "promotions.html", "security.html", "servers.html", "tournament-calendar.html", "tournament-hub.html", "waitlist-display.html", "waitlist.html"];
const FLOOR_PAGES = HUB_PAGES.filter(p => !NOT_FLOOR.includes(p));
export const CAN_OPEN = { gm: null, shiftmgr: HUB_PAGES.filter(p => p !== "gm.html"), floor: FLOOR_PAGES, dual: FLOOR_PAGES,
  td: ["tournament-hub.html", "tournament-calendar.html", "waitlist.html", "waitlist-display.html", "floor.html", "floor-display.html", "dealer-table.html", "dealer-schedule.html", "players.html", "promotions.html"],
  cage: ["cage.html", "floor-alerts.html", "players.html", "promotions.html", "lucky-chip.html"],
  runner: ["floor-alerts.html", "floor.html"], dealer: ["dealers.html", "dealer-table.html"], server: ["servers.html", "kitchen.html"] };
export const canOpen = (role, page) => { const L = CAN_OPEN[role], p = String(page || "").split(/[?#]/)[0]; return !L || !HUB_PAGES.includes(p) || L.includes(p); };
/* What each job does, for the simulation. A first draft to correct. */
export const DUTIES = {
  gm: ["Runs the whole casino; every manager answers to them", "Reviews the daily reports, cash and labor", "Sets promotions, limits and budgets", "Hires, and approves the big decisions"],
  shiftmgr: ["Runs the casino for one shift: floor, cage, security and the restaurant", "Backs up the floor man on disputes and barred players", "Watches staffing: calls people in or sends them home early", "Reviews MTLs, incidents and big wins and losses", "Hands the shift over to the next manager"],
  floor: ["Runs the games for one shift", "Opens and closes tables, and works the wait lists", "Seats and moves players", "Pushes the dealers and gives breaks", "Makes rulings and settles disputes", "Approves fills and picks up dealers' cash", "Logs buy-ins and describes players for MTLs", "Fixes players' hours and approves comps"],
  dual: ["Deals some shifts and runs the floor on others", "On the floor, does everything a floor manager does"],
  td: ["Sets up tournaments: buy-ins, blinds, payouts", "Signs up and seats players", "Runs the clock, balances and breaks tables", "Makes tournament rulings", "Pays out the winners with the cage"],
  cage: ["Sells and cashes chips", "Handles player accounts (front money)", "Sends fills to the tables", "Counts the drawer at shift change", "Logs cash for MTLs"],
  runner: ["Brings chips to the tables", "Sells chips to players at the table", "Brings dealers' extra cash to the cage"],
  dealer: ["Deals the game and protects the pot", "Takes the drop", "Logs buy-ins and wagers", "Calls the floor for disputes and fills"],
  server: ["Takes food and drink orders on the floor", "Brings orders out from the kitchen"] };
/* Off to the side: not staff yet, nothing uses them. The shift manager is over the restaurant manager. */
export const RESTAURANT = [["Restaurant manager", "Runs the restaurant; answers to the shift manager"], ["Kitchen manager / head chef", "Runs the kitchen: menu, ordering, food cost"], ["Sous chef", "Second in charge in the kitchen"], ["Line cook", "Cooks the orders"], ["Prep cook", "Gets the food ready ahead of time"], ["Dishwasher", "Dishes and kitchen cleanup"], ["Host", "Seats guests"], ["Busser", "Clears and resets tables"], ["Bartender", "Makes the drinks"]];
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
   Just the PIN: it says who they are. A name is asked for only when it doesn't (two people picked the same PIN). 0000, before they set their own, is approved as "Floor". */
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
      <div data-nm hidden><input data-n list="ptFloorNames" placeholder="Your name" aria-label="Your name" autocomplete="off" style="${inp}"><datalist id="ptFloorNames">${floorNames.map(n => `<option value="${n}">`).join("")}</datalist></div>
      <div data-d role="status" aria-label="PIN" style="background:#000;border:1px solid rgba(255,255,255,.3);border-radius:10px;font:700 30px/48px monospace;letter-spacing:10px;height:50px;margin-top:6px"></div>
      <div data-m style="color:#f87171;font-size:14px;min-height:20px"></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px">${["1","2","3","4","5","6","7","8","9","C","0","⌫"].map(k => `<button type="button" data-k="${k}" style="background:#0b1220;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:14px 0;font:700 22px system-ui,sans-serif;cursor:pointer">${k}</button>`).join("")}</div>
      <button type="button" data-go style="margin-top:10px;width:100%;background:#E3B64A;color:#000;border:0;border-radius:999px;padding:12px;font:700 16px system-ui,sans-serif;cursor:pointer">Approve</button>
      <button type="button" data-x style="margin-top:8px;width:100%;background:none;color:#E3B64A;border:1px solid #E3B64A;border-radius:999px;padding:10px;font:700 15px system-ui,sans-serif;cursor:pointer">Cancel</button></div>`;
    document.body.appendChild(box);
    let pin = "", who = mine;
    const D = box.querySelector("[data-d]"), M = box.querySelector("[data-m]"), N = box.querySelector("[data-n]");
    const show = () => { D.innerHTML = pin ? "&bull;".repeat(pin.length) : `<span style="font:600 18px/48px system-ui,sans-serif;letter-spacing:0;color:rgba(255,255,255,.6)">PIN</span>`; }; show();
    const end = v => { box.remove(); removeEventListener("keydown", key, true); done(v); };
    const go = async () => {
      if (!pin) { M.textContent = "Put in your PIN."; return; }
      let id = who || (box.querySelector("[data-nm]").hidden ? null : findStaff(N.value));
      if (!id && box.querySelector("[data-nm]").hidden) { const L = []; for (const x of Object.keys(staff)) if (isFloor(staff[x].role) && await pinOk(pins, x, pin)) L.push(x);   // whose PIN is it?
        if (!L.length) { pin = ""; show(); M.textContent = "Wrong PIN."; return; } const own = L.filter(x => pins[x] && pins[x].h); if (L.length > 1 && !own.length) { approved = { id: "", name: "Floor", until: Date.now() + HOLD }; return end(approved); }   // 0000, before they set their own: it can't say who, so it's just "Floor"
        if (own.length > 1) { box.querySelector("[data-nm]").hidden = false; N.focus(); M.textContent = "More than one person has that PIN. Type your name."; return; } id = own[0] || L[0]; }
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
      if (e.target.closest("[data-other]")) { e.preventDefault(); who = null; box.querySelector("[data-who]").innerHTML = ""; return; }
      const k = e.target.closest("[data-k]"); if (k) { press(k.dataset.k); return; }
      if (e.target.closest("[data-go]")) go(); else if (e.target.closest("[data-x]") || e.target === box) end(null);
    });
  });
}
