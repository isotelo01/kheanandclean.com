/* Makes the installers for the Install page (inHouseEstimator/install.html):
     node local-server/build.mjs --linux <node> --windows <node.exe> --out <dist>      first
     node local-server/installers.mjs --dist <dist>                                    then this (needs makensis for Windows)
   Four of them: Linux Mint (.deb) and Windows (.exe), each for Big Blind and for Player Tracker.
   They go in inHouseEstimator/install/ in pieces, listed in files.json; the page puts the pieces back together. Pieces because
   the website can't hold a file over 25 MB, and because the big one (Node, which runs the server) is the same in every version
   and every update, so it's only stored once. */
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process";
const HERE = path.dirname(fileURLToPath(import.meta.url)), arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const DIST = path.resolve(arg("dist", path.join(HERE, "dist"))), OUT = path.resolve(arg("out", path.join(HERE, "../inHouseEstimator/install"))), MAX = 20e6;
const now = new Date(), version = now.toISOString().slice(0, 16).replace(/-/g, ".").replace(/T(\d\d):(\d\d)/, ".$1$2"), sha = b => crypto.createHash("sha256").update(b).digest("hex");
fs.mkdirSync(OUT, { recursive: true }); const keep = new Set(["files.json"]);
const piece = b => { const L = []; for (let i = 0; i < b.length; i += MAX) { const p = b.subarray(i, i + MAX), f = sha(p).slice(0, 16) + ".bin"; keep.add(f); if (!fs.existsSync(path.join(OUT, f))) fs.writeFileSync(path.join(OUT, f), p); L.push({ f, n: p.length }); } return L; };
const entry = (name, os, demo, parts) => { const all = Buffer.concat(parts); return { name, os, demo, size: all.length, sha256: sha(all), parts: parts.flatMap(piece), all }; };

/* ---- Linux Mint: a .deb. Its data is one tar, squeezed in three stretches (before Node, Node itself, after Node). ---- */
const oct = (n, w) => n.toString(8).padStart(w - 1, "0") + "\0";
function head(name, size, mode, dir) { if (Buffer.byteLength(name) > 99) throw new Error("Name too long: " + name); const h = Buffer.alloc(512); h.write(name); h.write(oct(mode, 8), 100); h.write(oct(0, 8), 108); h.write(oct(0, 8), 116); h.write(oct(size, 12), 124); h.write(oct(Math.floor(now / 1000), 12), 136); h.write("        ", 148); h.write(dir ? "5" : "0", 156); h.write("ustar\0" + "00", 257); h.write("root", 265); h.write("root", 297);
  let s = 0; for (const b of h) s += b; h.write(s.toString(8).padStart(6, "0") + "\0 ", 148); return h; }
const pad = n => Buffer.alloc((512 - n % 512) % 512), file = (name, b, mode = 0o644) => [head(name, b.length, mode), b, pad(b.length)], dir = name => head(name + "/", 0, 0o755, true), gz = b => zlib.gzipSync(b, { level: 9 });
let engine = null;
/* Installed on Linux, it's a background service: no window, starts with the computer (even at the login screen) and comes back if it
   stops. It runs as the person who installed it, with the same data as before. The computer is kept from going to sleep. */
