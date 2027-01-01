# Player Tracker, computer version

Runs the whole Player Tracker on one computer, on the casino's own network. No internet, no AI, nothing to install.
Phones, tablets and TVs on the same Wi-Fi open the pages from that computer.

Two versions come out of the same code:

- **Big Blind** (`demo` in the code): EDH, Capitol and Park West Cordova, running by themselves. Port 8080 (the seat sensors and the website use it).
- **Player Tracker** (`blank` in the code): runs nothing. Its Connect to Big Blind button finds Big Blind on this computer or the same network
  (`far.mjs`), and pages on Big Blind's casinos talk straight through to it, so the only copy of that data is Big Blind's. A casino can
  also be set up in it (name, tables, staff); that one stays in Player Tracker. Port 8070, so both fit on one computer.

The website (Player Tracker on the cloud) keeps working on its own. This doesn't replace it.

## Make the two downloads

    node build.mjs --linux <node for Linux> --windows <node.exe> --out <folder>

The page changes for the computer version are in `transform.mjs`. The downloads aren't kept in this folder (they're about 75 MB each).

## Make the installers (the Install page on the website)

After that, `node installers.mjs --dist <folder>` turns both into installers for Linux Mint and Windows and puts them in
`inHouseEstimator/install/`. Run both again after changing Player Tracker, or the Install page keeps giving out the old one.
It needs `makensis` (the `nsis` package) and Node 22 from npm: `node-linux-x64` and `node-win-x64`. Keep the same Node version
so the big pieces don't change.

## Run it from here

    node server.js --open        Big Blind
    node server.js --blank       Player Tracker

Other options: `--port 8080`, `--data <folder>`, `--no-sim` (no test room), `--cloud` (also link up with the website's data).

## What's where

- `server.js`: the web server and the live connection. `store.mjs`: saving, daily backups, picking up where it left off. `ws.mjs`: the live connection itself.
- `fb/`: stand-ins for Firebase, so the pages don't know the difference.
- `pages/`: title page and casino setup. `local.js`: which casinos and staff this computer has.
- `sim-loader.js`, `sim-fb/`: the test room. `seed.json`: the built-in demo room (made-up players).
- `read-me.txt`: the instructions that go in each download.

## Not in this version

Photo uploads, texting, email and AI. The camera works after a one-time setup on each tablet (`https.mjs`, `/camera`).
There are no log-ins: anyone on the Wi-Fi with the address can open it. Don't put real players' information in it yet.

## Big Blind on the server PC

The demo version is Big Blind: it holds the test casinos, runs their simulation, and the website fills in from it.

- `door.mjs`: the way in from the website, through Tailscale Funnel (free). Checks who everybody is and gives the same access as the
  database rules (firestore.rules). Change one, change the other. Website side: `inHouseEstimator/pt-store.js` and `pt-live.js`.
- Nobody signed in (TVs) only gets the public copy: `inHouseEstimator/pt-front.js` (short names, no card numbers). On Google's database
  a staff screen saves that copy as `playerTracker/pub_<name>`.
- `desk.mjs`: the front desk. A player's phone signs in with name and phone number, then asks; this checks it and writes the record itself.
  Only on the server: with Google's database, player sign-in over the internet is closed.
- Updates are by hand, in every version: make the installers again (above) and push them, then download from the Install page and install over
  the old one. Pushing the code alone doesn't reach a server. Nothing reads this repo from outside any more, so it can be private.
- Connect or go back to the website's own database: the Big Blind page (`inHouseEstimator/big-blind.html`).

## Pit Boss and Big Blind's report

- The server's simulation (`pt-sim.js`) is the game. `pit-boss.html` shows it live and controls it (`boss` marks what was done there; `bossOut` sends somebody home on the next tick). `?practice` plays a separate game in the page's own memory.
- Big Blind watches each test casino (`pt-watch.js`, not Capitol) and writes `playerTracker/<casino>pitReport`. `happened.html` and the hub's top line show it (`pt-happened.js`).
