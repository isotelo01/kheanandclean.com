/* Sotelo Plus: everybody's own favorite songs and playlists. lists.json: { person: { fav: [song, newest first], L: { list: { n, at, s: [song, in order] } } } }.
   A song is kept by its id, so nothing on the drive changes. A song in the trash, or on a drive that's off, stays on its lists and shows again when it's back. */
"use strict";
const crypto = require("crypto"), MOST = 5000;
module.exports = X => {
  const { json, readJ, writeJ, pick } = X, A = readJ("lists.json", {}), save = () => writeJ("lists.json", A), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const mine = me => own(A, me.id) ? A[me.id] : { fav: [], L: {} }, nameOk = s => String(s || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60).trim();
  const list = me => { const M = mine(me); return { fav: M.fav, L: Object.entries(M.L).map(([id, l]) => ({ id, n: l.n, at: l.at, s: l.s })) }; };
  const API = { async songlist(req, res, b, me) { const M = A[me.id] = mine(me), no = (t, c) => json(req, res, { error: t }, c || 400), ids = () => pick(me, b).filter(([, it]) => it.k === "music").map(([id]) => id), all = L => [...new Set(L)].slice(0, MOST); let id = String(b.id || ""), l = own(M.L, id) ? M.L[id] : null, n = 0;
    if (b.op === "fav") { const P = ids(); if (b.on) { n = P.filter(x => !M.fav.includes(x)).length; M.fav = all(P.concat(M.fav)); } else { const S = new Set((Array.isArray(b.ids) ? b.ids : []).map(String)); n = M.fav.length; M.fav = M.fav.filter(x => !S.has(x)); n -= M.fav.length; } }
    else if (b.op === "new") { const t = nameOk(b.n); if (!t) return no("Type a name for it."); if (Object.keys(M.L).length >= 300) return no("That's a lot of playlists. Delete some first."); id = crypto.randomBytes(6).toString("hex"); M.L[id] = { n: t, at: Date.now(), s: all(ids()) }; n = M.L[id].s.length; }
    else if (!l) return no("That playlist isn't here anymore.", 404);
    else if (b.op === "add") { const P = ids().filter(x => !l.s.includes(x)); n = P.length; l.s = all(l.s.concat(P)); l.at = Date.now(); }
    else if (b.op === "out") { const S = new Set((Array.isArray(b.ids) ? b.ids : []).map(String)); n = l.s.length; l.s = l.s.filter(x => !S.has(x)); n -= l.s.length; }
    else if (b.op === "name") { const t = nameOk(b.n); if (!t) return no("Type a name for it."); l.n = t; }
    else if (b.op === "del") delete M.L[id]; else return no("?");
    save(); json(req, res, { id, n, lists: list(me) }); } };
  /* The song has a new id (its file was renamed or moved), or a copy went away and another one stayed: same place on every list. ids: { old: new } */
  const moved = ids => { let hit = false; const to = L => L.some(x => own(ids, x)) ? (hit = true, [...new Set(L.map(x => own(ids, x) ? ids[x] : x))]) : L; for (const M of Object.values(A)) { M.fav = to(M.fav); for (const l of Object.values(M.L)) l.s = to(l.s); } if (hit) save(); };
  return { API, list, moved };
};
