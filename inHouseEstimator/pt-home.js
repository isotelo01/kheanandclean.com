// Player Tracker: floating Hub button that goes back to the Player Tracker hub.
// Skipped on the player sign-in pages (player-tracker.html?join / ?me) and inside another page's box.
(function () {
  if (/[?&](join|me)\b/.test(location.search)) return;
  if (window.self !== window.top) return;   // inside another page (like Floor Control's boxes): that page has its own
  function add() {
    if (document.getElementById('ptHomeBtn')) return;
    var a = document.createElement('a');
    a.id = 'ptHomeBtn';
    a.href = './player-tracker-hub.html';
    try { var fl = localStorage.getItem('ptFloorLogin'); if (fl) a.href = './floor-login.html?casino=' + encodeURIComponent(fl); } catch (e) {}   // a casino's floor login goes back to its own page
    a.title = 'Hub';
    a.setAttribute('aria-label', 'Hub');
    a.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>Hub</span>';
    a.style.cssText = 'position:fixed;left:10px;bottom:52px;z-index:2147483000;height:40px;padding:0 14px;gap:6px;border-radius:20px;display:flex;align-items:center;justify-content:center;font:600 15px/1 Arial,Helvetica,sans-serif;background:rgba(20,24,40,.85);color:#e8b84a;border:1px solid rgba(232,184,74,.5);box-shadow:0 2px 8px rgba(0,0,0,.4);text-decoration:none;-webkit-tap-highlight-color:transparent';
    document.body.appendChild(a);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
