/* Big Blind and Player Tracker, on one computer: no internet, no accounts, nothing to install. Same program, two versions:
   - Serves the pages to every tablet, phone and TV on the same Wi-Fi.
   - Keeps all the data on this computer (data/data.json, see store.mjs).
   - Big Blind (demo): the three test casinos. It runs them, whether or not a screen is open.
   - Player Tracker (blank): runs nothing. It connects to Big Blind and shows what happens there (far.mjs), and a casino can be set up in it too.
   The packages are made by build.mjs. It also runs straight from the website folder:  node local-server/server.js
   Options:  --port 8080   --open (open the browser)   --data <folder>   --blank   --no-sim
             --cloud (website folder only: stay in step with the online copy, see cloud-sync.js) */
import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { register } from "node:module";
import { openStore, moveUp } from "./store.mjs";
import { accept } from "./ws.mjs";
import { openDoor, look, turnOn, tunnel } from "./door.mjs";
import { settle } from "./update.mjs";
import { openFar } from "./far.mjs";
import { transform, PAGES, TOP } from "./transform.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), has = k => process.argv.includes("--" + k), arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const SITE = path.join(HERE, "site"), PACKED = fs.existsSync(SITE), WEB = path.join(HERE, "..");   // packed: the pages are in site/. Otherwise they're the website's own files.
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8")); } catch (e) { return d; } };
const VERSION = readJ("version.json", {}), VER = VERSION.made || "";   // when this copy was made
let newer = "";   // a newer version on the website, if there is one
const DEMO = !has("blank") && readJ("version.json", { demo: true }).demo, DATA = path.resolve(arg("data", path.join(HERE, PACKED ? "../data" : "data")));
process.on("uncaughtException", e => console.error("Something went wrong, still running:", e)); process.on("unhandledRejection", e => console.error("Something went wrong, still running:", e));

/* ---- the casinos: the three test ones (demo), plus any set up here ---- */
const S = openStore(DATA), PT = "playerTracker/", REG = "local/casinos", DAY = 864e5;
const BUILT = DEMO ? { edh: "EDH Casino", capitol: "Capitol Casino", parkwest: "Park West Cordova Casino" } : {};
const mine = () => S.read(REG) || {}, own = p => Object.keys(mine()).some(id => p.startsWith(PT + id + "_"));   // a document that belongs to a casino set up here
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const LIVE = /^playerTracker\/((capitol|parkwest)_)?(poc|guests|waitlist|rotation|tables|tclock|calls|fills|mmalerts|requests|floorAlerts|heat)$/;   // who's sitting where right now
/* The starting data (or the copy brought over from the website): its day becomes today, so the room opens full. */
function putIn(seed) {
  const by = Date.now() - seed.savedAt, days = Math.round((new Date(iso(new Date()) + "T12:00") - new Date(iso(new Date(seed.savedAt)) + "T12:00")) / DAY);
  for (const p in S.docs()) if (p.startsWith(PT) && !own(p)) S.write(p, null);
  for (const [p, d] of Object.entries(seed.docs)) { let to = p, v = d;
    const m = p.match(/^(.*_)(\d{4}-\d\d-\d\d)$/); if (m) { to = m[1] + iso(new Date(new Date(m[2] + "T12:00").getTime() + days * DAY)); v = moveUp(d, by, 1.5e12); }
    else if (LIVE.test(p) || /_?log$/.test(p)) v = moveUp(d, by, 1.5e12);
    S.write(to, v); }
  fillWeeks();
}
/* Dealer schedules of the test casinos: a week nobody filled in gets the last one that was. */
function fillWeeks() { for (const id in BUILT) { const p = PT + (id === "edh" ? "" : id + "_") + "dealerSched", W = (S.read(p) || {}).weeks; if (!W) continue; const add = {}, m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7);
  for (let i = 0; i < 4; i++) { const k = iso(m); if (!W[k] || !Object.keys(W[k]).length) { const src = Object.keys(W).filter(x => x < k && Object.keys(W[x] || {}).length).sort().pop() || Object.keys(W).filter(x => Object.keys(W[x] || {}).length).sort()[0]; if (src) add[k] = W[k] = W[src]; } m.setDate(m.getDate() + 7); }
  if (Object.keys(add).length) S.write(p, { weeks: add }, true); } }
