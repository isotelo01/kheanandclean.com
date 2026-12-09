// Unicorn Math — fancy prize friends (original art). Saved in the stable as "*id".
(function () {
  var RAINBOW = ["#ff5a7a", "#ff9f40", "#ffd93d", "#5fd068", "#4fb3ff", "#a66bff"];

  // one cute side-view unicorn; options dress it up
  function unicorn(o) {
    o = o || {};
    var body = o.body || "#ffffff", line = o.line || "#e7d6ee", mane = o.mane || RAINBOW, hoof = o.hoof || "#c9a7e8";
    var s = '<svg viewBox="0 0 130 125" xmlns="http://www.w3.org/2000/svg">';
    if (o.cape) s += '<path d="M60 52 Q30 56 14 96 Q40 88 70 92 Z" fill="' + o.cape + '"/>';
    // tail
    s += '<g stroke-linecap="round" fill="none" stroke-width="7">';
    for (var i = 0; i < 4; i++) s += '<path d="M26 66 Q' + (8 - i * 2) + ' ' + (70 + i * 6) + ' ' + (14 + i * 3) + ' ' + (96 + i * 4) + '" stroke="' + mane[(i + 2) % mane.length] + '"/>';
    s += '</g>';
    // legs
    [34, 46, 64, 76].forEach(function (x, n) {
      s += '<rect x="' + x + '" y="78" width="10" height="' + (o.sit ? 18 : 26) + '" rx="5" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>' +
        '<rect x="' + x + '" y="' + (o.sit ? 92 : 100) + '" width="10" height="6" rx="3" fill="' + hoof + '"/>';
    });
    // body
    s += '<ellipse cx="57" cy="70" rx="34" ry="21" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>';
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
    if (o.floatie) s += '<ellipse cx="57" cy="74" rx="40" ry="11" fill="none" stroke="#ff8fc8" stroke-width="10"/><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M28 72 l3 4"/><path d="M50 84 l3 -3"/><path d="M76 83 l2 -4"/><path d="M90 72 l-3 3"/></g>';
    // wings
    if (o.wings) s += '<path d="M52 54 Q40 24 22 30 Q32 38 26 44 Q38 46 34 54 Q46 54 52 58 Z" fill="' + o.wings + '" stroke="#fff" stroke-width="2"/>' +
      '<g fill="#fff"><circle cx="34" cy="38" r="1.6"/><circle cx="42" cy="46" r="1.4"/></g>';
    // neck + head
    s += '<path d="M74 58 Q80 40 86 30 L100 38 Q92 58 88 70 Z" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>' +
      '<ellipse cx="98" cy="36" rx="19" ry="15" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>' +
      '<ellipse cx="113" cy="41" rx="7" ry="6" fill="' + (o.snout || "#ffe3ef") + '"/>';
    // ear + horn
    s += '<path d="M90 24 L92 10 L99 22 Z" fill="' + body + '" stroke="' + line + '" stroke-width="2"/>';
    if (!o.hat) s += '<path d="M101 22 L112 2 L107 25 Z" fill="' + (o.horn || "#ffd34d") + '" stroke="#e8b400" stroke-width="1.5"/><path d="M103 18 L109 15 M104 13 L110 10" stroke="#e8b400" stroke-width="1.5"/>';
    // mane
    for (var m = 0; m < 6; m++) s += '<circle cx="' + (86 - m * 3) + '" cy="' + (22 + m * 7.5) + '" r="7" fill="' + mane[m % mane.length] + '"/>';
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
    return s + '</svg>';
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
