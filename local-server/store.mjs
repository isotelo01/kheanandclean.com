/* The data, kept on this computer: { "playerTracker/poc": {...}, ... }. Saved to data/data.json a moment after every change
   (never more than 5 seconds behind), written to a new file first so a power cut can't leave half a file, with a copy kept
   from each of the last 7 days it ran. */
import fs from "node:fs";
import path from "node:path";
export const isObj = v => v && typeof v === "object" && !Array.isArray(v);
const J = JSON.stringify;
function apply(cur, v) {   // the special operations (delete, add to a list, count up, server time)
  if (v.__op === "del") return undefined;
  if (v.__op === "au") { const a = Array.isArray(cur) ? cur.slice() : [], have = new Set(a.slice(-400).map(J)); for (const x of v.v) { const k = J(x); if (!have.has(k)) { have.add(k); a.push(x); } } return a; }
  if (v.__op === "ar") { const no = new Set(v.v.map(J)); return (Array.isArray(cur) ? cur : []).filter(y => !no.has(J(y))); }
  if (v.__op === "inc") return (+cur || 0) + (+v.v || 0);
  if (v.__op === "ts") return Date.now();
}
const bad = k => k === "__proto__" || k === "constructor" || k === "prototype";
function merge(cur, data) {   // maps merge all the way down, everything else is replaced
  const out = isObj(cur) ? { ...cur } : {};
  for (const [k, v] of Object.entries(data || {})) { if (bad(k)) continue;
    if (isObj(v) && !v.__op) out[k] = merge(out[k], v);
    else { const r = isObj(v) ? apply(out[k], v) : v; if (r === undefined) delete out[k]; else out[k] = r; } }
  return out;
}
const undot = data => { const o = {}; for (const [k, v] of Object.entries(data || {})) { const p = k.split("."); if (p.some(bad)) continue; let t = o; p.slice(0, -1).forEach(s => t = t[s] = isObj(t[s]) ? t[s] : {}); t[p[p.length - 1]] = v; } return o; };

export function openStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const FILE = path.join(dir, "data.json"), backups = () => fs.readdirSync(dir).filter(f => /^backup-\d{4}-\d\d-\d\d\.json$/.test(f)).sort();
  let store = null, from = "";
  for (const f of [FILE, ...backups().reverse().map(b => path.join(dir, b))]) { try { const v = JSON.parse(fs.readFileSync(f, "utf8")); if (isObj(v) && isObj(v.docs)) { store = v.docs; from = f; var savedAt = v.savedAt || 0; break; } } catch (e) { if (fs.existsSync(f)) console.log("Couldn't read " + path.basename(f) + ", trying the last backup."); } }
  const fresh = !store; store = store || {};
  const ver = {}, listeners = new Map(), changed = new Set(); let soon = null, timer = null, dirtyAt = 0, writing = false, again = false;
  const tell = () => { soon = null; const P = [...changed]; changed.clear(); for (const p of P) { const L = listeners.get(p); if (L && L.size) { const raw = J(store[p] ?? null); for (const f of [...L]) { try { f(store[p] ?? null, raw); } catch (e) { console.error(e); } } } } };
  const body = () => J({ savedAt: Date.now(), docs: store });
  const writeFile = s => { const t = FILE + ".new", fd = fs.openSync(t, "w"); try { fs.writeFileSync(fd, s); fs.fsyncSync(fd); } finally { fs.closeSync(fd); } fs.renameSync(t, FILE); };
  function saveNow() { clearTimeout(timer); timer = null; if (!dirtyAt) return; dirtyAt = 0;
    try { writeFile(body());
      const day = new Date().toLocaleDateString("en-CA"), b = path.join(dir, "backup-" + day + ".json"); if (!fs.existsSync(b)) { fs.copyFileSync(FILE, b); backups().slice(0, -7).forEach(f => fs.unlinkSync(path.join(dir, f))); } }
    catch (e) { console.log("Couldn't save to disk:", e.message); dirtyAt = Date.now(); timer = setTimeout(saveNow, 5000); } }
  const mark = () => { const now = Date.now(); if (!dirtyAt) dirtyAt = now; if (!timer || now - dirtyAt < 4000) { clearTimeout(timer); timer = setTimeout(saveNow, Math.min(1500, Math.max(0, dirtyAt + 5000 - now))); } };
  const S = { fresh, from, savedAt: savedAt || 0, docs: () => store, read: p => store[p] ?? null, ver: p => ver[p] || 0,
    write(p, data, mergeIt, dotted) { if (typeof p !== "string" || bad(p)) return; if (data === null || data === undefined) delete store[p]; else store[p] = merge(mergeIt ? store[p] : {}, dotted ? undot(data) : data);
      ver[p] = (ver[p] || 0) + 1; changed.add(p); if (!soon) soon = setImmediate(tell); mark(); },
    listen(p, f) { if (!listeners.has(p)) listeners.set(p, new Set()); listeners.get(p).add(f); return () => listeners.get(p).delete(f); },
    list(c) { const o = {}, n = c.split("/").length + 1; for (const p in store) if (p.startsWith(c + "/") && p.split("/").length === n) o[p] = store[p]; return o; },
    saveNow };
  return S;
}

/* Time travel for the test casinos: a room that was put away an hour (or a month) ago picks up where it left off, instead of
   everybody having "played" the whole time. Every clock time in the live documents moves up by the gap. */
export function moveUp(v, by, floor) { if (typeof v === "number") return v > floor && v < 4e12 ? v + by : v; if (Array.isArray(v)) return v.map(x => moveUp(x, by, floor)); if (isObj(v)) { const o = {}; for (const k in v) o[k] = moveUp(v[k], by, floor); return o; } return v; }