const SEED = path.join(DATA, "my-casinos.json"), seed = () => { for (const f of [SEED, path.join(HERE, "seed.json")]) { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) {} } return null; };
let web = "";   // what happened with the website copy (shown on the title page)
async function bringOver(only) {   // (only: one casino) each casino's setup as it is on the website now: floor plan, tables, walls, game settings, promos. Who's playing here stays.
  const { pullSetup } = await import("./cloud-sync.js"), docs = await pullSetup((BUILT[only] ? [only] : Object.keys(BUILT)).map(id => id === "edh" ? "" : id + "_")); if (!Object.keys(docs).length) throw new Error("nothing is saved there for it");
  const base = seed() || { savedAt: Date.now(), docs: {} }, copy = { ...base, docs: { ...base.docs, ...docs } };   // "Start the demo over" goes back to this one
  fs.writeFileSync(SEED + ".new", JSON.stringify(copy)); fs.renameSync(SEED + ".new", SEED); for (const p in docs) S.write(p, docs[p]); return Object.keys(docs).length;
}
if (DEMO && !has("cloud")) {
  const s = seed();
  if (S.fresh) { if (s) putIn(s);
    if (PACKED && !has("trial")) bringOver().then(n => { web = "Your casinos came over from the website."; console.log(web, n, "documents"); }, () => { web = "Using the built-in setup of your three casinos (no internet yet)."; }); }
  else { const by = Date.now() - S.savedAt; if (S.savedAt && by > 2 * 60000) for (const p of Object.keys(S.docs())) if (LIVE.test(p)) S.write(p, moveUp(S.docs()[p], by, S.savedAt - 2 * DAY)); fillWeeks(); }   // turned off for a while: the room picks up where it left off
  setInterval(fillWeeks, 6 * 3600000);
}
/* The seat sensor sends its readings to the website when it can't find this computer: pick them up there. */
let seatIn = null; if (DEMO && !has("trial")) { const { pullDoc } = await import("./cloud-sync.js"); let lively = 0; const poll = async () => { try { const d = await pullDoc("sensors"); for (const [k, m] of Object.entries(d || {})) { if (!/^\d{1,3}_\d{1,2}$/.test(k) || !m || !(m.at > (((S.read(PT + "sensors") || {})[k] || {}).at || 0))) continue; seatIn(k, m, m.at); } if (Object.values(d || {}).some(m => m && Date.now() - m.at < 120000)) lively = Date.now(); } catch (e) {} setTimeout(poll, Date.now() - lively < 600000 ? 5000 : 60000); };   // one missed answer used to mean a whole minute off, and the seat showed Offline
  setTimeout(poll, 8000); }
let cloud = null;
if (has("cloud") && !PACKED) { const { startCloudSync } = await import("./cloud-sync.js"), ears = []; const w = S.write; S.write = (p, ...a) => { w(p, ...a); ears.forEach(f => f(p)); };
  cloud = startCloudSync({ read: S.read, write: S.write, watch: f => ears.push(f) }); console.log("Checking the cloud for the latest data..."); await cloud.ready; }
const far = DEMO ? null : openFar(S);   // Player Tracker's line to Big Blind
const FARC = () => far ? far.casinos() : {};
globalThis.__localStore = { read: S.read, write: S.write, listen: S.listen };

