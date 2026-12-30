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
  It writes `rotation/`, which is live at kheanandclean.com/rotation/ and is also the folder to wrap for the App Store.
