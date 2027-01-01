/* The way in from the website: kheanandclean.com's Player Tracker pages reach this computer's casinos from anywhere (pt-store.js, pt-live.js).
   Tailscale Funnel (free) gives this computer a secure address on the internet and hands whoever comes to this one port, on this computer only.
   Nothing but the live connection is here: no pages, no files, no settings. Everybody says who they are first (their website sign-in, checked
   against Google's public keys), and gets the same access the website's database gave them (firestore.rules): staff everything, a floor login
   its own casino's rotation and schedule. Anybody else (TVs, players' phones) gets the public copy (pt-front.js: short names, no card
   numbers) and can't save: what a signed-in player asks for goes through the front desk, which checks it (desk.mjs). */
import http from "node:http"; import crypto from "node:crypto"; import zlib from "node:zlib"; import os from "node:os"; import { spawn, execFile } from "node:child_process";
import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { accept } from "./ws.mjs"; import { openDesk, limiter } from "./desk.mjs";
const FRONT = ["./site/app/pt-front.js", "../inHouseEstimator/pt-front.js"].map(f => new URL(f, import.meta.url)).find(u => fs.existsSync(fileURLToPath(u))), { publicView } = await import(FRONT.href);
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
const KNOWN = ["parkwest", "capitol"], cut = n => { const m = n.match(/^([a-z]+)_(.+)$/); return m && KNOWN.includes(m[1]) ? [m[1] + "_", m[2]] : ["", n]; };   // "parkwest_poc" -> ["parkwest_", "poc"]
/* Nobody signed in: these as they are (no people in them) ... */
const LOOK = /^(promos|badbeat|waitgames|tables|heat|sensors|floorplan|tablelist|rooms|podiums|floorSettings|floorLayouts|gameProfiles|pokergames|structTemplates|(walls|building)(_[A-Za-z0-9_-]+)?)$/;
/* ... and these only as a copy. true: the public one; "own": only a signed-in player, and only their own part. */
const COPY = { poc: true, waitlist: true, guests: true, rotation: true, tournaments: true, tclock: true, layout: true, roster: "own", log: "own", requests: "own", promoAvail: "own", promoGiven: "own" };
const FR = /^(poc|rotation|tables|tablelist|dealerSched|staffAdded|floorSettings|downs_[0-9-]+)$/, FW = /^(poc|rotation|tables|dealerSched|staffAdded|log|floorAlerts|downs_[0-9-]+)$/;
const name = p => { const m = typeof p === "string" && p.length < 200 && p.match(/^playerTracker\/([\w.-]+)$/); return m ? m[1] : ""; };
const floorHas = (w, n, R) => !!w.floor && n.startsWith(w.floor + "_") && R.test(n.slice(w.floor.length + 1));
export const mayRead = (w, p) => { const n = name(p); if (!n) return ""; if (w.staff || w.bot || floorHas(w, n, FR)) return "all"; const [, b] = cut(n); if (LOOK.test(b)) return "all"; const c = Object.hasOwn(COPY, b) && COPY[b]; return c === true || (c === "own" && w.player) ? "copy" : ""; };
export const mayWrite = (w, x) => { const n = name(x.p); if (!n) return false; if (w.staff) return true; if (w.bot || x.d === null || typeof x.d !== "object") return false; return floorHas(w, n, FW); };   // (null: taking the whole thing away)

/* The history (log) only ever gets longer at the end, and it's big. A page that knows how (hello a: 1) gets it whole once, then only the new lines:
   "A<path>\n[new events]". Anything else that changes in it (trimmed, started over): the whole thing again. */
