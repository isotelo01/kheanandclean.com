# Sotelo Plus

The family's own movies, photos, videos, games and files, on the server PC (Linux Mint). Not part of Player Tracker.

- `app/plus-server.js` the server (port 8090). Who can see what is in `can()`. Files live in `~/SoteloPlus`. Khean & Clean jobs (owner only) are in `Khean and Clean/<customer, quote number>`, opened from the job sheet.
- `app/plus.js` the screens, uploads and player. `photo.js` and `video.js` the editors, `kid.js` the photo editor's Kid mode (12 lessons, stars open more tools). `tv.js` finds the TVs in the house and sends them button presses, `tvs.js` its screens (the TV list and the remote). `look.js` colors, words and wallpapers (shared).
- `music.js` names songs, finds their album, kind of music and cover (their own tags, then the file name, then Deezer's search; songs with no match by their sound through AcoustID when its two keys are typed in on the Back end). Song files are never changed: what it finds is in the data folder. `shelve()` in it puts the pictures from the album folders on their albums (and off the Photos page), names an album after its folder when the songs don't say, and keeps discs and soundtracks together. The Music screen is in `plus.js`.
- `convert.js` Convert movies (Back end): the line of big rips, and the way in for the faster PC that converts them. `converter.ps1` is what that PC runs (handed out as `Sotelo Plus Converter.cmd` with this server's addresses and a key; it gets ffmpeg 7.1.1 from GitHub once and checks it). The MP4 goes next to the original, which is then hidden, not deleted.
- `app/lists.js` everybody's own favorite songs and playlists (`lists.json`), by song id. Songs that get a new id (moved, or a copy deleted) keep their place.
- `build.mjs` packs `files/sotelo-plus.deb`. Run it again after changing anything here or in `kids/`:
  `node sotelo-plus/build.mjs --work <empty folder>`
- The website page is `inHouseEstimator/sotelo-plus.html`.

People sign in with their kids' games login and the owner lets each one in once. Installed, it's a background service (`sotelo-plus`).
