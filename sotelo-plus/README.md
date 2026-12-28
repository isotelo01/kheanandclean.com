# Sotelo Plus

The family's own movies, photos, videos, games and files, on the server PC (Linux Mint). Not part of Player Tracker.

- `app/plus-server.js` the server (port 8090). Who can see what is in `can()`. Files live in `~/SoteloPlus`. Khean & Clean jobs (owner only) are in `Khean and Clean/<customer, quote number>`, opened from the job sheet.
- `app/plus.js` the screens, uploads and player. `photo.js` and `video.js` the editors, `kid.js` the photo editor's Kid mode (12 lessons, stars open more tools). `tv.js` finds the TVs in the house and sends them button presses, `tvs.js` its screens (the TV list and the remote). `look.js` colors, words and wallpapers (shared).
- `build.mjs` packs `files/sotelo-plus.deb`. Run it again after changing anything here or in `kids/`:
  `node sotelo-plus/build.mjs --work <empty folder>`
- The website page is `inHouseEstimator/sotelo-plus.html`.

People sign in with their kids' games login and the owner lets each one in once. Installed, it's a background service (`sotelo-plus`).
