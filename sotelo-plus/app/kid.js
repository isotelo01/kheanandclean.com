/* Sotelo Plus: Kid mode for the photo editor. Same editor, same photo, fewer and bigger buttons, and 12 little lessons.
   Each lesson done is a star. Stars open more tools: Crop, then Light, then Fix, and all 12 open the whole editor.
   Stars are kept with the person on the server PC, so they're there on any iPad. With a games login, each star also pays $2 to spend in the kids' games (payStars in plus-server.js). photo.js calls kidMode(E) and E is its door into the editor. */
const STICKERS = ["👑", "🕶️", "🎩", "🎀", "🦄", "🌈", "⭐", "❤️", "🦖", "🐶", "🐱", "🐰", "🦋", "🌸", "⚽", "🚒", "🚀", "🔥", "⚡", "💎", "🍦", "🍕", "🎈", "🎉", "😂", "😎", "👻", "🤖", "🎄", "🎃"];
const KFILTERS = ["None", "Bright day", "Folsom gold", "Beach", "Candy", "Punch", "Night drive", "Old film", "Black & white"], KLIGHT = [["light", "Brighter"], ["con", "Bolder"], ["sat", "Color"], ["warm", "Warmer"]], KSIZE = [["Thin", .008], ["Fat", .025], ["Huge", .06]];
const KTOOLS = [["filters", "Magic", 0], ["stick", "Stickers", 0], ["draw", "Draw", 0], ["words", "Words", 0], ["crop", "Crop", 4], ["adjust", "Light", 7], ["fix", "Fix", 10]];
KTOOLS.forEach(t => { const s = t[0] === "stick" ? [0, 0, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.500 10h.01M15.500 10h.01M8 14c2 3 6 3 8 0"] : null; t[3] = s; });
const pics = s => s.words.filter(w => w.plain), txt = s => s.words.filter(w => !w.plain && w.t.trim() && w.t.trim() !== "Hi!");
const gray = s => !!FILTERS[s.L.f][1].mono;   // no colors to work with until Magic is put back
/* id, which tool, what to do, how we know: s is now, o is how it was when the lesson came up, ev is something that just happened */
const LESSONS = [
  ["bw", "filters", "Turn your picture black and white.", gray],
  ["crown", "stick", "Add a crown, then drag it onto a head.", s => pics(s).some(w => w.t === "👑" && (w.x !== .5 || w.y !== .5))],
  ["heart", "draw", "Pick red and draw a heart.", (s, o) => s.ink.length > o.ink.length && s.ink[s.ink.length - 1].c === "#e5484d"],
  ["name", "words", "Write your name on it.", s => txt(s).length > 0],
  ["crop", "crop", "Drag the corners to cut off the edges.", s => s.g.c.w * s.g.c.h < .9],
  ["flip", "crop", "Flip your picture, like a mirror.", (s, o) => s.g.fx !== o.g.fx],
  ["undo", "", "Oops! Tap the big Undo arrow to take back the last thing.", (s, o, ev) => ev === "undo"],
  ["bright", "adjust", "Make your picture brighter.", (s, o) => s.L.light > o.L.light + .08],
  ["color", "adjust", "Make the colors stronger.", (s, o) => s.L.sat > o.L.sat + .12 && !gray(s)],
  ["big", "stick", "Make one sticker really, really big.", s => pics(s).some(w => w.size >= .42)],
  ["spot", "fix", "Tap a little spot to make it disappear.", (s, o) => s.heal.length > o.heal.length],
  ["save", "", "Tap Save to keep your picture.", (s, o, ev) => ev === "save"]];
const artDone = () => new Set([...(me.art || []), ...store.get("art_" + me.id, [])].filter(k => LESSONS.some(l => l[0] === k))), artAll = () => artDone().size >= LESSONS.length, kidStart = () => me.role === "kid" && !(artAll() && store.get("alltools_" + me.id, 0));

function kidMode(E) {
  const { el, pan, pen } = E, done = artDone(), skipped = new Set(), dock = $(".dock", el), bar = document.createElement("div"), row = document.createElement("div"); let tool = "filters", from = "", now = null, closed = false, resting = false, hintT = 0;
  bar.className = "lesson"; row.className = "ktools"; dock.prepend(bar); dock.append(row); pen.t = "pen"; pen.w = KSIZE[1][1]; E.spot = .035;
  const copy = () => JSON.parse(JSON.stringify(E.S)), next = () => { now = LESSONS.find(l => !done.has(l[0]) && !skipped.has(l[0])) || null; if (!now && skipped.size) { skipped.clear(); now = LESSONS.find(l => !done.has(l[0])) || null; } from = copy(); }, open = t => done.size >= t[2], stuck = () => !!now && now[0] === "color" && gray(E.S), words = () => stuck() ? "Colors are off. Go to Magic and pick None first." : now[2]; let wasStuck = false;
  const keep = () => { me.art = [...done]; store.set("art_" + me.id, me.art); api("art", { done: me.art }).catch(() => {}); };
  const say = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} };
  function top(cheer) {
    const n = LESSONS.length; wasStuck = stuck();
    bar.innerHTML = `<div class="stars" role="img" aria-label="${done.size} of ${n} stars">${LESSONS.map((l, i) => `<i class="${i < done.size ? "on" : ""}">★</i>`).join("")}</div>`
      + (cheer ? `<p class="yay" role="status">${cheer}</p>` : now ? `<p>${words()}</p><div class="row"><button class="b go" data-show>Show me</button><button class="b" data-say>Read it to me</button><button class="b" data-skip>Skip</button></div>` : `<p>You know all ${n}! You can use the grown-up tools now.</p><div class="row"><button class="b go" data-allt>Open all the tools</button></div>`);
    const on = (k, f) => { const b = $(`[data-${k}]`, bar); if (b) b.onclick = f; }; on("say", () => say(words())); on("skip", () => { skipped.add(now[0]); next(); top(); }); on("allt", () => { store.set("alltools_" + me.id, 1); E.leave(); });
    on("show", () => { if (stuck()) { if (tool !== "filters") pick("filters"); return point($(".fl", pan)); } const b = now[0] === "undo" ? $("[data-u]", el) : now[0] === "save" ? $("[data-save]", el) : $(`[data-kt="${now[1]}"]`, row); if (now[1] && tool !== now[1]) pick(now[1]); point(now[1] && tool === now[1] ? spotFor(now[0]) || $(`[data-kt="${now[1]}"]`, row) : b); });
  }
  /* The button to tap next blinks. */
  const spotFor = k => ({ bw: () => $$(".fl", pan).pop(), crown: () => $("[data-em]", pan), heart: () => $('[data-ink="#e5484d"]', pan), name: () => $("textarea", pan) || $("[data-aw]", pan), crop: () => $(".crop i:last-child", E.stage), flip: () => $("[data-fl]", pan), bright: () => $("#s-light", pan), color: () => $("#s-sat", pan), big: () => $("[data-up]", pan) || $("[data-em]", pan), spot: () => null }[k] || (() => null))();
  function point(b) { if (!b) return; $$(".blink", el).forEach(x => x.classList.remove("blink")); b.classList.add("blink"); b.scrollIntoView && b.closest(".pan,.ktools") && b.scrollIntoView({ block: "nearest", inline: "center" }); clearTimeout(hintT); hintT = setTimeout(() => b.classList.remove("blink"), 4000); }
  function party() { const p = document.createElement("div"); p.className = "party"; p.setAttribute("aria-hidden", "true"); p.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${4 + i * 5.4}%;animation-delay:${(i * 7 % 10) / 20}s;color:${INKS[2 + i % 7]}">★</i>`).join(""); el.append(p); setTimeout(() => p.remove(), 2600); }
  /* Something changed. Was that the lesson? */
  function did(ev) {
    if (closed || resting || !now) return; let ok = false; try { ok = now[3](E.S, from, ev); } catch (e) {} if (!ok) { if (stuck() !== wasStuck) top(); return; }
    const was = done.size; done.add(now[0]); keep(); resting = true; const got = KTOOLS.find(t => t[2] > was && t[2] <= done.size); party(); tools(); top(got ? `You got a new tool: ${got[1]}!${me.game ? " And $2!" : ""}` : done.size === LESSONS.length ? "You got every star!" + (me.game ? " And $2!" : "") : me.game ? "You did it! A star and $2 for your games!" : "You did it! You got a star."); setTimeout(() => { if (closed) return; resting = false; next(); top(); }, 2600);
  }
  const tools = () => { const x = row.scrollLeft; row.innerHTML = KTOOLS.map(t => { const ok = open(t), d = t[3] ? t[3][2] : TOOLS.find(q => q[0] === t[0])[2]; return `<button data-kt="${t[0]}" aria-pressed="${tool === t[0]}" ${ok ? "" : `aria-label="${t[1]}, opens at ${t[2]} stars"`} class="${ok ? "" : "shut"}">${pathIco(d)}<span>${ok ? t[1] : t[2] + " ★"}</span></button>`; }).join(""); row.scrollLeft = x; $$("[data-kt]", row).forEach(b => b.onclick = () => pick(b.dataset.kt)); };
  function pick(k) { const t = KTOOLS.find(q => q[0] === k); if (!open(t)) { toast(`${t[1]} opens when you have ${t[2]} stars. You have ${done.size}.`); return; } sweep(); tool = k; E.on = -1; E.mode = k === "stick" ? "words" : k; tools(); E.panel(); }
  const sweep = () => { const n = E.S.words.length; E.S.words = E.S.words.filter(w => w.plain || w.t.trim()); if (E.S.words.length !== n) { E.on = -1; E.commit(); } };   // words left empty
  const btn = (k, n, c = "") => `<button class="b ${c}" data-${k}>${n}</button>`, tap = (k, f) => $$(`[data-${k}]`, pan).forEach(b => b.onclick = () => f(b.dataset[k])), dots = v => `<div class="pick big">${INKS.map(c => `<button class="dot" data-ink="${c}" aria-label="Color" aria-pressed="${v === c}" style="background:${c}"></button>`).join("")}</div>`;
  const hands = t => `<div class="row">${btn("up", "Bigger", "go")}${btn("dn", "Smaller")}${t.plain ? btn("tw", "Turn") : ""}${btn("off", "Take it off", "bad")}</div>`;
  function wire(t) { const grow = f => { t.size = Math.max(.04, Math.min(.9, t.size * f)); E.commit(); }; tap("up", () => grow(1.3)); tap("dn", () => grow(1 / 1.3)); tap("tw", () => { t.rot = ((t.rot || 0) + 30) % 360; E.commit(); }); tap("off", () => { E.S.words.splice(E.on, 1); E.on = -1; E.commit(); E.panel(); }); E.wordBox(); }
  function put(w) { E.S.words.push({ x: .5, y: .5, size: .1, rot: 0, font: 0, color: "#ffffff", ...w }); E.on = E.S.words.length - 1; E.commit(); E.panel(); }
  function panel() {
    const S = E.S, L = S.L, t = S.words[E.on]; if (t && E.mode === "words") { const k = t.plain ? "stick" : "words"; if (k !== tool) { tool = k; tools(); } }
    if (tool === "filters") { pan.innerHTML = `<div class="pick big" data-fs>${KFILTERS.map(n => { const i = FILTERS.findIndex(f => f[0] === n); return `<button class="fl" data-f="${i}" aria-pressed="${L.f === i}"><canvas></canvas>${n}</button>`; }).join("")}</div>`; E.thumbs(); tap("f", v => { const x = $("[data-fs]", pan).scrollLeft; L.f = +v; L.amt = 1; E.commit(); E.panel(); $("[data-fs]", pan).scrollLeft = x; }); }
    if (tool === "stick") { pan.innerHTML = (t ? hands(t) : "") + `<div class="ems">${STICKERS.map(x => `<button data-em="${x}" aria-label="Sticker ${x}">${x}</button>`).join("")}</div>`; tap("em", v => put({ t: v, size: .24, plain: 1 })); if (t) wire(t); }
    if (tool === "words") { pan.innerHTML = t ? `<textarea rows="1" maxlength="60" aria-label="Your words">${esc(t.t)}</textarea>` + dots(t.color) + hands(t) : `${btn("aw", "Add words", "go")}`; tap("aw", () => { put({ t: "Hi!", y: .8, size: .13 }); const a = $("textarea", pan); a.focus(); a.select(); }); if (t) { const a = $("textarea", pan); a.oninput = () => { t.t = a.value; E.show(); }; a.onchange = () => E.commit(); tap("ink", v => { t.color = v; E.commit(); E.panel(); }); wire(t); } }
    if (tool === "draw") { pan.innerHTML = dots(pen.c) + `<div class="row">${KSIZE.map(([n, w]) => `<button class="b" data-w="${w}" aria-pressed="${pen.w === w}">${n}</button>`).join("")}${S.ink.length ? btn("iz", "Erase my drawing", "bad") : ""}</div>`; tap("ink", v => { pen.c = v; E.panel(); }); tap("w", v => { pen.w = +v; E.panel(); }); tap("iz", () => { S.ink = []; E.commit(); E.panel(); }); }
    if (tool === "crop") { pan.innerHTML = `<div class="row">${btn("tr", "Turn")}${btn("fl", "Flip")}${btn("cz", "Put it back")}</div>`; E.cropBox(); tap("tr", () => E.turn(1)); tap("fl", () => { S.g.fx *= -1; S.g.a *= -1; S.g.c.x = 1 - S.g.c.x - S.g.c.w; E.commit(); E.panel(); }); tap("cz", () => { S.g = { r: 0, a: 0, fx: 1, c: { x: 0, y: 0, w: 1, h: 1 }, ratio: 0 }; E.commit(); E.panel(); }); }
    if (tool === "adjust") { pan.innerHTML = KLIGHT.map(([k, n]) => E.slider(k, n, L[k] * 100)).join(""); E.live((k, v) => L[k] = v / 100); }
    if (tool === "fix") { pan.innerHTML = `<p class="how">Tap a spot on your picture and it goes away.</p>${S.heal.length ? btn("hz", "Bring the spots back") : ""}`; tap("hz", () => { S.heal = []; E.commit(); E.panel(); }); }
  }
  E.S.words.length && (E.on = -1); E.mode = "filters"; next(); top(); tools();
  return { panel, did, sweep, drop() { closed = true; clearTimeout(hintT); try { speechSynthesis.cancel(); } catch (e) {} bar.remove(); row.remove(); }, get done() { return done.size; } };
}

/* The Picture Maker card with the games: pick a photo and start, in Kid mode. */
function pictureMaker() {
  const L = of("photo").slice(0, 60), s = sheet(head("Pick a picture") + (L.length ? `<div class="kpics">${L.map(i => `<button data-g="${i.id}" aria-label="Photo, ${day(i.d)}">${pic(i)}</button>`).join("")}</div>` : "<p>There are no pictures here yet.</p>") + `<div class="row" style="margin-top:16px"><button class="b" data-new>${ico("add")}Add a picture</button></div>`, true);
  $("[data-new]", s).onclick = () => { s.shut(); adder(); }; $$("[data-g]", s).forEach(b => b.onclick = () => { s.shut(); photoEditor(by.get(b.dataset.g), async id => { await load(); draw(); if (by.get(id)) viewer(by.get(id)); }, true); });
}
