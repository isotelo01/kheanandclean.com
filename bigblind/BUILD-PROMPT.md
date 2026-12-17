# Big Blind: build prompt

Paste this into a new Claude chat when you're ready to build it.

```
Build "Big Blind": a local server for my Player Tracker app (repo isotelo01/kheanandclean.com, folder inHouseEstimator/) that runs on my Windows PC.

Goal: one casino runs entirely on my local network with no internet. Every other casino and the demo keep using Firebase exactly as they do now. Don't break the live demo.

What to build:
1. A small Node.js program (bigblind/ folder in the repo) that I start with a double-click (start-bigblind.bat). It:
   - serves the inHouseEstimator/ pages over my Wi-Fi (e.g. http://<my PC's IP>:8080) and shows that address when it starts
   - stores the playerTracker documents (poc, roster, profiles, calls, fills, floorAlerts, cash_<day>, dealerSched, waitlist, etc.) as JSON files on my PC, saved on every change
   - pushes live updates to every open page (WebSocket), the same way Firestore onSnapshot works now
2. A small shim the pages use in place of Firebase (doc, getDoc, setDoc with merge, onSnapshot, deleteField, arrayUnion) only when the page is opened from the Big Blind address. Opened from the website, they use Firebase like today. Make targeted edits to the shared imports (tourney.js, pt-people.js, and the pages that load Firebase directly), not rewrites.
3. Pick ONE casino to run on Big Blind (ask me which). Only that casino's pages use the local server.
4. Later, not now: a bridge so players joining the wait list from the internet get passed to Big Blind.

Rules: pull from GitHub first, targeted edits only, show me diffs, don't push until I say "ap". Test it on my PC (two browser windows updating each other live) before saying it works. Tell me if anything costs money.
```
