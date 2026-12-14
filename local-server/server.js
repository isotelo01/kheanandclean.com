/* Player Tracker local server: runs the whole casino on one computer (the PC) on the casino's own network,
   no internet and no AI needed.
   - Serves the website pages to every phone, tablet and TV on the network.
   - Keeps all the Player Tracker data itself (saved in local-server/data.json), in place of Google's cloud database.
     The pages don't change: their Firebase links are pointed at local stand-ins (local-server/fb) as they're served.
   - Runs the test casino (players coming and going, dealers, poker hands) on its own, without a browser open.
   Start it:   node local-server/server.js          (needs Node.js 20 or newer; nothing else to install)
   Options:    --port 8080   --casino edh   --no-sim   --cloud
   --cloud turns on the online link-up (cloud-sync.js): while the internet is up, this copy and the cloud (Firebase) stay
   in step both ways; with no internet everything keeps working here and catches up when it's back.
   Then open:  http://<this computer's address>:8080/inHouseEstimator/player-tracker-hub.html  (the address is printed at start) */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { register } from "node:module";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "..");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg("port", 8080), CASINO = arg("casino", "edh"), SIM = !process.argv.includes("--no-sim"), CLOUD = process.argv.includes("--cloud");
const DATA = path.join(HERE, "data.json");

/* ---- the data: { "playerTracker/poc": {...}, ... } ---- */
let store = {};
try { store = JSON.parse(fs.readFileSync(DATA, "utf8")); console.log("Loaded", Object.keys(store).length, "documents from data.json"); } catch (e) { console.log("Starting with empty data"); }
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { fs.writeFile(DATA + ".tmp", JSON.stringify(store), e => { if (!e) fs.rename(DATA + ".tmp", DATA, () => {}); }); }, 1000); };
const isObj = v => v && typeof v === "object" && !Array.isArray(v);
function apply(cur, v) {   // one value, with the special operations (delete, arrayUnion, increment, server time)
  if (isObj(v) && v.__op) {
    if (v.__op === "del") return undefined;
    if (v.__op === "au") { const a = Array.isArray(cur) ? cur.slice() : []; for (const x of v.v) if (!a.some(y => JSON.stringify(y) === JSON.stringify(x))) a.push(x); return a; }
    if (v.__op === "ar") return (Array.isArray(cur) ? cur : []).filter(y => !v.v.some(x => JSON.stringify(x) === JSON.stringify(y)));
    if (v.__op === "inc") return (+cur || 0) + (+v.v || 0);
    if (v.__op === "ts") return Date.now();
  }
  return v;
}
function mergeInto(cur, data) {   // Firestore merge: maps merge all the way down, everything else is replaced
  const out = isObj(cur) ? { ...cur } : {};
  for (const [k, v] of Object.entries(data || {})) {
    if (isObj(v) && !v.__op) out[k] = mergeInto(out[k], v);
    else { const r = apply(out[k], v); if (r === undefined) delete out[k]; else out[k] = r; }
  }
  return out;
}
function clean(v) { if (isObj(v)) { if (v.__op) return apply(undefined, v); const o = {}; for (const [k, x] of Object.entries(v)) { const r = clean(x); if (r !== undefined) o[k] = r; } return o; } return v; }
function undot(data) {   // updateDoc("a.b": 1) -> { a: { b: 1 } }
  const o = {};
  for (const [k, v] of Object.entries(data || {})) { const p = k.split("."); let t = o; p.slice(0, -1).forEach(s => t = t[s] = isObj(t[s]) ? t[s] : {}); t[p[p.length - 1]] = v; }
  return o;
}
const listeners = {};   // path -> Set of (data) => void
export function write(p, data, merge, dotted) {
  if (data === null) delete store[p];
  else store[p] = merge ? mergeInto(store[p], dotted ? undot(data) : data) : clean(data);
  save();
  (listeners[p] || new Set()).forEach(f => f(store[p] ?? null));
  (listeners["*"] || new Set()).forEach(f => f(p));   // anything changed (the cloud link)
}
export const read = p => store[p] ?? null;
export function listen(p, f) { (listeners[p] = listeners[p] || new Set()).add(f); return () => listeners[p].delete(f); }
globalThis.__localStore = { write, read, listen };
let cloud = { online: false, error: "off (start with --cloud to link up)" };
if (CLOUD) {   // catch up with the cloud first, so nothing here writes over newer data there
  const { startCloudSync } = await import("./cloud-sync.js"); cloud = startCloudSync({ read, write, listen });
  console.log("Checking the cloud for the latest data..."); await cloud.ready;
}   // the test casino (run below, in this same program) uses it directly

