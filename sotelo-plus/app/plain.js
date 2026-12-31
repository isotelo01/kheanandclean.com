/* Drives that are just files: game discs, ROMs and such for the consoles. Nothing on them shows in Movies, Music or Photos.
   The owner opens them like in a file window, and downloads a file or a whole folder. cfg.plain: [{ path, had }], had: the folders that used to show. Nothing on them is ever changed. */
"use strict";
const fs = require("fs"), fsp = fs.promises, path = require("path"), { spawn } = require("child_process");
const ZIP = `import sys,os,zipfile
top=sys.argv[1]; base=os.path.dirname(top)
with zipfile.ZipFile(sys.stdout.buffer,"w",zipfile.ZIP_STORED,strict_timestamps=False) as z:
    for r,ds,fs in os.walk(top):
        ds[:]=sorted(d for d in ds if d[0]!="." and not os.path.islink(os.path.join(r,d)))
        a=os.path.relpath(r,base).encode("utf-8","replace").decode()
        if not ds and not fs: z.writestr(a+"/","")
        for f in sorted(fs):
            p=os.path.join(r,f)
            if f[0]!="." and os.path.isfile(p) and not os.path.islink(p): z.write(p,a+"/"+f.encode("utf-8","replace").decode())
`;
module.exports = X => { const { cfg, saveCfg, json, send, file, inside, DRIVES } = X; if (!Array.isArray(cfg.plain)) cfg.plain = [];
  const P = { has: p => cfg.plain.some(d => inside(p, d.path)), list: () => cfg.plain.map((d, i) => ({ i, n: path.basename(d.path), gone: fs.existsSync(d.path) ? 0 : 1 })) };
  /* the drives plugged in: /media/<user>/<drive>, /run/media/<user>/<drive>, /mnt/<drive> */
  P.drives = async () => { const L = []; const dirs = async d => (await fsp.readdir(d, { withFileTypes: true }).catch(() => [])).filter(x => x.isDirectory() && x.name[0] !== ".").map(x => path.join(d, x.name));
    for (const r of DRIVES) { const T = r === "/mnt" ? await dirs(r) : [].concat(...await Promise.all((await dirs(r)).map(dirs))); for (const p of T) if ((await fsp.readdir(p).catch(() => [])).length) L.push(p); }
    for (const d of cfg.plain) if (!L.includes(d.path)) L.push(d.path); return L.map(p => { let s = 0; try { const f = fs.statfsSync ? fs.statfsSync(p) : null; if (f) s = f.blocks * f.bsize; } catch (e) {} return { path: p, n: path.basename(p), s, plain: cfg.plain.some(d => d.path === p) ? 1 : 0, shows: cfg.folders.filter(f => inside(f, p)).length, gone: fs.existsSync(p) ? 0 : 1 }; }); };
  const at = async (i, p) => { const d = /^\d{1,3}$/.test(String(i)) && cfg.plain[+i]; if (!d) throw new Error("no"); const top = await fsp.realpath(d.path), f = await fsp.realpath(path.join(top, String(p || ""))); if (!inside(f, top) || path.relative(top, f).split(path.sep).some(x => x[0] === ".")) throw new Error("no"); return f; };
  P.OWNER = {
    async plain(req, res, b) { const p = (await P.drives()).map(d => d.path).find(x => x === b.path); if (!p) return json(req, res, { error: "That drive isn't here." }, 400); const old = cfg.plain.find(d => d.path === p);
      if (b.on && !old) { cfg.plain.push({ path: p, had: cfg.folders.filter(f => inside(f, p)) }); cfg.folders = cfg.folders.filter(f => !inside(f, p)); } else if (!b.on && old) { cfg.plain = cfg.plain.filter(d => d !== old); for (const f of old.had || []) if (!cfg.folders.some(x => inside(f, x))) cfg.folders.push(f); }
      saveCfg(); await X.again(); json(req, res, { ok: 1 }); },
    async dig(req, res, b) { let f; try { f = await at(b.i, b.p); const D = [], F = []; for (const x of await fsp.readdir(f, { withFileTypes: true })) { if (x.name[0] === "." || x.name === "lost+found" || x.name === "$RECYCLE.BIN" || x.name === "System Volume Information") continue; if (x.isDirectory()) D.push(x.name); else if (x.isFile()) { const s = await fsp.stat(path.join(f, x.name)).catch(() => null); if (s) F.push([x.name, s.size]); } }
        const az = (a, c) => a.localeCompare(c, "en", { numeric: true, sensitivity: "base" }); json(req, res, { dirs: D.sort(az), files: F.sort((a, c) => az(a[0], c[0])) }); } catch (e) { json(req, res, { error: "That isn't there right now. The drive may need to be turned on." }, 404); } },
  };
  /* /x/<drive>?p=<where>: one file, or a folder as a zip made while it downloads (nothing extra is saved here) */
  P.get = async (req, res, i, p) => { let f; try { f = await at(i, p); } catch (e) { return send(req, res, 404, "text/plain", "Not here"); } return P.give(req, res, f); };
  P.give = async (req, res, f) => { let s; try { s = await fsp.stat(f); } catch (e) { return send(req, res, 404, "text/plain", "Not here"); } if (s.isFile()) return file(req, res, f, "application/octet-stream", path.basename(f));
    if (req.method === "HEAD") { res.writeHead(200, { "Content-Type": "application/zip" }); return res.end(); }
    const z = spawn("python3", ["-c", ZIP, f], { stdio: ["ignore", "pipe", "inherit"] }); let on = false; const open = () => { if (on) return; on = true; res.writeHead(200, { "Content-Type": "application/zip", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(path.basename(f) + ".zip").replace(/['()*]/g, c => "%" + c.charCodeAt(0).toString(16)) }); };
    z.on("error", () => { if (!on) { on = true; send(req, res, 500, "text/plain", "Folders can't be downloaded on this computer."); } }); z.stdout.once("data", open); z.stdout.pipe(res, { end: false }); res.on("close", () => z.kill()); z.on("close", c => { if (c) return res.destroy(); open(); res.end(); }); };   // cut off on purpose if it broke, so half a game never looks finished
  return P; };
