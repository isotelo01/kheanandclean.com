/* Folders and Private.
   Folders: anybody can make one, name it, and put videos, pictures, music, files and games in it. Nothing moves on the drive: meta[path].fd lists the
   folders a thing is in, and folders.json has their names ({ id: { n, by, at, pv, g: [games] } }). Other people see a folder only when there's
   something in it they can see. Only the one who made it can change it.
   Private: meta[path].pv is the one person who can see it. It isn't in the normal list at all (so not on Home, not in search, nowhere), only in the
   answer to "private", which needs that person's password. */
"use strict";
const crypto = require("crypto");
module.exports = X => {
  const { cfg, meta, saveMeta, json, readJ, writeJ, pick, can, mine, card, jobDir, okPw, locked, miss, from } = X;
  const F = readJ("folders.json", {}), save = () => writeJ("folders.json", F), has = id => Object.prototype.hasOwnProperty.call(F, id);
  const nameOk = s => String(s || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60).trim();
  const seen = (id, f, me) => ({ id, n: f.n, my: f.by === me.id ? 1 : 0, w: f.by === me.id ? "" : (cfg.people[f.by] || {}).name || "", g: f.g || [], pv: f.pv ? 1 : 0, at: f.at });
  /* The folders this person sees. L: the cards they were just given. */
  const list = (me, L) => { const S = new Set(); for (const c of L) for (const id of c.f || []) S.add(id); return Object.entries(F).filter(([id, f]) => !f.pv && (f.by === me.id || S.has(id) || (f.g || []).length)).map(([id, f]) => seen(id, f, me)); };
  const put = (o, id) => { o.fd = [...new Set((o.fd || []).concat(id))]; }, take = (o, id) => { const L = (o.fd || []).filter(x => x !== id); if (L.length) o.fd = L; else delete o.fd; };
  const hide = (o, me) => { o.pv = me.id; delete o.pub; for (const id of o.fd || []) if (has(id) && !F[id].pv) take(o, id); }, show = o => { delete o.pv; for (const id of (o.fd || []).slice()) if (!has(id) || F[id].pv) take(o, id); };
  const inIt = id => Array.from(X.items.values()).filter(it => ((meta[it.p] || {}).fd || []).includes(id));
  /* Opened with the password: good for half an hour, longer while it's used. */
  const OPEN = {}; const mayHide = (me, it) => me.role !== "kid" && mine(me, it) && !jobDir(it.p);
  const API = {
    async private(req, res, b, me) { if (me.role === "kid") return json(req, res, { error: "Ask a grown-up." }, 403); let k = String(b.k || ""); for (const x in OPEN) if (Date.now() - OPEN[x].t > 18e5) delete OPEN[x];
      if (!(Object.prototype.hasOwnProperty.call(OPEN, k) && OPEN[k].id === me.id)) { if (b.pw === undefined) return json(req, res, { error: "Private is locked." }, 403); const a = from(req), w = locked(a) || locked("*"); if (w) return json(req, res, { error: "Too many wrong tries. Wait " + w + (w === 1 ? " minute." : " minutes.") }, 429);
        if (!okPw((cfg.people[me.id] || {}).pw, String(b.pw).slice(0, 200))) { miss(a); return json(req, res, { error: "That password isn't right." }, 403); } k = crypto.randomBytes(20).toString("hex"); OPEN[k] = { id: me.id }; }
      OPEN[k].t = Date.now(); json(req, res, { k, items: Array.from(X.items).filter(([, it]) => (meta[it.p] || {}).pv === me.id && can(me, it)).map(([id, it]) => card(id, it, me)), folders: Object.entries(F).filter(([, f]) => f.pv && f.by === me.id).map(([id, f]) => seen(id, f, me)) }); },
    async hide(req, res, b, me) { let n = 0; for (const [, it] of pick(me, b)) { const o = meta[it.p]; if (!o || !mayHide(me, it)) continue; if (b.on) hide(o, me); else show(o); n++; } saveMeta(); json(req, res, n ? { n } : { error: "Only the person it belongs to can do that." }, n ? 200 : 403); },
    async shelf(req, res, b, me) { const id = String(b.id || ""), n = nameOk(b.n), f = has(id) ? F[id] : null; if (b.op === "new") { if (!n) return json(req, res, { error: "Type a name for it." }, 400); if (Object.keys(F).length > 2000) return json(req, res, { error: "That's a lot of folders. Delete some first." }, 400); const i = crypto.randomBytes(6).toString("hex"); F[i] = { n, by: me.id, at: Date.now(), g: [] }; if (b.pv && me.role !== "kid") F[i].pv = 1; save(); return json(req, res, { id: i }); }
      if (!f) return json(req, res, { error: "That folder isn't here anymore." }, 404); if (f.by !== me.id) return json(req, res, { error: "Only the person who made it can change it." }, 403); let c = 0;
      if (b.op === "name") { if (!n) return json(req, res, { error: "Type a name for it." }, 400); f.n = n; }
      else if (b.op === "del") { for (const it of inIt(id)) take(meta[it.p], id); for (const p in meta) if ((meta[p].fd || []).includes(id)) take(meta[p], id); delete F[id]; saveMeta(); }
      else if (b.op === "add") { for (const [, it] of pick(me, b)) { const o = meta[it.p]; if (!o || jobDir(it.p) || (f.pv ? !mayHide(me, it) : o.pv)) continue; if (f.pv) hide(o, me); put(o, id); c++; } if (Array.isArray(b.g)) { const L = b.g.map(String).filter(x => /^[\w.:-]{1,80}$/.test(x)).slice(0, 200); c += L.length; f.g = [...new Set((f.g || []).concat(L))]; } saveMeta(); }
      else if (b.op === "out") { for (const [, it] of pick(me, b)) { const o = meta[it.p]; if (o) { take(o, id); c++; } } if (Array.isArray(b.g)) f.g = (f.g || []).filter(x => !b.g.includes(x)); saveMeta(); }
      else if (b.op === "pv") { if (me.role === "kid") return json(req, res, { error: "Ask a grown-up." }, 403); const L = inIt(id); if (b.on) { f.pv = 1; for (const it of L) { const o = meta[it.p]; if (mayHide(me, it)) hide(o, me); else { take(o, id); c++; } } } else { delete f.pv; for (const it of L) { const o = meta[it.p], k = o.fd; delete o.pv; o.fd = k.filter(x => has(x) && !F[x].pv); } } saveMeta(); }
      else return json(req, res, { error: "?" }, 400); save(); json(req, res, { ok: 1, n: c }); },
  };
  return { API, list };
};
