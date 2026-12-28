/* Keeps the test casinos living: while any Khean & Clean or Player Tracker page is open, the simulation runs for all three
   casinos in hidden frames (sim-bg.html). Not inside a frame, and only once per page. Loaded by tabbar.js and pt-logo.js. */
(function () {
  try { if (window.self !== window.top || window.__simBg) return; } catch (e) { return; }
  window.__simBg = true;
  try { if (localStorage.getItem("ptFloorLogin")) return; } catch (e) {}   // a casino's floor login (floor-login.html) only opens the rotation and schedule: no simulation on their phone
  try { if (localStorage.getItem("ptServer")) return; } catch (e) {}   // the casinos live on the server PC (pt-store.js): it runs the simulation
  var base = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/sim-bg\.js.*$/, "") : "./");
  function go() {
    ["edh", "parkwest", "capitol"].forEach(function (c, i) {
      setTimeout(function () {   // spread out, so the page itself loads first
        var f = document.createElement("iframe");
        f.src = base + "sim-bg.html?casino=" + c + "&bg=1"; f.title = "Casino simulation"; f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
        f.style.cssText = "position:fixed;width:1px;height:1px;left:-10px;top:-10px;border:0;opacity:0;pointer-events:none";
        document.body.appendChild(f);
      }, 4000 + i * 3000);
    });
  }
  if (document.readyState === "complete") go(); else window.addEventListener("load", go);
})();
