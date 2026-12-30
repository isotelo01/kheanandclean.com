/* More gear for the shop (Tevy's idea): a flashlight, an umbrella, roller skates, and Bloop, a pocket pet.
   Loaded after molly-places.js. The gear you own is behind one round button under the phone; tap a thing to use it or put it away.
   Bought with buyItem ('gear:light' ... in shopOwned); what's on is kept in gearOn:<kid>. */
(() => {
  const BLOB = face => '<path d="M100 62 q-4 -20 -20 -24 q2 18 20 24 q4 -22 22 -26 q0 20 -22 26z" fill="#7bd84f"/><path d="M52 128 C48 84 74 62 100 62 S152 84 148 128 C146 156 54 156 52 128Z" fill="#5fd6c8" stroke="#2fa79a" stroke-width="4"/><ellipse cx="100" cy="132" rx="28" ry="16" fill="#c9fff6"/>' + face + '<ellipse cx="68" cy="116" rx="8" ry="5" fill="#ff9ec7"/><ellipse cx="132" cy="116" rx="8" ry="5" fill="#ff9ec7"/>';
  const FACE = { ok: '<circle cx="82" cy="100" r="8" fill="#22343a"/><circle cx="118" cy="100" r="8" fill="#22343a"/><circle cx="85" cy="97" r="3" fill="#fff"/><circle cx="121" cy="97" r="3" fill="#fff"/><path d="M90 114 q10 10 20 0" fill="none" stroke="#22343a" stroke-width="4" stroke-linecap="round"/>',
    ask: '<circle cx="82" cy="100" r="9" fill="#22343a"/><circle cx="118" cy="100" r="9" fill="#22343a"/><circle cx="85" cy="96" r="4" fill="#fff"/><circle cx="121" cy="96" r="4" fill="#fff"/><circle cx="100" cy="118" r="6" fill="#22343a"/>',
    nap: '<path d="M74 102 q8 7 16 0 M110 102 q8 7 16 0" fill="none" stroke="#22343a" stroke-width="4" stroke-linecap="round"/><path d="M94 117 q6 4 12 0" fill="none" stroke="#22343a" stroke-width="4" stroke-linecap="round"/>' };
  /* Bloop lives in a little cloud you can carry in your pocket. */
  const cloud = f => '<svg viewBox="0 0 200 200"><path d="M46 176 a38 38 0 0 1 -18 -70 a46 46 0 0 1 46 -62 a48 48 0 0 1 78 14 a42 42 0 0 1 26 64 a34 34 0 0 1 -26 54z" fill="#fff" stroke="#b77dff" stroke-width="8" stroke-linejoin="round"/>' + BLOB(FACE[f]) + '</svg>';
  const LIGHT = '<svg viewBox="0 0 100 78"><path d="M60 24 L92 4 V72 L60 54Z" fill="#fff3a0"/><rect x="8" y="30" width="38" height="18" rx="7" fill="#a24bd1"/><path d="M44 27 L62 19 V59 L44 51Z" fill="#ff8fc8"/><circle cx="28" cy="35" r="4" fill="#fff"/></svg>';
  const BROLLY = '<svg viewBox="0 0 100 120"><path d="M50 50 V104 q0 10 -9 10 t-9 -9" fill="none" stroke="#a24bd1" stroke-width="5" stroke-linecap="round"/><path d="M4 54 C6 18 32 8 50 8 S94 18 96 54 q-11 -10 -23 0 q-11 -10 -23 0 q-11 -10 -23 0 q-12 -10 -23 0z" fill="#ff8fc8"/><path d="M27 54 C28 28 40 12 50 8 C60 12 72 28 73 54 q-11 -10 -23 0 q-11 -10 -23 0z" fill="#ffd1ea"/><path d="M50 40 l-9 -9 a6 6 0 0 1 9 -7 a6 6 0 0 1 9 7z" fill="#ff5a8f"/><circle cx="50" cy="6" r="5" fill="#ffd93d"/></svg>';
  const shoe = x => '<g transform="translate(' + x + ' 0)"><path d="M6 8 H24 V24 Q40 26 42 38 H6Z" fill="#4fb3ff" stroke="#fff" stroke-width="2"/><path d="M24 12 h-8 M25 19 h-9" stroke="#fff" stroke-width="2.5"/><circle cx="13" cy="46" r="6.5" fill="#ffd93d"/><circle cx="35" cy="46" r="6.5" fill="#ff5a8f"/></g>', SKATES = '<svg viewBox="0 0 94 56">' + shoe(0) + shoe(48) + '</svg>';
  /* Bun Pet, by Tevy, from the paper pet she made: a white bunny with a big egg-shaped head, a little tilted face, a pink button by one ear and a
     purple scalloped collar. He hops along on your other side. */
  const BUN_PRICE = 20;   // Tevy's price, the same for everybody
  const BUN = '<svg viewBox="0 0 200 290"><g fill="#fff" stroke="#2b1d22" stroke-width="5" stroke-linejoin="round"><path d="M62 78 C44 46 44 8 62 8 C80 8 86 44 84 72Z"/><path d="M138 78 C156 46 156 8 138 8 C120 8 114 44 116 72Z"/><path d="M62 206 C46 212 38 232 44 240 C52 248 66 236 70 224Z"/><path d="M138 206 C154 212 162 232 156 240 C148 248 134 236 130 224Z"/><path d="M66 198 H134 C140 226 142 252 138 274 C136 284 108 284 105 274 L100 250 L95 274 C92 284 64 284 62 274 C58 252 60 226 66 198Z"/><path d="M100 54 C146 54 168 102 168 140 C168 180 140 202 100 202 C60 202 32 180 32 140 C32 102 54 54 100 54Z"/></g>' +
    '<g stroke="#2b1d22" stroke-width="3.5">' + ['#5b2a9d', '#b79be6', '#5b2a9d', '#b79be6'].map((c, i) => '<path d="M' + (64 + i * 18) + ' 197 h18 v9 a9 9 0 0 1 -18 0z" fill="' + c + '"/>').join('') + '</g><g transform="rotate(-10 100 142)"><ellipse cx="100" cy="142" rx="38" ry="25" fill="#fff" stroke="#2b1d22" stroke-width="4"/><ellipse cx="84" cy="138" rx="5.5" ry="8.5" fill="#2b1d22"/><ellipse cx="116" cy="138" rx="5.5" ry="8.5" fill="#2b1d22"/><circle cx="86" cy="135" r="2" fill="#fff"/><circle cx="118" cy="135" r="2" fill="#fff"/><ellipse cx="78" cy="152" rx="7" ry="5" fill="#ffaccb"/><ellipse cx="122" cy="152" rx="7" ry="5" fill="#ffaccb"/><path d="M96 142 h8 l-4 5z" fill="#2b1d22"/><path d="M100 147 q-5 7 -9 2 M100 147 q5 7 9 2" fill="none" stroke="#2b1d22" stroke-width="2.5" stroke-linecap="round"/></g>' +
    '<g transform="translate(134 62)"><circle r="14" fill="#ff9ec7" stroke="#d9628f" stroke-width="3"/><circle r="9" fill="none" stroke="#ffc9de" stroke-width="2"/><g fill="#a83d68"><circle cx="-3.5" cy="-3.5" r="2"/><circle cx="3.5" cy="-3.5" r="2"/><circle cx="-3.5" cy="3.5" r="2"/><circle cx="3.5" cy="3.5" r="2"/></g></g></svg>';
  const GEAR = [['light', 'Flashlight', LIGHT, 4], ['brolly', 'Umbrella', BROLLY, 4], ['skates', 'Roller skates', SKATES, 6], ['pet', 'Bloop the pocket pet', cloud('ok'), 8], ['bun', 'Bun Pet', BUN, BUN_PRICE]];
  const has = k => ownsItem('gear:' + k), who = () => { const p = me(); return p ? p.id : 'guest'; };
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k + ':' + who())) ?? d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k + ':' + who(), JSON.stringify(v)); } catch (e) {} };
  const on = k => has(k) && get('gearOn', {})[k] !== false, turn = (k, v) => put('gearOn', { ...get('gearOn', {}), [k]: v });
  window.petShop = () => gearShop.all().filter(x => x.k === 'gear:bun');   // Bun Pet is with the animals in the shop
  window.gearShop = () => gearShop.all().filter(x => x.k !== 'gear:bun');
  gearShop.all = () => GEAR.map(([k, name, pic, price]) => ({ k: 'gear:' + k, name, pic: pic.replace('<svg ', '<svg style="width:84px;height:84px" '), price, have: has(k) }));
  window.skating = () => on('skates') ? 1.8 : 1;   // how much faster you go
  window.gearWorn = () => (on('light') ? '<div class="gw gLight"><i></i>' + LIGHT + '</div>' : '') + (on('brolly') ? '<div class="gw gBrolly">' + BROLLY + '</div>' : '') + (on('skates') ? '<div class="gw gSkates">' + SKATES + '</div>' : '');
  document.head.insertAdjacentHTML('beforeend', `<style>
  .gw { position: absolute; pointer-events: none; z-index: 3; } .gw svg { display: block; width: 100%; height: auto; }
  .gLight { right: -30%; top: 50%; width: 42%; } .gLight i { position: absolute; left: 60%; top: 50%; width: 44vmin; height: 34vmin; transform: translateY(-50%); background: radial-gradient(ellipse at 0 50%, rgba(255,250,190,.85), rgba(255,244,150,.35) 45%, transparent 72%); clip-path: polygon(0 44%, 100% 0, 100% 100%, 0 56%); }
  .gBrolly { left: 42%; top: -34%; width: 92%; } .gSkates { left: 14%; bottom: -5%; width: 72%; }
  .gearCol { position: absolute; left: 10px; top: calc(20px + clamp(44px, 7.5vmin, 62px) * 2); z-index: 946; display: flex; gap: 8px; } #caveScene .gearCol { top: 64px; z-index: 961; } .gearCol:empty { display: none; }
  .gearCol button { position: relative; width: clamp(44px, 7.5vmin, 62px); height: clamp(44px, 7.5vmin, 62px); border-radius: 50%; border: 3px solid #fff; background: rgba(255,255,255,.8); padding: 5px; box-sizing: border-box; cursor: pointer; display: grid; place-items: center; box-shadow: 0 3px 6px rgba(60,20,90,.3); font-size: clamp(22px, 4vmin, 32px); line-height: 1; } .gearCol button.on { background: #ffe27a; border-color: #ffb300; } .gearCol svg { width: 100%; height: 100%; display: block; pointer-events: none; }
  .gearCol .bug, .bloop.bug { animation: gbug .5s ease-in-out infinite; } @keyframes gbug { 25% { transform: rotate(-12deg) scale(1.1); } 75% { transform: rotate(12deg) scale(1.1); } }
  .gearCol .bug::after { content: attr(data-n); position: absolute; left: 80%; top: -8px; font-size: 22px; background: #fff; border-radius: 50%; padding: 3px 5px; box-shadow: 0 2px 5px rgba(0,0,0,.25); }
  .bloop { position: absolute; width: clamp(40px, 8vmin, 70px); z-index: 938; background: none; border: 0; padding: 0; cursor: pointer; transition: left .7s, top .7s; } .bloop svg { width: 100%; display: block; pointer-events: none; filter: drop-shadow(0 3px 3px rgba(0,0,0,.25)); }
  .bloop.bug::before { content: 'Beep beep!'; position: absolute; left: 50%; bottom: 100%; transform: translateX(-50%); white-space: nowrap; background: #fff; color: #7b2cbf; font-weight: 900; font-size: 15px; border-radius: 12px; padding: 3px 8px; }
  .bun { position: absolute; width: clamp(46px, 9vmin, 80px); z-index: 938; background: none; border: 0; padding: 0; cursor: pointer; } .bun svg { width: 100%; display: block; pointer-events: none; filter: drop-shadow(0 3px 3px rgba(0,0,0,.25)); } .bun.hop svg { animation: bhop .38s ease-in-out infinite; } @keyframes bhop { 50% { transform: translateY(-22%); } }
  .gdrop { position: absolute; top: -6%; width: 3px; height: 16px; border-radius: 3px; background: #7cc8ff; z-index: 944; pointer-events: none; animation: gdrop .9s linear infinite; } @keyframes gdrop { to { top: 100%; } }
  #petPop { position: fixed; inset: 0; z-index: 74; display: none; align-items: center; justify-content: center; background: rgba(60,20,80,.5); } #petPop.on { display: flex; }
  #petPop .card { width: min(86vw, 50vh, 400px); min-width: 280px; box-sizing: border-box; max-height: 98vh; overflow: auto; background: linear-gradient(#fff4fc, #dff7ff); border: 6px solid #b77dff; border-radius: 36px; padding: 14px; text-align: center; color: #7b2cbf; font-weight: 900; font-size: 20px; }
  #petPop .pet svg { width: 70%; max-height: 40vh; display: block; margin: 0 auto; } #petPop .hearts { font-size: 24px; letter-spacing: 3px; } #petPop .pet.hop { animation: ghop .45s ease-in-out 3; } @keyframes ghop { 50% { transform: translateY(-16px) scale(1.05); } }
  #petPop .do { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 10px 0; } #petPop button { font: inherit; background: #fff; border-radius: 18px; padding: 8px 2px; border: 0; box-shadow: 0 3px 0 #d9b8f2; color: #a24bd1; font-size: 16px; cursor: pointer; } #petPop .do span { display: block; font-size: 30px; } #petPop .do .want { background: #ffe27a; } #petPop .two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  </style>`);
  /* ---- the buttons ---- one button, so the screen stays tidy; it slides the gear out in a row. Bloop asking for something shows on it too. */
  const INSIDE = /^(caveScene|roomWrap|hallScene)$/;
  const cols = ['landScene', 'forestScene', 'parkScene', 'beachScene', 'schoolScene', 'caveScene', 'roomWrap', 'hallScene'].map(id => { const sc = $('#' + id); if (!sc) return null; const d = document.createElement('div'); d.className = 'gearCol'; d.addEventListener('pointerdown', ev => ev.stopPropagation()); sc.appendChild(d); return d; }).filter(Boolean);
  let drawn = '', open = false;
  function draw() {
    const mine = GEAR.filter(g => has(g[0])), bug = need ? ' class="bug" data-n="' + NEEDS[need][0] + '"' : '', petB = '<button data-g="pet" title="Bloop"' + bug + '>' + cloud(face()) + '</button>';
    const h = !mine.length ? '' : (need && !open ? petB : '<button data-g="open" title="My gear">' + (open ? '✖️' : '🎒') + '</button>') + (!open ? '' : mine.map(([k, n, pic]) => k === 'pet' ? petB : '<button data-g="' + k + '" title="' + n + '" class="' + (on(k) ? 'on' : '') + '">' + pic + '</button>').join(''));
    if (h !== drawn) { drawn = h; cols.forEach(c => { c.innerHTML = h; }); }
  }
  const landMe = () => [...document.querySelectorAll('#landScene .item')].find(n => n._it && n._it.k === 'molly');
  function wear() {   // on the character right away
    document.querySelectorAll('.gw').forEach(e => e.remove());
    const m = landMe(); [m && m.querySelector('.in'), $('#caveMe'), ...document.querySelectorAll('.fme .body')].forEach(b => { if (b) b.insertAdjacentHTML('beforeend', gearWorn()); });
  }
  function rain(sc) { if (sc.querySelector('.gdrop')) return; const L = Array.from({ length: 34 }, () => { const d = document.createElement('div'); d.className = 'gdrop'; d.style.left = Math.random() * 100 + '%'; d.style.animationDelay = -Math.random() + 's'; sc.appendChild(d); return d; }); setTimeout(() => L.forEach(d => d.remove()), 12000); }
  cols.forEach(c => c.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); const k = b.dataset.g; if (k === 'open') { open = !open; snd.pop(); draw(); return; } if (k === 'pet') { open = false; petOpen(); draw(); return; }
    const v = !on(k); turn(k, v); v ? snd.sparkle() : snd.pop(); wear(); draw();
    if (k === 'brolly' && v && !INSIDE.test(c.parentNode.id)) rain(c.parentNode);   // open it outside and a little rain comes down
  }));
  /* ---- Bloop ---- now and then he wants something and bugs you: he wiggles, beeps and asks. Once more if you're busy, then he just waits.
     He never gets sick or goes away, and nothing stops while he asks. Nap time keeps him quiet for ten minutes. */
  const NEEDS = { food: ['🍓', 'Bloop is hungry!', 'Yum yum yum!', 'Snack'], play: ['🎈', 'Bloop wants to play!', 'Whee! That was fun!', 'Play'], hug: ['💖', 'Bloop wants a hug!', 'Aww, cozy!', 'Hug'] };
  let need = '', next = Date.now() + 60000, asked = 0, nap = 0; const napping = () => Date.now() < nap, soon = () => { next = Date.now() + 180000 + Math.random() * 90000; }, face = () => napping() ? 'nap' : need ? 'ask' : 'ok';
  const pop = document.createElement('div'); pop.id = 'petPop'; document.body.appendChild(pop);
  const scene = () => { const s = document.querySelector('.screen.on'), c = s && cols.find(c => s.contains(c) && c.parentNode.offsetParent); return c && c.parentNode; }, talk = t => { try { if (!speechSynthesis.speaking) speakLine(t, 'bloop'); } catch (e) {} };
  const busyNow = () => document.hidden || !!document.querySelector('#phonePop.on, #petPop.on, #loginPop.on, #travelPop.on, #drawPop.on, .buyparty') || !scene();
  const beep = () => [0, 1, 2].forEach(i => tone(i % 2 ? 1180 : 990, i * .12, .09, 'square', .04));
  function bugYou() { asked++; beep(); talk(NEEDS[need][1]); next = Date.now() + 45000; draw(); }
  /* He sits next to you wherever you go. Walk far away and he beeps for you: three times, then he hops over by himself. */
  const pal = document.createElement('button'); pal.className = 'bloop'; pal.title = 'Bloop'; let at = null, calls = 0, callAt = 0;
  pal.addEventListener('pointerdown', ev => ev.stopPropagation()); pal.addEventListener('click', ev => { ev.stopPropagation(); hopTo(); petOpen(); });
  const spot = sc => { const f = sc.id === 'landScene' ? landMe() : sc.id === 'caveScene' ? $('#caveMe') : sc.querySelector('.fme'); if (!f) return null; const r = f.getBoundingClientRect(), s = sc.getBoundingClientRect(); return r.width ? { x: r.left - s.left + r.width / 2, y: r.bottom - s.top, w: r.width, W: s.width, H: s.height } : null; };
  function hopTo() { const sc = scene(), p = sc && spot(sc); if (!p) return; const w = pal.offsetWidth || 56, side = p.x + p.w * .5 + w + 8 > p.W ? -1 : 1, x = side > 0 ? p.x + p.w * .5 + 4 : p.x - p.w * .5 - w - 4; at = { x: p.x, y: p.y }; pal.style.left = x / p.W * 100 + '%'; pal.style.top = Math.max(0, p.y - w) / p.H * 100 + '%'; calls = 0; pal.classList.remove('bug'); }
  function follow() {
    const sc = scene(), p = sc && spot(sc); if (!has('pet') || !on('pet') || !p) { if (pal.parentNode) pal.remove(); at = null; return; }
    const f = face(); if (pal.dataset.f !== f) { pal.dataset.f = f; pal.innerHTML = cloud(f); }
    if (pal.parentNode !== sc || !at) { sc.appendChild(pal); hopTo(); return; }
    const far = Math.hypot(p.x - at.x, p.y - at.y) > Math.max(p.W, p.H) * .3; if (!far) { calls = 0; pal.classList.remove('bug'); return; }
    if (napping() || busyNow() || Date.now() < callAt) return;
    if (calls >= 3) { hopTo(); snd.pop(); return; } calls++; callAt = Date.now() + 5000; beep(); pal.classList.add('bug'); if (calls === 1) talk('Beep beep! Wait for me!');
  }
  setInterval(() => { draw(); follow(); if (!has('pet') || napping() || busyNow() || Date.now() < next) return; if (!need) { need = Object.keys(NEEDS)[Math.floor(Math.random() * 3)]; asked = 0; bugYou(); } else if (asked < 2) bugYou(); }, 700);
  /* Bun Pet hops after you all the time, on the other side from Bloop. Tap him: he hops and says hi. */
  const bun = document.createElement('button'); bun.className = 'bun'; bun.title = 'Bun Pet'; bun.innerHTML = BUN; let bp = null, party = 0;
  bun.addEventListener('pointerdown', ev => ev.stopPropagation()); bun.addEventListener('click', ev => { ev.stopPropagation(); party = Date.now() + 1200; snd.boop(); talk(['Hop hop! Hi!', 'I love my button!', 'Bun Pet loves you!'][Math.floor(Math.random() * 3)]); const r = bun.getBoundingClientRect(), s = bun.parentNode.getBoundingClientRect(); burst(bun.parentNode, r.left - s.left + r.width / 2, r.top - s.top + r.height / 3, 9, ['💜', '🥕', '💖']); });
  function bunStep() {
    const sc = has('bun') && on('bun') && scene(), p = sc && spot(sc); if (!p) { if (bun.parentNode) bun.remove(); bp = null; return; }
    const w = bun.offsetWidth || 60, h = bun.offsetHeight || w * 1.45, x = Math.max(0, p.x - p.w * .5 - w - 4), y = Math.max(0, p.y - h); if (bun.parentNode !== sc || !bp) { sc.appendChild(bun); bp = { x, y }; }
    const dx = x - bp.x, dy = y - bp.y, d = Math.hypot(dx, dy), go = d > 26 || (bun.dataset.go && d > 3); bun.dataset.go = go ? 1 : ''; if (go) { bp.x += dx * .2; bp.y += dy * .2; }
    bun.classList.toggle('hop', go || Date.now() < party); bun.style.left = bp.x / p.W * 100 + '%'; bun.style.top = bp.y / p.H * 100 + '%';
  }
  setInterval(bunStep, 60);
  function petDraw(f, said, hop) {
    const h = get('bloopHearts', 0);
    pop.innerHTML = '<div class="card"><div>Bloop</div><div class="pet' + (hop ? ' hop' : '') + '">' + cloud(f) + '</div><div class="hearts">' + '💖'.repeat(h) + '🤍'.repeat(5 - h) + '</div><div>' + said + '</div><div class="do">' + Object.entries(NEEDS).map(([k, n]) => '<button data-n="' + k + '"' + (k === need ? ' class="want"' : '') + '><span>' + n[0] + '</span>' + n[3] + '</button>').join('') + '<button data-n="nap"><span>' + (napping() ? '☀️' : '🌙') + '</span>' + (napping() ? 'Wake' : 'Nap') + '</button></div><div class="two"><button data-n="pocket">' + (on('pet') ? '👖 In my pocket' : '🐾 Come out') + '</button><button data-n="x">✖️ Close</button></div></div>';
  }
  function petOpen() { petDraw(face(), napping() ? 'Zzz...' : need ? NEEDS[need][1] : 'Hi! I\'m Bloop!'); pop.classList.add('on'); snd.pop(); }
  pop.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const n = b.dataset.n;
    if (n === 'x') { pop.classList.remove('on'); snd.click(); draw(); return; }
    if (n === 'pocket') { turn('pet', !on('pet')); pop.classList.remove('on'); snd.pop(); follow(); return; }
    if (n === 'nap') { if (napping()) { nap = 0; soon(); petDraw('ok', 'Good morning!', true); snd.sparkle(); } else { nap = Date.now() + 600000; need = ''; petDraw('nap', 'Night night. Zzz...'); snd.boop(); } draw(); return; }
    nap = 0; const wanted = n === need; if (wanted || !need) { need = ''; soon(); }
    const h = get('bloopHearts', 0) + (wanted ? 1 : 0), party = h >= 5; put('bloopHearts', party ? 5 : h);
    const say = party ? 'I love you! Dance party!' : NEEDS[n][2]; petDraw(face(), need ? say + ' ' + NEEDS[need][1] : say, true); if (party) put('bloopHearts', 0);
    snd.sparkle(); try { speechSynthesis.cancel(); } catch (e) {} speakLine(say, 'bloop'); const c = pop.querySelector('.card').getBoundingClientRect(); burst(pop, c.left + c.width / 2, c.top + c.height * .35, party ? 30 : 10, party ? undefined : [NEEDS[n][0]]); draw();
  });
  draw();
})();
