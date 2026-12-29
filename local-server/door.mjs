/* The way in from the website: kheanandclean.com's Player Tracker pages reach this computer's casinos from anywhere (pt-store.js, pt-live.js).
   Tailscale Funnel (free) gives this computer a secure address on the internet and hands whoever comes to this one port, on this computer only.
   Nothing but the live connection is here: no pages, no files, no settings. Everybody says who they are first (their website sign-in, checked
   against Google's public keys), and gets the same access the website's database gave them (firestore.rules): staff everything, a floor login
   its own casino's rotation and schedule, anybody else only what the TVs and players' phones need. */
import http from "node:http"; import crypto from "node:crypto"; import zlib from "node:zlib"; import os from "node:os"; import { spawn, execFile } from "node:child_process";
import { accept } from "./ws.mjs";
const PROJECT = "khean-estimator-78f3e", STAFF = ["6lZy8VTy4gTBeLg4HrEGnTNPixg1", "eoYah1xNcaT7R4lAMOVFFMS7ITN2"], BOT = "p0cjvQnfHiWXDxRvMuAWm5dyb9e2";   // the same people as firestore.rules
const SITES = new Set(["https://kheanandclean.com", "https://www.kheanandclean.com", ...(process.env.PT_ORIGINS || "").split(",").filter(Boolean)]);
const KEYS = process.env.PT_KEYS || "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
let keys = {}, keysAt = 0;
async function key(kid) { if (!keys[kid] || Date.now() - keysAt > 6 * 36e5) { if (Date.now() - keysAt > 10000) { keysAt = Date.now(); const r = await fetch(KEYS, { signal: AbortSignal.timeout(8000) }); if (r.ok) keys = await r.json(); } } return keys[kid]; }
export async function whoIs(token) {   // a website sign-in -> { uid, staff, bot, floor }, or nobody
  const no = { uid: "" }; if (!token) return no; if (typeof token !== "string" || token.length > 6000) return no;
  try { const [h, b, s] = token.split("."), H = JSON.parse(Buffer.from(h, "base64url")), P = JSON.parse(Buffer.from(b, "base64url")), now = Date.now() / 1000; if (H.alg !== "RS256" || typeof H.kid !== "string") return no;
    const pem = await key(H.kid); if (!pem || !crypto.verify("RSA-SHA256", Buffer.from(h + "." + b), new crypto.X509Certificate(pem).publicKey, Buffer.from(s, "base64url"))) return no;
    if (P.aud !== PROJECT || P.iss !== "https://securetoken.google.com/" + PROJECT || !(P.exp > now - 60) || !(P.iat < now + 300) || !P.sub) return no;
    return { uid: P.sub, staff: STAFF.includes(P.sub), bot: P.sub === BOT, floor: ["parkwest", "capitol"].includes(P.ptFloor) ? P.ptFloor : "", exp: P.exp }; } catch (e) { return no; } }
const OPEN = /^(poc|log|layout|roster|phoneIndex|requests|heat|sensors)$/, OPENW = /^(poc|log|roster|phoneIndex|requests|heat|sensors)$/, LOOK = [/^([a-z]+_)?(promos|badbeat)$/, /^([a-z]+_)?(waitlist|waitgames|tables|rotation|guests|poc|tournaments|tclock)$/, /^([a-z]+_)?(floorplan|tablelist|rooms|podiums|floorSettings|floorLayouts|gameProfiles|pokergames|structTemplates|(walls|building)(_[A-Za-z0-9_-]+)?)$/];
const FR = /^(poc|rotation|tables|tablelist|dealerSched|staffAdded|floorSettings|downs_[0-9-]+)$/, FW = /^(poc|rotation|tables|dealerSched|staffAdded|log|floorAlerts|downs_[0-9-]+)$/;
const name = p => { const m = typeof p === "string" && p.length < 200 && p.match(/^playerTracker\/([\w.-]+)$/); return m ? m[1] : ""; };
export const mayRead = (w, p) => { const n = name(p); if (!n) return false; if (w.staff || w.bot) return true; if (w.floor && n.startsWith(w.floor + "_") && FR.test(n.slice(w.floor.length + 1))) return true; return OPEN.test(n) || LOOK.some(r => r.test(n)); };
export const mayWrite = (w, x, now) => { const n = name(x.p); if (!n) return false; if (w.staff) return true; if (w.bot || x.d === null || typeof x.d !== "object") return false;   // (null: taking the whole thing away)
  if (w.floor && n.startsWith(w.floor + "_") && FW.test(n.slice(w.floor.length + 1))) return true; if (OPENW.test(n)) return true;
  if (/^([a-z]+_)?calls$/.test(n) && x.merge && !x.dotted) { const k = Object.keys(x.d); return k.length === 1 && !(k[0] in (now(x.p) || {})) && !(x.d[k[0]] && x.d[k[0]].__op); } return false; };   // food service: one new call

