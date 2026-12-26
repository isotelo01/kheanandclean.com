# Player Tracker, the TV app

Small apps that open `inHouseEstimator/tv-app.html` full screen: type the card room's 4-digit code with the remote, then pick the wait list,
tournament clock or promotions. Changes to that page show up on the TVs by themselves; the app only needs rebuilding when something in this folder changes.

- LG: `npx @webos-tools/cli` `ares-package --no-minify tv-app/lg` makes the .ipk (copied to `files/player-tracker-lg.ipk`). It goes on a TV in Developer Mode.
- Sony, TCL, Hisense, Philips and anything else with Google TV: `sh tv-app/build.sh <key folder>` makes `files/player-tracker-tv.apk` and `.aab`. Needs (Ubuntu): `apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk`.
- The key folder holds the signing key (made the first time). It must never go in this repo: it is public. A TV only takes an update signed with the same key.
- Casino codes: `inHouseEstimator/tv-codes.js`.
- `files/player-tracker-tv.aab` is the Google Play file (packed by build.sh, not by Google's bundletool: Play Console checks it on upload). Raise versionCode in AndroidManifest.xml for every new upload.