const LOG = /^playerTracker\/([a-z]+_)?log$/;
export function newLines(was, d) { const L = d && d.events; if (!was || !Array.isArray(L) || Object.keys(d).length !== 1 || L.length < was.n || !was.n || JSON.stringify(L[0]) !== was.first || JSON.stringify(L[was.n - 1]) !== was.last) return null; return L.slice(was.n); }
const markOf = d => { const L = d && Array.isArray(d.events) ? d.events : []; return { n: L.length, first: JSON.stringify(L[0]), last: JSON.stringify(L[L.length - 1]) }; };
const lately = new Map();
export function openDoor(S, info, port = 8095, people = () => ({})) {   // not 8090: that's Sotelo Plus, on the same computer
  const desk = openDesk(S, people), ips = new Map(), PTP = "playerTracker/";
  /* The public copies: made once for each change, however many TVs and phones are looking. */
  const made = new Map(), pub = n => { const [pre, b] = cut(n), v = [PTP + n, PTP + "roster", PTP + pre + "rotation"].map(S.ver).join(), had = made.get(n); if (had && had.v === v) return had.d;
    const d = b === "layout" ? layoutOf(S.read(PTP + n)) : publicView(b, S.read(PTP + n) || {}, { ...people(), roster: S.read(PTP + "roster") || {} }, (S.read(PTP + pre + "rotation") || {}).order || []); made.set(n, { v, d }); return d; };
  const layoutOf = (D, c) => { const L = (D || {}).lists || {}; return { lists: { ...(L.at ? { at: L.at } : {}), items: (Array.isArray(L.items) ? L.items : []).map(g => ({ gid: g.gid, name: g.name, open: g.open, count: g.count, cards: (g.cards || []).map(x => c && x === c ? x : "") })) } }; };
  const copy = (w, p) => { const n = name(p), [, b] = cut(n), c = w.player; if (COPY[b] === "own") return desk.own(c, b, S.read(p)); if (b === "layout" && c) return layoutOf(S.read(p), c); return b === "poc" && c ? { ...pub(n), ...desk.own(c, "poc", S.read(p)) } : pub(n); };
  const inside = new Set(), zip = new Map(); const squeeze = (p, raw) => { const z = zip.get(p); if (z && z.raw === raw) return z.b; const b = zlib.deflateRawSync("D" + p + "\n" + raw, { level: 4 }); zip.set(p, { raw, b }); return b; };
  const s = http.createServer((q, r) => { r.writeHead(404, { "Content-Type": "text/plain" }); r.end("Nothing to see here."); });
  s.on("upgrade", (req, sock, head) => { if (!req.url.startsWith("/live") || !SITES.has(req.headers.origin || "") || inside.size > 400) return sock.destroy();
    const ip = String(req.headers["x-forwarded-for"] || "").split(",").pop().trim().slice(0, 60); if (ip && (ips.get(ip) || 0) >= 150) return sock.destroy();   // (a whole casino can share one address)
    let w = null, z = false, adds = false, asked = false; const offs = new Map(), late = setTimeout(() => c && !w && c.end(), 15000), fast = limiter(60, 10000);
    const c = accept(req, sock, head, { close: () => { inside.delete(c); if (ip) { const k = (ips.get(ip) || 1) - 1; k > 0 ? ips.set(ip, k) : ips.delete(ip); } clearTimeout(late); offs.forEach(f => f()); offs.clear(); },
      message: t => { const m = JSON.parse(t); if (m.k === "hello") { if (asked) return; asked = true; whoIs(m.t).then(x => { w = x; z = !!m.z; adds = !!m.a; if (x.staff || x.floor) c.roomy(); else if (!x.bot && m.p) x.player = desk.who(m.p); c.send(JSON.stringify({ k: "hi", ...(x.player ? { card: x.player } : {}) })); }).catch(() => c.end()); return; } if (w) act(m); } }, 64 * 1024);   // (staff and floor logins: roomy, above)
    if (!c) return; inside.add(c); if (ip) ips.set(ip, (ips.get(ip) || 0) + 1);
    const act = m => { const plain = !w.staff && !w.floor && !w.bot, me = (w.uid || (w.player ? "p" + w.player : "")) + "|"; if (plain && !fast(1)) return c.end();   // nobody's phone sends this much
      const done = v => { const a = JSON.stringify({ id: m.id, ...v }); if (["set", "tx"].includes(m.k)) { lately.set(me + m.id, a); if (lately.size > 3000) lately.delete(lately.keys().next().value); } if (z && a.length > 4000) c.bin(zlib.deflateRawSync(a, { level: 4 })); else c.send(a); }, no = () => done({ err: "Not allowed" });
      if (m.k === "sub") return (Array.isArray(m.p) ? m.p : []).slice(0, 200).forEach(p => { if (offs.has(p)) return; const how = mayRead(w, p); if (!how) return c.send(JSON.stringify({ k: "no", p: String(p).slice(0, 200) }));
        if (how === "copy") return offs.set(p, watchCopy(p)); const go = (d, raw) => z && raw.length > 2000 ? c.bin(squeeze(p, raw)) : c.send("D" + p + "\n" + raw); if (adds && LOG.test(p)) { let was = null; const go2 = (d, raw) => { const N = newLines(was, d); was = markOf(d); if (!N) return go(d, raw); if (!N.length) return; const s = "A" + p + "\n" + JSON.stringify(N); z && s.length > 2000 ? c.bin(zlib.deflateRawSync(s, { level: 4 })) : c.send(s); }; offs.set(p, S.listen(p, go2)); return go2(S.read(p), JSON.stringify(S.read(p))); }
        offs.set(p, S.listen(p, go)); go(0, JSON.stringify(S.read(p))); });
      if (m.k === "unsub") return (Array.isArray(m.p) ? m.p : []).forEach(p => { const f = offs.get(p); if (f) { f(); offs.delete(p); } });
      if (lately.has(me + m.id)) return c.send(lately.get(me + m.id));
      if (plain && (m.k === "signin" || m.k === "signup")) return done(desk[m.k === "signin" ? "signIn" : "signUp"](m, ip));
      if (w.player && m.k === "set") { const n = name(m.p); if (!n) return no(); const [pre, b] = cut(n), why = desk.act(w.player, pre, b, m); return done(why ? { err: why } : {}); }
      if (m.k === "tx") { const W = Array.isArray(m.w) ? m.w.slice(0, 300) : []; if (!W.every(x => x && mayWrite(w, x)) || !Object.keys(m.seen || {}).every(p => mayRead(w, p) === "all")) return no(); if (Object.entries(m.seen || {}).some(([p, v]) => S.ver(p) !== v)) return done({ done: false }); W.forEach(x => S.write(x.p, x.d, x.merge, x.dotted)); return done({ done: true }); }
      if (m.k === "set") { if (!mayWrite(w, m)) return no(); S.write(m.p, m.d, m.merge, m.dotted); return done({}); }
      if (m.k === "get") { const how = mayRead(w, m.p); return how === "all" ? done({ d: S.read(m.p), v: S.ver(m.p) }) : how ? done({ d: copy(w, m.p), v: 0 }) : no(); }
      if (m.k === "list") return (w.staff || w.bot) && m.p === "playerTracker" ? done({ d: S.list(m.p) }) : no();
      if (m.k === "info") return w.staff ? done(info()) : no(); no(); };
    /* A copy goes out when it really changed, and not more than twice a second. */
    const watchCopy = p => { let was = null, t = null; const [pre] = cut(name(p)), go = () => { t = null; const raw = JSON.stringify(copy(w, p)); if (raw === was) return; was = raw; z && raw.length > 2000 ? c.bin(squeeze(p, raw)) : c.send("D" + p + "\n" + raw); }, soon = () => { if (!t) t = setTimeout(go, 500); };
      const L = [...new Set([p, PTP + "roster", PTP + pre + "rotation"])].map(x => S.listen(x, soon)); go(); return () => { clearTimeout(t); L.forEach(f => f()); }; }; });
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
