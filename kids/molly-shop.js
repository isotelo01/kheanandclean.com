/* The shop, dressed up: a striped awning with little lights, wallpaper, wooden shelves with something on every spot, and a counter with a shopkeeper,
   a cash register and candy jars. Only looks: what's for sale and the prices are in molly-wonderland.html (shopDraw). */
(() => {
  const $1 = q => document.querySelector(q), shop = $1('#shop'), grid = $1('#shopGrid'); if (!shop || !grid) return;
  const v = (box, s) => '<svg viewBox="' + box + '">' + s + '</svg>';
  const DECO = [   // what fills the empty spots on the shelves
    v('0 0 100 100', '<path d="M34 98 L28 66 H72 L66 98Z" fill="#ff8fc8"/><rect x="25" y="60" width="50" height="10" rx="4" fill="#ff6fb1"/><path d="M50 62 C50 40 50 34 50 26 M50 54 C36 50 28 42 26 32 M50 50 C64 46 72 38 74 28" stroke="#3e9e58" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#5fd068"><ellipse cx="50" cy="20" rx="9" ry="15"/><ellipse cx="24" cy="28" rx="8" ry="14" transform="rotate(-35 24 28)"/><ellipse cx="76" cy="24" rx="8" ry="14" transform="rotate(35 76 24)"/></g>'),
    v('0 0 100 100', '<rect x="16" y="50" width="68" height="48" rx="5" fill="#7fd0ff"/><rect x="11" y="40" width="78" height="15" rx="5" fill="#4fb3ff"/><rect x="43" y="40" width="14" height="58" fill="#ffd93d"/><path d="M50 40 C30 38 22 20 34 16 C46 14 50 32 50 40 C50 32 54 14 66 16 C78 20 70 38 50 40Z" fill="#ffd93d" stroke="#e0a818" stroke-width="2.5"/>'),
    v('0 0 100 100', '<rect x="12" y="34" width="15" height="64" rx="2" fill="#a66bff"/><rect x="28" y="24" width="17" height="74" rx="2" fill="#ff8fc8"/><rect x="46" y="38" width="13" height="60" rx="2" fill="#5fd0b0"/><rect x="62" y="30" width="15" height="68" rx="2" fill="#ffb347" transform="rotate(9 69 98)"/><g fill="#fff" opacity=".75"><rect x="15" y="42" width="9" height="4"/><rect x="31" y="33" width="11" height="4"/><rect x="31" y="82" width="11" height="4"/><rect x="48" y="46" width="9" height="4"/></g>'),
    v('0 0 100 100', '<rect x="30" y="74" width="40" height="24" rx="5" fill="#ff5a7a"/><circle cx="50" cy="44" r="33" fill="#e8f6ff" stroke="#bfe0f5" stroke-width="3"/><g>' + [[36, 60, '#ff5a7a'], [50, 64, '#4fb3ff'], [64, 60, '#ffd93d'], [30, 48, '#5fd068'], [43, 49, '#a66bff'], [57, 49, '#ff8fc8'], [70, 47, '#ffb347'], [38, 36, '#ffd93d'], [52, 35, '#5fd068'], [64, 34, '#4fb3ff']].map(c => '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="7.5" fill="' + c[2] + '"/>').join('') + '</g><rect x="38" y="6" width="24" height="9" rx="4" fill="#ff5a7a"/><rect x="44" y="82" width="12" height="10" rx="2" fill="#fff"/>'),
    v('0 0 100 100', '<circle cx="33" cy="30" r="11" fill="#c98f5a"/><circle cx="67" cy="30" r="11" fill="#c98f5a"/><ellipse cx="50" cy="78" rx="26" ry="22" fill="#c98f5a"/><ellipse cx="50" cy="80" rx="15" ry="14" fill="#f0d2ab"/><circle cx="50" cy="44" r="25" fill="#d6a06c"/><ellipse cx="50" cy="53" rx="11" ry="8" fill="#f7e2c6"/><circle cx="41" cy="42" r="3.4" fill="#3a2418"/><circle cx="59" cy="42" r="3.4" fill="#3a2418"/><ellipse cx="50" cy="49" rx="4" ry="3" fill="#3a2418"/><path d="M50 66 L38 60 V73Z M50 66 L62 60 V73Z" fill="#ff5a7a"/>')
  ];
  document.head.insertAdjacentHTML('beforeend', `<style>
  #shop { background: repeating-linear-gradient(90deg, #ffe3f2 0 46px, #fff0f8 46px 92px); }
  #shop .bar { background: #fff; }
  .shAwn { position: relative; z-index: 3; flex: none; height: 58px; pointer-events: none; }
  .shAwn i { position: absolute; inset: 0 0 auto; height: 30px; background: repeating-linear-gradient(90deg, #ff6fb1 0 40px, #fff 40px 80px); box-shadow: inset 0 9px 8px -6px rgba(120,20,80,.35); }
  .shAwn u { position: absolute; left: 0; right: 0; top: 30px; height: 20px; background: radial-gradient(circle at 20px 0, #ff6fb1 19px, transparent 20px) 0 0/80px 20px repeat-x, radial-gradient(circle at 20px 0, #fff 19px, transparent 20px) 40px 0/80px 20px repeat-x; filter: drop-shadow(0 3px 2px rgba(120,20,80,.22)); }
  .shAwn b { position: absolute; left: 0; right: 0; top: 49px; height: 10px; background: radial-gradient(circle at 20px 5px, #fff7c0 0 3px, #ffc93d 3px 5px, transparent 5.5px) 0 0/40px 10px repeat-x; animation: shlit 1.6s ease-in-out infinite alternate; } @keyframes shlit { to { opacity: .45; } }
  #shop .shopgrid { padding: 8px 0 26px; column-gap: 0; row-gap: 34px; margin: 0 clamp(8px, 2vw, 28px); }
  #shop .sitem { position: relative; margin: 0 7px; border: 3px solid #fff; background: linear-gradient(#fff, #fff7fc); box-shadow: 0 2px 6px rgba(120,50,120,.18); }
  #shop .sitem.have { background: linear-gradient(#fffdf0, #fff3c4); }
  #shop .sitem::after, .shDeco::after { content: ''; position: absolute; left: -11px; right: -11px; bottom: -21px; height: 18px; background: linear-gradient(#e9b77c 0 6px, #c98a4b 6px 15px, #a66a32 15px); box-shadow: 0 6px 7px -2px rgba(90,40,30,.3); pointer-events: none; }
  .shDeco { position: relative; margin: 0 7px; min-height: 120px; display: grid; align-items: end; justify-items: center; pointer-events: none; } .shDeco::after { left: -8px; right: -8px; bottom: -18px; } .shDeco svg { width: 96px; height: 96px; display: block; }
  .shCnt { position: relative; z-index: 4; flex: none; height: clamp(84px, 15vh, 150px); pointer-events: none; } .shCnt svg.c { position: absolute; bottom: 0; left: 50%; height: 100%; width: auto; transform: translateX(-50%); overflow: visible; }
  .shCnt .top, .shCnt .front { position: absolute; left: 0; right: 0; bottom: 0; } .shCnt .front { height: 42%; background: repeating-linear-gradient(90deg, #b77dff 0 58px, #a868f5 58px 62px); } .shCnt .top { bottom: 42%; height: 11%; background: #ffd34d; box-shadow: 0 4px 0 #dba51f; }
  @media (max-height: 500px) { .shAwn { height: 40px; margin-bottom: -4px; } .shAwn i { height: 14px; } .shAwn u { top: 14px; } .shAwn b { top: 31px; } .shCnt { display: none; } }
  </style>`);
  const awn = document.createElement('div'); awn.className = 'shAwn'; awn.innerHTML = '<i></i><u></u><b></b>'; $1('#shopTabs').before(awn);
  const cnt = document.createElement('div'); cnt.className = 'shCnt'; grid.after(cnt);
  const jar = (x, a, b) => '<g transform="translate(' + x + ' 0)"><rect x="0" y="32" width="34" height="42" rx="7" fill="#eaf7ff" stroke="#bfe0f5" stroke-width="2"/><g fill="' + a + '"><circle cx="9" cy="66" r="5"/><circle cx="25" cy="66" r="5"/><circle cx="17" cy="48" r="5"/></g><g fill="' + b + '"><circle cx="17" cy="64" r="5"/><circle cx="10" cy="55" r="5"/><circle cx="25" cy="55" r="5"/></g><rect x="3" y="25" width="28" height="9" rx="3" fill="' + a + '"/></g>';
  const keeper = () => { let a = ''; try { a = charArt(window.KF && KF.CHARS && KF.CHARS.puppy ? 'puppy' : 'molly'); } catch (e) { try { a = charArt('molly'); } catch (e2) {} } return a.replace('<svg ', '<svg x="145" y="-34" width="110" height="140" preserveAspectRatio="xMidYMid meet" '); };
  const counter = () => { cnt.innerHTML = '<svg class="c" viewBox="0 0 400 160">' + keeper() + '</svg><div class="front"></div><div class="top"></div><svg class="c" viewBox="0 0 400 160">' +
    jar(12, '#ff5a7a', '#ffd93d') + jar(54, '#4fb3ff', '#5fd068') + jar(96, '#a66bff', '#ff8fc8') +
    '<g transform="translate(284 0)"><rect x="12" y="12" width="52" height="24" rx="4" fill="#3f2a55"/><text x="38" y="29" text-anchor="middle" font-size="15" font-weight="900" fill="#8dffb0" font-family="system-ui,sans-serif">$$$</text><path d="M6 38 H88 L96 74 H-2Z" fill="#ff6fb1"/><g fill="#fff">' + [0, 1, 2, 3].map(i => '<rect x="' + (14 + i * 17) + '" y="44" width="12" height="7" rx="2"/><rect x="' + (12 + i * 18) + '" y="56" width="13" height="7" rx="2"/>').join('') + '</g></g>' +
    '<rect x="130" y="100" width="140" height="42" rx="12" fill="#fff" stroke="#ffd34d" stroke-width="5"/><text x="200" y="129" text-anchor="middle" font-size="24" font-weight="900" fill="#a24bd1" font-family="system-ui,sans-serif">Welcome!</text></svg>'; };
  const fill = () => {   // finish the last shelf, and keep shelves going to the bottom of the screen
    grid.querySelectorAll('.shDeco').forEach(d => d.remove()); if (!grid.clientWidth) return;
    const n = grid.children.length, cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length, h = grid.firstElementChild ? grid.firstElementChild.offsetHeight + 34 : 220;
    const rows = Math.max(Math.ceil(n / cols), Math.round((grid.clientHeight - 10) / h)), dense = n < cols * 2;
    for (let i = n; i < rows * cols; i++) { const d = document.createElement('div'); d.className = 'shDeco'; d.style.minHeight = (h - 34) + 'px'; if (dense || i % 2 === 0 || i < Math.ceil(n / cols) * cols) d.innerHTML = DECO[(i * 3 + Math.floor(i / cols)) % DECO.length]; grid.appendChild(d); }
  };
  /* tap a friend: she turns around in 3D (like the avatar picker in Unicorn Math), with her price and a Buy button */
  document.head.insertAdjacentHTML('beforeend', `<style>#shop .sitem .pic[data-see] { cursor: pointer; position: relative; } #shop .sitem .pic[data-see]::before { content: '3D'; position: absolute; right: -6px; top: 0; z-index: 2; font: 900 13px system-ui, sans-serif; color: #fff; background: #a24bd1; border-radius: 9px; padding: 2px 7px; }
  .see3 { position: fixed; inset: 0; z-index: 60; background: rgba(70,20,100,.55); display: flex; align-items: center; justify-content: center; } .see3 .card { background: #fff; border-radius: 26px; padding: 14px 18px 18px; width: min(92vw, 440px); max-height: 94vh; overflow: auto; box-sizing: border-box; text-align: center; color: #7b3fb5; }
  .see3 iframe { width: 100%; height: min(48vh, 360px); border: 0; border-radius: 18px; background: #fde2ff; display: block; } .see3 h3 { margin: 10px 0 2px; font-size: 28px; color: #a24bd1; } .see3 p { margin: 0 0 12px; font-size: 17px; font-weight: 800; }
  .see3 button { font: inherit; font-size: 20px; font-weight: 900; border: 0; border-radius: 16px; padding: 11px 22px; margin: 0 4px; color: #fff; background: #2fbf71; } .see3 button.x { background: #b9a9d4; } .see3 button:disabled { background: #cfd6d2; }</style>`);
  const see = i => {
    const it = shopDraw.items[i]; if (!it) return; const id = it.k.slice(5), enc = x => encodeURIComponent(JSON.stringify(x || {})), o = document.createElement('div'); o.className = 'see3';
    o.innerHTML = '<div class="card"><iframe title="' + it.name + ' in 3D" src="molly-3d.html#solo=1&who=' + id + '&m=' + enc(S.outfit) + '&p=' + enc(S.pippiOutfit) + '"></iframe><h3>' + it.name + '</h3><p>' + ((BIO[id] || {}).like || '') + '</p>' +
      (it.have ? '<button disabled>Yours! 💖</button>' : '<button class="buy"' + (KID.money < it.price ? ' disabled' : '') + '>' + (!it.price ? 'Pick' : KID.money < it.price ? 'Save $' + (it.price - KID.money) + ' more' : 'Buy for $' + it.price) + '</button>') + '<button class="x">Close</button></div>';
    document.body.appendChild(o); id === 'pippi' ? snd.chirp() : snd.pop();
    o.onclick = ev => { const b = ev.target.closest('button'); if (ev.target !== o && !b) return; if (b && b.disabled) return; o.remove(); if (b && b.className === 'buy') grid.querySelector('button[data-i="' + i + '"]').click(); };
  };
  grid.addEventListener('click', ev => { const p = ev.target.closest('.pic[data-see]'); if (p) see(+p.dataset.see); });
  const draw = shopDraw; shopDraw = function () { const y = grid.scrollTop; draw(); if (shopTab === 'friends') [...grid.children].forEach((c, i) => { c.querySelector('.pic').dataset.see = i; }); if (!cnt.firstChild) counter(); fill(); grid.scrollTop = y; };
  $1('#shopTabs').addEventListener('click', () => { grid.scrollTop = 0; });
  addEventListener('resize', () => { if (shop.classList.contains('on')) fill(); });
})();