/* ---- setting up a casino ---- */
const GAMES = { bj: ["Blackjack", "BJ"], bac: ["Baccarat", "BAC"], tcp: ["Three Card Poker", "TCP"], uth: ["Ultimate Texas Hold'em", "UTH"], pg: ["Pai Gow", "PG"], pk: ["Poker", "PK"] };
const ROLES = { dealers: [1001, ""], floor: [201, "F"], shiftmgr: [301, "M"], runners: [101, "R"], cage: [701, "C"], servers: [501, "S"] };
const txt = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
function staffFrom(lists, old = {}) {   // names -> { number: name }. Somebody who was already there keeps their number.
  const out = {}; for (const [r, [n0, pre]] of Object.entries(ROLES)) { const was = Object.entries(old[r] || {}), used = new Set(was.map(([k]) => k)), o = out[r] = {}; let n = n0;
    for (const nm of [...new Set((Array.isArray((lists || {})[r]) ? lists[r] : []).map(x => txt(x, 40)).filter(Boolean))].slice(0, 400)) { let k = (was.find(([, x]) => x.toLowerCase() === nm.toLowerCase()) || [])[0]; if (!k) { while (used.has(pre + n)) n++; k = pre + n; used.add(k); } o[k] = nm; } }
  return out;
}
function setUp(m) {
  const name = txt(m.name, 40); if (!name) throw new Error("The casino needs a name.");
  const all = { ...BUILT, ...FARC(), ...Object.fromEntries(Object.entries(mine()).map(([k, v]) => [k, v.name])) };
  if (Object.entries(all).some(([k, n]) => k !== m.id && n.toLowerCase() === name.toLowerCase())) throw new Error("There's already a casino called " + name + ".");
  if (m.id) { const c = mine()[m.id]; if (!c) throw new Error("That casino isn't here anymore."); const all2 = { ...mine(), [m.id]: { ...c, name, staff: staffFrom(m.staff, c.staff) } }; S.write(REG, all2); return { id: m.id, staff: all2[m.id].staff }; }
  const id = "c" + Date.now().toString(36), P = PT + id + "_", list = {}, plan = {}; let n = 0;
  for (const [g, [game, tag]] of Object.entries(GAMES)) for (let i = 1; i <= Math.min(60, Math.max(0, Math.floor(+(m.tables || {})[g]) || 0)); i++) { n++;
    const seats = game === "Poker" ? 9 : 7, S1 = []; for (let k = 1; S1.length < seats; k++) if (!(game === "Baccarat" && k === 4)) S1.push(k);
    list[n] = { game, seats: S1, shape: game === "Poker" ? "oval" : "half", label: tag + i, ...(game === "Poker" ? { variant: "No-Limit Hold'em", stakes: "1/2" } : {}) }; }
  const cols = Math.max(3, Math.ceil(Math.sqrt(n * 1.6))); for (let k = 1; k <= n; k++) plan[k] = { x: 40 + ((k - 1) % cols) * 230, y: 30 + Math.floor((k - 1) / cols) * 215 };
  S.write(P + "tablelist", list); S.write(P + "floorplan", plan); S.write(P + "promoAvail", { _seeded: true }); S.write(P + "promos", { pTopHours: { off: true }, pTopBuyin: { off: true } }); S.write(P + "simlock", { off: true });
  const staff = staffFrom(m.staff); S.write(REG, { ...mine(), [id]: { name, staff, at: Date.now() } }); return { id, staff };
}
function takeDown(id) { const M = { ...mine() }; if (!M[id]) throw new Error("That casino isn't here."); for (const p of Object.keys(S.docs())) if (p.startsWith(PT + id + "_")) S.write(p, null); delete M[id]; S.write(REG, M); }

/* ---- the Network page: how it's all hooked up. Saved only on this computer; the passwords only go to this computer's own screen. ---- */
const NET = "local/network", NETF = ["router", "routerIp", "wifi", "wifiPass", "server", "serverIp", "adminPass", "notes"], SECRET = ["wifiPass", "adminPass"], online = new Map();   // online: one entry per open page
function network(mineToo) {
  const secure = secureUrl(), saved = { server: os.hostname(), ...S.read(NET) }, seen = new Map(); if (!mineToo) SECRET.forEach(k => delete saved[k]);
  for (const d of online.values()) if (!seen.has(d.ip)) seen.set(d.ip, d);
  return { saved, secure, here: mineToo, address: address(), url: address() ? origin() : "", devices: [...seen.values()] };
}
const kindOf = ua => /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet") : /Macintosh/.test(ua) ? "iPad or Mac" : /Windows/.test(ua) ? "Windows computer" : /Linux/.test(ua) ? "Linux computer" : "Device";   // an iPad says it's a Mac

