/* Turns a page from the website into a page for the computer version: every internet link points at this computer, and
   nothing from the cleaning business comes along. Used by build.mjs (once, when packaging) and by server.js (on the fly,
   when it's run from the website folder). */
export const PAGES = `cage casino-sim data-sheets dealer-history dealer-profile dealer-rotation rotation-demo seat-qr dealer-schedule dealer-table dealers demo-script floor-alerts floor-display floor
game-profiles games gm happened kitchen labor last-year lucky-chip measure network parts-3d pit-boss player-analytics player-import player-tracker player-tracker-hardware player-tracker-hub players
promotions pt-settings security sensor-test servers shifts sim-players staff-logins table-profile table-underside table-underside-11 test-logins tournament-calendar
tournament-clock tournament-dealer tournament-hub tournament-live tournament-report tournament-signups tournaments wait-history waitlist waitlist-display`.split(/\s+/);

/* Files next to the inHouseEstimator folder that the pages also use. */
export const TOP = ["cam-keep.js", "kids/molly-figures3d.js", "kids/kawaii-figures3d.js", "kids/zay-zay3d.js"];   // (the kids' figures: Molly's friends at the tables in the 3D view)

export function transform(name, s) {
  if (name === "sim-bg.js") return "/* Not needed here: the server runs the test casinos itself. */\n";
  s = s
    .replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\/(firebase-[a-z]+)\.js/g, "/fb/$1.js")
    .replace(/(["'])\.\/pt-store\.js\1/g, "$1/fb/firebase-firestore.js$1")   // here, the database is this computer
    .replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/qrcodejs\/[0-9.]+\/qrcode\.min\.js/g, "/lib/qrcode.min.js")
    .replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/xlsx\/[0-9.]+\/xlsx\.full\.min\.js/g, "/lib/xlsx.full.min.js")
    .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/jsqr@[0-9.]+\/dist\/jsQR\.js/g, "/lib/jsQR.js")
    .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@zxing\/library@[0-9.]+\/umd\/index\.min\.js/g, "/lib/zxing.min.js")
    .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[0-9.]+\/build\/three\.module\.js/g, "/lib/three.module.min.js")
    .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[0-9.]+\/examples\/jsm\//g, "/lib/three-addons/")
    .replace(/\.\.\/kids\/vendor\/three\.module\.min\.js/g, "/lib/three.module.min.js")
    .replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, "")
    .replace(/@import url\("https:\/\/fonts\.googleapis[^)]*\);?/g, "")
    .replace(/<link rel="icon"[^>]*>/g, '<link rel="icon" href="./img/dino-chip.svg">').replace(/\.\.\/images\/(icon-\d+|favicon[\w-]*)\.png/g, "./img/dino-chip.svg")   // the chip, not the cleaning company's icon
    .replace(/(["']?)apiKey\1\s*:\s*"AIza[\s\S]*?appId\1\s*:\s*"[^"]+"\s*/g, "local: true ")
    .replace(/location\.origin \+ location\.pathname/g, "(window.ptHere ? ptHere() : location.origin + location.pathname)")   // links and codes people scan (local.js)
    .replace(/Khean (&amp;|&) Clean \/ /g, "")
    .replace(/ (&middot;|·) Khean (&amp;|&) Clean/g, " $1 Player Tracker")
    .replace(/Khean (&amp;|&) Clean app/g, "Player Tracker").replace(/Khean (&amp;|&) Clean/g, "Player Tracker");
  if (name.endsWith(".html")) s = s.replace(/<head>/i, '<head>\n<script src="/local.js"></script>');
  s = s.replace(/(\s*&middot;\s*)?<a [^>]*href="\.\/seat-module\.html"[^>]*>[\s\S]*?<\/a>/g, "");   // the early mock-up of the seat box (40 MB of models)
  s = s.replace(/^.*href="\.\/models\/[^"]+\.stl" download.*\n/gm, "");   // its 3D print files
  if (name === "player-tracker-hub.html") s = s
    .replace(/<a class="back" href="\.\/personal\.html">[^<]*Personal<\/a>/, '<a class="back" href="/">&lsaquo; Casinos</a>')
    .replace(/^.*data-p="game-map\.html".*\n/m, "")   // needs map pictures from the internet
    .replace(/^.*data-p="install\.html".*\n/m, "")   // it's already installed
    .replace('id="gmLogins"', 'id="gmLogins" hidden style="display:none"')   // the floor managers' own logins need the internet
    .replace('<section class="card"><div class="grp">Sign-in</div>', '<section class="card" hidden><div class="grp">Sign-in</div>');   // the online sign-in isn't here
  if (name === "dealer-schedule.html") s = s.replace('id="scan"', 'id="scan" hidden style="display:none"');   // reading a photo needs the internet
  return s;
}