/* ---- the web server ---- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webp": "image/webp", ".gif": "image/gif", ".mp3": "audio/mpeg", ".pdf": "application/pdf", ".woff2": "font/woff2" };
/* Point the pages' internet links at this computer. */
const rewrite = s => s
  .replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\/(firebase-[a-z]+)\.js/g, "/__local/fb/$1.js")
  .replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/qrcodejs\/[0-9.]+\/qrcode\.min\.js/g, "/__local/lib/qrcode.min.js")
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/jsqr@[0-9.]+\/dist\/jsQR\.js/g, "/__local/lib/jsQR.js")
  .replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>/g, "");
function sendFile(res, file, urlPath) {
  fs.readFile(file, (e, buf) => {
    if (e) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("Not found"); return; }
    const ext = path.extname(file).toLowerCase(), type = TYPES[ext] || "application/octet-stream";
    const body = ext === ".html" || ext === ".js" ? rewrite(buf.toString("utf8")) : buf;
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" }); res.end(body);
  });
}
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x"), p = decodeURIComponent(u.pathname);
  if (p === "/__local/events") {   // live updates for the documents a page watches
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    const paths = (u.searchParams.get("paths") || "").split("|").filter(Boolean);
    const offs = paths.map(pp => { res.write("data: " + JSON.stringify({ path: pp, data: read(pp) }) + "\n\n"); return listen(pp, d => res.write("data: " + JSON.stringify({ path: pp, data: d }) + "\n\n")); });
    const ka = setInterval(() => res.write(": ok\n\n"), 20000);
    req.on("close", () => { clearInterval(ka); offs.forEach(f => f()); });
    return;
  }
  if (p === "/__local/get") { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ data: read(u.searchParams.get("path")) })); return; }
  if (p === "/__local/set" && req.method === "POST") {
    let b = ""; req.on("data", c => b += c); req.on("end", () => {
      try { const m = JSON.parse(b); write(m.path, m.data, m.merge, m.dotted); res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"ok":true}'); }
      catch (e) { res.writeHead(400); res.end(String(e)); }
    });
    return;
  }
  if (p === "/__local/status") { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, docs: Object.keys(store).length, casino: CASINO, sim: SIM, cloud })); return; }
  if (p.startsWith("/__local/fb/")) return sendFile(res, path.join(HERE, "fb", path.basename(p)), p);
  if (p.startsWith("/__local/lib/")) return sendFile(res, path.join(HERE, "lib", path.basename(p)), p);
  if (p === "/") { res.writeHead(302, { Location: "/inHouseEstimator/player-tracker-hub.html" }); res.end(); return; }
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT) || file.startsWith(HERE)) { res.writeHead(403); res.end(); return; }   // stay inside the website folder; data.json isn't served
  fs.stat(file, (e, st) => sendFile(res, st && st.isDirectory() ? path.join(file, "index.html") : file, p));
});
server.listen(PORT, "0.0.0.0", () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === "IPv4" && !i.internal).map(i => i.address);
  console.log("\nPlayer Tracker local server is running.");
  for (const ip of ips.length ? ips : ["localhost"]) console.log("  Open: http://" + ip + ":" + PORT + "/inHouseEstimator/player-tracker-hub.html");
  console.log("  Data is saved in", DATA, "\n");
});

/* ---- the test casino, run right here (no browser needed) ---- */
if (SIM) {
  try {
    register(pathToFileURL(path.join(HERE, "sim-loader.js")));   // points the sim's Firebase links at the local data
    globalThis.location = { search: "?casino=" + CASINO, pathname: "/", origin: "http://localhost:" + PORT, href: "http://localhost/" };
    const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
    globalThis.document = { addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null, createElement: () => ({ style: {} }), body: { appendChild() {} } };
    globalThis.window = globalThis;
    const { startSim } = await import(pathToFileURL(path.join(ROOT, "inHouseEstimator", "pt-sim.js")).href);
    startSim({ local: true }, s => { if (s && s.driving && Math.random() < .02) console.log(new Date().toLocaleTimeString(), "test casino:", s.seated, "seated,", s.waiting, "waiting"); });
    console.log("Test casino is running on this computer (" + CASINO + "). Turn it off with --no-sim.");
  } catch (e) { console.log("Test casino didn't start:", e.message); }
}