const postinst = (id, title) => `#!/bin/sh
set -e
[ "$1" = configure ] || exit 0
command -v systemctl >/dev/null 2>&1 || exit 0
U="$SUDO_USER"; [ -z "$U" ] && [ -n "$PKEXEC_UID" ] && U="$(id -nu "$PKEXEC_UID" 2>/dev/null || true)"
if [ -z "$U" ] || [ "$U" = root ]; then U="$(id -nu 1000 2>/dev/null || true)"; fi
[ -n "$U" ] || exit 0
H="$(getent passwd "$U" | cut -d: -f6)"
# An icon on that person's desktop, the same one start-linux.sh makes.
DESK="$(runuser -u "$U" -- env HOME="$H" xdg-user-dir DESKTOP 2>/dev/null || true)"; [ -n "$DESK" ] && [ "$DESK" != "$H" ] && [ "$DESK" != "$H/" ] || DESK="$H/Desktop"
if [ -d "$DESK" ]; then
  printf '[Desktop Entry]\nType=Application\nName=%s\nPath=%s\nExec=bash "%s/start-linux.sh"\nIcon=%s/app/icon.svg\nTerminal=false\n' "${title}" /opt/${id} /opt/${id} /opt/${id} > "$DESK/${title}.desktop" && chown "$U:" "$DESK/${title}.desktop" && chmod 755 "$DESK/${title}.desktop" || true
  B="/run/user/$(id -u "$U")/bus"; [ -S "$B" ] && runuser -u "$U" -- env HOME="$H" DBUS_SESSION_BUS_ADDRESS="unix:path=$B" gio set "$DESK/${title}.desktop" metadata::trusted true >/dev/null 2>&1 || true
  [ -S "$B" ] && runuser -u "$U" -- env HOME="$H" DBUS_SESSION_BUS_ADDRESS="unix:path=$B" gio set -t string "$DESK/${title}.desktop" metadata::xfce-exe-checksum "$(sha256sum "$DESK/${title}.desktop" | cut -d' ' -f1)" >/dev/null 2>&1 || true   # Linux Mint Xfce
fi
cat > /etc/systemd/system/${id}.service <<END
[Unit]
Description=${title}
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
User=$U
Environment="HOME=$H"
WorkingDirectory=/opt/${id}
ExecStart=/opt/${id}/runtime/linux/node --max-old-space-size=700 app/launch.mjs --data "$H/.local/share/${id}"
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
END
command -v tailscale >/dev/null 2>&1 && tailscale set --operator="$U" >/dev/null 2>&1 || true   # so the From anywhere button can turn it on
mkdir -p /var/lib/stay-awake; : > /var/lib/stay-awake/${id}
systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1 || true
systemctl daemon-reload || true
systemctl enable ${id}.service >/dev/null 2>&1 || true
systemctl restart ${id}.service || true
exit 0
`, prerm = id => `#!/bin/sh
command -v systemctl >/dev/null 2>&1 || exit 0
systemctl stop ${id}.service >/dev/null 2>&1 || true
[ "$1" = remove ] || exit 0
systemctl disable ${id}.service >/dev/null 2>&1 || true
rm -f /etc/systemd/system/${id}.service /var/lib/stay-awake/${id}
rmdir /var/lib/stay-awake 2>/dev/null && systemctl unmask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1
systemctl daemon-reload || true
exit 0
`;
function deb(D, id, title, demo) {
  const at = "./opt/" + id, a = [], b = []; for (const d of ["./opt", at, at + "/runtime", at + "/runtime/linux"]) a.push(dir(d));
  const node = fs.readFileSync(path.join(D, "runtime/linux/node")); a.push(head(at + "/runtime/linux/node", node.length, 0o755)); b.push(pad(node.length));
  const walk = (from, to) => { b.push(dir(to)); for (const e of fs.readdirSync(from, { withFileTypes: true }).sort((x, y) => x.name < y.name ? -1 : 1)) e.isDirectory() ? walk(path.join(from, e.name), to + "/" + e.name) : b.push(...file(to + "/" + e.name, fs.readFileSync(path.join(from, e.name)))); };
  walk(path.join(D, "app"), at + "/app"); b.push(...file(at + "/start-linux.sh", fs.readFileSync(path.join(D, "start-linux.sh")), 0o755));
  for (const d of ["./usr", "./usr/share", "./usr/share/applications"]) b.push(dir(d));
  b.push(...file("./usr/share/applications/" + id + ".desktop", Buffer.from(`[Desktop Entry]\nType=Application\nName=${title}\nComment=${demo ? "The casino, running by itself" : "Shows what happens in the casino"}\nPath=/opt/${id}\nExec=bash /opt/${id}/start-linux.sh\nIcon=/opt/${id}/app/icon.svg\nTerminal=false\nCategories=Office;\n`))); b.push(Buffer.alloc(1024));
  const kb = Math.ceil((node.length + b.reduce((n, x) => n + x.length, 0)) / 1024);
  const control = gz(Buffer.concat([...file("./control", Buffer.from(`Package: ${id}\nVersion: ${version}\nArchitecture: amd64\nMaintainer: Player Tracker <none@localhost>\nInstalled-Size: ${kb}\nDepends: libc6 (>= 2.28), libstdc++6\nSection: misc\nPriority: optional\n${demo ? "Conflicts: big-blind\nReplaces: big-blind\n" : ""}Description: ${title}\n ${demo ? "Runs the casinos by itself." : "Shows what happens in Big Blind, for the tablets on the same Wi-Fi."}\n`)), ...file("./postinst", Buffer.from(postinst(id, title)), 0o755), ...file("./prerm", Buffer.from(prerm(id)), 0o755), Buffer.alloc(1024)]));
  const ar = (name, size) => Buffer.from(name.padEnd(16) + String(Math.floor(now / 1000)).padEnd(12) + "0".padEnd(6) + "0".padEnd(6) + "100644".padEnd(8) + String(size).padEnd(10) + "`\n"), odd = n => Buffer.alloc(n % 2, "\n");
  engine ||= gz(node); const A = gz(Buffer.concat(a)), B = gz(Buffer.concat(b)), n = A.length + engine.length + B.length;
  return entry((demo ? "big-blind" : id) + ".deb", "linux", demo, [Buffer.concat([Buffer.from("!<arch>\n"), ar("debian-binary", 4), Buffer.from("2.0\n"), ar("control.tar.gz", control.length), control, odd(control.length), ar("data.tar.gz", n), A]), engine, Buffer.concat([B, odd(n)])]);
}

