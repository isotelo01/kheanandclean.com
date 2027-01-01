/* Makes the two downloads:  node local-server/build.mjs --linux <node> --windows <node.exe> [--out <folder>]
     Player Tracker Demo    this is Big Blind: the three test casinos, running
     Player Tracker Blank   this is Player Tracker: shows what happens in Big Blind, or set up a casino
   Same program in both. Takes only the Player Tracker pages from the website, turns every internet link into a local one
   (transform.mjs), and stops if anything from the website or the internet is left in them. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process";
import { PAGES, TOP, transform } from "./transform.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), WEB = path.join(HERE, ".."), SRC = path.join(WEB, "inHouseEstimator"), arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg("out", path.join(HERE, "dist"))), files = new Map(), missing = new Set(), left = [];   // files: place in site/ -> contents
const add = (from, to) => { if (files.has(to)) return; if (!fs.existsSync(from) || !fs.statSync(from).isFile()) { missing.add(to); return; }
  const text = /\.(html|js|css|webmanifest)$/.test(to); let b = fs.readFileSync(from); if (text) b = transform(path.basename(to), b.toString("utf8")); files.set(to, b); if (!text || to.endsWith(".webmanifest")) return;
  for (const m of b.matchAll(/["'`(=]((?:\.{1,2}\/)?[\w.\/-]+\.(?:html|js|css|svg|png|jpe?g|webp|gif|mp3|wav|stl|json|webmanifest|ico))(?=["'`)?#\\$]|&quot;)/g)) {
    const u = m[1]; if (u.startsWith("/") || /^\d/.test(u)) continue; const at = path.posix.normalize(path.posix.join(path.posix.dirname(to), u));
    if (at.startsWith("app/") && !at.endsWith(".html")) { if (fs.existsSync(path.join(SRC, at.slice(4)))) add(path.join(SRC, at.slice(4)), at); else if (u.startsWith(".")) missing.add(at + " (from " + to + ")"); }
    else if (at.startsWith("images/") || TOP.includes(at)) add(path.join(WEB, at), at);
    else if (u.startsWith("../") && !at.endsWith(".html")) missing.add(at + " (from " + to + ")"); } };
for (const p of PAGES) add(path.join(SRC, p + ".html"), "app/" + p + ".html"); add(path.join(SRC, "pt-live.js"), "app/pt-live.js"); add(path.join(SRC, "pt-front.js"), "app/pt-front.js");   // the live connection (fb/firebase-firestore.js)
for (const f of fs.readdirSync(SRC)) if (/^(power-box|parts-).*\.stl$/.test(f)) add(path.join(SRC, f), "app/" + f);
for (const f of TOP) add(path.join(WEB, f), f);
add(path.join(SRC, "img/dino-chip.svg"), "app/img/dino-chip.svg"); add(path.join(SRC, "sim-bg.js"), "app/sim-bg.js");
for (const [f, b] of files) if (typeof b === "string") b.split("\n").forEach((l, i) => { if (/khean(?!andclean\.com\/inHouseEstimator\/player-tracker\.html\?join)|carpet clean|steam clean|AIza|firebaseapp|gstatic|googleapis\.com\/css|cdnjs|unpkg|jsdelivr(?!\.net\/npm\/@mediapipe)|personal\.html/i.test(l)) left.push(f + ":" + (i + 1) + ": " + l.trim().slice(0, 170)); });
if (missing.size) console.log("Not found:\n  " + [...missing].join("\n  ")); if (left.length) { console.log("Still pointing at the website or the internet:\n  " + left.join("\n  ")); process.exit(1); }
const MADE = arg("made", new Date().toISOString().slice(0, 16).replace("T", " "));   // shown on the title page, and how a new copy knows an old one is still running
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.cpSync(a, b, { recursive: true }); };
/* The program itself: one app folder. */
function makeApp(A, demo) { fs.mkdirSync(A, { recursive: true });
  for (const [f, b] of files) { const t = path.join(A, "site", f); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, b); }
  for (const f of ["launch.mjs", "server.js", "store.mjs", "ws.mjs", "https.mjs", "door.mjs", "desk.mjs", "update.mjs", "far.mjs", "vendor", "local.js", "fb", "pages", ...(demo ? ["sim-loader.js", "sim-fb", "cloud-sync.js", "seed.json"] : [])]) cp(path.join(HERE, f), path.join(A, f));
  fs.writeFileSync(path.join(A, "transform.mjs"), `/* The pages in site/ are ready as they are. */\nexport const PAGES = ${JSON.stringify(PAGES)}, TOP = ${JSON.stringify(TOP)}, transform = (name, s) => s;\n`);
  cp(path.join(HERE, "lib"), path.join(A, "site/lib")); cp(demo ? path.join(SRC, "img/dino-chip.svg") : path.join(HERE, "icon-player.svg"), path.join(A, "icon.svg"));   // two looks, so the two are easy to tell apart on a desktop
  fs.writeFileSync(path.join(A, "package.json"), '{ "name": "player-tracker", "private": true, "type": "module" }\n'); fs.writeFileSync(path.join(A, "version.json"), JSON.stringify({ demo, made: MADE, digest: arg("digest", ""), dir: arg("app") ? path.basename(A) : "" })); }
if (arg("app")) { makeApp(path.resolve(arg("app")), process.argv.includes("--demo")); process.exit(0); }   // only that, for an update (update.mjs)
for (const demo of [true, false]) {
  const name = "Player Tracker " + (demo ? "Demo" : "Blank"), D = path.join(OUT, name), A = path.join(D, "app"); fs.rmSync(D, { recursive: true, force: true }); makeApp(A, demo);
  for (const [k, f] of [["linux", "node"], ["windows", "node.exe"]]) if (arg(k)) { cp(arg(k), path.join(D, "runtime", k, f)); fs.chmodSync(path.join(D, "runtime", k, f), 0o755); }
  cp(path.join(HERE, "start-linux.sh"), path.join(D, "start-linux.sh")); fs.chmodSync(path.join(D, "start-linux.sh"), 0o755); fs.writeFileSync(path.join(D, "Start Player Tracker.bat"), fs.readFileSync(path.join(HERE, "start-windows.bat"), "utf8").replace(/Player Tracker/g, demo ? "Big Blind" : "Player Tracker"));
  fs.writeFileSync(path.join(D, "READ ME FIRST.txt"), fs.readFileSync(path.join(HERE, "read-me.txt"), "utf8").replace(/\{demo\}([\s\S]*?)\{\/demo\}\n?/g, demo ? "$1" : "").replace(/\{blank\}([\s\S]*?)\{\/blank\}\n?/g, demo ? "" : "$1").replace(/\n/g, "\r\n"));
  const zip = path.join(OUT, name + ".zip"); fs.rmSync(zip, { force: true }); execFileSync("zip", ["-q", "-9", "-X", "-r", zip, name], { cwd: OUT });
  console.log(name + ": " + files.size + " pages and pictures, " + (fs.statSync(zip).size / 1e6).toFixed(1) + " MB");
}
