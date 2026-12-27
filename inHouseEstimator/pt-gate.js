/* Staff sign-in lock for Player Tracker pages, ready but OFF until it's switched on for a casino on the hub
   (Sign-in card). Off: the page opens like now. On: the page is covered by a sign-in box until a staff member
   signs in (same email and password as the Khean & Clean app login); it stays signed in on that device.
   Switch: playerTracker/ptLogin { on: { edh: true, parkwest: false, ... } }. Not on player pages or inside
   another page (frames). Note: this locks the screens; locking the data itself (Firestore rules) is a later step. */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { CASINO, casinoDoc, mergeStaff, withCasino, keepLook, keepLogo } from "./pt-people.js";
import { signedIn, signOut, allStaff, canOpen, HOME, ROLE_NAME } from "./pt-pin.js";
const inFrame = (() => { try { return window.top !== window; } catch (e) { return true; } })();
/* Job limits: somebody signed in on this screen (Staff page) can only open their job's pages. Nobody signed in: open. */
function jobLimit() {
  const me = signedIn(), who = me && allStaff()[me.id], page = location.pathname.split("/").pop().replace(/(\.html)?$/, ".html"); if (!who || canOpen(who.role, page)) return;
  const box = document.createElement("div"), b = "display:block;width:100%;border-radius:999px;padding:12px;margin-top:10px;font:700 16px system-ui,sans-serif;text-align:center;text-decoration:none;box-sizing:border-box;cursor:pointer;border:1px solid #E3B64A;";
  box.style.cssText = "position:fixed;inset:0;z-index:99998;background:#0b1220;display:flex;align-items:center;justify-content:center;padding:16px;font:16px/1.4 system-ui,-apple-system,sans-serif;color:#fff";
  box.innerHTML = `<div style="width:100%;max-width:340px;background:#172239;border:1px solid #E3B64A;border-radius:14px;padding:20px;text-align:center"><div style="color:#E3B64A;font-size:20px;font-weight:700">Not on your profile</div>
    <div style="margin-top:6px" data-w></div><a data-h style="${b}background:#E3B64A;color:#000">Go to my page</a><button data-o style="${b}background:none;color:#E3B64A">Sign in as somebody else</button></div>`;
  box.querySelector("[data-w]").textContent = who.name + " is signed in here (" + ROLE_NAME[who.role] + "). This page isn't one they can open."; box.querySelector("[data-h]").href = withCasino("./" + (HOME[who.role] || "player-tracker-hub.html"));
  box.querySelector("[data-o]").onclick = () => { signOut(); location.href = withCasino("./staff-logins.html"); }; document.body.appendChild(box);
}
if (!inFrame) {
  jobLimit();
  const app = initializeApp({ apiKey: "AIzaSyCC1AXsqeWVBS792gor4BA6MLmz1yLypqg", authDomain: "khean-estimator-78f3e.firebaseapp.com", projectId: "khean-estimator-78f3e",
    storageBucket: "khean-estimator-78f3e.firebasestorage.app", messagingSenderId: "581692353222", appId: "1:581692353222:web:21f62f057ac5506bbb45c7" }, "ptgate");
  const auth = getAuth(app);
  let on = false, user = null, known = false, box = null;
  const draw = () => {
    const lock = on && known && !user;
    if (!lock) { if (box) { box.remove(); box = null; } return; }
    if (box) return;
    box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:0;z-index:99999;background:#0b1220;display:flex;align-items:center;justify-content:center;padding:16px;font:16px/1.4 system-ui,-apple-system,sans-serif;color:#fff";
    const inp = "background:#000;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:10px;padding:12px;font:inherit;width:100%;margin-bottom:10px";
    box.innerHTML = `<form style="width:100%;max-width:360px;background:#172239;border:1px solid #E3B64A;border-radius:14px;padding:20px">
      <div style="color:#E3B64A;font-size:22px;font-weight:700;margin-bottom:4px">Staff sign-in</div><div style="font-size:14px;color:rgba(255,255,255,.7);margin-bottom:14px">Player Tracker</div>
      <input name="e" type="email" placeholder="Email" autocomplete="username" style="${inp}"><input name="p" type="password" placeholder="Password" autocomplete="current-password" style="${inp}">
      <button style="width:100%;background:#E3B64A;color:#000;border:0;border-radius:999px;padding:12px;font:700 16px system-ui,sans-serif;cursor:pointer">Sign in</button>
      <div data-m style="font-size:14px;margin-top:10px;min-height:20px;color:#f87171"></div><a data-f href="#" style="font-size:14px;color:#E3B64A">Forgot password</a></form>`;
    document.body.appendChild(box);
    const f = box.querySelector("form"), m = box.querySelector("[data-m]");
    f.onsubmit = async e => { e.preventDefault(); m.textContent = "";
      try { await signInWithEmailAndPassword(auth, f.elements.e.value.trim(), f.elements.p.value); } catch (x) { m.textContent = "Wrong email or password."; } };
    box.querySelector("[data-f]").onclick = async e => { e.preventDefault(); const em = f.elements.e.value.trim(); if (!em) { m.textContent = "Type your email first."; return; }
      try { await sendPasswordResetEmail(auth, em); m.style.color = "#4ade80"; m.textContent = "Reset email sent."; } catch (x) { m.textContent = "Couldn't send it."; } };
  };
  onSnapshot(casinoDoc(doc)(getFirestore(app), "playerTracker", "staffAdded"), s => mergeStaff(s.exists() ? s.data() : {}, true), () => {});   // employees added on the Staff page
  /* The staff list only opens for a staff sign-in, and the sign-in on the page itself (login.html) is a different one than this lock's: ask with that one too. */
  let tries = 0, asked = false; (function pageStaff() { const a = getApps().find(x => x.name === "[DEFAULT]"); if (!a) { if (tries++ < 20) setTimeout(pageStaff, 500); return; }
    onAuthStateChanged(getAuth(a), u => { if (!u || asked) return; asked = true; onSnapshot(casinoDoc(doc)(getFirestore(a), "playerTracker", "staffAdded"), s => mergeStaff(s.exists() ? s.data() : {}, true), () => {}); }); })();
  onSnapshot(casinoDoc(doc)(getFirestore(app), "playerTracker", "floorSettings"), s => { const v = s.exists() ? s.data() : {}; keepLook(v.look); keepLogo(v.logo); }, () => {});   // this casino's colors and logo (Settings page)
  onAuthStateChanged(auth, u => { user = u; known = true; draw(); });
  onSnapshot(doc(getFirestore(app), "playerTracker", "ptLogin"), s => { on = !!(s.exists() && (s.data().on || {})[CASINO]); draw(); }, () => {});
}
