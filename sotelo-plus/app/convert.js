/* Convert movies: big rips (MKV and the like) are turned into MP4s by a faster PC, not by the server PC.
   The owner picks them on the Back end. The PC runs "Sotelo Plus Converter.cmd" (converter.ps1, handed out by /helper.cmd with a key only it has):
   it asks here for the next one, reads the movie over the network, converts it, and sends the MP4 back. The MP4 goes in the same folder as the
   original, on the same drive. The original is never changed; it just isn't shown twice. */
"use strict";
const fs = require("fs"), fsp = fs.promises, path = require("path"), os = require("os"), crypto = require("crypto");
module.exports = X => {
  const { cfg, saveCfg, meta, saveMeta, json, send, file, body, clean, place, add, learn, plays, ext, readJ, writeJ, run, can, ownerOf } = X;
  const J = readJ("convert.json", []); for (const j of J) if (j.st === "on") { j.st = "wait"; j.pc = 0; } const save = () => writeJ("convert.json", J);
  let seen = 0, said = 0; const HOLD = 120000, on = () => Date.now() - seen < 25000, hit = {};
  const freeAt = async d => { const o = await run("df", ["-Pk", d]), c = o ? o.trim().split("\n").pop().split(/\s+/) : []; return c[3] ? c[3] * 1024 : Infinity; };
  const same = (a, b) => typeof a === "string" && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  /* The PC went away in the middle of one (turned off, window closed): it goes back in line. */
  const tidy = () => { for (const j of J) if (j.st === "on" && Date.now() - (hit[j.id] || 0) > HOLD) { j.st = "wait"; j.pc = 0; save(); } };
  /* BARBIE_AS_THE_ISLAND_PRINCESS/B1_t00.mkv: the folder is the name. */
  const SMALL = /^(a|an|and|as|at|but|by|for|from|in|of|on|or|the|to|with)$/; const pretty = s => { s = s.replace(/[._]+/g, " ").replace(/\s+/g, " ").trim(); return s === s.toUpperCase() && /[A-Z]{3}/.test(s) ? s.toLowerCase().split(" ").map((w, i) => i && SMALL.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : s; };
  const nameFor = p => { const nm = (meta[p] || {}).nm; if (nm) return nm; const b = path.basename(p, path.extname(p)); if (!/^([a-z]\d*_)?t\d+$|title|^vts|^\d+$/i.test(b)) return pretty(b); let d = path.dirname(p); if (/^(video_ts|stream|bdmv)$/i.test(path.basename(d))) d = path.dirname(d); return pretty(path.basename(d)) || b; };
  const made = () => { const S = new Set(); for (const it of X.items.values()) { const o = meta[it.p]; if (o && o.from) S.add(o.from); } return S; };
  const raws = me => { const S = made(), L = []; for (const [id, it] of X.items) { if (X.KIND[ext(it.p)] !== "video" || !can(me, it) || X.jobDir(it.p) || (ownerOf(it.p) && ownerOf(it.p) !== me.id)) continue; const o = meta[it.p] || {}; if (o.pv || !o.k || plays(it.p, o) !== "no") continue; L.push({ id, f: path.basename(it.p), dir: path.basename(path.dirname(it.p)), n: nameFor(it.p), s: o.s, t: o.t || 0, done: S.has(it.p) ? 1 : 0 }); } return L.sort((a, b) => a.dir.localeCompare(b.dir) || b.s - a.s); };
  const addrs = () => [].concat(...Object.values(os.networkInterfaces()).map(L => L.filter(x => (x.family === "IPv4" || x.family === 4) && !x.internal && !/^172\.(1[7-9]|2\d)\./.test(x.address)).map(x => x.address + ":" + X.PORT)));

  const OWNER = {
    async conv(req, res, b, me) { tidy(); json(req, res, { pc: { set: !!cfg.helper, on: on(), n: (cfg.helper || {}).n || "" }, raws: raws(me), jobs: J, looking: Array.from(X.items.values()).some(it => meta[it.p] && !meta[it.p].k) }); },
    async convadd(req, res, b, me) { const R = new Map(raws(me).map(r => [r.id, r])); let n = 0; for (const x of (Array.isArray(b.list) ? b.list : []).slice(0, 300)) { const id = String(x.id), r = R.get(id); if (!r) continue; const i = J.findIndex(j => j.id === id); if (i >= 0) { if (/on|wait/.test(J[i].st)) continue; J.splice(i, 1); } J.push({ id, p: X.items.get(id).p, n: clean(String(x.n || r.n).replace(/[\\/]+/g, "-") + ".mp4").slice(0, -4) || r.n, t: r.t, s: r.s, st: "wait", pc: 0, at: Date.now() }); n++; } save(); json(req, res, { n }); },
    async convstop(req, res, b) { const i = J.findIndex(j => j.id === String(b.id)); if (i >= 0) { J.splice(i, 1); save(); } json(req, res, { ok: 1 }); },
  };

  /* What the PC runs, with this computer's addresses and the key in it. Only the owner can download it. */
  const helper = (req, res) => { if (!cfg.helper) { cfg.helper = { t: crypto.randomBytes(20).toString("hex"), n: "" }; saveCfg(); } const h = String(req.headers.host || ""), A = [...new Set((/^[\w.-]+(:\d+)?$/.test(h) && !/^(localhost|127\.)/.test(h) ? [h] : []).concat(addrs()))];
    const t = fs.readFileSync(path.join(__dirname, "converter.ps1"), "utf8").replace("@@ADDRESSES@@", A.map(a => "'" + a + "'").join(",")).replace("@@KEY@@", cfg.helper.t).replace(/\r?\n/g, "\r\n"); send(req, res, 200, "application/octet-stream", t, { "Content-Disposition": 'attachment; filename="Sotelo Plus Converter.cmd"' }); };

  /* The PC's side: /helper/<key>/next, /helper/<key>/at, /helper/<key>/src/<id>/movie, /helper/<key>/out/<id> */
  const pc = async (req, res, p) => { const m = /^\/helper\/([0-9a-f]{40})\/(next|at|src|out)(?:\/([0-9a-f]{16}))?(?:\/movie)?$/.exec(p); if (!m || !cfg.helper || !same(m[1], cfg.helper.t)) { req.resume(); return send(req, res, 404, "text/plain", "Not here"); }
    seen = Date.now(); const j = m[3] && J.find(x => x.id === m[3] && x.st === "on"); if (j) hit[j.id] = seen;
    if (m[2] === "next" && req.method === "POST") { const b = await body(req, 1e4), n = String(b.pc || "").replace(/[^\w .-]/g, "").slice(0, 30); if (n && cfg.helper.n !== n) { cfg.helper.n = n; saveCfg(); } tidy();
      for (const x of J.filter(x => x.st === "wait")) { const it = X.items.get(x.id); if (!it || !fs.existsSync(it.p)) { x.st = "gone"; save(); continue; } const o = await learn(it.p) || {}; x.st = "on"; x.pc = 0; x.on = Date.now(); hit[x.id] = Date.now(); save(); return json(req, res, { id: x.id, n: x.n, t: o.t || 0, s: o.s || 0, a: o.a ? 1 : 0, aac: o.a === "aac" ? 1 : 0, same: o.v === "h264" && !o.deep ? 1 : 0 }); }
      return json(req, res, {}); }
    if (m[2] === "at" && req.method === "POST") { const b = await body(req, 1e4); if (!j) return json(req, res, { stop: 1 }); if (b.bad) { j.st = "bad"; j.pc = 0; save(); } else j.pc = Math.max(0, Math.min(99, Math.round(+b.pc) || 0)); return json(req, res, { ok: 1 }); }
    if (m[2] === "src" && (req.method === "GET" || req.method === "HEAD")) { const it = j && X.items.get(j.id); return it ? file(req, res, it.p, "application/octet-stream") : send(req, res, 404, "text/plain", "Not here"); }
    if (m[2] === "out" && req.method === "PUT") return await take(req, res, j);
    req.resume(); return send(req, res, 404, "text/plain", "Not here"); };

  /* The finished movie comes back: next to the original when that folder can be written to, or in Movies. */
  const take = async (req, res, j) => { const size = +req.headers["content-length"], no = (t, st) => { req.resume(); if (j && st) { j.st = st; j.pc = 0; save(); } json(req, res, { error: t }, 409); }; const it = j && X.items.get(j.id); if (!it) return no("That one was stopped."); if (!(size > 1000)) return no("It came back empty.", "bad");
    let d = path.dirname(it.p); try { await fsp.access(d, fs.constants.W_OK); } catch (e) { d = path.join(X.ROOT, "Movies"); } if (await freeAt(d) < size + 5e8) return no("The drive is full.", "full");
    const tmp = path.join(d, ".sotelo-" + j.id + ".part"), out = fs.createWriteStream(tmp); let n = 0;
    const ok = await new Promise(r => { req.on("data", c => { n += c.length; hit[j.id] = seen = Date.now(); if (!out.write(c)) { req.pause(); out.once("drain", () => req.resume()); } }); req.on("end", () => out.end()); req.on("aborted", () => { out.destroy(); r(false); }); req.on("error", () => { out.destroy(); r(false); }); out.on("error", e => { console.error(e.message); r(false); }); out.on("finish", () => r(n === size)); });
    if (!ok || !J.includes(j)) { fs.unlink(tmp, () => {}); if (J.includes(j)) { j.st = "wait"; j.pc = 0; save(); } if (!res.headersSent && !req.destroyed) json(req, res, { error: "It stopped partway." }, 409); return; }
    const p = place(d, j.n + ".mp4"), old = meta[it.p] || {}; await fsp.rename(tmp, p); await add(p); const o = await learn(p) || {};
    if (!o.v || plays(p, o) !== "yes" || (j.t > 60 && Math.abs((o.t || 0) - j.t) > Math.max(20, j.t * .03))) { await fsp.unlink(p).catch(() => {}); delete meta[p]; X.items.delete(X.idOf(p)); j.st = "bad"; save(); saveMeta(); return json(req, res, { error: "The new movie didn't come out right." }, 409); }   // too short, or it doesn't play: not kept
    o.from = it.p; if (old.kids) o.kids = 1; if (old.lv) o.lv = old.lv; if (old.nm) o.nm = old.nm; if (old.pv) o.pv = old.pv; if (old.fd) o.fd = old.fd; if (old.pub) o.pub = 1; saveMeta(); j.st = "done"; j.pc = 100; j.made = size; j.end = Date.now(); save(); json(req, res, { ok: 1 }); };
  return { OWNER, helper, pc, made };
};