/* ---- Windows: a normal setup program (NSIS). Node goes in first, squeezed on its own, so its stretch of the file never changes. ---- */
function exe(D, id, title, demo) {
  const out = path.join(DIST, title + " Setup.exe"); execFileSync("makensis", ["-V2", "-DTITLE=" + title, "-DID=" + id, "-DDIR=" + (demo ? "Player Tracker Demo" : title), "-DFROM=" + D, "-DICO=" + path.join(HERE, demo ? "icon.ico" : "icon-player.ico"), "-DVER=" + version, "-DOUT=" + out, path.join(HERE, "installer.nsi")], { stdio: "inherit" });
  const b = fs.readFileSync(out), m = b.indexOf(Buffer.from("\xef\xbe\xad\xdeNullsoftInst", "latin1")); let p = m + 24, big = [0, 0];   // the squeezed files, one after another: length, then data
  while (p + 4 < b.length - 4) { const n = b.readUInt32LE(p) & 0x7fffffff; if (p + 4 + n > b.length) break; if (n > big[1]) big = [p + 4, n]; p += 4 + n; }
  if (m < 0 || big[1] < 10e6) throw new Error("Couldn't find Node inside the Windows installer.");
  return entry(title + " Setup.exe", "windows", demo, [b.subarray(0, big[0]), b.subarray(big[0], big[0] + big[1]), b.subarray(big[0] + big[1])]);
}

const list = []; for (const demo of [true, false]) { const D = path.join(DIST, "Player Tracker " + (demo ? "Demo" : "Blank")), id = demo ? "player-tracker-demo" : "player-tracker", title = demo ? "Big Blind" : "Player Tracker"; list.push(deb(D, id, title, demo), exe(D, id, title, demo)); }
for (const { all, name } of list) fs.writeFileSync(path.join(DIST, name), all);
fs.writeFileSync(path.join(OUT, "files.json"), JSON.stringify({ version, ver: JSON.parse(fs.readFileSync(path.join(DIST, "Player Tracker Demo/app/version.json"), "utf8")).made, made: now.toISOString().slice(0, 10), files: list.map(({ all, ...x }) => x) }, null, 1) + "\n");
for (const f of fs.readdirSync(OUT)) if (!keep.has(f)) fs.unlinkSync(path.join(OUT, f));   // pieces of older versions
for (const x of list) console.log(x.name + ": " + (x.size / 1e6).toFixed(1) + " MB, in " + x.parts.length + " pieces");
