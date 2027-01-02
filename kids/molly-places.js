/* Molly's Wonderland: the Beach and the School (playground, 2nd grade, art, magic, flying, music and math class).
   Also the phones everybody can call each other with. Loaded after the main game script and uses its helpers (S, snd, tone, burst, charArt, wornHtml, me, sendWhere, go).
   Everybody who's playing can meet in these places, the same way as in the Mountain Forest. */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .xbg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .prop { position: absolute; transform: translate(-50%, -100%); border: 0; background: none; padding: 0; cursor: pointer; line-height: 1; }
  .prop svg { display: block; width: 100%; height: auto; overflow: visible; pointer-events: none; }
  .prop.still { pointer-events: none; }
  .prop.wig { animation: xwig .45s ease; }
  @keyframes xwig { 30% { transform: translate(-50%, -100%) rotate(-6deg) scale(1.06); } 70% { transform: translate(-50%, -100%) rotate(6deg); } }
  .beachbg { background: #ffe3a6; } .schoolbg { background: #8fd98f; } .classbg { background: #fff1d6; }
  .beachbg .wave { animation: xwave 3.4s ease-in-out infinite; }
  .beachbg .wave.b { animation-delay: -1.7s; }
  @keyframes xwave { 50% { transform: translateY(1.3px); } }
  .xsun { position: absolute; left: 82%; top: 6%; width: 15vmin; height: 15vmin; border-radius: 50%; background: radial-gradient(circle, #fff6c2 20%, #ffd34d 70%); box-shadow: 0 0 50px #ffe27a; pointer-events: none; }
  .palm svg .leaves { transform-origin: 50px 34px; animation: xsway 4s ease-in-out infinite; }
  @keyframes xsway { 50% { transform: rotate(4deg); } }
  .boat { animation: xboat 46s linear infinite; }
  @keyframes xboat { from { left: -12%; } to { left: 112%; } }
  .shellBtn { font-size: clamp(26px, 5.4vmin, 44px); min-width: 44px; min-height: 44px; }
  .shellBtn.got { visibility: hidden; }
  .xpill { font-weight: 900; color: #a24bd1; font-size: 18px; background: #fbeaff; border-radius: 12px; padding: 4px 10px; white-space: nowrap; }
  .castleStage { opacity: 0; transform: translateY(14px); transition: opacity .3s, transform .35s cubic-bezier(.3,1.6,.5,1); }
  .castleStage.on { opacity: 1; transform: none; }
  .xlabel { position: absolute; left: 50%; top: 100%; transform: translate(-50%, 2px); font-size: 15px; font-weight: 900; white-space: nowrap; border-radius: 12px; padding: 5px 10px; background: #ffd34d; color: #7a5228; box-shadow: 0 3px 0 #c99a1c; }
  .bellring { transform-origin: 100px 22px; animation: xbell .25s ease-in-out 6; }
  @keyframes xbell { 25% { transform: rotate(18deg); } 75% { transform: rotate(-18deg); } }
  .fme.swing { transition: none; }
  #board { position: absolute; left: 50%; top: 4%; transform: translateX(-50%); width: min(92%, 640px); height: 50%; box-sizing: border-box; background: #2f7d5b; border: 10px solid #b87a45; border-radius: 16px; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; padding: 6px 10px; z-index: 20; text-align: center; }
  #board .q { font-weight: 900; font-size: clamp(20px, 4.4vmin, 34px); line-height: 1.15; }
  #board .pic { font-size: clamp(30px, 7.4vmin, 60px); line-height: 1.15; min-height: 1.15em; }
  #board .pic .sw { display: inline-block; width: 1.3em; height: 1.1em; border-radius: .3em; border: 4px solid #fff; vertical-align: middle; }
  .coins i { display: inline-grid; place-items: center; width: 1.5em; height: 1.5em; margin: 2px; border-radius: 50%; background: #dfe3ec; color: #5a5f70; border: 3px solid #aab0c0; font-style: normal; font-weight: 900; font-size: .5em; vertical-align: middle; } .coins i.p { background: #e0935a; border-color: #b06a35; color: #5a2d10; }
  #board .ans { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  #board .ans button { font: inherit; font-weight: 900; font-size: clamp(22px, 5vmin, 38px); min-width: 74px; min-height: 56px; padding: 4px 16px; border-radius: 16px; background: #fff; color: #a24bd1; box-shadow: 0 4px 0 #1d5a40; }
  #board .ans button.no { opacity: .35; }
  #board .ans button.yes { background: #ffe27a; }
  .deskrow { position: absolute; transform: translate(-50%, -100%); text-align: center; pointer-events: none; }
  .deskrow svg { width: 100%; height: auto; display: block; }
  .deskrow .desk { position: relative; margin-top: -34%; z-index: 2; }
  .deskrow.yay { animation: xyay .4s ease 3; }
  @keyframes xyay { 50% { transform: translate(-50%, -108%); } }
  #hallScene { background: #fdeaf6; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; padding: 10px; box-sizing: border-box; overflow-y: auto; }
  #hallScene::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 18%; background: repeating-conic-gradient(#ffd1ea 0 25%, #fff 0 50%) 0 0 / 60px 60px; z-index: 0; }
  .doors { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; width: min(94%, 860px); }
  .doors button { position: relative; font: inherit; font-weight: 900; color: #fff; border-radius: 18px 18px 6px 6px; background: var(--c); border: 6px solid #fff; box-shadow: 0 6px 0 rgba(90,40,120,.25); min-height: min(33vh, 270px); display: flex; flex-direction: column; align-items: center; justify-content: space-around; padding: 10px 6px; font-size: clamp(18px, 3.4vmin, 26px); text-shadow: 0 2px 0 rgba(60,20,90,.35); }
  .doors button:active { transform: scale(.96); }
  .doors button::after { content: ''; position: absolute; right: 10px; top: 58%; width: 13px; height: 13px; border-radius: 50%; background: #ffe27a; }
  .doors .t { width: min(74%, 120px); background: rgba(255,255,255,.75); border-radius: 50%; padding: 6px; box-sizing: border-box; } .doors .t svg { display: block; width: 100%; height: auto; max-height: 12vh; }
  .hallsign { position: relative; z-index: 2; font-weight: 900; font-size: clamp(22px, 4.6vmin, 38px); color: #a24bd1; text-align: center; }
  @media (max-aspect-ratio: 1/1) { .doors { grid-template-columns: 1fr 1fr; } .doors button { min-height: 23vh; } }
  @media (max-height: 500px) and (min-aspect-ratio: 1/1) { .doors { grid-template-columns: repeat(6, 1fr); gap: 8px; } .doors button { min-height: 44vh; font-size: 14px; } }
  .grades { position: absolute; left: 50%; top: 55.5%; transform: translateX(-50%); display: flex; gap: 6px; z-index: 40; }
  .grades button { font: inherit; font-weight: 900; font-size: 15px; border-radius: 12px; padding: 7px 11px; min-height: 40px; background: #fff; color: #a24bd1; box-shadow: 0 3px 0 #e6b8e0; white-space: nowrap; }
  .grades button.on { background: #ffe27a; }
  .artbg { background: #e6f6ff; } .magicbg { background: #2b1a55; } .flybg { background: linear-gradient(#58b6ff, #dff4ff 75%, #fff); touch-action: none; }
  .who2 { position: absolute; transform: translate(-50%, -100%); pointer-events: none; z-index: 30; } .who2 svg { width: 100%; height: auto; display: block; }
  .who2 .tag { position: absolute; left: 50%; top: -4px; transform: translate(-50%, -100%); background: #a24bd1; color: #fff; font-weight: 900; font-size: 14px; border-radius: 10px; padding: 2px 8px; white-space: nowrap; }
  .easel { position: absolute; left: 50%; top: 74%; width: min(56vw, 46vh, 420px); transform: translate(-50%, -100%); border: 0; background: none; padding: 0; cursor: pointer; z-index: 25; }
  .easel svg { width: 100%; display: block; overflow: visible; } .easel .pp { position: absolute; left: 14%; top: 7%; width: 72%; height: 57%; background: #fff; display: grid; place-items: center; font: inherit; font-weight: 900; color: #a24bd1; font-size: clamp(18px, 4vmin, 32px); overflow: hidden; }
  .easel .pp img { width: 100%; height: 100%; object-fit: contain; }
  #drawPop { position: fixed; inset: 0; z-index: 70; display: none; flex-direction: column; background: #ffe9f8; padding: max(8px, env(safe-area-inset-top)) 8px max(8px, env(safe-area-inset-bottom)); box-sizing: border-box; gap: 8px; }
  #drawPop.on { display: flex; }
  #drawPop .top, #drawPop .tools { display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; }
  #drawPop .top button { font: inherit; font-weight: 900; font-size: 18px; border-radius: 14px; min-height: 46px; padding: 4px 14px; background: #fff; color: #a24bd1; box-shadow: 0 3px 0 #e6b8e0; }
  #drawPop .top button.home { background: #5fbf5f; color: #fff; box-shadow: 0 3px 0 #3f8f3f; }
  #drawPop .top button.on { background: #ffe27a; }
  #paperBox { flex: 1; min-height: 0; display: grid; place-items: center; }
  #paper { background: #fff; border-radius: 8px; box-shadow: 0 4px 14px rgba(90,40,120,.3); touch-action: none; display: block; cursor: crosshair; }
  #drawPop .tools button, #drawPop .tools label { width: clamp(32px, 5.4vmin, 46px); height: clamp(32px, 5.4vmin, 46px); border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 5px rgba(0,0,0,.3); box-sizing: border-box; padding: 0; position: relative; overflow: hidden; }
  #drawPop .tools .on { outline: 4px solid #a24bd1; outline-offset: 1px; }
  #drawPop .tools label input { position: absolute; inset: -10px; width: 200%; height: 200%; opacity: 0; cursor: pointer; }
  .phoneBtn { position: absolute; left: 10px; top: 10px; width: clamp(44px, 7.5vmin, 62px); z-index: 946; background: none; border: 0; padding: 0; cursor: pointer; } .phoneBtn svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 3px 4px rgba(60,20,90,.35)); pointer-events: none; }
  .phoneBtn:active { transform: scale(.92); }
  #phonePop { position: fixed; inset: 0; z-index: 75; display: none; align-items: center; justify-content: center; background: rgba(60,20,80,.5); } #phonePop.on { display: flex; }
  .phone { position: relative; width: min(82vw, 44vh, 400px); aspect-ratio: 200/330; transition: transform .45s; } .phone.flip { transform: rotateY(180deg); } .phone > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .phone .bk { display: none; } .phone.flip .bk { display: block; transform: scaleX(-1); } .phone.flip .scr, .phone.flip .fr0 { display: none; }
  .scr { position: absolute; left: 9%; right: 9%; top: 9%; bottom: 13%; background: linear-gradient(#fff4fc, #e9dcff); border-radius: 14px; overflow-x: hidden; overflow-y: auto; padding: 8px; box-sizing: border-box; text-align: center; color: #7b2cbf; font-weight: 900; }
  .scr .cts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; } .scr .cts button { font: inherit; font-size: 13px; background: #fff; border-radius: 14px; padding: 5px 2px; box-shadow: 0 2px 0 #dcc6f2; overflow: hidden; } .scr .cts svg { display: block; width: 76%; height: 54px; margin: 0 auto 2px; }
  .scr .cts .busy { position: relative; } .scr .cts .busy svg { opacity: .45; } .scr .cts .busy::after { content: attr(data-b); position: absolute; right: 4px; top: 2px; font-size: 22px; }
  .scr .face { width: 52%; margin: 4px auto; } .scr .face svg { width: 100%; height: auto; max-height: 24vh; display: block; } .scr .face.ringing { animation: hring .5s ease-in-out infinite; } @keyframes hring { 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
  .scr .said { background: #fff; border-radius: 14px; padding: 8px; font-size: 16px; min-height: 2.4em; display: grid; place-items: center; margin: 4px 0; } .scr .says { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; } .scr .says button { font: inherit; font-size: 15px; background: #b77dff; color: #fff; border-radius: 12px; padding: 8px 11px; } .scr .says .bye { background: #ff5a6e; }
  .phoneX { position: absolute; bottom: max(10px, env(safe-area-inset-bottom)); display: flex; gap: 12px; } .phoneX button { font: inherit; font-size: 18px; font-weight: 900; background: #fff; color: #a24bd1; border-radius: 16px; padding: 10px 18px; box-shadow: 0 4px 0 #d9b8f2; }
  .homeArt { position: absolute; top: 12%; width: 16%; max-width: 170px; transform: translateX(-50%); padding: 4px; background: #fff; border: 5px solid #ff8fc8; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,.25); z-index: 1; cursor: pointer; }
  .homeArt img { width: 100%; display: block; }
  .homeArtBar { display: flex; gap: 10px; justify-content: center; margin-top: 10px; } .homeArtBar button { font: inherit; font-weight: 900; font-size: 18px; border-radius: 12px; padding: 8px 16px; background: #fff; color: #a24bd1; }
  .mtable { position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: #7a4fc0; border-top: 10px solid #9a6fe0; z-index: 10; }
  .mthing { position: absolute; transform: translate(-50%, -100%); background: none; border: 0; padding: 0; font-size: clamp(54px, 13vmin, 110px); line-height: 1; z-index: 20; cursor: pointer; }
  .mthing.zap { animation: mzap .8s ease; } @keyframes mzap { 40% { transform: translate(-50%, -115%) scale(.1) rotate(300deg); } 75% { transform: translate(-50%, -112%) scale(1.25); } }
  .mline { position: absolute; left: 50%; top: 3%; transform: translateX(-50%); width: 90%; text-align: center; color: #ffe27a; font-weight: 900; font-size: clamp(20px, 4.4vmin, 34px); z-index: 30; pointer-events: none; }
  .flybg .mline { color: #fff; text-shadow: 0 2px 0 #2f7fc0, 0 0 8px #2f7fc0; }
  .sky1 { position: absolute; font-size: clamp(34px, 7vmin, 60px); transform: translate(-50%, -50%); pointer-events: none; line-height: 1; } .sky1.cl { opacity: .85; font-size: clamp(60px, 15vmin, 130px); }
  .flyer { position: absolute; transform: translate(-50%, -50%); z-index: 40; pointer-events: none; } .flyer svg { width: 100%; height: auto; display: block; }
  .flyer .wing { position: absolute; top: 40%; width: 60%; height: 42%; background: linear-gradient(#fff, #ffd1ea); border: 2px solid #ff8fc8; z-index: -1; animation: flap .5s ease-in-out infinite; }
  .flyer .wing.a { right: 68%; border-radius: 90% 10% 60% 40%; transform-origin: 100% 60%; } .flyer .wing.b { left: 68%; border-radius: 10% 90% 40% 60%; transform-origin: 0 60%; }
  .flyer .birdy { display: none; } .flyer .birdy + svg { transform-origin: 50% 70%; animation: birdy .26s ease-in-out infinite alternate; } @keyframes birdy { to { transform: scaleX(1.13) scaleY(.92) translateY(-3%); } }
  .jetfire { transform-origin: 54px 134px; animation: jetfire .14s infinite alternate; } @keyframes jetfire { to { transform: scaleX(.72) scaleY(.88); } } .flyer svg { overflow: visible; }
  @keyframes flap { 50% { transform: scaleY(.45) rotate(4deg); } }
  /* Music Class and Math Class: a column (top, friends, things to tap) so nothing overlaps on any screen */
  #musicScene, #mathScene { display: flex; flex-direction: column; align-items: center; gap: 1.2vh; padding: 10px 10px max(10px, env(safe-area-inset-bottom)); box-sizing: border-box; }
  .musicbg { background: linear-gradient(#ffe0f1, #e9dcff 62%, #d9b48a 62%, #c99a6a); } .mathbg { background: linear-gradient(#e2f6ff, #fff4d6 60%, #f1c48c 60%, #e5ae6c); }
  .songs, .mutools, .mabtns { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; z-index: 40; }
  .songs button, .mutools button, .mabtns button { font: inherit; font-weight: 900; background: #fff; color: #a24bd1; border-radius: 14px; min-height: 46px; padding: 4px 13px; font-size: 17px; box-shadow: 0 3px 0 #d9b8f2; white-space: nowrap; }
  .songs button:active, .mutools button:active, .mabtns button:active { transform: translateY(2px); }
  .songs button.on, .mutools button.on { background: #ffe27a; }
  .mutools { align-items: center; } .mutools button { font-size: 27px; min-width: 54px; } .mutools i { width: 3px; height: 34px; border-radius: 2px; background: #b98ad8; }
  .mutools button.hit { animation: muhit .2s; } @keyframes muhit { 50% { transform: scale(1.25) rotate(-8deg); } }
  #musicSay, #mathSay { font-weight: 900; text-align: center; color: #7b2cbf; z-index: 40; } #musicSay { font-size: clamp(18px, 3.6vmin, 28px); min-height: 1.3em; }
  .stage { position: relative; flex: 1; width: 100%; min-height: 0; } .stage .who2 svg { max-height: 100%; }
  .who2.bop { animation: mubop .32s; } @keyframes mubop { 50% { transform: translate(-50%, -109%) rotate(3deg); } }
  #keys { display: flex; gap: clamp(4px, 1vmin, 9px); align-items: center; width: min(100%, 900px); height: 34%; touch-action: none; user-select: none; -webkit-user-select: none; z-index: 40; cursor: pointer; }
  #keys div { flex: 1; border-radius: 14px; background: var(--c); box-shadow: inset 0 -8px 0 rgba(0,0,0,.14), inset 0 6px 0 rgba(255,255,255,.35), 0 4px 0 rgba(90,40,60,.35); display: grid; place-items: center; color: #fff; font-weight: 900; font-size: clamp(20px, 5vmin, 40px); text-shadow: 0 2px 2px rgba(0,0,0,.35); pointer-events: auto; }
  #keys div.hit { filter: brightness(1.25); transform: translateY(4px); }
  #keys div.next { outline: 6px solid #fff; animation: munext .7s ease-in-out infinite; } @keyframes munext { 50% { transform: translateY(-10px); box-shadow: 0 0 26px 8px #fff6a0; } }
  #mathSay { background: #fff; border: 5px solid #ffb3d9; border-radius: 20px; padding: 8px 18px; font-size: clamp(20px, 4.4vmin, 34px); max-width: 94%; box-sizing: border-box; }
  .grades.flow { position: static; transform: none; }
  #tray { width: min(96%, 720px); min-height: 26%; box-sizing: border-box; background: #fffaf2; border: 6px solid #fff; border-radius: 26px; box-shadow: 0 5px 0 rgba(120,70,30,.35); display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; padding: 8px 84px 8px 12px; position: relative; z-index: 40; }
  #tray span { font-size: clamp(24px, 5.4vmin, 44px); line-height: 1.05; } #tray span.new { animation: mapop .25s; } @keyframes mapop { from { transform: scale(.2); } }
  #tray .ten { display: grid; grid-template-columns: repeat(2, auto); gap: 0 2px; background: #ffd1ea; border: 3px solid #ff8fc8; border-radius: 10px; padding: 3px; font-size: clamp(11px, 2.3vmin, 19px); line-height: 1.15; }
  #tray b { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); font-size: clamp(32px, 7vmin, 56px); color: #a24bd1; }
  .mabtns button { font-size: clamp(20px, 4.2vmin, 30px); min-height: 56px; min-width: 70px; } .mabtns .ok { background: #5fbf5f; color: #fff; box-shadow: 0 3px 0 #3f8f3f; }
  @media (max-height: 500px) { .songs button, .mutools button, .mabtns button { min-height: 38px; font-size: 16px; padding: 2px 10px; } #musicScene, #mathScene { gap: 4px; padding-top: 5px; } #mathSay { padding: 3px 14px; border-width: 3px; } }
  @media (min-width: 620px) { .sign { grid-template-columns: repeat(4, 1fr); } }
  `;
  document.head.appendChild(css);

  /* ---------- pictures ---------- */
  const svg = (vb, inner) => '<svg viewBox="' + vb + '">' + inner + '</svg>';
  const PALM = svg('0 0 100 150', '<path d="M46 148 Q40 90 52 34 L60 36 Q52 92 60 148Z" fill="#b07a45"/><path d="M45 128 l14 -2 M44 108 l12 -2 M45 88 l11 -1 M47 68 l10 0" stroke="#8a5a2b" stroke-width="2.5"/><g class="leaves" stroke="#2f8a4a" stroke-width="1.5"><path d="M54 34 Q20 14 2 46 Q26 30 54 38Z" fill="#4fc06a"/><path d="M54 34 Q26 -8 6 10 Q34 10 54 38Z" fill="#5fd07a"/><path d="M54 34 Q60 -10 88 2 Q66 12 57 38Z" fill="#4fc06a"/><path d="M54 34 Q92 14 100 50 Q80 30 54 38Z" fill="#5fd07a"/></g><circle cx="50" cy="42" r="6" fill="#8a5a2b"/><circle cx="60" cy="43" r="6" fill="#7a4c22"/>');
  const UMB = svg('0 0 130 130', '<ellipse cx="66" cy="120" rx="60" ry="9" fill="#e2bd74" opacity=".7"/><path d="M14 108 L96 108 L116 124 L30 124Z" fill="#8fd3ff"/><path d="M34 108 L48 108 L64 124 L48 124Z M66 108 L80 108 L98 124 L82 124Z" fill="#fff"/><path d="M66 12 L72 118" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M6 60 Q12 10 66 8 Q120 10 126 56 Q112 48 100 57 Q84 48 68 58 Q52 49 36 59 Q20 51 6 60Z" fill="#ff6fb1"/><path d="M66 8 Q40 18 36 59 Q52 49 68 58 Q84 48 100 57 Q92 18 66 8Z" fill="#ffe27a"/><path d="M66 8 Q56 24 52 53 Q60 53 68 58 Q76 52 84 52 Q78 24 66 8Z" fill="#ff6fb1"/>');
  const BALL = svg('0 0 60 60', '<circle cx="30" cy="30" r="28" fill="#fff"/><path d="M30 30 L30 2 A28 28 0 0 1 54 16Z" fill="#ff5a7a"/><path d="M30 30 L58 32 A28 28 0 0 1 42 55Z" fill="#ffd34d"/><path d="M30 30 L28 58 A28 28 0 0 1 5 42Z" fill="#4fb3ff"/><path d="M30 30 L3 24 A28 28 0 0 1 16 6Z" fill="#5fd068"/><circle cx="30" cy="30" r="5" fill="#fff"/><circle cx="30" cy="30" r="28" fill="none" stroke="#d9b8a0" stroke-width="1.5"/>');
  const BOAT = svg('0 0 80 80', '<path d="M40 6 V58" stroke="#8a5a2b" stroke-width="3"/><path d="M43 8 Q72 34 70 54 H43Z" fill="#ff8fc8"/><path d="M37 16 Q16 38 14 54 H37Z" fill="#fff"/><path d="M8 58 H74 L64 74 H18Z" fill="#a24bd1"/>');
  const st = (i, s) => '<g class="castleStage" data-st="' + i + '">' + s + '</g>';
  const SAND = svg('0 0 140 130', '<ellipse cx="70" cy="118" rx="66" ry="11" fill="#e2bd74"/>' +
    '<g data-pail><path d="M104 98 L128 98 L124 120 L108 120Z" fill="#4fb3ff"/><path d="M104 98 Q116 78 128 98" fill="none" stroke="#fff" stroke-width="3"/></g>' +
    st(1, '<path d="M24 78 H98 V118 H24Z" fill="#f0c97c" stroke="#d3a554" stroke-width="2"/><path d="M52 118 V100 Q61 88 70 100 V118Z" fill="#b98a3e"/>') +
    st(2, '<path d="M12 60 H36 V118 H12Z M86 60 H110 V118 H86Z" fill="#f5d38c" stroke="#d3a554" stroke-width="2"/><path d="M12 60 v-9 h6 v5 h6 v-5 h6 v5 h6 v4Z M86 60 v-9 h6 v5 h6 v-5 h6 v5 h6 v4Z" fill="#f5d38c" stroke="#d3a554" stroke-width="2"/>') +
    st(3, '<path d="M46 42 H76 V78 H46Z" fill="#f5d38c" stroke="#d3a554" stroke-width="2"/><path d="M42 42 L61 16 L80 42Z" fill="#ffb3d9" stroke="#e0759f" stroke-width="2"/><circle cx="61" cy="58" r="5" fill="#b98a3e"/>') +
    st(4, '<g fill="#fff" stroke="#ff8fc8" stroke-width="1.5"><circle cx="24" cy="80" r="5"/><circle cx="98" cy="80" r="5"/><circle cx="42" cy="92" r="4"/><circle cx="80" cy="92" r="4"/></g><path d="M61 16 V-8" stroke="#8a5a2b" stroke-width="2.5"/><path d="M61 -8 L84 -1 L61 6Z" fill="#a24bd1"/>'));
  const CRAB = '🦀', SHELLS = [[12, 92, '🐚'], [44, 71, '🐚'], [94, 96, '🐚'], [22, 68, '🪸'], [70, 95, '⭐'], [52, 97, '🐚']];
  const SCHOOL = svg('0 0 200 170', '<path d="M8 72 H192 V166 H8Z" fill="#ff9a7a" stroke="#d96a4a" stroke-width="2"/><path d="M0 74 L30 48 H170 L200 74Z" fill="#a24bd1"/>' +
    '<path d="M72 166 V46 L100 22 L128 46 V166Z" fill="#ffb59a" stroke="#d96a4a" stroke-width="2"/><path d="M64 50 L100 18 L136 50 L130 56 L100 30 L70 56Z" fill="#7b2cbf"/>' +
    '<g id="schoolBell"><path d="M90 -2 Q100 -14 110 -2 L114 12 H86Z" fill="#ffd34d" stroke="#c99a1c" stroke-width="2"/><circle cx="100" cy="15" r="4" fill="#c99a1c"/></g><path d="M82 20 V-12 L100 -24 L118 -12 V20" fill="none" stroke="#7b2cbf" stroke-width="4"/>' +
    '<circle cx="100" cy="62" r="13" fill="#fff" stroke="#7b2cbf" stroke-width="3"/><path d="M100 62 V53 M100 62 L107 65" stroke="#5a2d7a" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="66" y="82" width="68" height="17" rx="5" fill="#fff"/><text x="100" y="95.5" text-anchor="middle" font-size="14" font-weight="900" fill="#a24bd1" font-family="system-ui, sans-serif">SCHOOL</text>' +
    '<path d="M82 166 V122 Q100 104 118 122 V166Z" fill="#7b2cbf"/><path d="M100 113 V166" stroke="#ffd34d" stroke-width="1.5"/><circle cx="95" cy="144" r="2.5" fill="#ffd34d"/><circle cx="105" cy="144" r="2.5" fill="#ffd34d"/>' +
    [18, 44, 138, 164].map(x => '<rect x="' + x + '" y="90" width="20" height="26" rx="3" fill="#bfe9ff" stroke="#fff" stroke-width="3"/><path d="M' + (x + 10) + ' 90 V116 M' + x + ' 103 h20" stroke="#fff" stroke-width="2"/>').join('') +
    [18, 44, 138, 164].map((x, i) => '<circle cx="' + (x + 10) + '" cy="142" r="8" fill="' + ['#ff8fc8', '#ffd34d', '#b77dff', '#8fd3ff'][i] + '"/><circle cx="' + (x + 10) + '" cy="142" r="3" fill="#fff"/><path d="M' + (x + 10) + ' 150 V166" stroke="#3fa35a" stroke-width="3"/>').join(''));
  const SLIDE = svg('0 0 130 130', '<path d="M22 24 V124 M40 24 V124" stroke="#4fb3ff" stroke-width="5"/><path d="M22 44 H40 M22 62 H40 M22 80 H40 M22 98 H40 M22 114 H40" stroke="#ffd34d" stroke-width="4"/><path d="M20 26 H56" stroke="#a24bd1" stroke-width="6" stroke-linecap="round"/><path d="M54 24 Q74 34 88 78 Q98 108 128 112" fill="none" stroke="#d6396f" stroke-width="15" stroke-linecap="round"/><path d="M54 24 Q74 34 88 78 Q98 108 128 112" fill="none" stroke="#ff7aa8" stroke-width="9" stroke-linecap="round"/><path d="M52 26 V124" stroke="#4fb3ff" stroke-width="5"/>');
  const SWING = svg('0 0 130 130', '<path d="M10 124 L26 8 L42 124 M88 124 L104 8 L120 124" fill="none" stroke="#ff7a59" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 9 H106" stroke="#a24bd1" stroke-width="7" stroke-linecap="round"/><g id="swingSeat"><path d="M52 10 V92 M78 10 V92" stroke="#8b7a99" stroke-width="2.5"/><rect x="46" y="90" width="38" height="7" rx="3" fill="#ffd34d" stroke="#c99a1c" stroke-width="1.5"/></g>');
  const DESK = svg('0 0 100 60', '<path d="M4 10 H96 L100 24 H0Z" fill="#e8b878"/><rect x="0" y="24" width="100" height="7" fill="#c9924e"/><path d="M10 31 V60 M90 31 V60" stroke="#9a6a34" stroke-width="7"/><rect x="56" y="12" width="22" height="9" rx="1" fill="#fff"/><path d="M24 18 l18 -4" stroke="#ff5a7a" stroke-width="4" stroke-linecap="round"/>');

  /* ---------- the screens ---------- */
  const bar = (title, right) => '<div class="bar"><button class="rb" data-go="home">⬅️</button><button class="rb travelBtn" title="Next place">➡️</button><h2>' + title + '</h2>' + right + '</div>';
  const inside = (id, title, right, bg, body) => '<section class="screen" id="' + id + '"><div class="bar"><button class="rb" ' + (id === 'hall' ? 'id="hallBack"' : 'data-hall="1"') + '>⬅️</button><h2>' + title + '</h2>' + right + '</div><div class="scene ' + bg + '" id="' + id + 'Scene">' + body + '</div></section>';
  const wrap = document.createElement('div');
  wrap.innerHTML =
    '<section class="screen" id="beach">' + bar('Beach', '<span class="xpill" id="shellCount"></span>') +
    '<div class="scene beachbg" id="beachScene"><svg class="xbg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ccbff"/><stop offset="1" stop-color="#fff0d9"/></linearGradient><linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9fe0"/><stop offset="1" stop-color="#8fe6ee"/></linearGradient></defs>' +
    '<rect width="100" height="42" fill="url(#bsky)"/><path d="M-2 37 Q10 28 24 37 Q30 33 38 38 V42 H-2Z" fill="#8fcf9a"/><rect y="37.5" width="100" height="25" fill="url(#bsea)"/>' +
    '<path d="M0 44 q5 -1 10 0 M22 47 q6 -1 12 0 M50 43 q5 -1 10 0 M72 48 q6 -1 12 0 M36 52 q6 -1 12 0 M8 53 q5 -1 10 0" stroke="#fff" stroke-width=".4" fill="none" opacity=".7"/>' +
    '<path class="wave b" d="M-2 59 Q12 55.5 25 59 T50 59 T75 59 T102 59 V65 H-2Z" fill="#fff" opacity=".55"/><path d="M-2 63 Q12 60.5 25 63 T50 63 T75 63 T102 63 V102 H-2Z" fill="#eecb86"/><path class="wave" d="M-2 61 Q12 63.5 25 61 T50 61 T75 61 T102 61 V62.6 Q88 65 75 62.6 T50 62.6 T25 62.6 T-2 62.6Z" fill="#fff"/>' +
    '<path d="M-2 69 Q30 65 60 69 T102 68 V102 H-2Z" fill="#ffe3a6"/><g fill="#eec67e"><ellipse cx="20" cy="78" rx="1.2" ry=".5"/><ellipse cx="48" cy="82" rx="1.2" ry=".5"/><ellipse cx="66" cy="76" rx="1.2" ry=".5"/><ellipse cx="36" cy="93" rx="1.2" ry=".5"/><ellipse cx="82" cy="90" rx="1.2" ry=".5"/></g></svg><div class="xsun"></div></div></section>' +
    '<section class="screen" id="school">' + bar('School', '') +
    '<div class="scene schoolbg" id="schoolScene"><svg class="xbg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e8f7ff"/></linearGradient></defs><rect width="100" height="60" fill="url(#ssky)"/><g fill="#fff" opacity=".9"><ellipse cx="16" cy="14" rx="9" ry="3"/><ellipse cx="22" cy="11.5" rx="6" ry="3"/><ellipse cx="80" cy="20" rx="10" ry="3"/><ellipse cx="74" cy="17.5" rx="5" ry="3"/></g>' +
    '<path d="M-2 52 Q25 44 52 51 T102 48 V102 H-2Z" fill="#a8e6a0"/><path d="M-2 62 Q50 57 102 62 V102 H-2Z" fill="#7fd07f"/><path d="M45 63 H55 L68 102 H32Z" fill="#f2d9a8"/>' +
    '<g stroke="#fff" stroke-width=".5" fill="none"><path d="M45.5 78 H54.5 M44.5 82 H55.5 M43.5 86 H56.5 M42.5 90 H57.5 M50 82 V86 M45.5 78 L42.5 90 M54.5 78 L57.5 90"/></g></svg></div></section>' +
    inside('hall', 'Pick a class!', '', '', '<div class="hallsign">🎒 Which class today?</div><div class="doors" id="doors"></div>') +
    inside('art', 'Art Class', '', 'artbg', '<svg class="xbg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect y="66" width="100" height="34" fill="#f1d3a4"/><path d="M0 66 H100 M0 78 H100 M0 90 H100" stroke="#dcb47c" stroke-width=".4"/><g><circle cx="10" cy="60" r="0"/></g></svg><div id="artKids"></div><button class="easel" id="easel" aria-label="Paper"></button>') +
    inside('magic', 'Magic Class', '', 'magicbg', '<svg class="xbg" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="#ffe27a">' + Array.from({ length: 26 }, (_, i) => '<ellipse cx="' + (i * 37 % 100) + '" cy="' + (i * 23 % 70 + 3) + '" rx=".35" ry=".5"/>').join('') + '</g></svg><div class="mline" id="magicSay"></div><div id="magicKids"></div><div class="mtable"></div><div id="magicThings"></div>') +
    inside('flying', 'Flying Class', '<span class="xpill" id="flyCount"></span>', 'flybg', '<div class="mline" id="flySay"></div><div id="flySky"></div>') +
    inside('music', 'Music Class', '<span class="xpill" id="songCount"></span>', 'musicbg', '<div class="songs" id="songs"></div><div id="musicSay"></div><div class="stage" id="musicKids"></div><div class="mutools" id="mutools"></div><div id="keys"></div>') +
    inside('math', 'Math Class', '<span class="xpill" id="mathStars"></span>', 'mathbg', '<div class="grades flow" id="mathGrades"></div><div id="mathSay"></div><div class="stage" id="mathKids"></div><div id="tray"></div><div class="mabtns" id="mabtns"></div>') +
    '<section class="screen" id="classroom"><div class="bar"><button class="rb" data-hall="1">⬅️</button><h2 id="classTitle">2nd Grade</h2><span class="xpill" id="classStars"></span></div>' +
    '<div class="scene classbg" id="classScene"><svg class="xbg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="66" fill="#ffe9f4"/><path d="M0 6 L6 0 M0 0 H100 V3 H0Z" fill="#ffb3d9"/><rect y="64" width="100" height="36" fill="#e9c08a"/><path d="M0 64 H100 M0 74 H100 M0 86 H100 M20 64 L8 100 M40 64 L34 100 M60 64 L66 100 M80 64 L92 100" stroke="#d3a468" stroke-width=".4"/></svg><div id="board"></div><div class="grades" id="grades"></div><div id="classKids"></div></div></section>';
  const castleSec = document.getElementById('castle');
  while (wrap.firstChild) castleSec.parentNode.insertBefore(wrap.firstChild, castleSec);

  /* ---------- a place you can walk around in ---------- */
  const clamp = (a, b, v) => Math.max(a, Math.min(b, v));
  function area(id, x, y, minY) {
    const P = { id, x, y, busy: false, el: null, run: 0, scene: () => $('#' + id + 'Scene') };
    P.scale = () => { const el = P.scene(); return clamp(.6, 1.4, Math.min(el.clientWidth / 420, el.clientHeight / 560)); };
    P.place = () => { const e = P.el; if (!e) return; e.style.left = P.x + '%'; e.style.top = P.y + '%'; e.style.width = 84 * P.scale() + 'px'; e.style.zIndex = P.busy ? 955 : Math.round(P.y * 10); if (P.moved) P.moved(); };
    P.size = () => { P.scene().querySelectorAll('[data-w]').forEach(n => { n.style.width = n.dataset.w * P.scale() + 'px'; }); P.place(); };
    P.draw = () => {
      if (!P.el) { P.el = document.createElement('div'); P.el.className = 'fme'; P.scene().appendChild(P.el); }
      const kp = me();
      P.el.classList.toggle('hasWand', hasWand());
      P.el.innerHTML = (kp ? '<div class="tag">' + kp.name.replace(/[<>&]/g, '') + '</div>' : '') + '<div class="body" style="position:relative">' + charArt(S.me || 'molly') + wornHtml() + '</div>';
      P.size(); setTimeout(() => { if (!P.on()) return; sendWhere(true); pollGuests(); }, 50);
    };
    P.on = () => $('#' + id).classList.contains('on');
    // resolves true when she gets there, false if a newer tap sent her somewhere else
    P.move = (tx, ty, ms, step, arc = 0) => new Promise(res => {
      const mine = ++P.run, sx = P.x, sy = P.y, t0 = performance.now(); let last = 0;
      (function f() {
        if (mine !== P.run) { res(false); return; }
        const now = performance.now(), k = Math.min(1, (now - t0) / ms);
        P.x = sx + (tx - sx) * k; P.y = sy + (ty - sy) * k - Math.sin(k * Math.PI) * arc; P.place();
        if (step && now - last > 230) { last = now; snd.step(); }
        if (k < 1) requestAnimationFrame(f); else res(true);
      })();
    });
    P.walk = (tx, ty) => { const el = P.scene(), d = Math.hypot((tx - P.x) * el.clientWidth / 100, (ty - P.y) * el.clientHeight / 100); return P.move(tx, ty, clamp(200, 2600, d / 190 * 1000 / (window.skating ? skating() : 1)), true); };
    P.say = (txt, n) => { const r = (n || P.el).getBoundingClientRect(), b = P.scene().getBoundingClientRect(), w = document.createElement('div'); w.className = 'whee'; w.style.whiteSpace = 'nowrap'; w.textContent = txt; P.scene().appendChild(w); w.style.left = clamp(6, Math.max(6, b.width - w.offsetWidth - 6), r.left - b.left + r.width / 2 - w.offsetWidth / 2) + 'px'; w.style.top = Math.max(6, r.top - b.top - 30) + 'px'; setTimeout(() => w.remove(), 1500); };
    P.pop = (n, c, list) => { const r = n.getBoundingClientRect(), b = P.scene().getBoundingClientRect(); burst(P.scene(), r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, c, list); };
    P.prop = (cls, px, py, w, html, onTap) => {
      const n = document.createElement(onTap ? 'button' : 'div'); n.className = 'prop ' + cls + (onTap ? '' : ' still'); n.style.left = px + '%'; n.style.top = py + '%'; n.style.zIndex = Math.round(py * 10);
      if (w) n.dataset.w = w; n.innerHTML = html; if (onTap) n.onclick = () => { if (!P.busy) onTap(n); }; P.scene().appendChild(n); return n;
    };
    P.scene().addEventListener('pointerdown', ev => {
      if (P.busy || ev.target.closest('button')) return;
      const r = P.scene().getBoundingClientRect();
      P.walk(clamp(4, 96, (ev.clientX - r.left) / r.width * 100), clamp(minY, 99, (ev.clientY - r.top) / r.height * 100)).then(ok => { if (ok) sendWhere(true); });
    });
    return P;
  }
  const wig = n => { n.classList.remove('wig'); void n.offsetWidth; n.classList.add('wig'); };

  /* ---------- Beach: wade in the sea, build a sandcastle, find shells, bounce the ball ---------- */
  const BEACH = area('beach', 50, 84, 52);
  BEACH.prop('palm', 7, 76, 120, PALM); BEACH.prop('palm', 96, 72, 96, PALM);
  const boat = BEACH.prop('boat', 20, 43, 46, BOAT);
  boat.style.zIndex = 5;
  BEACH.prop('umb', 82, 86, 130, UMB, n => { wig(n); snd.hum(); BEACH.walk(78, 88).then(ok => { if (ok) { BEACH.say('Ahh, sunny!'); BEACH.pop(n, 6, ['☀️', '🍦', '🍉']); } }); });
  let built = 0;
  const sand = BEACH.prop('sand', 28, 88, 120, SAND + '<span class="xlabel" id="sandLabel"></span>', n => {
    BEACH.walk(28 + (BEACH.x < 28 ? -13 : 13), 90).then(ok => {
      if (!ok) return;
      wig(n);
      if (built < 4) {
        built++; tone(180, 0, .12, 'triangle', .14, 120); snd.pop(); BEACH.pop(n, 6, ['🟡', '✨', '🐚']);
        if (built === 4) { snd.sparkle(); BEACH.pop(n, 20, ['✨', '💖', '⭐', '🏰']); BEACH.say('A sandcastle!'); }
      } else { built = 0; tone(700, 0, .6, 'sine', .12, 160); BEACH.pop(n, 16, ['💧', '💦', '🌊']); BEACH.say('Splash! Again!'); }
      sandDraw();
    });
  });
  function sandDraw() { sand.querySelectorAll('[data-st]').forEach(g => g.classList.toggle('on', +g.dataset.st <= built)); $('#sandLabel').textContent = built === 0 ? '🏖️ Build!' : built < 4 ? 'More sand!' : '🌊 Splash!'; }
  const ball = BEACH.prop('ball', 60, 80, 42, BALL, n => {
    if (ball.dataset.fly) return; const x0 = parseFloat(n.style.left), y0 = parseFloat(n.style.top);
    BEACH.walk(clamp(4, 96, x0 - 8), y0 + 1).then(ok => {
      if (!ok || ball.dataset.fly) return; ball.dataset.fly = 1; tone(300, 0, .18, 'sine', .18, 700);
      const x1 = clamp(42, 70, x0 + (Math.random() < .5 ? -1 : 1) * (8 + Math.random() * 14)), y1 = 76 + Math.random() * 18, t0 = performance.now();
      (function f() {
        const k = Math.min(1, (performance.now() - t0) / 1100), h = k < .6 ? Math.sin(k / .6 * Math.PI) * 24 : Math.sin((k - .6) / .4 * Math.PI) * 7;
        n.style.left = x0 + (x1 - x0) * k + '%'; n.style.top = y0 + (y1 - y0) * k - h + '%'; n.style.zIndex = Math.round((y0 + (y1 - y0) * k) * 10); n.firstChild.style.transform = 'rotate(' + k * 540 + 'deg)';
        if (k < 1) requestAnimationFrame(f); else { delete ball.dataset.fly; snd.boop(); }
      })();
    });
  });
  // a dolphin that jumps out of the sea, by itself now and then or when you tap the water she's under
  const dolphin = BEACH.prop('dolphin', 58, 52, 0, '<span style="font-size:clamp(34px,8vmin,64px)">🐬</span>', () => jump());
  dolphin.style.zIndex = 6; dolphin.style.opacity = '.55';
  function jump() {
    if (dolphin.dataset.up) return; dolphin.dataset.up = 1; dolphin.style.opacity = '1';
    tone(1500, 0, .15, 'sine', .08, 2400); tone(1700, .2, .15, 'sine', .08, 2600); BEACH.pop(dolphin, 6, ['💧', '💦']);
    dolphin.animate([{ transform: 'translate(-50%,-100%) rotate(20deg)' }, { transform: 'translate(10%,-260%) rotate(0deg)', offset: .5 }, { transform: 'translate(70%,-100%) rotate(-50deg)' }], { duration: 1200, easing: 'ease-in-out' }).onfinish = () => {
      delete dolphin.dataset.up; dolphin.style.opacity = '.55'; if (BEACH.on()) { BEACH.pop(dolphin, 8, ['💧', '💦', '🫧']); tone(300, 0, .25, 'sine', .1, 900); } dolphin.style.left = 30 + Math.random() * 40 + '%';
    };
  }
  setInterval(() => { if (BEACH.on() && !document.hidden) jump(); }, 14000);
  const crab = BEACH.prop('crab', 46, 92, 0, '<span style="font-size:clamp(28px,6vmin,48px)">' + CRAB + '</span>', n => {
    [900, 700, 900, 700].forEach((f, i) => tone(f, i * .07, .05, 'square', .05)); BEACH.say('Snip snap!', n);
    n.style.transition = 'left .9s steps(9)'; n.style.left = (parseFloat(n.style.left) < 50 ? 56 + Math.random() * 14 : 40 + Math.random() * 8) + '%';
  });
  crab.style.zIndex = 900;
  let found = 0;
  const shellEls = SHELLS.map(([x, y, e]) => BEACH.prop('shellBtn', x, y, 0, e, n => {
    BEACH.walk(x < 50 ? x + 6 : x - 6, y + 1).then(ok => {
      if (!ok || n.classList.contains('got')) return;
      n.classList.add('got'); found++; tone(700 + found * 120, 0, .25, 'sine', .14, 900 + found * 140); BEACH.pop(n, 6, ['✨', '🫧', '💖']); shellDraw();
      if (found === SHELLS.length) { snd.sparkle(); BEACH.say('All the shells!'); BEACH.pop(BEACH.el, 22, ['🐚', '✨', '💖', '⭐']); setTimeout(() => { found = 0; shellEls.forEach(s => s.classList.remove('got')); shellDraw(); }, 6000); }
    });
  }));
  function shellDraw() { $('#shellCount').textContent = '🐚 ' + found + '/' + SHELLS.length; }
  let wet = false, lastRing = 0;
  BEACH.moved = () => {
    const now = BEACH.y < 61, sc = BEACH.scene(), px = BEACH.x / 100 * sc.clientWidth, py = BEACH.y / 100 * sc.clientHeight;
    if (now !== wet) { BEACH.el.classList.toggle('wading', now); if (now) tone(260, 0, .25, 'sine', .14, 900); burst(sc, px, py - 14, now ? 12 : 5, ['💧', '💦', '🫧']); wet = now; }
  };
  setInterval(() => {      // ripples while she's in the water
    if (!wet || !BEACH.on() || document.hidden) return;
    const sc = BEACH.scene(), g = document.createElement('div'); g.className = 'ring'; g.style.left = BEACH.x + '%'; g.style.top = BEACH.y + '%'; g.style.transform = 'translate(-50%,-50%)'; sc.appendChild(g); setTimeout(() => g.remove(), 1200);
  }, 900);

  /* ---------- School yard: the playground (slide, swing, seesaw, hopscotch) and the door to class ---------- */
  const SCH = area('school', 50, 90, 68);
  const building = SCH.prop('bld', 50, 67, 250, SCHOOL + '<span class="xlabel">🔔 Go to class!</span>', async n => {
    SCH.busy = true;
    const b = $('#schoolBell'); b.classList.remove('bellring'); void b.getBoundingClientRect(); b.classList.add('bellring');
    for (let i = 0; i < 6; i++) tone(1568, i * .22, .3, 'triangle', .09);
    await SCH.walk(50, 70);
    SCH.busy = false; if (!SCH.on()) return;
    snd.sparkle(); go('hall');
  });
  building.style.zIndex = 10;
  // the slide and swing carry her along the drawing, wherever it is on this screen
  const spot = (n, fx, fy) => { const r = n.firstChild.getBoundingClientRect(), b = SCH.scene().getBoundingClientRect(); return [(r.left - b.left + r.width * fx) / b.width * 100, (r.top - b.top + r.height * fy) / b.height * 100]; };
  const ride = f => async n => { SCH.busy = true; try { await f(n); } finally { SCH.busy = false; SCH.el.querySelector('.body').style.transform = ''; SCH.place(); if (SCH.on()) sendWhere(true); } };
  SCH.prop('slide', 17, 84, 130, SLIDE, ride(async n => {
    await SCH.walk(...spot(n, .24, .97)); snd.pop();
    await SCH.move(...spot(n, .3, .2), 1100, true);
    SCH.say('Wheee!'); snd.sparkle(); tone(1100, 0, .8, 'sine', .08, 300);
    await SCH.move(...spot(n, .66, .58), 380); await SCH.move(...spot(n, .98, .9), 420);
    await SCH.move(...spot(n, 1.16, 1), 260); SCH.pop(SCH.el, 10); snd.giggle();
  }));
  SCH.prop('swg', 82, 84, 138, SWING, ride(async n => {
    await SCH.walk(...spot(n, .5, 1)); const seat = $('#swingSeat'), body = SCH.el.querySelector('.body');
    SCH.say('Higher!'); snd.giggle();
    await new Promise(res => {
      const t0 = performance.now(); let beat = -1;
      (function f() {
        const t = (performance.now() - t0) / 1000, k = Math.min(1, t / 5), a = Math.sin(t * 3.6) * 34 * Math.sin(k * Math.PI);
        seat.setAttribute('transform', 'rotate(' + -a + ' 65 10)');
        const w = n.firstChild.getBoundingClientRect(), b = SCH.scene().getBoundingClientRect(), L = 82 / 130, rad = a * Math.PI / 180;
        SCH.x = (w.left - b.left + w.width * (.5 + Math.sin(rad) * L)) / b.width * 100; SCH.y = (w.top - b.top + w.height * (10 / 130 + Math.cos(rad) * L + .1)) / b.height * 100;
        SCH.place(); body.style.transform = 'rotate(' + -a * .7 + 'deg)';
        const bt = Math.floor(t * 3.6 / Math.PI); if (bt !== beat) { beat = bt; tone(bt % 2 ? 420 : 520, 0, .2, 'sine', .07, bt % 2 ? 520 : 420); }
        if (k < 1 && SCH.on()) requestAnimationFrame(f); else { seat.removeAttribute('transform'); res(); }
      })();
    });
    await SCH.walk(...spot(n, .5, 1.04)); SCH.pop(SCH.el, 8);
  }));

  const PSIGN = SCH.prop('psign', 17, 66, 100, svg('0 0 110 50', '<path d="M20 24 V50 M90 24 V50" stroke="#9a6440" stroke-width="5"/><rect x="2" y="2" width="106" height="28" rx="8" fill="#ffd34d" stroke="#c99a1c" stroke-width="2"/><text x="55" y="21" text-anchor="middle" font-size="15" font-weight="900" fill="#7a5228" font-family="system-ui, sans-serif">Playground</text>'));
  PSIGN.style.zIndex = 12;
  const SEE = svg('0 0 160 70', '<path d="M80 30 L98 68 H62Z" fill="#a24bd1"/><g id="seePlank"><path d="M8 32 H152" stroke="#ff5a7a" stroke-width="9" stroke-linecap="round"/><path d="M26 30 V18 M134 30 V18" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/><g id="seePal"></g></g>');
  SCH.prop('see', 78, 99, 150, SEE, ride(async n => {
    await SCH.walk(...spot(n, .12, 1.02));
    const plank = $('#seePlank'), pal = $('#seePal'), body = SCH.el.querySelector('.body');
    pal.innerHTML = charArt(S.me === 'puppy' ? 'kitty' : 'puppy').replace('<svg', '<svg x="112" y="-42" width="52" height="72"');
    SCH.say('Up and down!'); snd.giggle();
    await new Promise(res => { const t0 = performance.now(); let up = 0;
      (function f() { const t = (performance.now() - t0) / 1000, k = Math.min(1, t / 5), a = Math.sin(t * 3) * 15; plank.setAttribute('transform', 'rotate(' + a + ' 80 32)');
        const rad = a * Math.PI / 180, p = spot(n, (80 - 62 * Math.cos(rad)) / 160, (34 - 62 * Math.sin(rad)) / 70); SCH.x = p[0]; SCH.y = p[1]; SCH.place(); body.style.transform = 'rotate(' + a * .5 + 'deg)';
        const u = a < 0 ? 1 : 0; if (u !== up) { up = u; tone(u ? 380 : 560, 0, .2, 'sine', .08, u ? 560 : 380); }
        if (k < 1 && SCH.on()) requestAnimationFrame(f); else { plank.removeAttribute('transform'); pal.innerHTML = ''; res(); } })(); });
    await SCH.walk(...spot(n, .05, 1.02)); SCH.pop(SCH.el, 8);
  }));
  const hopB = SCH.prop('hop', 50, 91, 0, '', ride(async () => {
    await SCH.walk(50, 93); const hops = [[50, 89], [48.4, 85], [51.6, 85], [50, 80], [50, 76]];
    for (let i = 0; i < hops.length; i++) { await SCH.move(hops[i][0], hops[i][1], 380, false, 4); tone(440 + i * 110, 0, .14, 'triangle', .13); SCH.say(String(i + 1)); }
    snd.sparkle(); SCH.pop(SCH.el, 10);
  }));
  hopB.setAttribute('aria-label', 'Hopscotch'); hopB.style.cssText += ';width:14%;height:13%;z-index:11';

  /* ---------- the classroom: Teacher Bamboo asks, you tap the answer ---------- */
  const CL = { q: null, stars: 0, wait: false, turn: 0, last: '' };
  const pick = a => a[Math.floor(Math.random() * a.length)], mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const near = (n, lo, hi) => mix([n].concat(mix([n - 2, n - 1, n + 1, n + 2].filter(v => v >= lo && v <= hi)).slice(0, 2)));
  const THINGS = [['🍎', 'apples'], ['🦋', 'butterflies'], ['⭐', 'stars'], ['🧁', 'cupcakes'], ['🐟', 'fish'], ['🎈', 'balloons']];
  const WORDS = [['🐱', 'Cat'], ['🐶', 'Dog'], ['🍎', 'Apple'], ['🐻', 'Bear'], ['🌙', 'Moon'], ['☀️', 'Sun'], ['🐟', 'Fish'], ['🏠', 'House'], ['🌈', 'Rainbow'], ['🐷', 'Pig'], ['🦁', 'Lion'], ['🐢', 'Turtle']];
  const COLORS = [['Red', '#ff4444'], ['Blue', '#3f8cff'], ['Yellow', '#ffdc3a'], ['Green', '#42c25a'], ['Purple', '#9a4fe0'], ['Pink', '#ff8fc8'], ['Orange', '#ff9330']];
  const CLOCK = h => '<svg viewBox="0 0 100 100" style="height:1.9em"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#ffd34d" stroke-width="6"/>' + Array.from({ length: 12 }, (_, i) => '<text x="' + (50 + 35 * Math.sin((i + 1) * Math.PI / 6)) + '" y="' + (54.5 - 35 * Math.cos((i + 1) * Math.PI / 6)) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#5a2d7a" font-family="system-ui, sans-serif">' + (i + 1) + '</text>').join('') +
    '<g stroke-linecap="round"><path d="M50 50 V28" stroke="#ff4f9a" stroke-width="7" transform="rotate(' + h * 30 + ' 50 50)"/><path d="M50 50 V20" stroke="#4fb3ff" stroke-width="4" transform="rotate(' + (h % 1) * 360 + ' 50 50)"/></g></svg>';
  const RHYME = [['cat', 'hat', 'dog', 'sun'], ['star', 'car', 'moon', 'fish'], ['bee', 'tree', 'bug', 'cup'], ['cake', 'lake', 'milk', 'bird'], ['night', 'light', 'day', 'rain'], ['bear', 'chair', 'lion', 'book'], ['snow', 'bow', 'ice', 'hat']];
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const count = (a, b) => () => { const n = R(a, b), t = pick(THINGS); return { q: 'How many ' + t[1] + '?', pic: t[0].repeat(n), a: n, o: near(n, 1, 12) }; };
  const add = (m, n) => () => { const x = R(1, m), y = R(1, n), t = pick(THINGS)[0]; return { q: x + ' + ' + y + ' = ?', say: 'What is ' + x + ' plus ' + y + '?', pic: '<span style="white-space:nowrap;font-size:.72em">' + t.repeat(x) + ' + ' + t.repeat(y) + '</span>', a: x + y, o: near(x + y, 1, 12) }; };
  const big = n => mix([n].concat(mix([n - 10, n - 1, n + 1, n + 10].filter(v => v >= 0)).slice(0, 2)));
  const GRADES = [
    ['Kinder', 'Kindergarten', [count(2, 6),
      () => { const w = pick(WORDS), a = w[1][0]; return { q: 'What letter does ' + w[1] + ' start with?', pic: w[0], a, o: mix([a].concat(mix('ABCDFGHLMPRST'.split('').filter(l => l !== a)).slice(0, 2))) }; },
      () => { const c = pick(COLORS); return { q: 'What color is this?', pic: '<span class="sw" style="background:' + c[1] + '"></span>', a: c[0], o: mix([c[0]].concat(mix(COLORS.map(x => x[0]).filter(x => x !== c[0])).slice(0, 2))) }; }]],
    ['1st', '1st Grade', [add(5, 4), count(5, 10),
      () => { const x = R(3, 10), y = R(1, x - 1); return { q: x + ' − ' + y + ' = ?', say: 'What is ' + x + ' take away ' + y + '?', pic: '🎈', a: x - y, o: near(x - y, 0, 10) }; },
      () => { const h = R(1, 12); return { q: 'What time is it?', pic: CLOCK(h), a: h + ':00', o: mix([h, h % 12 + 1, (h + 5) % 12 + 1]).map(v => v + ':00') }; }]],
    ['2nd', '2nd Grade', [
      () => { const x = R(11, 59), y = R(11, 40); return { q: x + ' + ' + y + ' = ?', say: 'What is ' + x + ' plus ' + y + '?', pic: '🧮', a: x + y, o: big(x + y) }; },
      () => { const r = pick(RHYME); return { q: 'What rhymes with ' + r[0] + '?', pic: '📖', a: r[1], o: mix(r.slice(1)) }; },
      () => { const x = R(11, 20), y = R(3, 9); return { q: x + ' − ' + y + ' = ?', say: 'What is ' + x + ' minus ' + y + '?', pic: '🎈', a: x - y, o: near(x - y, 0, 20) }; },
      () => { const h = R(1, 12), f = x => x + ':30'; return { q: 'What time is it?', pic: CLOCK(h + .5), a: f(h), o: mix([f(h), f(h % 12 + 1), h + ':00']) }; },
      () => { const s = pick([2, 5, 10]), n = R(1, 7) * s; return { q: [n, n + s, n + 2 * s].join(', ') + ', …?', say: 'What comes next? ' + [n, n + s, n + 2 * s].join(', '), pic: '🐸', a: n + 3 * s, o: mix([n + 3 * s, n + 3 * s + 1, n + 4 * s]) }; },
      () => { const d = R(1, 4), n = R(0, 4), v = d * 10 + n; return { q: 'How many cents?', pic: '<span class="coins">' + '<i>10</i>'.repeat(d) + '<i class="p">1</i>'.repeat(n) + '</span>', a: v + '¢', o: big(v).map(x => x + '¢') }; }]]
  ];
  const gradeKey = () => 'schoolGrade:' + (me() ? me().id : 'guest');
  const grade = () => { let g = null; try { g = localStorage.getItem(gradeKey()); } catch (e) {} return GRADES[g] ? +g : 2; };      // Molly is in 2nd grade
  function gradesDraw() { $('#grades').innerHTML = GRADES.map((g, i) => '<button data-g="' + i + '" class="' + (i === grade() ? 'on' : '') + '">' + g[0] + '</button>').join(''); $('#classTitle').textContent = GRADES[grade()][1]; }
  function starsDraw() { $('#classStars').textContent = '⭐'.repeat(CL.stars) + '☆'.repeat(5 - CL.stars); }
  function ask() {
    let q; do { const L = GRADES[grade()][2]; q = L[CL.turn++ % L.length](); } while (q.q + q.pic === CL.last); CL.last = q.q + q.pic; CL.q = q; CL.wait = false;
    $('#board').innerHTML = '<div class="q">' + q.q + '</div><div class="pic">' + q.pic + '</div><div class="ans">' + q.o.map(o => '<button data-a="' + o + '">' + o + '</button>').join('') + '</div>';
    sayAloud(q.say || q.q);
  }
  const later = (f, ms) => { const mine = CL.visit; setTimeout(() => { if (mine === CL.visit && $('#classroom').classList.contains('on')) f(); }, ms); };
  $('#board').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || CL.wait) return;
    if (b.dataset.more) { CL.stars = 0; starsDraw(); snd.pop(); ask(); return; }
    if (b.dataset.play) { toYard(); return; }
    if (b.dataset.a !== String(CL.q.a)) { b.classList.add('no'); b.disabled = true; snd.boop(); sayAloud('Try again!'); return; }
    CL.wait = true; CL.stars++; starsDraw(); b.classList.add('yes'); snd.sparkle(); sayAloud(pick(['Great job!', 'You got it!', 'Yay!', 'So smart!']));
    const r = $('#classScene').getBoundingClientRect(), k = b.getBoundingClientRect(); burst($('#classScene'), k.left - r.left + k.width / 2, k.top - r.top, 14, ['⭐', '✨', '💖']);
    document.querySelectorAll('#classKids .deskrow').forEach(d => { d.classList.remove('yay'); void d.offsetWidth; d.classList.add('yay'); });
    later(CL.stars < 5 ? ask : recess, 1700);
  });
  function recess() {
    CL.wait = false; for (let i = 0; i < 5; i++) tone(1568, i * .22, .3, 'triangle', .08);
    $('#board').innerHTML = '<div class="pic">🏆</div><div class="q">5 stars! Time for recess!</div><div class="ans"><button data-play="1">🛝 Play</button><button data-more="1">More! ✏️</button></div>';
    sayAloud('Five stars! Time for recess!');
    const sc = $('#classScene'); burst(sc, sc.clientWidth / 2, sc.clientHeight * .4, 30, ['⭐', '🎉', '💖', '✨']);
  }
  function classDraw() {
    CL.visit = (CL.visit || 0) + 1; CL.stars = 0; starsDraw(); gradesDraw();
    const mine = S.me || 'molly', teacher = mine === 'panda' ? 'duck' : 'panda', pals = ['kitty', 'puppy', 'lamb'].filter(k => k !== mine).slice(0, 2), sc = $('#classScene');
    const w = clamp(70, 150, Math.min(sc.clientWidth * .23, sc.clientHeight * .2)), kid = (id, x, y, s) => '<div class="deskrow" style="left:' + x + '%;top:' + y + '%;width:' + w * s + 'px;z-index:' + y + '">' + charArt(id) + '<div class="desk">' + DESK + '</div></div>';
    $('#classKids').innerHTML = '<div class="deskrow" style="left:12%;top:77%;width:' + w * .95 + 'px;z-index:30">' + charArt(teacher) + '</div>' + kid(pals[0], 34, 98, .9) + kid(mine, 60, 99, 1) + kid(pals[1], 86, 98, .9);
    ask();
  }
  $('#grades').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; try { localStorage.setItem(gradeKey(), b.dataset.g); } catch (e) {} snd.pop(); CL.turn = 0; classDraw(); });
  const hush = () => { CL.visit = (CL.visit || 0) + 1; try { speechSynthesis.cancel(); } catch (e) {} snd.click(); };
  function toYard() { hush(); SCH.x = 50; SCH.y = 74; go('school'); }
  $('#hallBack').onclick = toYard;
  document.querySelectorAll('[data-hall]').forEach(b => { b.onclick = () => { hush(); go('hall'); }; });

  /* ---------- the hall: pick a class ---------- */
  const CLASSES = [['classroom', '2nd Grade', '✏️', '#5fbf5f', 'panda'], ['art', 'Art Class', '🎨', '#ff7a59', 'rosie'], ['magic', 'Magic Class', '🪄', '#8a55d8', 'sparklestar'], ['flying', 'Flying Class', '🪽', '#3f9fe0', 'alicorn'], ['music', 'Music Class', '🎵', '#e0489a', 'pippi'], ['math', 'Math Class', '🧮', '#f0a020', 'duck']];
  function hallDraw() { $('#doors').innerHTML = CLASSES.map(c => '<button data-class="' + c[0] + '" style="--c:' + c[3] + '"><span>' + c[2] + '</span><span class="t">' + charArt(c[4]) + '</span><span>' + (c[0] === 'classroom' ? GRADES[grade()][1] : c[1]) + '</span></button>').join(''); }
  $('#doors').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { snd.sparkle(); go(b.dataset.class); } });
  const person = (id, x, y, w, tag) => '<div class="who2" style="left:' + x + '%;top:' + y + '%;width:' + w + 'px">' + (tag ? '<div class="tag">' + tag + '</div>' : '') + charArt(id) + '</div>';
  const myTag = () => me() ? me().name.replace(/[<>&]/g, '') : '';
  const unit = id => { const e = $('#' + id + 'Scene'); return clamp(66, 170, Math.min(e.clientWidth * .2, e.clientHeight * .24)); };

  /* ---------- Art Class: tap the paper, draw with every color, take the picture home ---------- */
  const artKey = () => 'mollyDrawings:' + (me() ? me().id : 'guest');
  const drawings = () => { try { return JSON.parse(localStorage.getItem(artKey()) || '[]'); } catch (e) { return []; } };
  function keep(list) { for (; ;) { try { localStorage.setItem(artKey(), JSON.stringify(list)); return true; } catch (e) { if (list.length < 2) return false; list = list.slice(0, -1); } } }   // newest first; if the iPad is full, let the oldest go
  const EASEL = svg('0 0 200 240', '<path d="M100 6 L40 236 M100 6 L160 236 M100 20 V200" stroke="#b07a45" stroke-width="9" stroke-linecap="round"/><rect x="22" y="10" width="156" height="150" rx="5" fill="#d9a066"/><rect x="16" y="158" width="168" height="13" rx="4" fill="#9a6440"/><g>' + ['#ff5a6e', '#ff9d3b', '#ffe14d', '#5fd068', '#4fb3ff', '#b77dff'].map((c, i) => '<rect x="' + (30 + i * 24) + '" y="150" width="17" height="10" rx="3" fill="' + c + '"/>').join('') + '</g>');
  function artDraw() {
    const w = unit('art'), mine = S.me || 'molly', d = drawings()[0];
    $('#artKids').innerHTML = person(mine === 'rosie' ? 'panda' : 'rosie', 12, 80, w) + person(mine, 30, 97, w * 1.05, myTag()) + (mine === 'zayzay' ? '' : person('zayzay', 74, 97, w)) + person(mine === 'kitty' ? 'puppy' : 'kitty', 90, 84, w * .85);
    $('#easel').innerHTML = EASEL + '<span class="pp">' + (d ? '<img src="' + d + '" alt="My drawing">' : '📄<br>Tap to draw!') + '</span><span class="xlabel" style="top:72%">📄 Paper</span>';
  }
  const pop = document.createElement('div'); pop.id = 'drawPop';
  const INK = ['#e8344e', '#ff7a1a', '#ffc21a', '#ffee4d', '#a6e04a', '#2fae54', '#17b7a6', '#8fe0ff', '#3f8cff', '#2546b8', '#b77dff', '#7b2cbf', '#ff8fc8', '#ff3fa0', '#ffd9b8', '#c98a55', '#7a4c22', '#ffffff', '#a9a4b8', '#1f1a24'];
  pop.innerHTML = '<div class="top"><button data-d="x">⬅️</button><button data-d="undo">↩️ Undo</button><button data-d="erase">🧽 Eraser</button><button data-d="s0">•</button><button data-d="s1" class="on">●</button><button data-d="s2">⬤</button><button data-d="new">📄 New</button><button data-d="home" class="home">🏠 Take it home!</button></div><div id="paperBox"><canvas id="paper" width="1200" height="900"></canvas></div>' +
    '<div class="tools">' + INK.map((c, i) => '<button data-ink="' + c + '" aria-label="color" style="background:' + c + '"' + (i === 13 ? ' class="on"' : '') + '></button>').join('') + '<button data-ink="rainbow" aria-label="rainbow" style="background:conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)"></button><label title="Any color" style="background:linear-gradient(135deg,#ff8fc8,#ffe27a,#8fd3ff);display:grid;place-items:center;font-size:20px">🎨<input type="color" id="anyInk" value="#ff66cc"></label></div>';
  document.body.appendChild(pop);
  const paper = $('#paper'), px = paper.getContext('2d'), SIZES = [8, 20, 52];
  let ink = INK[13], fat = 1, erase = false, hue = 0, undo = [], blank = true; const pens = {};
  const wipe = () => { px.fillStyle = '#fff'; px.fillRect(0, 0, paper.width, paper.height); }; wipe();
  function fitPaper() { const b = $('#paperBox'), k = Math.min(b.clientWidth / 4, b.clientHeight / 3); paper.style.width = 4 * k + 'px'; paper.style.height = 3 * k + 'px'; }
  const at = ev => { const r = paper.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * paper.width, (ev.clientY - r.top) / r.height * paper.height]; };
  function line(a, b) { if (ink === 'rainbow' && !erase) hue = (hue + 4 + Math.hypot(b[0] - a[0], b[1] - a[1]) * .35) % 360; px.strokeStyle = erase ? '#fff' : ink === 'rainbow' ? 'hsl(' + hue + ' 95% 58%)' : ink; px.lineWidth = SIZES[fat] * (erase ? 1.8 : 1); px.lineCap = px.lineJoin = 'round'; px.beginPath(); px.moveTo(a[0], a[1]); px.lineTo(b[0] + .01, b[1]); px.stroke(); }
  const remember = () => { undo.push(px.getImageData(0, 0, paper.width, paper.height)); if (undo.length > 8) undo.shift(); };
  paper.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!Object.keys(pens).length) remember(); try { paper.setPointerCapture(ev.pointerId); } catch (e) {} const p = at(ev); pens[ev.pointerId] = p; line(p, p); blank = false; });
  paper.addEventListener('pointermove', ev => { const a = pens[ev.pointerId]; if (!a) return; let q = a; const L = ev.getCoalescedEvents ? ev.getCoalescedEvents() : []; (L.length ? L : [ev]).forEach(e => { const b = at(e); line(q, b); q = b; }); pens[ev.pointerId] = q; });
  ['pointerup', 'pointercancel'].forEach(t => paper.addEventListener(t, ev => { delete pens[ev.pointerId]; }));
  const setInk = (c, n) => { ink = c; erase = false; pop.querySelectorAll('.tools .on, [data-d="erase"]').forEach(b => b.classList.remove('on')); n.classList.add('on'); };
  $('#anyInk').addEventListener('input', ev => setInk(ev.target.value, ev.target.parentNode));
  $('#anyInk').addEventListener('click', ev => setInk(ev.target.value, ev.target.parentNode));
  pop.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.ink) { setInk(b.dataset.ink, b); snd.pop(); return; }
    const d = b.dataset.d;
    if (d[0] === 's') { fat = +d[1]; pop.querySelectorAll('[data-d^="s"]').forEach(x => x.classList.toggle('on', x === b)); snd.pop(); }
    if (d === 'x') { pop.classList.remove('on'); snd.click(); }
    if (d === 'erase') { erase = !erase; b.classList.toggle('on', erase); snd.pop(); }
    if (d === 'undo' && undo.length) { px.putImageData(undo.pop(), 0, 0); snd.boop(); }
    if (d === 'new') { remember(); wipe(); blank = true; snd.pop(); }        // Undo brings it back
    if (d === 'home') takeHome();
  });
  $('#easel').onclick = () => { pop.classList.add('on'); fitPaper(); snd.pop(); };
  function takeHome() {
    if (blank) { snd.boop(); sayAloud('Draw something first!'); return; }
    const c = document.createElement('canvas'); c.width = 640; c.height = 480; c.getContext('2d').drawImage(paper, 0, 0, 640, 480);
    if (!keep([c.toDataURL('image/jpeg', .85)].concat(drawings()).slice(0, 9))) { shopToast('No room to save it 😢'); return; }
    wipe(); blank = true; undo = []; pop.classList.remove('on'); snd.sparkle(); sayAloud('Beautiful! Let\'s hang it up at home!');
    if (window.VISIT) endVisit(true);
    S.room = 'kids'; S.view = S.view || {}; S.view.kids = 0; save(); go('castle'); shopToast('🖼️ Your picture is home!');
    burst(castleS.el, castleS.el.clientWidth / 2, castleS.el.clientHeight * .25, 24);
  }
  // at home: the three newest pictures hang in the Kids' Room (tap one to see it big, all of them with the arrows)
  const frames = [50, 70, 12].map((x, i) => { const b = document.createElement('button'); b.className = 'homeArt'; b.style.left = x + '%'; b.hidden = true; b.addEventListener('pointerdown', ev => ev.stopPropagation()); b.onclick = ev => { ev.stopPropagation(); showArt(i); }; castleS.el.appendChild(b); return b; });
  window.homeArtDraw = () => {
    const L = S.room === 'kids' && viewOf('kids') === 0 ? drawings() : [];
    frames.forEach((b, i) => { if (b.parentNode !== castleS.el) castleS.el.appendChild(b); b.style.display = L[i] ? '' : 'none'; b.hidden = false; b.innerHTML = L[i] ? '<img src="' + L[i] + '" alt="My drawing">' : ''; });
  };
  function showArt(i) {
    snd.sparkle(); const d = document.createElement('div'); d.className = 'tevyBig'; document.body.appendChild(d);
    const show = () => { const L = drawings(); i = (i + L.length) % L.length; d.innerHTML = '<div class="fr"><img src="' + L[i] + '" alt="My drawing"><div class="homeArtBar"><button data-n="-1">◀</button><b style="margin:0">' + (i + 1) + ' of ' + L.length + '</b><button data-n="1">▶</button></div></div>'; };
    d.onclick = ev => { const b = ev.target.closest('[data-n]'); if (b) { i += +b.dataset.n; show(); snd.pop(); } else d.remove(); }; show();
  }

  /* ---------- Magic Class: tap a thing on the table and poof, it changes ---------- */
  const SPELLS = [['🎃', '🚗', '👑', '🎂'], ['🐸', '🤴', '🦋', '🐉'], ['🎩', '🐰', '🕊️', '💐']], WORDS2 = ['Abracadabra!', 'Bibbity bop!', 'Hocus pocus!', 'Sparkle, sparkle!', 'Zippity zoo!'];
  function magicDraw() {
    const w = unit('magic'), mine = S.me || 'molly';
    $('#magicSay').textContent = 'Tap something to do magic!';
    $('#magicKids').innerHTML = person(mine === 'sparklestar' ? 'lavender' : 'sparklestar', 18, 80, w * 1.15, 'Teacher') + person(mine, 50, 80, w * 1.1, myTag()) + person(mine === 'buttons' ? 'izzy' : 'buttons', 82, 80, w * .95);
    $('#magicThings').innerHTML = SPELLS.map((s, i) => '<button class="mthing" data-i="' + i + '" data-n="0" style="left:' + (20 + i * 30) + '%;top:93%">' + s[0] + '</button>').join('');
  }
  $('#magicThings').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.classList.contains('zap')) return;
    const word = pick(WORDS2), s = SPELLS[b.dataset.i], n = (+b.dataset.n + 1) % s.length, sc = $('#magicScene'), r = sc.getBoundingClientRect(), k = b.getBoundingClientRect();
    b.classList.add('zap'); b.dataset.n = n; $('#magicSay').textContent = '🪄 ' + word; sayAloud(word); [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .07, .2, 'sine', .09));
    burst(sc, k.left - r.left + k.width / 2, k.top - r.top + k.height / 2, 18, ['✨', '⭐', '💜', '💫']);
    setTimeout(() => { b.textContent = s[n]; }, 380); setTimeout(() => b.classList.remove('zap'), 820);
  });

  /* ---------- Flying Class: she grows wings and follows your finger; catch the stars ---------- */
  // Izzy doesn't need wings: she flies the Super Mega Jet
  const JET = () => '<svg viewBox="0 0 300 200"><g class="jetfire"><path d="M52 122 L-14 104 L10 120 L-34 132 L10 142 L-10 160 L52 146Z" fill="#ff7a1a"/><path d="M54 124 L12 120 L26 132 L4 134 L26 140 L14 150 L54 144Z" fill="#ffe14d"/></g>' +
    '<path d="M62 116 L30 58 L62 58 L104 108Z" fill="#b77dff" stroke="#2b1d42" stroke-width="4" stroke-linejoin="round"/><path d="M44 64 L58 64 L84 100" fill="none" stroke="#ffd34d" stroke-width="5"/>' +      // tail fin
    charArt('izzy').replace('<svg', '<svg x="152" y="-6" width="112" height="139"') +
    '<path d="M50 122 Q56 104 100 106 L238 106 Q276 112 296 138 Q266 162 200 162 L88 162 Q52 160 50 122Z" fill="#ff6fb1" stroke="#2b1d42" stroke-width="4" stroke-linejoin="round"/><path d="M52 132 H288 Q292 136 295 138 Q286 143 280 146 H56Z" fill="#fff"/><path d="M53 136 H292 V142 H55Z" fill="#e0358a"/>' +
    '<path d="M238 106 L247 90 Q250 87 254 89 Q270 100 279 121Z" fill="#c9efff" stroke="#2b1d42" stroke-width="3.5" stroke-linejoin="round"/><text x="120" y="127" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="system-ui, sans-serif">SUPER MEGA</text>' +
    '<path d="M108 150 L176 150 L128 194 L78 194Z" fill="#ff9ec7" stroke="#2b1d42" stroke-width="4" stroke-linejoin="round"/><path d="M122 160 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="#ffe14d"/>' +      // wing with a star
    '<rect x="42" y="116" width="20" height="36" rx="7" fill="#5a5f70" stroke="#2b1d42" stroke-width="4"/></svg>';
  // birds and winged unicorns already have wings of their own, so nobody straps a second pair on them (they flap along instead)
  const OWN_WINGS = ['pippi', 'duck', 'alicorn', 'lavender', 'star', 'sparkle', 'shootingstar', 'sparklestar', 'tinyfrost', 'pumpkin', 'gobbles', 'heartie', 'cakey'];
  const wingsFor = id => OWN_WINGS.includes(id) ? '<i class="birdy"></i>' : '<div class="wing a"></div><div class="wing b"></div>';
  const FLY = { x: 50, y: 60, tx: 50, ty: 60, got: 0, run: 0 };
  function flyDraw() {
    const mine = ++FLY.run, sc = $('#flyingScene'), sky = $('#flySky'), w = unit('flying') * .9;
    Object.assign(FLY, { x: 50, y: 60, tx: 50, ty: 60, got: 0 });
    $('#flySay').textContent = 'Slide your finger to fly! Catch the stars!'; $('#flyCount').textContent = '⭐ 0/10'; sayAloud('Slide your finger to fly!');
    const teacher = S.me === 'alicorn' ? 'shootingstar' : 'alicorn', mk = (cls, t) => { const e = document.createElement('div'); e.className = 'sky1 ' + cls; e.textContent = t; sky.appendChild(e); return { e, x: Math.random() * 100, y: 14 + Math.random() * 74 }; };
    sky.innerHTML = '';
    const clouds = Array.from({ length: 5 }, () => mk('cl', '☁️')), stars = Array.from({ length: 4 }, () => mk('', '⭐')), lead = document.createElement('div'), pal = document.createElement('div'), my = document.createElement('div');
    lead.className = my.className = 'flyer'; lead.style.width = w * .9 + 'px'; my.style.width = w + 'px'; lead.style.zIndex = 30; lead.innerHTML = charArt(teacher); my.innerHTML = S.me === 'izzy' ? JET() : wingsFor(S.me || 'molly') + charArt(S.me || 'molly'); if (S.me === 'izzy') my.style.width = w * 2.3 + 'px'; sky.append(lead, pal, my);
    // Pippi is in this class too (or Molly, if you're being Pippi): she flaps along right behind you
    const pk = S.me === 'pippi' ? 'molly' : 'pippi'; pal.className = 'flyer'; pal.style.width = w * (pk === 'pippi' ? .6 : .95) + 'px'; pal.style.zIndex = 35; pal.innerHTML = wingsFor(pk) + charArt(pk); let ax = 30, ay = 74;
    // and Izzy, in her Super Mega Jet, on your other side
    const girl = S.me === 'izzy' ? null : document.createElement('div'); let gx = 70, gy = 74; if (girl) { girl.className = 'flyer'; girl.style.width = w * 2.1 + 'px'; girl.style.zIndex = 34; girl.innerHTML = JET(); sky.appendChild(girl); }
    let last = performance.now();
    (function f() {
      if (mine !== FLY.run || !$('#flying').classList.contains('on')) return;
      const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const W = sc.clientWidth, H = sc.clientHeight, e = 1 - Math.pow(.012, dt);
      const dx = (FLY.tx - FLY.x) * e; FLY.x += dx; FLY.y += (FLY.ty - FLY.y) * e;
      my.style.left = FLY.x + '%'; my.style.top = FLY.y + Math.sin(now / 350) * .8 + '%'; my.style.transform = 'translate(-50%,-50%) rotate(' + clamp(-28, 28, dx * 14) + 'deg)';
      ax += (FLY.x + (FLY.x > 28 ? -16 : 16) - ax) * (1 - Math.pow(.15, dt)); ay += (Math.min(90, FLY.y + 13) - ay) * (1 - Math.pow(.15, dt)); pal.style.left = ax + '%'; pal.style.top = ay + Math.sin(now / 240) * 1.2 + '%';
      if (girl) { gx += (FLY.x + (FLY.x > 28 ? (FLY.x < 70 ? 24 : -36) : 36) - gx) * (1 - Math.pow(.25, dt)); gy += (Math.min(88, FLY.y + 9) - gy) * (1 - Math.pow(.25, dt)); girl.style.left = gx + '%'; girl.style.top = gy + Math.sin(now / 300 + 2) * 1.1 + '%'; }
      lead.style.left = 50 + Math.sin(now / 1900) * 36 + '%'; lead.style.top = 28 + Math.sin(now / 1100) * 9 + '%';
      clouds.forEach((c, i) => { c.x -= dt * (5 + i * 2); if (c.x < -15) { c.x = 115; c.y = 12 + Math.random() * 76; } c.e.style.left = c.x + '%'; c.e.style.top = c.y + '%'; });
      stars.forEach((s, i) => { s.x -= dt * (9 + i * 2.5); if (s.x < -6) { s.x = 106; s.y = 16 + Math.random() * 70; } s.e.style.left = s.x + '%'; s.e.style.top = s.y + '%';
        if (Math.hypot((s.x - FLY.x) * W / 100, (s.y - FLY.y) * H / 100) < w * .55) { FLY.got++; burst(sc, s.x * W / 100, s.y * H / 100, 7, ['✨', '⭐', '💛']); tone(600 + (FLY.got % 10) * 90, 0, .2, 'sine', .14, 900 + (FLY.got % 10) * 90); s.x = 106 + Math.random() * 20; s.y = 16 + Math.random() * 70;
          $('#flyCount').textContent = '⭐ ' + Math.min(10, FLY.got) + '/10';
          if (FLY.got === 10) { snd.sparkle(); $('#flySay').textContent = '🏅 You earned your wings!'; sayAloud('You earned your wings!'); burst(sc, W / 2, H / 2, 34, ['🪽', '⭐', '✨', '💖', '🌈']); } } });
      requestAnimationFrame(f);
    })();
  }
  ['pointerdown', 'pointermove'].forEach(t => $('#flyingScene').addEventListener(t, ev => { const r = $('#flyingScene').getBoundingClientRect(); FLY.tx = clamp(6, 94, (ev.clientX - r.left) / r.width * 100); FLY.ty = clamp(12, 92, (ev.clientY - r.top) / r.height * 100); }));

  /* ---------- Music Class: rainbow keys, four sounds, drums, and songs where the next key lights up ---------- */
  const KEYS = [['C', 262, '#ff4f5e'], ['D', 294, '#ff9330'], ['E', 330, '#f2c100'], ['F', 349, '#42c25a'], ['G', 392, '#25b5c9'], ['A', 440, '#3f7bff'], ['B', 494, '#9a4fe0'], ['C', 523, '#ff5fae']];
  // each song: which key, and how long (1 = one beat)
  const SONGS = [
    ['⭐', 'Twinkle', '0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2'],
    ['🐑', 'Mary\'s Lamb', '2 1 0 1 2 2 2:2 1 1 1:2 2 4 4:2 2 1 0 1 2 2 2 2 1 1 2 1 0:2'],
    ['🚣', 'Row Your Boat', '0:1.5 0:1.5 0 1:.5 2:1.5 2 1:.5 2 3:.5 4:3 7:.5 7:.5 7:.5 4:.5 4:.5 4:.5 2:.5 2:.5 2:.5 0:.5 0:.5 0:.5 4 3:.5 2 1:.5 0:2'],
    ['🔔', 'Jingle Bells', '2 2 2:2 2 2 2:2 2 4 0:1.5 1:.5 2:3 3 3 3:1.5 3:.5 3 2 2 2 4 4 3 1 0:3']
  ].map(s => [s[0], s[1], s[2].split(' ').map(n => { const a = n.split(':'); return [+a[0], +(a[1] || 1)]; })]);
  const SOUNDS = [['🎹', f => { tone(f, 0, .7, 'triangle', .2); tone(f * 2, 0, .35, 'sine', .05); }], ['✨', f => { tone(f * 2, 0, 1.3, 'sine', .14); tone(f * 5.4, 0, .3, 'sine', .03); }],
    ['🎺', f => { tone(f, 0, .5, 'sawtooth', .07); tone(f * 1.004, 0, .5, 'square', .03); }], ['🐱', f => { tone(f * 1.5, 0, .2, 'triangle', .13, f * 2); tone(f * 2, .17, .3, 'triangle', .12, f * 1.4); }]];
  function hiss(d, vol, hz) {
    const c = ac(); if (!c) return; const b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hz; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start();
  }
  const DRUMS = [['🥁', () => { tone(150, 0, .28, 'sine', .4, 48); hiss(.05, .1, 800); }], ['👏', () => hiss(.14, .35, 1100)], ['🪇', () => { hiss(.07, .22, 5500); setTimeout(() => hiss(.07, .16, 5500), 90); }]];
  const MU = { sound: 0, song: -1, at: 0, run: 0, demo: false };
  const muSay = t => { $('#musicSay').textContent = t; };
  const replay = (n, cls) => { if (!n) return; n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };
  const muLater = (f, ms) => { const r = MU.run; setTimeout(() => { if (r === MU.run && $('#music').classList.contains('on')) f(); }, ms); };
  function muTools() {
    $('#songs').innerHTML = SONGS.map((s, i) => '<button data-s="' + i + '" class="' + (MU.song === i ? 'on' : '') + '">' + s[0] + ' ' + s[1] + '</button>').join('');
    $('#mutools').innerHTML = SOUNDS.map((s, i) => '<button data-v="' + i + '" class="' + (MU.sound === i ? 'on' : '') + '">' + s[0] + '</button>').join('') + '<i></i>' + DRUMS.map((d, i) => '<button data-d="' + i + '">' + d[0] + '</button>').join('') + (MU.song >= 0 ? '<i></i><button data-l="1" title="Hear the song">👂</button>' : '');
  }
  function muNext() {
    const s = SONGS[MU.song]; $('#songCount').textContent = s ? '🎵 ' + MU.at + '/' + s[2].length : '🎵';
    [...$('#keys').children].forEach((k, i) => k.classList.toggle('next', !!s && !MU.demo && !!s[2][MU.at] && s[2][MU.at][0] === i));
  }
  function playKey(i) {
    const k = $('#keys').children[i]; if (!k) return;
    SOUNDS[MU.sound][1](KEYS[i][1]); k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 150);
    const sc = $('#musicScene'), r = sc.getBoundingClientRect(), b = k.getBoundingClientRect(); burst(sc, b.left - r.left + b.width / 2, b.top - r.top, 2, ['🎵', '🎶']);
    const L = $('#musicKids').children; replay(L[i % L.length], 'bop');
  }
  function tapKey(i) {
    if (MU.demo) { MU.run++; MU.demo = false; muSay('Your turn! Tap the key that glows.'); }
    playKey(i);
    const s = SONGS[MU.song]; if (!s || !s[2][MU.at] || s[2][MU.at][0] !== i) { muNext(); return; }   // any key still plays; the glowing one waits
    MU.at++; muNext();
    if (MU.at === s[2].length) {
      muSay('🎉 You played ' + s[1] + '! 🎉');
      const sc = $('#musicScene'); muLater(() => { snd.sparkle(); burst(sc, sc.clientWidth / 2, sc.clientHeight * .4, 30, ['⭐', '🎉', '💖', '🎶']); [...$('#musicKids').children].forEach(k => replay(k, 'bop')); sayAloud('Yay! You played the whole song!'); }, 500);
      muLater(() => { MU.at = 0; muSay('Play it again, or pick a new song!'); muNext(); }, 3600);
    }
  }
  function pickSong(i) { MU.run++; MU.demo = false; MU.song = MU.song === i ? -1 : i; MU.at = 0; muTools(); muNext(); const t = MU.song < 0 ? 'Play anything you want!' : 'Tap the key that glows!'; muSay(t); sayAloud(t); }
  function hearSong() {
    MU.run++; if (MU.demo) { MU.demo = false; muSay('Tap the key that glows!'); muNext(); return; }
    try { speechSynthesis.cancel(); } catch (e) {} MU.demo = true; MU.at = 0; muNext(); muSay('👂 Listen...'); let t = 300;
    SONGS[MU.song][2].forEach(n => { muLater(() => playKey(n[0]), t); t += n[1] * 420; });
    muLater(() => { MU.demo = false; muSay('Your turn! Tap the key that glows.'); sayAloud('Your turn!'); muNext(); }, t + 300);
  }
  // who stands on the stage: as big as fits, feet on the floor
  const stand = (el, list) => { const w = clamp(40, 170, Math.min(el.clientWidth * .2, el.clientHeight * .66)); el.innerHTML = list.map(p => person(p[0], p[1], 98, w * (p[3] || 1), p[2])).join(''); };
  function musicDraw() {
    MU.run++; MU.demo = false; MU.song = -1; MU.at = 0;
    $('#keys').innerHTML = KEYS.map((k, i) => '<div data-k="' + i + '" style="--c:' + k[2] + ';height:' + (100 - i * 5) + '%">' + k[0] + '</div>').join('');
    muTools(); muNext(); muKids();
    muSay('Play anything, or pick a song!'); sayAloud('Welcome to music class! Play anything, or pick a song!');
  }
  function muKids() {
    const mine = S.me || 'molly'; stand($('#musicKids'), [[mine === 'pippi' ? 'duck' : 'pippi', 15, 'Teacher', .85], [mine, 40, myTag(), 1], [mine === 'kitty' ? 'molly' : 'kitty', 64, '', .9], [mine === 'zayzay' ? 'molly' : 'zayzay', 87, '', .9]]);
  }
  $('#songs').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) pickSong(+b.dataset.s); });
  $('#mutools').addEventListener('pointerdown', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.d) { DRUMS[b.dataset.d][1](); replay(b, 'hit'); replay($('#musicKids').children[2], 'bop'); }
    else if (b.dataset.l) hearSong();
    else { MU.sound = +b.dataset.v; muTools(); SOUNDS[MU.sound][1](KEYS[4][1]); }
  });
  const fingers = {};   // every finger plays its own key, and sliding plays them all
  const keyAt = ev => { const n = document.elementFromPoint(ev.clientX, ev.clientY), k = n && n.closest('#keys [data-k]'); return k ? +k.dataset.k : -1; };
  $('#keys').addEventListener('pointerdown', ev => { ev.preventDefault(); const i = keyAt(ev); fingers[ev.pointerId] = i; if (i >= 0) tapKey(i); });
  $('#keys').addEventListener('pointermove', ev => { if (!(ev.pointerId in fingers)) return; const i = keyAt(ev); if (i !== fingers[ev.pointerId]) { fingers[ev.pointerId] = i; if (i >= 0) tapKey(i); } });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, ev => { delete fingers[ev.pointerId]; }));

  /* ---------- Math Class: the treat shop. A friend asks, you put that many on the tray. Ten treats pack themselves into a box (2nd grade) ---------- */
  const TREATS = [['🧁', 'cupcakes'], ['🍪', 'cookies'], ['🍓', 'strawberries'], ['🍩', 'donuts']];
  const BUYERS = { puppy: 'Puppy', lamb: 'Lamb', panda: 'Panda', kitty: 'Kitty', buttons: 'Buttons', puffy: 'Puffy', izzy: 'Izzy', zayzay: 'Zay Zay', lavender: 'Lavender', molly: 'Molly' };
  // [what it says, the answer, what it says out loud if that's different]
  const ORDERS = [
    [t => { const n = R(1, 10); return [n + ' ' + t, n]; }, t => { const n = R(1, 5); return ['one more than ' + n, n + 1]; }],
    [t => { const a = R(1, 6), b = R(1, 6); return [a + ' + ' + b + ' ' + t, a + b, a + ' plus ' + b + ' ' + t]; }, t => { const a = R(4, 12), b = R(1, a - 1); return [a + ' − ' + b + ' ' + t, a - b, a + ' take away ' + b + ' ' + t]; }],
    [t => { const a = R(11, 45), b = R(6, 35); return [a + ' + ' + b + ' ' + t, a + b, a + ' plus ' + b + ' ' + t]; }, t => { const g = R(2, 5), n = R(2, 5); return [g + ' bags with ' + n + ' ' + t + ' in each', g * n]; },
      t => { const a = R(25, 70), b = R(6, 24); return [a + ' − ' + b + ' ' + t, a - b, a + ' minus ' + b + ' ' + t]; }, t => { const a = R(2, 6), b = R(1, 9); return [a + ' tens and ' + b + ' ones', a * 10 + b]; }]
  ];
  const MA = { n: 0, q: null, t: null, stars: 0, miss: 0, wait: false, visit: 0, turn: 0, who: '' };
  const maLater = (f, ms) => { const v = MA.visit; setTimeout(() => { if (v === MA.visit && $('#math').classList.contains('on')) f(); }, ms); };
  const maStars = () => { $('#mathStars').textContent = '⭐'.repeat(MA.stars) + '☆'.repeat(5 - MA.stars); };
  function trayDraw(added) {
    const tens = grade() === 2 ? Math.floor(MA.n / 10) : 0, ones = MA.n - tens * 10, t = MA.t[0];
    $('#tray').innerHTML = ('<div class="ten">' + ('<i style="font-style:normal">' + t + '</i>').repeat(10) + '</div>').repeat(tens) + Array.from({ length: ones }, (_, i) => '<span class="' + (added && i === ones - 1 ? 'new' : '') + '">' + t + '</span>').join('') + '<b>' + MA.n + '</b>';
  }
  function maBtns(done) {
    const big2 = grade() === 2, t = MA.t[0];
    $('#mabtns').innerHTML = done ? '<button data-play="1">🛝 Play</button><button class="ok" data-more="1">More! 🧮</button>' :
      (big2 ? '<button data-n="-10">−10</button>' : '') + '<button data-n="-1">−1</button><button data-n="1">+1 ' + t + '</button>' + (big2 ? '<button data-n="10">+10 📦</button>' : '') + '<button class="ok" data-ok="1">✅ Done</button>';
  }
  function maKids() {
    const mine = S.me || 'molly'; stand($('#mathKids'), [[mine === 'duck' ? 'panda' : 'duck', 16, 'Teacher', .9], [mine, 48, myTag(), 1], [MA.who, 82, BUYERS[MA.who], 1]]);
  }
  function order() {
    const mine = S.me || 'molly', L = ORDERS[grade()]; MA.t = pick(TREATS); MA.who = pick(Object.keys(BUYERS).filter(k => k !== mine && k !== MA.who && !(mine === 'duck' && k === 'panda')));
    MA.q = L[MA.turn++ % L.length](MA.t[1]); if (MA.q[1] === 1) MA.q[0] = MA.q[0].replace(/^1 strawberries/, '1 strawberry').replace(/^1 (\w+)s$/, '1 $1');
    MA.n = 0; MA.miss = 0; MA.wait = false; maKids(); trayDraw(); maBtns();
    $('#mathSay').textContent = BUYERS[MA.who] + ' wants ' + MA.q[0] + '!'; sayAloud(BUYERS[MA.who] + ' wants ' + (MA.q[2] || MA.q[0]) + '!');
  }
  function mathDraw() {
    MA.visit++; MA.stars = 0; maStars();
    $('#mathGrades').innerHTML = GRADES.map((g, i) => '<button data-g="' + i + '" class="' + (i === grade() ? 'on' : '') + '">' + g[0] + '</button>').join('');
    order();
  }
  $('#mathGrades').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; try { localStorage.setItem(gradeKey(), b.dataset.g); } catch (e) {} snd.pop(); MA.turn = 0; mathDraw(); });
  $('#mabtns').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || MA.wait) return;
    if (b.dataset.play) { toYard(); return; }
    if (b.dataset.more) { snd.pop(); mathDraw(); return; }
    if (b.dataset.n) { const was = MA.n; MA.n = clamp(0, grade() === 2 ? 99 : 20, was + +b.dataset.n); if (MA.n === was) { snd.boop(); return; } tone(440 + MA.n % 10 * 45, 0, .14, 'sine', .16); trayDraw(MA.n > was); if (grade() === 2 && b.dataset.n === '1' && MA.n % 10 === 0) snd.sparkle(); return; }
    if (MA.n !== MA.q[1]) {
      MA.miss++; snd.boop(); const t = MA.miss > 2 ? 'Let\'s do it together! Make ' + MA.q[1] + '!' : MA.n < MA.q[1] ? 'Not enough! Put some more.' : 'Too many! Take some away.';
      $('#mathSay').textContent = BUYERS[MA.who] + ' wants ' + MA.q[0] + '. ' + t; sayAloud(t); return;
    }
    MA.wait = true; MA.stars++; maStars(); snd.sparkle(); const yay = pick(['Yum! Thank you!', 'You got it!', 'Just right! Yay!']); $('#mathSay').textContent = yay + ' ' + MA.q[1] + '!'; sayAloud(yay);
    const sc = $('#mathScene'), r = $('#tray').getBoundingClientRect(), a = sc.getBoundingClientRect(); burst(sc, r.left - a.left + r.width / 2, r.top - a.top, 18, [MA.t[0], '⭐', '💖']); [...$('#mathKids').children].forEach(k => replay(k, 'bop'));
    maLater(() => {
      if (MA.stars < 5) { order(); return; }
      MA.wait = false; maBtns(true); $('#mathSay').textContent = '🏆 5 stars! The shop is a hit!'; sayAloud('Five stars! You are a math star!'); burst(sc, sc.clientWidth / 2, sc.clientHeight * .4, 30, ['⭐', '🎉', '💖', '✨']);
    }, 2000);
  });

  /* ---------- phones: everybody has one. Molly's is purple with bunny ears and a bunny on the back; Pippi's is yellow and orange ---------- */
  const PHONE = { molly: ['#9a4fe0', '#c79bff'], pippi: ['#ff9330', '#ffdc3a'], zayzay: ['#35c46a', '#f4561d'], izzy: ['#2b3a69', '#ff9ec7'], tevy: ['#ff5a8f', '#ffd93d'], kitty: ['#ff8fc8', '#ffd1ea'], puppy: ['#c98a55', '#ffe2b8'], panda: ['#3a3344', '#ffffff'], duck: ['#ffc21a', '#fff2a8'], lamb: ['#8fd3ff', '#ffffff'] };
  const BUNNY = '<path d="M78 128 Q66 76 82 74 Q96 76 94 126Z M122 128 Q134 76 118 74 Q104 76 106 126Z" fill="#fff"/><path d="M82 122 Q74 86 83 84 Q91 86 90 120Z M118 122 Q126 86 117 84 Q109 86 110 120Z" fill="#ffb3d9"/><circle cx="100" cy="160" r="42" fill="#fff"/><circle cx="85" cy="156" r="5.5" fill="#2b1d22"/><circle cx="115" cy="156" r="5.5" fill="#2b1d22"/><circle cx="87" cy="154" r="1.8" fill="#fff"/><circle cx="117" cy="154" r="1.8" fill="#fff"/><path d="M95 166 h10 l-5 6z" fill="#ff6fb1"/><path d="M100 172 q-6 8 -12 2 M100 172 q6 8 12 2" fill="none" stroke="#2b1d22" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="73" cy="170" rx="7" ry="4.5" fill="#ffc2de"/><ellipse cx="127" cy="170" rx="7" ry="4.5" fill="#ffc2de"/>';
  const backPic = k => k === 'molly' ? BUNNY : '<svg x="45" y="70" width="110" height="150">' + charArt(k) + '</svg>';
  function phoneSvg(k, back, cls) {
    const c = PHONE[k] || ['#4fb3ff', '#bfe9ff'], ears = k !== 'molly' ? '' : '<g stroke="#7a35bd" stroke-width="4"><path d="M44 16 Q18 -76 52 -80 Q84 -74 78 14Z" fill="' + c[0] + '"/><path d="M156 16 Q182 -76 148 -80 Q116 -74 122 14Z" fill="' + c[0] + '"/></g><path d="M50 6 Q36 -58 54 -62 Q72 -56 68 6Z M150 6 Q164 -58 146 -62 Q128 -56 132 6Z" fill="#ffb3d9"/>';
    return '<svg class="' + (cls || '') + '" viewBox="' + (cls ? '0 0 200 330' : k === 'molly' ? '-6 -86 212 422' : '-6 -6 212 342') + '">' + ears + '<rect x="3" y="3" width="194" height="324" rx="30" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="7"/>' +
      (back ? '<circle cx="160" cy="38" r="11" fill="#2b1d42"/><circle cx="160" cy="38" r="5" fill="#8fd3ff"/>' + backPic(k) + '<path d="M100 262 l-15 -15 a10 10 0 0 1 15 -12 a10 10 0 0 1 15 12 z" fill="' + c[1] + '"/>' : '<circle cx="100" cy="306" r="11" fill="' + c[1] + '"/><rect x="78" y="14" width="44" height="6" rx="3" fill="' + c[1] + '"/>') + '</svg>';
  }
  const LINES = {
    hi: ['Hi hi hi! I am so happy you called!', 'Hello! I was just thinking about you!', 'Yay, it\'s you!'],
    doing: ['I\'m eating a cupcake. It has sprinkles!', 'I\'m building a pillow fort!', 'I\'m picking flowers for you!', 'I\'m dancing in my room!'],
    joke: ['Why did the bunny cross the road? To get to the hop shop!', 'What do you call a sleepy dinosaur? A dino-snore!', 'What is a cat\'s favorite color? Purrrple!', 'What do unicorns call their dad? Pop-corn!'],
    play: ['Yes! Meet me at the beach!', 'Yes! Let\'s go to the playground!', 'Let\'s go to flying class!', 'Yay! Theme park!'], love: ['Aww, I love you too!', 'You are my best friend!'], bye: ['Bye bye! Call me again!']
  };
  /* Ten more hellos for each friend, in their own way (after BIO in molly-wonderland.html), mixed in with the ones everybody says. */
  const HELLO = {
    tevy: ['Hi! It\'s Tevy!', 'Hello! I\'m drawing you a picture!', 'Hi! Do you like my heart shirt?', 'Yay! You called me!', 'Hello! I made a new pet!', 'Hi! I\'m picking out my clothes!', 'Hello! My shoes have hearts on them!', 'Hi hi! I was going to call you!', 'Hello! Guess what I made today!', 'Hi! Here\'s a big smile for you!'],
    molly: ['Hello from the castle! It\'s Princess Molly!', 'Hee hee! Hi, sweet friend!', 'Hello! I\'m twirling in my new dress!', 'Hi! I just poured you some tea!', 'Oh goody, it\'s you! Big bunny hug!', 'Hello, lovely! My ears went up when you called!', 'Hi! I saved you a cookie!', 'Hee hee, you called me! Hop hop hooray!', 'Good day, my dear friend!', 'Hello! Pippi and I say hi!'],
    pippi: ['Tweet tweet! Hello!', 'La la la, hello to you!', 'Hi! It\'s me, little Pippi!', 'Chirp chirp! I sang you a hello song!', 'Hello! I\'m tiny, but my hi is big!', 'Good morning, good morning, tweet tweet!', 'Hi hi! I flew to the phone so fast!', 'Hello! I was brave today!', 'Peep! Is that you? Yay!', 'Do re mi, hello from me!'],
    zayzay: ['Hi-ya! Hello!', 'Yeah! What\'s up, buddy!', 'Vroom vroom! Hi!', 'Roar! That\'s Dino saying hi!', 'Woohoo! You called me!', 'Hey hey hey! Zay Zay here!', 'Hi! I did a karate chop to answer the phone!', 'Yes! My best buddy!', 'Hello! Can you hear the monster trucks?', 'Three, two, one, hi!'],
    izzy: ['Hee hee! Hi, it\'s Izzy!', 'Hello! I\'m making a silly face right now!', 'Zoom! Hi from my Super Mega Jet!', 'Hi! I saved you a seat!', 'Hello, hello! My bow is extra big today!', 'Hee hee hee! You called!', 'Hi! Guess who\'s sparkly? Me!', 'Hello from up in the sky!', 'Oh, hi! I like your voice!', 'Bloop! That was my silly hello!'],
    kitty: ['Meow! Hello!', 'Shh, hi! I\'m hiding!', 'Boo! Hee hee, hi!', 'Purr, purr, it\'s you!', 'Hello! How did you find me?', 'Psst! Hi! I have a secret!', 'Meow meow! I smelled a flower and then you called!', 'Hi! I was napping in the sun.', 'Ooh, who is it? It\'s you!', 'Surprise! Peaches is here!'],
    puppy: ['Woof woof! Hi!', 'Hi! Hi! Hi! Hi! Hi!', 'You called! My tail is wagging!', 'Hello! I found a sock!', 'Woof! Is it time to play fetch?', 'Hi, best friend!', 'Boing, boing! Hello!', 'Hello! I dug a hole! It\'s a good one!', 'Arf arf! I knew it was you!', 'Hi! I ran in a circle because you called!'],
    panda: ['Hello, my friend. It\'s nice to hear you.', 'Hi there. Big soft hug.', 'Mmm, hello. I\'m munching bamboo.', 'Hello. Are you having a good day?', 'Hi. I was just thinking of a cozy story.', 'Oh, hello. Come and sit with me.', 'Hi, friend. Take a deep breath with me. Ahh.', 'Hello, hello. Nice and slow.', 'Hi. You make me smile.', 'Hello! I have one more hug, just for you.'],
    duck: ['Quack quack! Hello!', 'Splish splash! Hi!', 'Quack! Let\'s go!', 'Hi! Is it raining? I hope so!', 'Ahoy! Captain Puddles here!', 'Hello! I\'m all wet!', 'Quack! I swam super fast to get the phone!', 'Hi! My paper boat says hi too!', 'Hello! Jump in a puddle with me!', 'Quackity quack! It\'s you!'],
    lamb: ['Baa. Hello, sleepy head.', 'Yawn. Oh, hi!', 'Hello from my fluffy cloud.', 'Hi. I made a wish that you would call.', 'Baa baa! It\'s you!', 'Hello. I was counting stars. One, two, you!', 'Mmm, hi. I had the nicest dream.', 'Hi, friend. You sound soft and cozy.', 'Hello! I\'m fluffy today.', 'Oh, hello. Is it bedtime yet?'],
    alicorn: ['Hello from the top of the rainbow!', 'Flap flap flap! Hi!', 'Hi! Do you want a strawberry?', 'Sparkle sparkle! It\'s Rainbow!', 'Hello! I just did a loop in the sky!', 'Hi! My horn is glowing because you called!', 'Yay! Hello! My wings won\'t stop flapping!', 'Hi, friend! Look up! I\'m waving!', 'Hello! I\'m red, orange, yellow, and happy!', 'Yum, strawberries! Oh, hi!'],
    star: ['Hi! It\'s Star! Sparkle is here too!', 'Hello! Want to decorate with me?', 'Yay! Hi! Tag, you\'re it!', 'Hello! My hair is green and blue today, like always!', 'Hi! I just hung up a pretty star!', 'Hello, hello! My sister says hi!', 'Hi! We\'re playing a game!', 'Ooh, hi! I love when the phone rings!', 'Hello! I put glitter on everything!', 'Hi, playful friend!'],
    sparkle: ['Hello! I counted one hundred stars!', 'Hi! It\'s Sparkle! Star is here too!', 'Twinkle twinkle, hello!', 'Hi! There are stars in my eyes!', 'One star, two stars, hello!', 'Hello! I\'m hanging up pretty lights!', 'Hi! I saw a star just like you!', 'Hello, twinkly friend!', 'Hi! My sister made me laugh!', 'Ooh, hello! You sparkle too!'],
    lavender: ['Um, hi. It\'s me, Lavender.', 'Oh! Hello. I\'m a little shy.', 'Hello. Would you like some tea?', 'Hi. My necklace is glowing for you.', 'Hello, sweet friend. I\'m glad it\'s you.', 'Hi. I put on my fancy hat.', 'Oh, hello. I have a soft hug for you.', 'Hello from the purple meadow.', 'Hi. I was hoping you would call.', 'Hello. You make me feel brave.'],
    sparklestar: ['Hello! Make a wish!', 'Hi! It\'s Sparkle Star!', 'Hello from the night sky!', 'Hi! I wished for you to call, and you did!', 'Purple, purple, hello!', 'Hello! My mane is twinkling!', 'Hi! I see the moon! Do you?', 'Hello, starry friend!', 'Hi! Little stars are dancing all around me!', 'Hello! I have one wish left. It\'s for you!'],
    shootingstar: ['Zoom! Hi!', 'Whoosh! Hello! Did you see me go by?', 'Hello! Quick, make a wish!', 'Hi! I flew around the moon and came right back!', 'Zip! Zap! Hello!', 'Hi! I\'m so fast, I said hi before you called!', 'Hello! My rainbow mane is sparkling!', 'Whee! Hi, friend!', 'Hello from way up high!', 'Hi! Blink, and I\'m there!'],
    puffy: ['Woof! Hi! I\'m so puffy!', 'Roll, roll, roll, hello!', 'Hi! I rolled all the way to the phone!', 'Hello! Snuggle time!', 'Hi! My puffy tail is wagging!', 'Boop! It\'s Puffy!', 'Hello! I\'m as round as a ball!', 'Hi! My feet are too short to run, but I came!', 'Woof! Soft hugs for you!', 'Oops, I rolled over! Hi!'],
    buttons: ['Hello! My coat is all buttoned up!', 'Hi! There\'s a surprise in my pocket!', 'Hello, friend. Are you nice and cozy?', 'One button, two buttons, hello!', 'Hi! I just shined my gold buttons!', 'Hello! Everything is neat and tidy here.', 'Hi! It\'s Buttons, in my purple coat!', 'Hello! I\'m munching a carrot!', 'Hi! Guess what\'s in my pocket today!', 'Hop hop, hello!'],
    rosie: ['Hi! Hi! I said hi first!', 'Hello! I\'m twirling in my heart skirt!', 'Hi, new best friend!', 'Hello! Here\'s a heart for you!', 'Yay! I\'m so happy it\'s you!', 'Hi! What are you wearing today?', 'Hello, sunshine!', 'Hi! Spin with me! Whee!', 'Hello! I love, love, love that you called!', 'Hi! It\'s Rosie! Hooray!'],
    chompers: ['Chomp chomp! Hello!', 'Slap! That was my tail saying hi!', 'Hi! I\'m building a bridge!', 'Hello! See my big teeth? Cheese!', 'Hey there! Got any sticks?', 'Hi! I chomped a whole log!', 'Hello! My dam is this big!', 'Hee hee! Chompers here!', 'Hi! Wood you like to play? Get it? Wood!', 'Hello from the pond!']
  };
  /* Pretend busy: a few friends can't talk right now. A new few every couple of minutes, never the same ones twice in a row. [picture, what they say] */
  const BUSY = {
    tevy: ['🎨', 'Sorry, I\'m drawing a new friend! Call me back soon!'],
    molly: ['🫖', 'Sorry, I\'m having a tea party. Call me back soon!'], pippi: ['🎵', 'Sorry, I\'m singing a song! Try again soon!'], zayzay: ['🥋', 'Sorry, I\'m at karate! Hi-ya! Call me later!'],
    izzy: ['✈️', 'Sorry, I\'m flying my jet! Call me when I land!'], kitty: ['🙈', 'Shh! I\'m playing hide and seek. Call me later!'], puppy: ['🦴', 'Sorry, I\'m digging for treasure! Call me later!'],
    panda: ['🎋', 'Sorry, I\'m eating my snack. Talk to you soon.'], duck: ['💦', 'Sorry, I\'m swimming! Quack! Call me later!'], lamb: ['💤', 'Shh. I\'m taking a nap. Call me later.'],
    alicorn: ['🍓', 'Sorry, I\'m picking strawberries! Try again soon!'], star: ['🎨', 'Sorry, I\'m decorating with my sister! Call me later!'], sparkle: ['⭐', 'Sorry, I\'m counting stars. I don\'t want to lose my spot!'],
    lavender: ['👗', 'Sorry, I\'m playing dress-up. Please call again.'], sparklestar: ['🌙', 'Sorry, I\'m making wishes! Call me later!'], shootingstar: ['🌠', 'Sorry, I\'m zooming across the sky! Call me later!'],
    puffy: ['🛁', 'Sorry, I\'m in the bubble bath! Call me later!'], buttons: ['🧺', 'Sorry, I\'m washing my coat. Call me soon!'], rosie: ['💃', 'Sorry, I\'m at dance class! Call me later!'], chompers: ['🪵', 'Sorry, I\'m building a dam! Chomp! Call me later!']
  };
  const BUSY_MS = 150000; let busy = [], busyAt = 0;
  function busyNow(list) {
    if (Date.now() - busyAt < BUSY_MS) return busy;
    const last = busy, L = list.filter(k => BUSY[k] && !last.includes(k)); busy = []; busyAt = Date.now();
    while (busy.length < 5 && L.length) busy.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]);
    return busy;
  }
  const bags = {};   // each friend goes through all their hellos before one comes around again
  function hello(k) { if (!bags[k] || !bags[k].length) bags[k] = LINES.hi.concat(HELLO[k] || [], window.MP && MP.PHONE[k] ? MP.PHONE[k].hi : []); return bags[k].splice(Math.floor(Math.random() * bags[k].length), 1)[0]; }
  const SAYS = [['hi', '👋 Hi!'], ['doing', '🤔 What are you doing?'], ['play', '🎈 Want to play?'], ['joke', '😂 Tell a joke'], ['love', '💖 I love you!'], ['bye', '📞 Bye']];
  const pp = document.createElement('div'); pp.id = 'phonePop'; document.body.appendChild(pp);
  let call = 0;
  const mineK = () => S.me || 'molly';
  function hangUp() { call++; try { speechSynthesis.cancel(); } catch (e) {} }
  function phoneOpen() {
    hangUp(); const k = mineK();
    pp.innerHTML = '<div class="phone">' + phoneSvg(k, false, 'fr0') + phoneSvg(k, true, 'bk') + '<div class="scr"></div></div><div class="phoneX"><button data-p="flip">🔄 Back</button><button data-p="x">✖️ Close</button></div>';
    pp.classList.add('on'); contacts(); snd.pop();
  }
  function contacts() {
    const list = ['molly', 'pippi', 'tevy', 'zayzay', 'izzy', 'kitty', 'puppy', 'panda', 'duck', 'lamb', 'alicorn', 'star', 'sparkle', 'lavender', 'sparklestar', 'shootingstar', 'puffy', 'buttons', 'rosie', 'chompers'].filter(k => k !== mineK()), off = busyNow(list);
    pp.querySelector('.scr').innerHTML = '<div style="margin:2px 0 8px">Who do you want to call?</div><div class="cts">' + list.map(k => '<button data-call="' + k + '"' + (off.includes(k) ? ' class="busy" data-b="' + BUSY[k][0] + '"' : '') + '>' + charArt(k) + charName(k) + '</button>').join('') + '</div>';
  }
  function dial(k) {
    const id = ++call, live = () => id === call && pp.classList.contains('on'), scr = pp.querySelector('.scr');
    scr.scrollTop = 0;
    scr.innerHTML = '<div>' + charName(k) + '</div><div class="face ringing" style="width:34%">' + phoneSvg(k, true) + '</div><div class="said">Ring ring…</div><div class="says"><button class="bye" data-say="end">📞 Hang up</button></div>';
    [0, 1].forEach(n => setTimeout(() => { if (live()) for (let i = 0; i < 6; i++) tone(i % 2 ? 880 : 1100, i * .08, .08, 'sine', .1); }, n * 1100));
    setTimeout(() => {
      if (!live()) return;
      if (busy.includes(k)) {   // pretend busy: beep beep, they say what they're doing, and back to the friends
        [0, 1, 2].forEach(n => tone(480, n * .4, .22, 'sine', .1));
        scr.innerHTML = '<div>' + charName(k) + ' is busy ' + BUSY[k][0] + '</div><div class="face">' + charArt(k) + '</div><div class="said">' + BUSY[k][1] + '</div><div class="says"><button class="bye" data-say="end">📞 Call somebody else</button></div>';
        setTimeout(() => { if (live()) speakLine(BUSY[k][1], k); }, 1300); return;
      }
      snd.sparkle();
      scr.innerHTML = '<div>' + charName(k) + '</div><div class="face">' + charArt(k) + '</div><div class="said"></div><div class="says">' + SAYS.map(s => '<button data-say="' + s[0] + '" data-k="' + k + '"' + (s[0] === 'bye' ? ' class="bye"' : '') + '>' + s[1] + '</button>').join('') + '</div>'; answer(k, 'hi');
    }, 2300);
  }
  function answer(k, what) {
    const id = call, t = what === 'hi' ? hello(k) : window.MP && MP.phone(k, what) || pick(LINES[what]), box = pp.querySelector('.said'); box.textContent = t; try { speechSynthesis.cancel(); } catch (e) {}
    speakLine(t, k).then(() => { if (what === 'bye' && id === call && pp.classList.contains('on')) { hangUp(); snd.boop(); contacts(); } });
  }
  pp.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.p === 'x') { hangUp(); pp.classList.remove('on'); snd.click(); }
    if (b.dataset.p === 'flip') { const f = pp.querySelector('.phone').classList.toggle('flip'); b.textContent = f ? '🔄 Front' : '🔄 Back'; snd.pop(); }
    if (b.dataset.call) dial(b.dataset.call);
    if (b.dataset.say === 'end') { hangUp(); contacts(); snd.boop(); } else if (b.dataset.say) answer(b.dataset.k, b.dataset.say);
  });
  const phoneBtns = ['landScene', 'forestScene', 'parkScene', 'beachScene', 'schoolScene', 'roomWrap', 'hallScene'].map(id => { const b = document.createElement('button'); b.className = 'phoneBtn'; b.title = 'Phone'; b.addEventListener('pointerdown', ev => ev.stopPropagation()); b.onclick = ev => { ev.stopPropagation(); phoneOpen(); }; $('#' + id).appendChild(b); return b; });
  let shown = ''; const phoneDraw = () => { if (shown === mineK()) return; shown = mineK(); phoneBtns.forEach(b => { b.innerHTML = phoneSvg(shown, true); }); };

  /* ---------- hook into the game ---------- */
  PLACES.splice(3, 0, ['beach', '🏖️', 'Beach', '#2fa8d8'], ['school', '🏫', 'School', '#e8663f']);
  window.extraArea = () => BEACH.on() ? BEACH : SCH.on() ? SCH : null;
  window.extraEnter = id => {
    phoneDraw();
    if (id === 'beach') { shellDraw(); sandDraw(); BEACH.draw(); }
    if (id === 'school') SCH.draw();
    const f = { hall: hallDraw, classroom: classDraw, art: artDraw, magic: magicDraw, flying: flyDraw, music: musicDraw, math: mathDraw }[id]; if (f) f();
  };
  addEventListener('resize', () => { [BEACH, SCH].forEach(P => { if (P.on()) P.size(); }); if (pop.classList.contains('on')) fitPaper(); if ($('#music').classList.contains('on')) muKids(); if ($('#math').classList.contains('on')) maKids(); });
})();