/* A seat sensor's reading: who's sitting, and its numbers. */
seatIn = (k, m, at) => { const n = (v, a, z) => Math.max(a, Math.min(z, +v || 0)); const warm = m.warm === true, was = (S.read(PT + "heat") || {})[k] || {}; if (was.warm !== warm || was.sim !== false || at - (was.at || 0) > 240000) S.write(PT + "heat", { [k]: { warm, at, sim: false } }, true);
      S.write(PT + "sensors", { [k]: { obj: n(m.obj, -70, 400), amb: n(m.amb, -70, 400), warm, sensor: m.sensor === true, delta: n(m.delta, 0, 20), rssi: Math.round(n(m.rssi, -120, 0)), ip: /^[\d.]{7,15}$/.test(m.ip) ? m.ip : "", up: Math.round(n(m.up, 0, 1e9)), at } }, true); };

/* ---- the web server ---- */
const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", webmanifest: "application/json", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
  svg: "image/svg+xml", ico: "image/x-icon", webp: "image/webp", gif: "image/gif", mp3: "audio/mpeg", pdf: "application/pdf", stl: "model/stl", woff2: "font/woff2", txt: "text/plain; charset=utf-8" };
let PORT = +arg("port", DEMO ? 8080 : 8070), door = null;   // each has its own, so both can be on one computer
function address() {   // this computer's address on the Wi-Fi or cable (not a virtual one)
  const A = Object.entries(os.networkInterfaces()).flatMap(([n, L]) => (L || []).filter(i => i.family === "IPv4" && !i.internal && !i.address.startsWith("169.254.")).map(i => ({ n, a: i.address })));
  const bad = x => /docker|veth|virbr|vethernet|vmware|virtualbox|vbox|wsl|tailscale|zerotier|tun|tap/i.test(x.n) ? 2 : /^(192\.168|10\.)/.test(x.a) ? 0 : 1;
  return (A.sort((x, y) => bad(x) - bad(y))[0] || {}).a || ""; }
