import { createHash } from "node:crypto";
/* Packs Sotelo Plus into one installer for Linux Mint: files/sotelo-plus.deb (the download on inHouseEstimator/sotelo-plus.html).
     node sotelo-plus/build.mjs --work <empty folder>
   Takes along the kids' games and the 3D code they load, so they play without the internet. Node and ffmpeg come from Linux Mint's own store. */
import fs from "node:fs"; import path from "node:path"; import { execFileSync as run } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), WEB = path.join(HERE, ".."), W = path.resolve(process.argv[process.argv.indexOf("--work") + 1]), R = path.join(W, "deb"), AT = path.join(R, "opt/sotelo-plus"), ID = "sotelo-plus";
fs.rmSync(R, { recursive: true, force: true }); fs.mkdirSync(path.join(R, "DEBIAN"), { recursive: true }); fs.cpSync(path.join(HERE, "app"), path.join(AT, "app"), { recursive: true });
const G = path.join(AT, "app/games"); fs.cpSync(path.join(WEB, "kids"), path.join(G, "kids"), { recursive: true }); fs.copyFileSync(path.join(WEB, "cam-keep.js"), path.join(G, "cam-keep.js"));
/* The games' libraries, at the same version they ask the internet for. */
const npm = (name, ver, files) => { const D = path.join(W, "npm-" + name.replace(/\W/g, "_") + ver); if (!fs.existsSync(D)) { fs.mkdirSync(D, { recursive: true }); run("npm", ["pack", name + "@" + ver, "--silent"], { cwd: D }); run("tar", ["xzf", fs.readdirSync(D).find(f => f.endsWith(".tgz"))], { cwd: D }); } for (const f of files) { const to = path.join(G, "cdn", name + "@" + ver, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(D, "package", f), to); } };
const all = fs.readdirSync(path.join(WEB, "kids")).filter(f => /\.(js|html)$/.test(f)).map(f => fs.readFileSync(path.join(WEB, "kids", f), "utf8")).join("\n"), three = /three@([\d.]+)\/build/.exec(all)[1], addons = [...new Set([...all.matchAll(/three\/addons\/([\w/.]+\.js)/g)].map(m => "examples/jsm/" + m[1]))], rap = /rapier3d-compat@([\d.]+)/.exec(all);
npm("three", three, ["build/three.module.js", ...addons, "examples/jsm/utils/BufferGeometryUtils.js"]); if (rap) npm("@dimforge/rapier3d-compat", rap[1], ["rapier.es.js"]);
const d = new Date(), z = n => String(n).padStart(2, "0"), version = `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}.${z(d.getUTCHours())}${z(d.getUTCMinutes())}`, put = (p, t, x) => { const f = path.join(R, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); fs.chmodSync(f, x ? 0o755 : 0o644); };
put("opt/sotelo-plus/app/version.txt", version + "\n");
put("usr/share/applications/sotelo-plus.desktop", "[Desktop Entry]\nType=Application\nName=Sotelo Plus\nComment=Movies, photos, videos, games and files for the family\nExec=xdg-open http://localhost:8090/\nIcon=/opt/sotelo-plus/app/icon.png\nTerminal=false\nCategories=AudioVideo;\n");
put("DEBIAN/control", `Package: ${ID}\nVersion: ${version}\nArchitecture: all\nMaintainer: Sotelo Plus <none@localhost>\nDepends: nodejs (>= 12), ffmpeg, coreutils, openssl\nRecommends: libheif-examples\nSection: video\nPriority: optional\nDescription: Sotelo Plus\n Movies, photos, videos, games and files for the family, on this computer.\n`);
put("DEBIAN/postinst", `#!/bin/sh
set -e
[ "$1" = configure ] || exit 0
command -v systemctl >/dev/null 2>&1 || exit 0
U="$SUDO_USER"; [ -z "$U" ] && [ -n "$PKEXEC_UID" ] && U="$(id -nu "$PKEXEC_UID" 2>/dev/null || true)"
if [ -z "$U" ] || [ "$U" = root ]; then U="$(id -nu 1000 2>/dev/null || true)"; fi
[ -n "$U" ] || exit 0
H="$(getent passwd "$U" | cut -d: -f6)"
cat > /etc/systemd/system/${ID}.service <<END
[Unit]
Description=Sotelo Plus
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
User=$U
Environment="HOME=$H"
WorkingDirectory=/opt/${ID}
ExecStart=/usr/bin/env node app/plus-server.js --home "$H"
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
END
mkdir -p /var/lib/stay-awake; : > /var/lib/stay-awake/${ID}
systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1 || true
systemctl daemon-reload || true
systemctl enable ${ID}.service >/dev/null 2>&1 || true
systemctl restart ${ID}.service || true
exit 0
`, true);
put("DEBIAN/prerm", `#!/bin/sh
command -v systemctl >/dev/null 2>&1 || exit 0
systemctl stop ${ID}.service >/dev/null 2>&1 || true
[ "$1" = remove ] || exit 0
systemctl disable ${ID}.service >/dev/null 2>&1 || true
rm -f /etc/systemd/system/${ID}.service /var/lib/stay-awake/${ID}
rmdir /var/lib/stay-awake 2>/dev/null && systemctl unmask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1
systemctl daemon-reload || true
exit 0
`, true);
const chmod = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); fs.chmodSync(f, e.isDirectory() ? 0o755 : f.includes("DEBIAN/p") ? 0o755 : 0o644); if (e.isDirectory()) chmod(f); } }; fs.chmodSync(R, 0o755); chmod(R);
const OUT = path.join(WEB, "files/sotelo-plus.deb"); run("dpkg-deb", ["--root-owner-group", "-Zxz", "--build", R, OUT]); fs.writeFileSync(path.join(WEB, "files/sotelo-plus.json"), JSON.stringify({ version, size: fs.statSync(OUT).size, sha256: createHash("sha256").update(fs.readFileSync(OUT)).digest("hex") }) + "\n"); console.log(OUT, version, (fs.statSync(OUT).size / 1e6).toFixed(1) + " MB");
