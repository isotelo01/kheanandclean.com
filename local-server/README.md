# Player Tracker local server

Runs the whole casino on one computer (the PC) on the casino's own network. No internet and no AI needed.

- Every phone, tablet and TV on the network opens the pages from this computer.
- All the Player Tracker data is kept here (`data.json`).
- The test casino (players coming and going, dealers, poker hands) runs here by itself. No browser has to be open.
- With `--cloud`, it also links up with the cloud (Firebase) whenever the internet is up. Changes go both ways, and anything done offline catches up later.

## Start it

1. Install Node.js (version 20 or newer) from nodejs.org.
2. Double-click `start-server.bat` (Windows), or run `node local-server/server.js --cloud` from the website folder.
3. It prints the address to open, for example `http://192.168.1.20:8080/inHouseEstimator/player-tracker-hub.html`.

## Options

- `--port 8080`: which port to use.
- `--casino edh`: which casino the test casino runs (`edh`, `capitol`, `parkwest`).
- `--no-sim`: don't run the test casino.
- `--cloud`: link up with the cloud when the internet is up.

## Not available offline

Photo uploads, texting, email and AI features need the internet.