openFar.address = address;
const origin = () => { const a = address(); return "http://" + (a || "localhost") + ":" + PORT; };
const here = req => { const a = (req.socket.remoteAddress || "").replace(/^::ffff:/, ""); return /^(::1$|127\.)/.test(a) || (a !== "" && a === address()); };   // asked from this computer itself (by localhost or by its own address)
const sameSite = req => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch (e) { return false; } };   // not some other website open in the same browser
const PIECES = { "/": "pages/index.html", "/setup": "pages/setup.html", "/camera": "pages/camera.html" }, page1 = new Set(PAGES);
function find(p) {   // web address -> file
  if (PIECES[p]) return path.join(HERE, PIECES[p]);
  if (TOP.includes(p.slice(1))) return path.join(PACKED ? SITE : WEB, p.slice(1));
  const m = p.match(/^\/(app|images|lib|fb)\/(.+)$/); if (!m) return p === "/favicon.ico" ? path.join(PACKED ? path.join(SITE, "app") : path.join(WEB, "inHouseEstimator"), "img/dino-chip.svg") : null;
  const base = m[1] === "fb" ? path.join(HERE, "fb") : PACKED ? path.join(SITE, m[1]) : m[1] === "app" ? path.join(WEB, "inHouseEstimator") : m[1] === "images" ? path.join(WEB, "images") : path.join(HERE, "lib");
  let f = path.join(base, m[2]); if (f !== base && !f.startsWith(base + path.sep)) return null;
  if (m[1] === "app" && !path.extname(f)) f += ".html";
  if (m[1] === "app" && f.endsWith(".html") && !page1.has(path.basename(f, ".html"))) return null;
  return f;
}
const send = (res, code, type, body, more) => { res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", ...more }); res.end(body); };
const json = (res, v, code = 200) => send(res, code, "application/json", JSON.stringify(v));
const SITE_URL = process.env.PT_SITE || "https://kheanandclean.com/inHouseEstimator/";   // the website the test casinos are saved to and copied from
const localJs = fs.readFileSync(path.join(HERE, "local.js"), "utf8");
/* The secure address, for tablets' cameras (https.mjs): the same pages, next to the regular one. */
const isPrivate = a => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a || "");
let CA = null, starting = false, SPORT = +arg("https-port", DEMO ? 8443 : 8453), secureOn = false, certFor = ""; const secureUrl = () => { const a = address(); return CA && secureOn && isPrivate(a) ? "https://" + a + ":" + SPORT : ""; };
const answer = async (req, res) => {
  try {
    const u = new URL(req.url, "http://x"); let p; try { p = decodeURIComponent(u.pathname); } catch (e) { return send(res, 400, TYPES.txt, "Bad address"); }
    if (p.includes("\0")) return send(res, 400, TYPES.txt, "Bad address");
    if (p === "/local.js") { const M = mine(); return send(res, 200, TYPES.js, "window.PT_LOCAL=" + JSON.stringify({ far: Object.keys(FARC()), casinos: { ...BUILT, ...FARC(), ...Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.name])) }, staff: Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.staff])) }).replace(/</g, "\\u003c") + (DEMO ? ";window.PT_SITE=" + JSON.stringify(SITE_URL) : "") + ";window.PT_WEB=" + JSON.stringify(SITE_URL) + ";window.PT_ORIGIN=" + JSON.stringify(origin()) + ";\n" + localJs); }
    if (p === "/api/info") { const M = mine(), busy = id => { const P = PT + (id === "edh" ? "" : id + "_"), x = Object.values(S.read(P + "poc") || {}); return { tables: Object.values(S.read(P + "tables") || {}).filter(t => t && t.open).length, players: x.filter(v => v && v.status === "seated" && v.seat).length }; };
      return json(res, { app: "Player Tracker", ver: VER, newer, secure: secureUrl(), authority: CA ? CA.title : "", secureWhy: secureUrl() ? "" : !address() ? "The computer that runs Player Tracker isn't on a network. Connect it to the router first." : !isPrivate(address()) ? "This only works on a private network, like your own router." : "The secure address didn't start. Restart Player Tracker on the computer.", demo: DEMO, here: here(req), url: address() ? origin() : "", note: web, far: far ? far.info() : null, sim: Object.fromEntries(sims.map(s => [s.id, s.seen])), off: sims.filter(s => (S.read(PT + (s.id === "edh" ? "" : s.id + "_") + "simlock") || {}).off).map(s => s.id), ...(here(req) ? { tunnel, visitors: door ? door.count() : 0 } : {}), casinos: [...(far ? far.list() : []), ...Object.entries(BUILT).map(([id, name]) => ({ id, name, test: true, ...busy(id) })), ...Object.entries(M).sort((a, b) => a[1].at - b[1].at).map(([id, v]) => ({ id, name: v.name, staff: here(req) ? v.staff : undefined, ...busy(id) }))] }); }
    if (p === "/api/ping") return send(res, 200, "application/json", '{"ok":true}', { "Access-Control-Allow-Origin": "*" });   // the camera page's check
    if (p === "/player-tracker.mobileconfig" && CA) return send(res, 200, "application/x-apple-aspen-config", CA.profile());
    if (p === "/player-tracker.crt" && CA) return send(res, 200, "application/x-x509-ca-cert", CA.der, { "Content-Disposition": 'attachment; filename="player-tracker.crt"' });
    if (p === "/api/setup" && req.method === "GET" && DEMO) {   // one casino's setup, for the hub's save button (save-setup.html on the website)
      const id = u.searchParams.get("casino"); if (!here(req) || !BUILT[id]) return json(res, { error: "Do this on the computer that runs Player Tracker." }, 403);
      const { SETUP } = await import("./cloud-sync.js"), P = PT + (id === "edh" ? "" : id + "_"), out = {}; for (const f of Object.keys(S.docs())) if (f.startsWith(P)) { const n = f.slice(P.length); if (SETUP.includes(n) || /^(walls|building)_[\w-]+$/.test(n)) out[n] = S.read(f); }
      return json(res, { casino: id, docs: out }); }
    if (p === "/api/seat" && req.method === "POST") {   // a seat's heat sensor (firmware/seat_module_2): who's sitting, and its readings. Table numbers are EDH's, like before.
      if (req.headers.origin) return json(res, { error: "Not here." }, 403); let b = ""; for await (const c of req) { b += c; if (b.length > 1000) return json(res, { error: "Too big." }, 413); }
      let m; try { m = JSON.parse(b); } catch (e) { return json(res, { error: "?" }, 400); } const k = String(m.seat || ""); if (!/^\d{1,3}_\d{1,2}$/.test(k)) return json(res, { error: "?" }, 400);
      seatIn(k, m, Date.now()); return json(res, { ok: 1 }); }
    if (p === "/api/network" && req.method === "GET") return json(res, network(here(req)));
    if (p.startsWith("/api/") && req.method === "POST") {
      if (!sameSite(req) || !here(req)) return json(res, { error: "Do this on the computer that runs Player Tracker." }, 403);   // nobody on the Wi-Fi can set up, remove or reset a casino
      let b = ""; for await (const c of req) { b += c; if (b.length > 2e6) return json(res, { error: "Too big." }, 413); }
      try { const m = b ? JSON.parse(b) : {};
        if (p === "/api/sim" && BUILT[m.id]) { S.write(PT + (m.id === "edh" ? "" : m.id + "_") + "simlock", { off: m.off === true }, true); return json(res, {}); }
        if (p === "/api/anywhere" && door) return json(res, await turnOn(door.port));
        if (p === "/api/far" && far) return json(res, await far.connect(m, address()));
        if (p === "/api/casino") return json(res, setUp(m)); if (p === "/api/network") { S.write(NET, Object.fromEntries(NETF.map(k => [k, SECRET.includes(k) ? String(m[k] || "").slice(0, 80) : txt(m[k], 300)]))); return json(res, {}); }
        if (p === "/api/remove") { takeDown(m.id); return json(res, {}); }
        if (p === "/api/reset" && DEMO) { const s = seed(); if (!s) throw new Error("There's no starting copy to go back to."); putIn(s); return json(res, {}); }
        if (p === "/api/bring" && DEMO) { try { const n = await bringOver(m.casino); web = "Your casinos came over from the website."; return json(res, { n }); } catch (e) { const why = (e.cause && (e.cause.code || e.cause.message)) || e.message; console.error("Couldn't copy from the website:", e); throw new Error("Couldn't copy from the website (" + why + "). Check the internet and try again."); } }
      } catch (e) { return json(res, { error: e.message }, 400); }
      return json(res, { error: "Not here." }, 404);
    }
    if (p.startsWith("/inHouseEstimator/")) return send(res, 302, TYPES.txt, "", { Location: "/app/" + p.slice(18) + u.search });
    const f = find(p); if (!f) return send(res, 404, TYPES.txt, "Not found");
    fs.readFile(f, (e, buf) => { if (e) return send(res, 404, TYPES.txt, "Not found"); const ext = path.extname(f).slice(1).toLowerCase();
      if (!PACKED && !/^\/(lib|fb|images)\//.test(p) && p.length > 1 && p !== "/setup" && (ext === "html" || ext === "js")) buf = transform(path.basename(f), buf.toString("utf8"));
      send(res, 200, TYPES[ext] || "application/octet-stream", buf, /^\/(images|lib)\//.test(p) ? { "Cache-Control": "max-age=86400" } : {}); });
  } catch (e) { console.error(e); try { send(res, 500, TYPES.txt, "Something went wrong"); } catch (x) {} }
}, server = http.createServer(answer);

/* ---- the live connection: one per page ---- */
const lately = new Map();   // saves already done, so one that's sent again after a dropped connection isn't done twice
const okPath = p => typeof p === "string" && p.startsWith(PT) && p.length < 200;
const live = (req, socket, head) => {
  if (!req.url.startsWith("/live") || !sameSite(req)) return socket.destroy();
  if (far && /[?&]far=1/.test(req.url)) { if (!here(req)) { online.set(socket, { ip: (req.socket.remoteAddress || "").replace(/^::ffff:/, ""), kind: kindOf(req.headers["user-agent"] || "") }); socket.on("close", () => online.delete(socket)); } return far.pass(req, socket, head); }   // a page on one of Big Blind's casinos
  const ip = (req.socket.remoteAddress || "").replace(/^::ffff:/, ""), offs = new Map(), c = accept(req, socket, head, {
    close: () => { online.delete(socket); offs.forEach(f => f()); offs.clear(); },
    message: s => { const m = JSON.parse(s), done = v => { const a = JSON.stringify({ id: m.id, ...v }); if (m.k !== "get" && m.k !== "list") { lately.set(m.id, a); if (lately.size > 5000) lately.delete(lately.keys().next().value); } c.send(a); };
      if (m.k === "sub") return m.p.filter(okPath).slice(0, 200).forEach(p => { if (offs.has(p)) return; const go = (d, raw) => c.send("D" + p + "\n" + raw); offs.set(p, S.listen(p, go)); go(0, JSON.stringify(S.read(p))); });
      if (m.k === "unsub") return m.p.forEach(p => { const f = offs.get(p); if (f) { f(); offs.delete(p); } });
      if (lately.has(m.id)) return c.send(lately.get(m.id));
      if (m.k === "tx") { if (!(m.w || []).every(x => okPath(x.p))) return done({ err: "Not allowed" }); if (Object.entries(m.seen || {}).some(([p, v]) => S.ver(p) !== v)) return done({ done: false }); m.w.forEach(x => S.write(x.p, x.d, x.merge, x.dotted)); return done({ done: true }); }
      if (!okPath(m.p)) return done({ err: "Not allowed" });
      if (m.k === "set") { S.write(m.p, m.d, m.merge, m.dotted); return done({}); }
      if (m.k === "get") return done({ d: S.read(m.p), v: S.ver(m.p) });
      if (m.k === "list") return done({ d: S.list(m.p) }); } });
  if (c && !here(req)) online.set(socket, { ip, kind: kindOf(req.headers["user-agent"] || "") });   // not the server's own screen
};
server.on("upgrade", live);

/* ---- the test casinos, all of them, right here (no browser needed) ---- */
const sims = [];
if (DEMO && !has("no-sim")) {
  register(pathToFileURL(path.join(HERE, "sim-loader.js")));
  const el = () => ({ style: {}, appendChild() {}, setAttribute() {} });
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.document = { readyState: "complete", title: "", addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null, createElement: el, body: el(), head: el(), documentElement: el() };
  globalThis.window = globalThis;
  const FILE = pathToFileURL(path.join(PACKED ? path.join(SITE, "app") : path.join(WEB, "inHouseEstimator"), "pt-sim.js")).href;
  for (const id in BUILT) { try {
    globalThis.location = { search: "?casino=" + id + "&bg=1", pathname: "/", origin: "http://localhost", href: "http://localhost/", reload() {} };
    const me = { id, seen: 0 }; sims.push(me); (await import(FILE + "?sim=" + id)).startSim({ local: true }, s => { if (s && (s.driving || s.off)) me.seen = Date.now(); });
    if (id !== "capitol") (await import(pathToFileURL(path.join(path.dirname(fileURLToPath(FILE)), "pt-watch.js")).href + "?sim=" + id)).startWatch({ local: true });   // Big Blind watches the game and gives the casino its report
  } catch (e) { console.error("The " + BUILT[id] + " test casino didn't start:", e); } }
}

/* Is there a newer Big Blind on the website? Only looks at its version number (now, then every hour) and says so on the first page; installing it is
   still by hand. No internet: says nothing. */
if (DEMO && VER && !has("trial")) { const ask = async () => { try { const v = (await (await fetch(SITE_URL + "install/files.json", { cache: "no-store", signal: AbortSignal.timeout(15000) })).json()).ver; newer = /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(v) && v > VER ? v : ""; } catch (e) {} }; setTimeout(ask, 3000); setInterval(ask, 3600000).unref(); }
/* ---- the way in from the website (door.mjs). Updates are by hand (update.mjs) ---- */
let crowd = {}; if (sims.length) try { const P = await import(pathToFileURL(path.join(PACKED ? path.join(SITE, "app") : path.join(WEB, "inHouseEstimator"), "pt-people.js")).href + "?sim=edh"); crowd = { ROSTER: P.ROSTER, TEST_ALIAS: P.TEST_ALIAS, TEST_PHONES: P.TEST_PHONES, TEST_LOGIN: P.TEST_LOGIN }; } catch (e) { console.error("The test players' names didn't load:", e.message); }   // the made-up players, for the public wait list and their sign-in (desk.mjs)
if (DEMO && !has("trial") && !has("no-door")) { door = openDoor(S, () => ({ app: "Big Blind", ver: VER, casinos: Object.entries(BUILT).map(([id, name]) => { const P = PT + (id === "edh" ? "" : id + "_"), x = Object.values(S.read(P + "poc") || {}); return { id, name, off: !!(S.read(P + "simlock") || {}).off, seen: (sims.find(s => s.id === id) || {}).seen || 0, tables: Object.values(S.read(P + "tables") || {}).filter(t => t && t.open).length, players: x.filter(v => v && v.status === "seated" && v.seat).length }; }) }), +arg("door-port", 8095), () => crowd);
  look(door.port).catch(() => {}); setInterval(() => look(door.port).catch(() => {}), 60000); }
if (PACKED && globalThis.PT_LAUNCHED && !has("trial")) settle({ DATA, version: VERSION });

/* ---- start ---- */
const bye = () => { S.saveNow(); process.exit(0); }; for (const s of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) { try { process.on(s, bye); } catch (e) {} }
function browse(url) { const [c, a] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]]; try { spawn(c, a, { detached: true, stdio: "ignore" }).on("error", () => {}).unref(); } catch (e) {} }
let tries = 0; const kindAt = pid => { try { return JSON.parse(fs.readFileSync(path.join(fs.readlinkSync("/proc/" + pid + "/cwd"), "app/version.json"), "utf8")).demo; } catch (e) { return null; } };   // which of the two a running copy is
server.on("error", async e => { if (e.code !== "EADDRINUSE") { console.error("Couldn't start:", e.message); process.exit(2); }
  const other = await fetch("http://localhost:" + PORT + "/api/info", { signal: AbortSignal.timeout(1500) }).then(r => r.json()).catch(() => null);
  if (other && other.demo !== DEMO) { if (++tries > 20) process.exit(2); PORT++; return void server.listen(PORT, "0.0.0.0"); }   // the other program has this spot: take the next one
  if (other && other.app === "Player Tracker" && !has("port") && (other.ver || "") < VER && process.platform === "linux" && tries < 3) {   // an older copy is still running: turn it off and take its place
    console.log("Turning off the older copy that's still running."); tries++; try { for (const p of execFileSync("pgrep", ["-f", "app/(server.js|launch.mjs)"]).toString().split("\n")) if (+p && +p !== process.pid && kindAt(+p) !== !DEMO) try { process.kill(+p, "SIGTERM"); } catch (x) {} } catch (x) {}
    return void setTimeout(() => server.listen(PORT, "0.0.0.0"), 2500); }
  if (other && other.app === "Player Tracker" && !has("port")) { console.log("Player Tracker is already running."); if (has("open")) browse("http://localhost:" + PORT + "/"); setTimeout(() => process.exit(3), 800); return; }   // started twice: just show it
  if (++tries > 20) { console.error("No free spot to run on."); process.exit(2); } PORT++; server.listen(PORT, "0.0.0.0"); });
