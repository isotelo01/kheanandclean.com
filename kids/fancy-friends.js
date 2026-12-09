// Unicorn Math — fancy prize friends (original art). Saved in the stable as "*id".
(function () {
  var RAINBOW = ["#ff5a7a", "#ff9f40", "#ffd93d", "#5fd068", "#4fb3ff", "#a66bff"];

  // one cute side-view unicorn; options dress it up
  function unicorn(o) {
    o = o || {};
    var body = o.body || "#ffffff", line = o.line || "#e7d6ee", mane = o.mane || RAINBOW, hoof = o.hoof || "#c9a7e8";
    var s = '<svg viewBox="0 0 130 125" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="ffShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2050" stop-opacity=".16"/></linearGradient>' +
      '<filter id="ffPaper" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="2" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .9  -.9 -.9 0 0 1.05" result="gw"/><feComposite in="gw" in2="d" operator="in" result="gm"/><feBlend in="gm" in2="d" mode="multiply"/></filter>' +
      '<radialGradient id="ffGloss" cx=".35" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
    if (o.cape) s += '<path d="M60 52 Q30 56 14 96 Q40 88 70 92 Z" fill="' + o.cape + '"/>';
    // tail: wavy locks like the mane
    for (var t = 3; t >= 0; t--) {
      var tx = 26 - t * 2, ty = 60 + t * 3, tc = mane[(t + 2) % mane.length];
      s += '<path d="M' + (tx + 6) + ' ' + ty + ' C' + (tx - 14) + ' ' + (ty - 2) + ' ' + (tx - 16 + t) + ' ' + (ty + 22) + ' ' + (tx - 8 + t * 2) + ' ' + (ty + 38 - t * 3) +
        ' C' + (tx - 4 + t * 2) + ' ' + (ty + 42 - t * 3) + ' ' + (tx + 2 + t * 2) + ' ' + (ty + 38 - t * 3) + ' ' + (tx - 1 + t * 2) + ' ' + (ty + 32 - t * 3) +
        ' C' + (tx - 6) + ' ' + (ty + 18) + ' ' + (tx - 2) + ' ' + (ty + 8) + ' ' + (tx + 8) + ' ' + (ty + 6) + ' Z" fill="' + tc + '"/>';
    }
    // legs
    [34, 46, 64, 76].forEach(function (x, n) {
      s += '<rect x="' + x + '" y="78" width="10" height="' + (o.sit ? 18 : 26) + '" rx="5" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>' +
        (n === 0 || n === 2 ? '<rect x="' + x + '" y="78" width="10" height="' + (o.sit ? 18 : 26) + '" rx="5" fill="#3a2050" opacity=".08"/>' : '') +
        '<rect x="' + x + '" y="' + (o.sit ? 92 : 100) + '" width="10" height="6" rx="3" fill="' + hoof + '"/>';
    });
    // inner tube: back half goes behind her, front half in front, so she sits inside it
    if (o.floatie) s += '<path d="M19 76 A38 10 0 0 1 95 76" fill="none" stroke="#e06fa8" stroke-width="11" stroke-linecap="round"/>';
    // body
    s += '<ellipse cx="57" cy="70" rx="34" ry="21" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>' +
      (o.paper ? paperStrips(57, 70, 33, 20, body) : '') +
      '<ellipse cx="57" cy="70" rx="33" ry="20" fill="url(#ffShade)"/><ellipse cx="46" cy="61" rx="17" ry="7" fill="url(#ffGloss)"/>' +
      '<path d="M76 84 q3 -2 5 -6 M34 82 q-3 -3 -4 -7" stroke="#3a2050" stroke-opacity=".12" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    if (o.pinata) {
      // paper fringe stripes, like a party piñata
      s += '<defs><clipPath id="pinataBody"><ellipse cx="57" cy="70" rx="34" ry="21"/></clipPath></defs><g clip-path="url(#pinataBody)">';
      for (var b = 0; b < 7; b++) {
        var y = 49 + b * 6, c = RAINBOW[b % RAINBOW.length];
        s += '<rect x="20" y="' + y + '" width="76" height="6" fill="' + c + '"/>';
        for (var z = 0; z < 13; z++) s += '<path d="M' + (22 + z * 6) + ' ' + (y + 6) + ' l3 3 l3 -3" fill="' + c + '"/>';
      }
      s += '</g><ellipse cx="57" cy="70" rx="34" ry="21" fill="none" stroke="#fff" stroke-width="2"/>';
    }
    if (o.spots) s += '<g fill="#fff" opacity=".9"><circle cx="45" cy="64" r="1.8"/><circle cx="60" cy="76" r="1.5"/><circle cx="70" cy="62" r="2"/><circle cx="38" cy="76" r="1.3"/><circle cx="52" cy="58" r="1.2"/><path d="M78 72 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#ffe27a"/></g>';
    if (o.tutu) s += '<path d="M28 80 Q34 90 40 80 Q46 90 52 80 Q58 90 64 80 Q70 90 76 80 Q82 90 88 80 L86 72 Q57 82 30 72 Z" fill="' + o.tutu + '" stroke="#fff" stroke-width="1.5"/>';
    if (o.floatie) s += '<path d="M19 76 A38 10 0 0 0 95 76" fill="none" stroke="#ff8fc8" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M26 82 A34 7 0 0 0 88 82" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 10" stroke-linecap="round" opacity=".85"/>';
    // wings
    if (o.wings) s += '<path d="M52 54 Q40 24 22 30 Q32 38 26 44 Q38 46 34 54 Q46 54 52 58 Z" fill="' + o.wings + '" stroke="#fff" stroke-width="2"/>' +
      '<g fill="#fff"><circle cx="34" cy="38" r="1.6"/><circle cx="42" cy="46" r="1.4"/></g>';
    // neck + head
    // neck: filled shape with only its two side edges outlined, so no line shows across the body
    s += '<path d="M72 62 Q80 40 86 30 L100 38 Q92 58 90 70 Z" fill="' + body + '"/>' +
      '<path d="M73 60 Q80 40 86 30 M100 38 Q92 58 90 68" stroke="' + line + '" stroke-width="2" fill="none"/>';
    s += '<ellipse cx="98" cy="36" rx="19" ry="15" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>' +
      (o.paper ? paperStrips(98, 36, 18, 14, body, 1) : '') +
      '<ellipse cx="98" cy="36" rx="18" ry="14" fill="url(#ffShade)"/><ellipse cx="93" cy="30" rx="9" ry="5" fill="url(#ffGloss)"/>' +
      '<ellipse cx="113" cy="41" rx="7" ry="6" fill="' + (o.snout || "#ffe3ef") + '"/>';
    // ear + horn
    s += '<path d="M90 24 L92 10 L99 22 Z" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>';
    if (!o.hat) s += '<path d="M101 22 L112 2 L107 25 Z" fill="' + (o.horn || "#ffd34d") + '" stroke="#e8b400" stroke-width="1.5"/><path d="M103 18 L109 15 M104 13 L110 10" stroke="#e8b400" stroke-width="1.5"/>';
    // mane
    // long wavy mane: overlapping locks that hang down the neck and curl at the tips
    for (var m = 7; m >= 0; m--) {
      var bx = 90 - m * 2.6, by = 16 + m * 6.4, c2 = mane[m % mane.length], d = m % 2 ? 4 : 0;
      s += '<path d="M' + (bx + 4) + ' ' + (by - 6) +
        ' C' + (bx - 10) + ' ' + (by - 10) + ' ' + (bx - 22 - d) + ' ' + (by + 2) + ' ' + (bx - 19 - d) + ' ' + (by + 20) +
        ' C' + (bx - 17 - d) + ' ' + (by + 26) + ' ' + (bx - 10 - d) + ' ' + (by + 25) + ' ' + (bx - 11 - d) + ' ' + (by + 19) +
        ' C' + (bx - 11) + ' ' + (by + 9) + ' ' + (bx - 3) + ' ' + (by + 6) + ' ' + (bx + 3) + ' ' + (by + 4) + ' Z" fill="' + c2 + '"/>' +
        '<path d="M' + (bx - 2) + ' ' + (by - 4) + ' C' + (bx - 12) + ' ' + (by - 3) + ' ' + (bx - 17 - d) + ' ' + (by + 6) + ' ' + (bx - 16 - d) + ' ' + (by + 15) + '" stroke="#fff" stroke-width="1.5" fill="none" opacity=".5" stroke-linecap="round"/>' +
        '<path d="M' + (bx + 1) + ' ' + (by + 1) + ' C' + (bx - 8) + ' ' + (by + 2) + ' ' + (bx - 13 - d) + ' ' + (by + 10) + ' ' + (bx - 13 - d) + ' ' + (by + 19) + '" stroke="#3a2050" stroke-width="1" fill="none" opacity=".18" stroke-linecap="round"/>' +
        '<path d="M' + (bx + 2) + ' ' + (by - 2) + ' C' + (bx - 6) + ' ' + (by - 2) + ' ' + (bx - 10 - d) + ' ' + (by + 4) + ' ' + (bx - 11 - d) + ' ' + (by + 10) + '" stroke="#fff" stroke-width=".9" fill="none" opacity=".35" stroke-linecap="round"/>';
    }
    s += '<path d="M90 20 C96 12 106 16 106 26 C104 22 100 22 98 27 C97 24 94 23 92 27 Z" fill="' + mane[0] + '"/><path d="M95 18 C99 17 102 19 103 22" stroke="#fff" stroke-width="1.2" fill="none" opacity=".5"/>';
    // face
    if (o.goofy) {
      s += '<circle cx="98" cy="32" r="6" fill="#fff" stroke="#2b1d22" stroke-width="1.5"/><circle cx="100" cy="34" r="3" fill="#2b1d22"/>' +
        '<ellipse cx="108" cy="47" rx="6" ry="5" fill="#7a2140"/><ellipse cx="108" cy="50" rx="3.5" ry="2" fill="#ff7aa8"/>';
    } else {
      s += '<ellipse cx="99" cy="34" rx="3.6" ry="4.4" fill="#2b1d22"/><circle cx="100.3" cy="32.5" r="1.3" fill="#fff"/>' +
        '<path d="M96 30 q-2 -3 -5 -3 M99 29.5 q0 -3 -1 -5" stroke="#2b1d22" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M106 46 q4 4 9 1" stroke="#2b1d22" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    }
    s += '<ellipse cx="104" cy="41" rx="4" ry="2.4" fill="#ff9ec4" opacity=".7"/><circle cx="115" cy="40" r="1.1" fill="#c77"/>';
    if (o.mask) s += '<path d="M86 30 Q98 24 110 30 L108 38 Q98 34 88 38 Z" fill="' + o.mask + '"/><ellipse cx="99" cy="33" rx="3.5" ry="3" fill="#fff"/><circle cx="99.6" cy="33" r="1.8" fill="#2b1d22"/>';
    if (o.shades) s += '<path d="M88 30 L110 30" stroke="#222" stroke-width="2.5"/><rect x="91" y="29" width="14" height="10" rx="4" fill="#1d1d2b"/><path d="M93 31 l4 0" stroke="#7fd4ff" stroke-width="2" stroke-linecap="round"/>';
    // hats
    if (o.crown) s += '<path d="M86 22 L88 6 L94 14 L99 2 L104 14 L110 6 L110 22 Z" fill="#ffd34d" stroke="#e0a800" stroke-width="1.5"/><circle cx="99" cy="15" r="2.4" fill="#ff4f9a"/><circle cx="91" cy="17" r="1.6" fill="#4fb3ff"/><circle cx="107" cy="17" r="1.6" fill="#5fd068"/>';
    if (o.hat === "party") s += '<path d="M92 24 L104 -2 L112 26 Z" fill="#4fb3ff" stroke="#fff" stroke-width="1.5"/><g fill="#ffe27a"><circle cx="102" cy="12" r="2"/><circle cx="106" cy="20" r="2"/><circle cx="99" cy="21" r="1.6"/></g><circle cx="104" cy="-2" r="4" fill="#ff5a7a"/>';
    if (o.hat === "wizard") s += '<path d="M84 24 L106 -6 L116 26 Z" fill="#4a3fb5"/><ellipse cx="100" cy="25" rx="20" ry="4" fill="#3a2f95"/><g fill="#ffe27a"><path d="M100 10 l1.5 3 3 1 -3 1 -1.5 3 -1.5 -3 -3 -1 3 -1z"/><circle cx="108" cy="16" r="1.4"/><circle cx="96" cy="19" r="1.2"/></g>';
    // gear on the ground
    if (o.skate) s += '<rect x="22" y="106" width="76" height="7" rx="3.5" fill="#ff5a7a"/><g fill="#333"><circle cx="34" cy="117" r="5"/><circle cx="86" cy="117" r="5"/></g><g fill="#ffd93d"><circle cx="34" cy="117" r="2"/><circle cx="86" cy="117" r="2"/></g>';
    if (o.guitar) s += '<g transform="rotate(-30 60 80)"><path d="M58 30 L64 30 L64 70 L58 70 Z" fill="#8a5a2b"/><ellipse cx="61" cy="80" rx="13" ry="11" fill="#ff4f9a"/><ellipse cx="61" cy="90" rx="15" ry="11" fill="#ff4f9a"/><circle cx="61" cy="83" r="4" fill="#2b1d22"/><rect x="56" y="24" width="10" height="8" rx="2" fill="#2b1d22"/></g>';
    if (o.confetti) s += '<g><rect x="10" y="20" width="5" height="3" fill="#ff5a7a" transform="rotate(30 12 21)"/><rect x="30" y="10" width="5" height="3" fill="#4fb3ff" transform="rotate(-20 32 11)"/><rect x="56" y="18" width="5" height="3" fill="#5fd068"/><rect x="120" y="60" width="5" height="3" fill="#ffd93d" transform="rotate(40 122 61)"/><circle cx="18" cy="40" r="2" fill="#a66bff"/><circle cx="122" cy="20" r="2" fill="#ff9f40"/></g>';
    if (o.stars) s += '<g fill="#ffe27a"><path d="M12 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><path d="M118 70 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z"/><path d="M30 104 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z"/></g>';
    if (o.paper) s = s.replace('</defs>', '</defs><g filter="url(#ffPaper)">') + '</g>';
    return s + '</svg>';
  }

  // little torn paper strips pasted over a shape, slightly lighter and darker, like papier-mache
  var seedN = 1;
  function rnd() { seedN = (seedN * 9301 + 49297) % 233280; return seedN / 233280; }
  function paperStrips(cx, cy, rx, ry, color, k) {
    seedN = k ? 77 : 11;
    var id = "pp" + cx + "_" + cy, out = '<clipPath id="' + id + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/></clipPath><g clip-path="url(#' + id + ')">';
    var n = Math.round(rx * ry / 18);
    for (var i = 0; i < n; i++) {
      var x = cx - rx + rnd() * rx * 2, y = cy - ry + rnd() * ry * 2, w = 7 + rnd() * 9, h = 3 + rnd() * 4, a = Math.round(rnd() * 180);
      var tone = rnd() < 0.5 ? "#ffffff" : "#5a3a60", op = (tone === "#ffffff" ? .25 : .07) + rnd() * .12;
      out += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' l' + w.toFixed(1) + ' ' + (rnd() * 1.5).toFixed(1) + ' l' + (-rnd()).toFixed(1) + ' ' + h.toFixed(1) + ' l' + (-w + 1).toFixed(1) + ' ' + (rnd() * 1.2).toFixed(1) + ' z" fill="' + tone + '" opacity="' + op.toFixed(2) + '" stroke="' + tone + '" stroke-opacity=".25" stroke-width=".4" transform="rotate(' + a + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    return out + '</g>';
  }

  var LIST = {
    rainbow: { name: "Rainbow Sparkle", tier: 10, art: { wings: "#ffd1ea", stars: 1 } },
    skater:  { name: "Cool Skater", tier: 10, art: { body: "#e9dcff", line: "#cdb6f2", shades: 1, skate: 1, mane: ["#4fb3ff", "#a66bff", "#4fb3ff"] }, tap: "zoom" },
    burp:    { name: "Glitter Burp", tier: 10, art: { body: "#ffd6ea", line: "#f5b5d4", goofy: 1, mane: ["#ff5a7a", "#ffd93d", "#ff5a7a"] }, tap: "burp" },
    party:   { name: "Party Pony", tier: 10, art: { body: "#d9fbea", line: "#a9e8c9", hat: "party", confetti: 1, mane: ["#ff9f40", "#ff5a7a", "#ffd93d"] } },
    ballet:  { name: "Twirly Tutu", tier: 10, art: { body: "#fff4fa", tutu: "#ffb3d9", mane: ["#ff8fc8", "#ffd1ea", "#ff8fc8"], stars: 1 }, tap: "twirl" },
    floatie: { name: "Splashy", tier: 10, art: { body: "#dff3ff", line: "#b5dff7", floatie: 1, shades: 1, mane: ["#4fb3ff", "#5fd068", "#4fb3ff"] } },
    pinata:  { name: "Piñata Pal", tier: 10, art: { pinata: 1, body: "#ffd93d", line: "#f0c400", mane: ["#ff5a7a", "#4fb3ff", "#5fd068", "#a66bff"], hoof: "#ff5a7a", confetti: 1 }, tap: "pinata" },
    golden:  { name: "Golden Queen", tier: 20, art: { body: "#ffe9a8", line: "#f0c860", crown: 1, cape: "#c2408a", mane: ["#ffd34d", "#ff9f40", "#fff3b0"], horn: "#fff" } },
    galaxy:  { name: "Galaxy Star", tier: 20, art: { body: "#3b2f7a", line: "#2a1f5c", spots: 1, mane: ["#a66bff", "#4fb3ff", "#ff8fc8"], wings: "#b9a3ff", snout: "#6b5bb5", hoof: "#ffe27a", stars: 1 } },
    hero:    { name: "Super Hoof", tier: 20, art: { body: "#ffffff", cape: "#e8344e", mask: "#4a3fb5", mane: ["#e8344e", "#4fb3ff", "#ffd93d"] }, tap: "fly" },
    wizard:  { name: "Wizzy", tier: 20, art: { body: "#efe6ff", line: "#d3c2f2", hat: "wizard", stars: 1, mane: ["#4a3fb5", "#a66bff", "#4fb3ff"] } },
    rock:    { name: "Rockin' Rosie", tier: 20, art: { body: "#ffe0ec", line: "#f5bcd2", guitar: 1, shades: 1, mane: ["#2b1d22", "#ff4f9a", "#2b1d22"] } },
    molly:   { name: "Molly", tier: 20, rare: 1 },
    pippi:   { name: "Pippi", tier: 20, rare: 1 }
  };

  function svg(id) {
    var f = LIST[id];
    if (!f) return "";
    if (f.rare) {
      var A = window.MollyArt;
      if (!A) return "";
      return id === "molly" ? A.molly({ dress: "pink", crown: 1, glitter: 1 }) : A.pippi({ dress: "gold" });
    }
    return unicorn(f.art);
  }

  window.FancyFriends = {
    LIST: LIST,
    ids: function (tier, rare) { return Object.keys(LIST).filter(function (k) { return LIST[k].tier === tier && !!LIST[k].rare === !!rare; }).map(function (k) { return "*" + k; }); },
    isFancy: function (f) { return typeof f === "string" && f.charAt(0) === "*" && !!LIST[f.slice(1)]; },
    name: function (f) { var x = LIST[String(f).slice(1)]; return x ? x.name : ""; },
    tap: function (f) { var x = LIST[String(f).slice(1)]; return x && x.tap; },
    svg: function (f) { return svg(String(f).slice(1)); }
  };
})();
