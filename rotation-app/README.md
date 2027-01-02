# Rotation Buddy (the standalone dealer rotation app)

A floor man's own rotation app: snap the dealer schedule, run the rotation, email PDF reports. Not tied to any casino or to Player Tracker's data.

- Schedules, rotations, names and reports are kept on the phone, locked (`app/vault.js`, AES-256), and the same locked pieces are saved with the login
  (`app/cloud.js`, `rotationData/<uid>/docs/*`), so signing in on another phone brings them back. The spare key that opens them is in the same project, so
  whoever runs the Firebase project could unlock them. The pages can only reach the login service and Firestore (Content-Security-Policy).
- Email login (`app/account.js`): Firebase Auth in Rotation Buddy's own project, rotation-buddy (nothing shared with Khean & Clean), confirmed by an emailed link, reset by email. Online: the email, and a spare key at
  `rotationKeys/<uid>` so a reset can unlock the phone. The Firestore rule for it has to be live before the app is. The rules file is on Israel's PC: Desktop/rotation-buddy-firebase.
- The schedule picture is read on the phone (`app/snap.js` + `app/read.js`, Tesseract). The picture itself is never saved.
- The rotation and the schedule are the SAME pages Player Tracker uses (`rotation-demo.html`, `dealer-schedule.html`, `pt-rotation.js` ...).
  `build.mjs` takes them, points their data at the phone and leaves out everything that isn't this app's. It stops if a line it changes isn't there.
- Build after changing anything here or in those pages: `node rotation-app/build.mjs --lib <folder with node_modules>` (tesseract.js 7.0.0, @tesseract.js-data/eng, jspdf 4.2.1, esbuild).
  It writes `rotation2/` (Rotation Buddy 2.0), live at kheanandclean.com/rotation2/. `rotation/` is the first one, left exactly as it was: don't build over it.
  The two share logins but not data: 2.0 has its own storage on the phone, and `v2_` in front of its names online. `rotation2/` is also the folder to wrap for the App Store.
- Schedule Snap (`../schedule-snap/`, live at kheanandclean.com/schedule-snap/) is its own page that turns a paper schedule into an exact digital copy. It uses `rotation2/snap.js` and
  `rotation2/read.js` (`copySheet`), so build after changing the reader and both get it. Its schedules stay in that browser only.
