/* Big Blind keeps itself up to date from the website. Every hour it asks GitHub (where the website's files are) what the newest files are,
   downloads only the ones that changed, checks each one, builds a new copy with the website's own builder (build.mjs), starts that copy on the
   side to see that it runs, and only then switches to it. While tablets are connected it waits for 5 AM. Anything goes wrong: it keeps
   running the copy it has. Nothing entered on this computer is touched. */
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { spawn } from "node:child_process";
const API = process.env.PT_GITHUB || "https://api.github.com/repos/isotelo01/kheanandclean.com", RAW = process.env.PT_RAW || "https://raw.githubusercontent.com/isotelo01/kheanandclean.com";
const want = p => /^(local-server|images)\//.test(p) || p === "cam-keep.js" || /^kids\/[\w.\/-]+\.js$/.test(p) || (/^inHouseEstimator\//.test(p) && !/^inHouseEstimator\/(install|models|firmware|server|cad)\//.test(p));
const get = async (u, how = "json") => { const r = await fetch(u, { headers: { "User-Agent": "Big-Blind" }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error("GitHub said " + r.status); return how === "json" ? r.json() : Buffer.from(await r.arrayBuffer()); };
const gitSha = b => crypto.createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex"), wait = ms => new Promise(r => setTimeout(r, ms));
const readJ = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return {}; } };
const go = (args, cwd, ms) => new Promise((ok, no) => { const c = spawn(process.execPath, args, { cwd, env: process.env }); let out = ""; c.stdout.on("data", b => out += b); c.stderr.on("data", b => out += b); const t = setTimeout(() => c.kill(), ms); c.on("error", no); c.on("close", n => { clearTimeout(t); n ? no(new Error(out.trim().split("\n").slice(-3).join(" ").slice(0, 400) || "stopped")) : ok(out); }); });
export function updates({ DATA, version, quiet, restart, log = console.log }) {
  const U = path.join(DATA, "update"), M = path.join(U, "website"), st = { at: 0, busy: "", ready: "", error: "", have: version.digest || "" }; let next = null, working = false;
  async function check(now) { if (working) return st; working = true; st.error = ""; try {
      if (!next) { st.busy = "Checking for updates..."; const c = await get(API + "/commits/master"), t = await get(API + "/git/trees/" + c.commit.tree.sha + "?recursive=1"); if (t.truncated) throw new Error("the list of files was cut short");
        const files = t.tree.filter(f => f.type === "blob" && want(f.path) && !f.path.split("/").includes("..")), digest = crypto.createHash("sha256").update(files.map(f => f.path + f.sha).sort().join("\n")).digest("hex").slice(0, 16); st.at = Date.now();
        if (digest !== st.have) { await bring(c.sha, files); await build(digest); } }
      if (next && (now || quiet() || new Date().getHours() === 5)) { st.busy = "Starting the new version..."; switchTo(); }
      st.ready = next ? next.made : ""; } catch (e) { st.error = e.name === "TimeoutError" || e.message === "fetch failed" ? "No internet right now." : e.message; log("Update:", e.message); }
    if (st.busy !== "Starting the new version...") st.busy = ""; working = false; return st; }
  async function bring(sha, files) { fs.mkdirSync(M, { recursive: true }); const keep = new Set(files.map(f => f.path)), todo = [];
    for (const f of files) { let b = null; try { b = fs.readFileSync(path.join(M, f.path)); } catch (e) {} if (!b || gitSha(b) !== f.sha) todo.push(f); }
    let n = 0; const one = async () => { for (let f; f = todo.pop();) { let b; for (let i = 0; ; i++) { try { b = await get(RAW + "/" + sha + "/" + f.path.split("/").map(encodeURIComponent).join("/"), "file"); if (gitSha(b) !== f.sha) throw new Error(f.path + " didn't arrive right"); break; } catch (e) { if (i === 3) throw e; await wait(1500 * (i + 1)); } }
        const to = path.join(M, f.path); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to + ".part", b); fs.renameSync(to + ".part", to); st.busy = "Downloading an update... " + ++n + " files"; } };
    await Promise.all([1, 2, 3, 4, 5].map(one));
    const walk = d => { for (const e of fs.readdirSync(path.join(M, d), { withFileTypes: true })) { const p = d ? d + "/" + e.name : e.name; e.isDirectory() ? walk(p) : keep.has(p) || fs.unlinkSync(path.join(M, p)); } }; walk(""); }
  async function build(digest) { st.busy = "Getting the update ready..."; const made = new Date().toISOString().slice(0, 16).replace("T", " "), dir = "app-" + made.replace(/\D/g, "") + "-" + digest.slice(0, 6), D = path.join(U, dir), T = path.join(U, "try");
    fs.rmSync(D, { recursive: true, force: true }); await go([path.join(M, "local-server/build.mjs"), "--app", D, "--made", made, "--digest", digest, version.demo ? "--demo" : "--no-demo"], M, 5 * 60000);
    fs.rmSync(T, { recursive: true, force: true }); await tryIt(D, T); fs.rmSync(T, { recursive: true, force: true }); next = { dir, made, digest }; log("Update ready:", made); }
  async function tryIt(D, T) { const port = 18000 + Math.floor(Math.random() * 2000), c = spawn(process.execPath, [path.join(D, "server.js"), "--port", String(port), "--https-port", String(port + 2500), "--data", T, "--trial"], { cwd: D, stdio: "ignore" }); let gone = false; c.on("close", () => gone = true); c.on("error", () => gone = true);
    try { for (let i = 0; i < 90; i++) { await wait(1000); if (gone) throw new Error("the new version didn't start"); const j = await fetch("http://127.0.0.1:" + port + "/api/info", { signal: AbortSignal.timeout(3000) }).then(r => r.json()).catch(() => null); if (j && j.app && Object.values(j.sim || {}).every(Boolean)) return; } throw new Error("the new version didn't get going"); } finally { c.kill(); await wait(500); if (!gone) c.kill("SIGKILL"); } }
  function switchTo() { fs.writeFileSync(path.join(U, "current.json"), JSON.stringify({ ...next, tries: 0 })); for (const f of fs.readdirSync(U)) if (/^app-/.test(f) && f !== next.dir && f !== version.dir) fs.rmSync(path.join(U, f), { recursive: true, force: true }); log("Switching to the version from", next.made); setTimeout(restart, 1500); }
  setTimeout(() => check(), 45000); setInterval(() => check(), 36e5);
  setTimeout(() => { const F = path.join(U, "current.json"), c = readJ(F); if (c.tries && c.dir === version.dir) try { fs.writeFileSync(F, JSON.stringify({ ...c, tries: 0 })); } catch (e) {} }, 60000);   // it's been running fine
  return { st, check }; }