/* Starts after the regular address, and never stops it: if this part fails, everything but the cameras still works. */
async function startSecure() { if (starting) return; starting = true; try { const { authority } = await import("./https.mjs"); CA = authority(path.join(DATA, "https"), VER); certFor = address(); const s = https.createServer(CA.serverCert(certFor), answer); s.on("upgrade", live); let t = 0;
    s.on("error", e => { if (e.code === "EADDRINUSE" && ++t < 20) { SPORT++; return s.listen(SPORT, "0.0.0.0"); } console.error("The secure address didn't start:", e.message); }); s.on("tlsClientError", () => {});
    s.on("listening", () => { secureOn = true; if (secureUrl()) console.log("  With the camera:        " + secureUrl() + "\n  (set up each tablet once: " + origin() + "/camera)\n"); }); s.listen(SPORT, "0.0.0.0");
    setInterval(() => { const a = address(); if (a && a !== certFor) { certFor = a; try { s.setSecureContext(CA.serverCert(a)); } catch (e) { console.error(e); } } }, 20000);   // a new address needs its own certificate
  } catch (e) { CA = null; console.error("The secure address didn't start:", e); } }
server.on("listening", () => { setTimeout(startSecure, 1500);
  console.log("\n  " + (DEMO ? "Big Blind" : "Player Tracker") + " is running." + "\n\n  On this computer:      http://localhost:" + PORT + (address() ? "\n  On tablets and phones:  " + origin() : "\n  Not on a network yet, so only this computer can open it.") + "\n\n  Leave this window open. Closing it turns " + (DEMO ? "Big Blind" : "Player Tracker") + " off.\n  Everything is saved in " + DATA + "\n");
  if (has("open")) browse("http://localhost:" + PORT + "/"); });
server.listen(PORT, "0.0.0.0");
