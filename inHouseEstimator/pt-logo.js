// Player Tracker logo "signature" — small badge in a corner of each page.
// Default spot is bottom-left. A page can pick another corner with
// <script src="pt-logo.js" data-spot="bottom-right"></script>
// (top-left, top-right, bottom-left, bottom-right).
/* Background casino simulation (sim-bg.js): keeps the test casinos running while any page is open. */
(function () { var me = document.currentScript, s = document.createElement("script"); s.src = (me && me.src ? me.src.replace(/[^\/]*$/, "") : "./") + "sim-bg.js"; document.head.appendChild(s); })();
(function () {
  var me = document.currentScript;
  var spot = (me && me.getAttribute('data-spot')) || 'bottom-left';
  var src = (me && me.src ? me.src.replace(/pt-logo\.js.*$/, '') : '') + 'img/dino-chip.svg';
  function add() {
    if (document.getElementById('pt-logo-badge')) return;
    var b = document.createElement('div');
    b.id = 'pt-logo-badge';
    var v = spot.indexOf('top') === 0 ? 'top' : 'bottom';
    var h = spot.indexOf('right') > -1 ? 'right' : 'left';
    b.style.cssText = 'position:fixed;' + v + ':10px;' + h + ':10px;z-index:50;' +
      'display:flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;' +
      'background:rgba(255,255,255,.92);border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,.18);' +
      'font:700 13px Arial,Helvetica,sans-serif;color:#1E3A8A;pointer-events:none;user-select:none;';
    b.innerHTML = '<img src="' + src + '" alt="" style="width:24px;height:24px;display:block">' +
      '<span>Player <span style="color:#0EA5A4">Tracker</span></span>';
    document.body.appendChild(b);
    /* Phone: the badge sits in the footer at the end of the page instead of floating over the tiles. */
    var st = document.createElement('style');
    st.textContent = '@media (max-width:760px){#pt-logo-badge{position:static!important;width:max-content;margin:24px 0 calc(14px + env(safe-area-inset-bottom)) 16px}}';
    document.head.appendChild(st);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