const lately = new Map();
export function openDoor(S, info, port = 8095) {   // not 8090: that's Sotelo Plus, on the same computer
  const inside = new Set(), zip = new Map(); const squeeze = (p, raw) => { const z = zip.get(p); if (z && z.raw === raw) return z.b; const b = zlib.deflateRawSync("D" + p + "\n" + raw, { level: 4 }); zip.set(p, { raw, b }); return b; };
  const s = http.createServer((q, r) => { r.writeHead(404, { "Content-Type": "text/plain" }); r.end("Nothing to see here."); });
  s.on("upgrade", (req, sock, head) => { if (!req.url.startsWith("/live") || !SITES.has(req.headers.origin || "") || inside.size > 400) return sock.destroy();
    let w = null, z = false, asked = false; const offs = new Map(), late = setTimeout(() => c && !w && c.end(), 15000), wait = [];
    const c = accept(req, sock, head, { close: () => { inside.delete(c); clearTimeout(late); offs.forEach(f => f()); offs.clear(); },
      message: t => { const m = JSON.parse(t); if (m.k === "hello") { if (asked) return; asked = true; whoIs(m.t).then(x => { w = x; z = !!m.z; if (x.staff || x.floor) c.roomy(); c.send('{"k":"hi"}'); }); return; } if (w) act(m); } });
    if (!c) return; inside.add(c);
    const act = m => { const done = v => { const a = JSON.stringify({ id: m.id, ...v }); if (["set", "tx"].includes(m.k)) { lately.set(w.uid + m.id, a); if (lately.size > 3000) lately.delete(lately.keys().next().value); } if (z && a.length > 4000) c.bin(zlib.deflateRawSync(a, { level: 4 })); else c.send(a); }, no = () => done({ err: "Not allowed" });
      if (m.k === "sub") return (Array.isArray(m.p) ? m.p : []).slice(0, 200).forEach(p => { if (offs.has(p)) return; if (!mayRead(w, p)) return c.send(JSON.stringify({ k: "no", p: String(p).slice(0, 200) })); const go = (d, raw) => z && raw.length > 2000 ? c.bin(squeeze(p, raw)) : c.send("D" + p + "\n" + raw); offs.set(p, S.listen(p, go)); go(0, JSON.stringify(S.read(p))); });
      if (m.k === "unsub") return (Array.isArray(m.p) ? m.p : []).forEach(p => { const f = offs.get(p); if (f) { f(); offs.delete(p); } });
      if (lately.has(w.uid + m.id)) return c.send(lately.get(w.uid + m.id));
      if (m.k === "tx") { const W = Array.isArray(m.w) ? m.w.slice(0, 300) : []; if (!W.every(x => x && mayWrite(w, x, S.read)) || !Object.keys(m.seen || {}).every(p => mayRead(w, p))) return no(); if (Object.entries(m.seen || {}).some(([p, v]) => S.ver(p) !== v)) return done({ done: false }); W.forEach(x => S.write(x.p, x.d, x.merge, x.dotted)); return done({ done: true }); }
      if (m.k === "set") { if (!mayWrite(w, m, S.read)) return no(); S.write(m.p, m.d, m.merge, m.dotted); return done({}); }
      if (m.k === "get") return mayRead(w, m.p) ? done({ d: S.read(m.p), v: S.ver(m.p) }) : no();
      if (m.k === "list") return (w.staff || w.bot) && m.p === "playerTracker" ? done({ d: S.list(m.p) }) : no();
      if (m.k === "info") return w.staff ? done(info()) : no(); no(); }; }, 256 * 1024);
  s.on("error", e => console.error("The way in from the website didn't open:", e.message)); s.listen(port, "127.0.0.1"); return { count: () => inside.size, port };
}

