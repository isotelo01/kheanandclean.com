/* The Star Wheel (Unicorn Math): 50 stars a spin. A big casino-style wheel with 54 spots, every spot just as likely as the next.
   Lots of $1, only two $5 (the grand prize), and one spot for the friend she picked to spin for (the super grand prize).
   To change the chances, change SPOTS: the number of spots is the chance out of 54. To change the price, change COST. */
(function () {
  var COST = 50, SPOTS = { 1: 24, 2: 14, 3: 8, 4: 5, 5: 2, friend: 1 };
  var COL = { 1: "#8a5be0", 2: "#ff6fb1", 3: "#35a9f0", 4: "#ff9a3c", 5: "#2fae5f", friend: "#ffd23f" };
  // spread out around the wheel: the most common first, each kind evenly apart
  var ORDER = (function () { var n = 0, k, out = []; for (k in SPOTS) n += SPOTS[k];
    ["friend", 5, 4, 3, 2, 1].forEach(function (k, j) { for (var i = 0; i < SPOTS[k]; i++) { var at = Math.round((i + (j ? .5 : 0)) * n / SPOTS[k] + j * 2) % n; while (out[at]) at = (at + 1) % n; out[at] = String(k); } }); return out; })();
  // Bun Pet is a pet, not a character: he is the same one as in the Molly's Wonderland shop, and hops along there once she wins him
  var BUN = '<svg viewBox="0 0 200 290"><g fill="#fff" stroke="#2b1d22" stroke-width="5" stroke-linejoin="round"><path d="M62 78 C44 46 44 8 62 8 C80 8 86 44 84 72Z"/><path d="M138 78 C156 46 156 8 138 8 C120 8 114 44 116 72Z"/><path d="M62 206 C46 212 38 232 44 240 C52 248 66 236 70 224Z"/><path d="M138 206 C154 212 162 232 156 240 C148 248 134 236 130 224Z"/><path d="M66 198 H134 C140 226 142 252 138 274 C136 284 108 284 105 274 L100 250 L95 274 C92 284 64 284 62 274 C58 252 60 226 66 198Z"/><path d="M100 54 C146 54 168 102 168 140 C168 180 140 202 100 202 C60 202 32 180 32 140 C32 102 54 54 100 54Z"/></g><g stroke="#2b1d22" stroke-width="3.5"><path d="M64 197 h18 v9 a9 9 0 0 1 -18 0z" fill="#5b2a9d"/><path d="M82 197 h18 v9 a9 9 0 0 1 -18 0z" fill="#b79be6"/><path d="M100 197 h18 v9 a9 9 0 0 1 -18 0z" fill="#5b2a9d"/><path d="M118 197 h18 v9 a9 9 0 0 1 -18 0z" fill="#b79be6"/></g><g transform="rotate(-10 100 142)"><ellipse cx="100" cy="142" rx="38" ry="25" fill="#fff" stroke="#2b1d22" stroke-width="4"/><ellipse cx="84" cy="138" rx="5.5" ry="8.5" fill="#2b1d22"/><ellipse cx="116" cy="138" rx="5.5" ry="8.5" fill="#2b1d22"/><circle cx="86" cy="135" r="2" fill="#fff"/><circle cx="118" cy="135" r="2" fill="#fff"/><ellipse cx="78" cy="152" rx="7" ry="5" fill="#ffaccb"/><ellipse cx="122" cy="152" rx="7" ry="5" fill="#ffaccb"/><path d="M96 142 h8 l-4 5z" fill="#2b1d22"/><path d="M100 147 q-5 7 -9 2 M100 147 q5 7 9 2" fill="none" stroke="#2b1d22" stroke-width="2.5" stroke-linecap="round"/></g><g transform="translate(134 62)"><circle r="14" fill="#ff9ec7" stroke="#d9628f" stroke-width="3"/><circle r="9" fill="none" stroke="#ffc9de" stroke-width="2"/><g fill="#a83d68"><circle cx="-3.5" cy="-3.5" r="2"/><circle cx="3.5" cy="-3.5" r="2"/><circle cx="-3.5" cy="3.5" r="2"/><circle cx="3.5" cy="3.5" r="2"/></g></g></svg>';
  function art0(id) { return id === "bun" ? BUN : X.art(id); }
  function nameOf(id) { return id === "bun" ? "Bun Pet" : X.name(id); }
  var N = ORDER.length, A = 360 / N, X, box, pick = null, turn = 0, busy = false;
  var css = document.createElement("style"); css.textContent =
    ".sw{position:fixed;inset:0;z-index:30;background:radial-gradient(circle at 50% 35%,#5a2a9d,#24104a 75%);color:#fff;overflow:auto;-webkit-overflow-scrolling:touch}.sw[hidden]{display:none}" +
    ".sw-in{min-height:100%;box-sizing:border-box;max-width:1120px;margin:0 auto;padding:14px;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(280px,1fr);grid-template-rows:auto 1fr;gap:12px;align-items:center}" +
    ".sw-top{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:22px;font-weight:900}.sw button{font:inherit;font-weight:900;border:0;border-radius:16px;cursor:pointer}.sw-x{font-size:20px;padding:10px 18px;background:#fff;color:#7b3fb5}" +
    ".sw-c .no{background:#b9a9d4!important}.sw-w{cursor:pointer;position:relative;width:min(100%,calc(100vh - 110px));aspect-ratio:1;margin:0 auto}.sw-w svg{display:block;width:100%;height:100%}.sw-r{transform-origin:50% 50%;will-change:transform;position:absolute;inset:3%}" +
    ".sw-w .sw-p{position:absolute;left:50%;top:-1%;width:9%;height:auto;pointer-events:none;margin-left:-4.5%;z-index:2;filter:drop-shadow(0 3px 3px rgba(0,0,0,.4))}.sw-s{display:grid;gap:12px;align-content:center}" +
    ".sw-s h3{margin:0;font-size:21px;text-align:center}.sw-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;grid-auto-rows:96px;max-height:314px;overflow:auto;padding:3px;-webkit-overflow-scrolling:touch}.sw .sw-g button{background:#fff;color:#7b3fb5;border:4px solid transparent;border-radius:16px;padding:4px 2px;font-size:12px;line-height:1.1;min-width:0;overflow:hidden}" +
    ".sw-g button.on{border-color:#ffd23f;background:#fff6d0}.sw-g svg{display:block;width:100%;height:64px}.sw .sw-go{font-size:28px;padding:16px;background:#ffd23f;color:#5a2a00;box-shadow:0 6px 0 #c8930a}.sw .sw-go:disabled{background:#b9a9d4;color:#fff;box-shadow:none}" +
    ".sw-odds{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;text-align:center;font-size:13px;font-weight:800}.sw-odds div{border-radius:12px;padding:6px 2px;color:#fff}.sw-odds b{display:block;font-size:17px}" +
    ".sw-win{position:fixed;inset:0;z-index:31;background:rgba(30,10,60,.7);display:flex;align-items:center;justify-content:center;overflow:hidden}.sw-c{position:relative;z-index:1;background:#fff;color:#7b3fb5;border-radius:26px;padding:22px 26px;text-align:center;width:min(86vw,380px);box-sizing:border-box}" +
    ".sw-c .big{font-size:76px;font-weight:900;line-height:1;color:#1f8a4c}.sw-c h2{margin:8px 0;font-size:28px;color:#d65db1}.sw-c iframe{width:100%;height:min(42vh,300px);border:0;display:block}.sw .sw-c button,.sw-win .sw-c button{font:inherit;font-weight:900;border:0;border-radius:16px;font-size:22px;padding:12px 24px;background:#d65db1;color:#fff}" +
    "@media (max-width:800px){.sw-in{grid-template-columns:minmax(0,1fr);grid-template-rows:auto}.sw-w{width:min(100%,56vh)}.sw-g{max-height:206px}.sw-top{font-size:18px}}";
  document.head.appendChild(css);
  function pt(a, r) { a = (a - 90) * Math.PI / 180; return (500 + r * Math.cos(a)).toFixed(1) + " " + (500 + r * Math.sin(a)).toFixed(1); }
  function wheel() {
    var s = '<svg viewBox="0 0 1000 1000"><circle cx="500" cy="500" r="498" fill="#7a3f12"/><circle cx="500" cy="500" r="486" fill="#ffd23f"/>';
    ORDER.forEach(function (k, i) { var a = i * A;
      s += '<path d="M500 500L' + pt(a - A / 2, 462) + 'A462 462 0 0 1 ' + pt(a + A / 2, 462) + 'Z" fill="' + COL[k] + '" stroke="#fff" stroke-width="2.5"/>';
      if (k !== "friend") s += '<g transform="rotate(' + a + ' 500 500)"><text x="500" y="92" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="' + (k === "5" ? 40 : 34) + '" fill="#fff">$' + k + "</text></g>"; });
    for (var i = 0; i < N; i++) { var p = pt((i + .5) * A, 474).split(" "); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#fff" stroke="#b07a10" stroke-width="2"/>'; }
    s += '<circle cx="500" cy="500" r="300" fill="#fff6fb" stroke="#ffd23f" stroke-width="14"/>';
    return s + "</svg>";
  }
  function art(id) { return art0(id).replace("<svg ", '<svg preserveAspectRatio="xMidYMid meet" '); }
  function draw() {
    var own = X.owned(), can = ["bun"].concat(X.ids).filter(function (id) { return own.indexOf(id) < 0; }), left = X.stars();
    if (can.indexOf(pick) < 0) pick = can[0] || null;
    box.querySelector(".sw-n").textContent = "⭐ " + left + "   💵 $" + X.money();
    box.querySelector(".sw-g").innerHTML = can.map(function (id) { return '<button data-c="' + id + '" class="' + (id === pick ? "on" : "") + '">' + art(id) + nameOf(id) + "</button>"; }).join("");
    box.querySelector("h3").textContent = pick ? "Who do you want to spin for?" : "You have every friend! The star spot pays $20.";
    var f = box.querySelector(".sw-f"); f.innerHTML = pick ? art(pick) : '<div style="font-size:9vmin;text-align:center">⭐</div>'; box.querySelector(".sw-m").innerHTML = f.innerHTML;
    var go = box.querySelector(".sw-go"); go.disabled = busy; go.textContent = left < COST ? (COST - left) + " more stars to spin" : "Spin! " + COST + " stars";
  }
  function build() {
    box = document.createElement("div"); box.className = "sw"; box.hidden = true;
    box.innerHTML = '<div class="sw-in"><div class="sw-top"><button class="sw-x">⬅ Back</button><span>🎡 Star Wheel</span><span class="sw-n"></span></div>' +
      '<div class="sw-w"><svg class="sw-p" viewBox="0 0 60 80"><path d="M30 78L4 22a28 22 0 0 1 52 0z" fill="#e8344e" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg><div class="sw-r">' + wheel() +
      '<div class="sw-f" style="position:absolute;left:50%;top:3.6%;width:7%;margin-left:-3.5%;height:13%"></div></div><div class="sw-m" style="position:absolute;left:31%;top:31%;width:38%;height:38%"></div></div>' +
      '<div class="sw-s"><h3></h3><div class="sw-g"></div><button class="sw-go"></button><div class="sw-odds">' + ["1", "2", "3", "4", "5", "friend"].map(function (k) {
        return '<div style="background:' + COL[k] + (k === "friend" ? ";color:#5a2a00" : "") + '"><b>' + (k === "friend" ? "Friend" : "$" + k) + "</b>" + SPOTS[k] + " of " + N + "</div>"; }).join("") + "</div></div></div>";
    document.body.appendChild(box);
    box.querySelector(".sw-x").onclick = function () { if (busy) return; box.hidden = true; X.done(); };
    box.querySelector(".sw-g").onclick = function (e) { var b = e.target.closest("button"); if (!b || busy) return; pick = b.getAttribute("data-c"); var y = this.scrollTop; draw(); this.scrollTop = y; };
    box.querySelector(".sw-go").onclick = box.querySelector(".sw-w").onclick = ask;
  }
  // touch the wheel (or the button): it asks before any stars are spent
  function ask() {
    if (busy || document.querySelector(".sw-ask")) return;
    var left = X.stars(), o = document.createElement("div"), can = left >= COST, w = pick ? " for " + nameOf(pick) : ""; o.className = "sw-win sw-ask";
    o.innerHTML = '<div class="sw-c"><h2>' + (can ? "Spend " + COST + " stars to spin" + w + "?" : "You need " + (COST - left) + " more stars!") + '</h2><p style="font-size:20px;font-weight:900;margin:0 0 14px">You have ' + left + " stars.</p>" +
      (can ? '<button class="yes">Yes, spin!</button> <button class="no">Not now</button>' : '<button class="no">OK</button>') + "</div>";
    document.body.appendChild(o); X.speak(can ? "Do you want to spend " + COST + " stars to spin" + w + "?" : "You need " + (COST - left) + " more stars to spin. Keep playing!");
    o.onclick = function (e) { var b = e.target.closest("button"); if (b || e.target === o) o.remove(); if (b && b.className === "yes") spin(); };
  }
  function spin() {
    if (busy || X.stars() < COST) return; busy = true;
    var i = Math.floor(Math.random() * N), k = ORDER[i], who = k === "friend" ? pick : null, cash = who ? 0 : k === "friend" ? 20 : +k;
    X.pay(COST, cash, who);   // saved right away, so closing the game mid-spin loses nothing
    box.querySelector(".sw-go").disabled = true; box.querySelector(".sw-n").textContent = "⭐ " + X.stars();
    var r = box.querySelector(".sw-r"), from = turn, want = -(i * A) + (Math.random() - .5) * A * .7, to = from + 360 * 6 + ((want - from) % 360 + 360) % 360, t0 = performance.now(), T = 6500, last = Math.floor(from / A + .5);
    turn = to; (function step(now) { var p = Math.min(1, (now - t0) / T), a = from + (to - from) * (1 - Math.pow(1 - p, 3.4)), n = Math.floor(a / A + .5);
      r.style.transform = "rotate(" + a + "deg)"; if (n !== last) { last = n; if (!step.b || now - step.b > 45) { step.b = now; try { X.beep(520); } catch (e) {} } }
      if (p < 1) requestAnimationFrame(step); else setTimeout(function () { won(k, cash, who); }, 450); })(t0);
  }
  function won(k, cash, who) {
    var o = document.createElement("div"), big = who || k === "5" || k === "friend"; o.className = "sw-win";
    o.innerHTML = '<div class="sw-c">' + (who === "bun" ? '<div style="width:150px;margin:0 auto">' + BUN + '</div><h2>SUPER GRAND PRIZE!</h2><p style="font-size:22px;font-weight:900;margin:0 0 12px">Bun Pet is yours! He hops with you in Molly\'s World.</p>' : who ? '<iframe title="' + nameOf(who) + '" src="molly-3d.html#solo=1&party=1&who=' + who + '"></iframe><h2>SUPER GRAND PRIZE!</h2><p style="font-size:22px;font-weight:900;margin:0 0 12px">Welcome to the crew, ' + nameOf(who) + "!</p>"
      : '<div class="big">$' + cash + "</div><h2>" + (k === "5" ? "GRAND PRIZE!" : k === "friend" ? "STAR SPOT!" : "You won $" + cash + "!") + "</h2>") + "<button>Yay! 💖</button></div>";
    for (var i = 0; i < (big ? 90 : 26); i++) { var c = document.createElement("div"); c.className = "confetti"; c.style.cssText = "z-index:2;pointer-events:none;left:" + Math.random() * 98 + "%;background:" + ["#ff5a7a", "#ffd93d", "#4fb3ff", "#5fd068", "#a66bff"][i % 5] + ";animation-delay:" + Math.random() * (big ? 3 : .5) + "s"; o.appendChild(c); }
    document.body.appendChild(o); (big ? [523, 659, 784, 1047, 1319] : [659, 784, 988]).forEach(function (f, i) { setTimeout(function () { try { X.beep(f); } catch (e) {} }, i * 110); });
    X.speak(who === "bun" ? "Super grand prize! You won Bun Pet!" : who ? "Super grand prize! Welcome to the crew, " + nameOf(who) + "!" : k === "5" ? "Grand prize! Five dollars!" : "You won " + cash + (cash === 1 ? " dollar!" : " dollars!"));
    o.querySelector("button").onclick = function () { o.remove(); busy = false; draw(); };
  }
  window.StarWheel = { init: function (x) { X = x; }, open: function () { if (!box) build(); draw(); box.hidden = false; }, mini: function () { return wheel().replace("</svg>", '<text x="500" y="640" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="400" fill="#ffb300">★</text></svg>'); }, ORDER: ORDER, COST: COST };
})();