/* ---- Tailscale: this computer's address on the internet ---- */
const TS = process.env.PT_TAILSCALE || "tailscale", run = (a, ms = 8000) => new Promise(r => execFile(TS, a, { timeout: ms }, (e, out, err) => r({ e, out: String(out || ""), err: String(err || "") })));
export const tunnel = { state: "", url: "", ask: "", why: "" };   // state: "" | none | off | asking | on
let child = null;
export async function look(port) { const st = await run(["status", "--json"]); if (st.e && st.e.code === "ENOENT") return Object.assign(tunnel, { state: "none", url: "" });
  let host = ""; try { const j = JSON.parse(st.out); host = j.BackendState === "Running" ? String((j.Self || {}).DNSName || "").replace(/\.$/, "") : ""; } catch (e) {} if (!host) return Object.assign(tunnel, { state: "off", url: "", why: "Tailscale isn't signed in on this computer." });
  let j = {}; try { j = JSON.parse((await run(["funnel", "status", "--json"])).out || "{}"); } catch (e) {}
  const to = "http://127.0.0.1:" + port, hit = Object.entries(j.Web || {}).find(([h, v]) => (j.AllowFunnel || {})[h] && Object.values(v.Handlers || {}).some(x => x.Proxy === to)); tunnel.used = Object.keys(j.TCP || {});
  if (hit) { const p = hit[0].split(":")[1]; Object.assign(tunnel, { state: "on", url: "wss://" + host + (p === "443" ? "" : ":" + p), ask: "", why: "" }); } else if (tunnel.state !== "asking") Object.assign(tunnel, { state: "off", url: "" }); return tunnel; }
export async function turnOn(port) { await look(port); if (tunnel.state === "none") throw new Error("Tailscale isn't on this computer yet."); if (tunnel.state === "on" || child) return tunnel;
  const at = (tunnel.used || []).includes("443") ? ((tunnel.used || []).includes("10000") ? "" : "10000") : "443"; if (!at) throw new Error("Tailscale's addresses on this computer are all taken.");   // leaves Sotelo Plus' address alone
  let said = ""; tunnel.state = "asking"; tunnel.ask = tunnel.why = ""; child = spawn(TS, ["funnel", "--bg", "--https=" + at, "http://127.0.0.1:" + port]);
  const hear = b => { said += b; const m = said.match(/https:\/\/login\.tailscale\.com\/\S+/); if (m) tunnel.ask = m[0]; }; child.stdout.on("data", hear); child.stderr.on("data", hear);
  const t = setTimeout(() => child && child.kill(), 15 * 60000); child.on("error", () => {}); child.on("close", async c => { clearTimeout(t); child = null; if (tunnel.state === "asking") tunnel.state = "off"; tunnel.ask = ""; if (c) tunnel.why = /access denied|operator|sudo/i.test(said) ? "Tailscale didn't let Big Blind do it. Install Big Blind again, that sets it up." : said.trim().split("\n").pop().slice(0, 200) || "Tailscale didn't finish."; await look(port); });
  await new Promise(r => { let n = 0; const i = setInterval(() => { if (!child || tunnel.ask || ++n > 40) { clearInterval(i); r(); } }, 200); }); return tunnel; }
