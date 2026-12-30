// Molly's Wonderland — original super-cute characters the kids can play as (big heads, tiny bodies).
(function () {
  function base(o) {
    // o: fur, line, belly, earsBack, earsFront, face, extra (svg strings)
    var s = '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg">';
    s += o.earsBack || '';
    // body, arms, feet
    s += '<ellipse cx="100" cy="222" rx="44" ry="36" fill="' + o.fur + '" stroke="' + o.line + '" stroke-width="2.5"/>' +
      (o.belly ? '<ellipse cx="100" cy="228" rx="26" ry="22" fill="' + o.belly + '"/>' : '') +
      '<ellipse cx="60" cy="214" rx="13" ry="18" fill="' + (o.limb || o.fur) + '" stroke="' + o.line + '" stroke-width="2.5" transform="rotate(25 60 214)"/>' +
      '<ellipse cx="140" cy="214" rx="13" ry="18" fill="' + (o.limb || o.fur) + '" stroke="' + o.line + '" stroke-width="2.5" transform="rotate(-25 140 214)"/>' +
      '<ellipse cx="78" cy="254" rx="20" ry="12" fill="' + (o.limb || o.fur) + '" stroke="' + o.line + '" stroke-width="2.5"/>' +
      '<ellipse cx="122" cy="254" rx="20" ry="12" fill="' + (o.limb || o.fur) + '" stroke="' + o.line + '" stroke-width="2.5"/>';
    s += o.body || '';
    // big round head with a soft shine
    s += '<ellipse cx="100" cy="118" rx="' + (o.hrx || 80) + '" ry="' + (o.hry || 68) + '" fill="' + o.fur + '" stroke="' + o.line + '" stroke-width="2.5"/>' +
      '<ellipse cx="72" cy="80" rx="26" ry="12" fill="#fff" opacity=".45"/>';
    s += o.earsFront || '';
    s += o.face || '';
    // eyes + cheeks (shared; Tevy's unicorns draw their own)
    if (!o.noEyes) s += '<ellipse cx="70" cy="128" rx="8" ry="10" fill="#2b1d22"/><ellipse cx="130" cy="128" rx="8" ry="10" fill="#2b1d22"/>' +
      '<circle cx="72.5" cy="124" r="3" fill="#fff"/><circle cx="132.5" cy="124" r="3" fill="#fff"/>' +
      '<ellipse cx="52" cy="150" rx="13" ry="8" fill="#ff9ec4" opacity=".75"/><ellipse cx="148" cy="150" rx="13" ry="8" fill="#ff9ec4" opacity=".75"/>';
    s += o.top || '';
    return s + '</svg>';
  }
  // Tevy's unicorns (Star, Sparkle and the holiday ones). Each one gets her own head shape, eyes, mouth, cheeks and wings,
  // so they look like different characters, not copies.
  function tevyUni(o) {
    var fur = o.fur || "#ffffff", line = o.line || "#c9c9d6", L = o.maneL, R = o.maneR;
    var blobs = function (pts, c) { var s = ""; pts.forEach(function (q) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + c + '"/>'; }); return s; };
    var side = function (sd, d, fill, stroke) { return '<g transform="translate(' + (100 + sd * 50) + ' 198) scale(' + sd + ' 1)"><path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5" stroke-linejoin="round"/></g>'; };
    var WINGS = {
      cloud: "M0 0 C10 -26 40 -34 52 -18 C64 -22 70 -6 60 2 C70 8 64 22 50 18 C46 30 26 30 18 20 C8 22 0 12 0 0 Z",
      feather: "M0 0 L22 -40 C30 -46 40 -40 34 -30 L54 -44 C62 -48 70 -40 62 -32 L74 -28 C82 -24 78 -14 68 -14 L60 -2 C54 8 40 10 30 6 C18 14 4 10 0 0 Z",
      bat: "M0 0 L20 -34 L30 -16 L48 -38 L54 -14 L76 -28 L70 4 C56 -4 48 10 40 2 C30 12 20 4 14 10 Z",
      heart: "M4 4 C-6 -18 18 -36 34 -16 C50 -36 76 -18 62 6 C54 20 40 26 34 32 C28 26 12 18 4 4 Z",
      icy: "M0 0 L16 -30 L26 -10 L40 -40 L48 -12 L66 -30 L62 0 L74 6 L56 14 L40 10 L28 22 L18 8 Z" };
    var wcol = { cloud: ["#fff", line], feather: ["#fff", line], bat: ["#5b2a86", "#2e1248"], heart: ["#ff8fb8", "#c2185b"], icy: ["#ffffff", "#7fb8e0"] }[o.wings] || ["#fff", line];
    if (o.wingFill) wcol = [o.wingFill, o.wingLine || wcol[1]];
    // texture inside each wing: feather rows, scallops, bones or ice cracks, so the wings don't look flat
    var DET = {
      cloud: '<path d="M14 6 C20 -10 36 -16 46 -8 M20 14 C30 4 44 2 54 8" fill="none" stroke-width="2"/>',
      feather: '<path d="M8 0 C20 -6 30 -14 34 -26 M16 6 C30 0 44 -10 52 -34 M26 8 C40 4 56 -6 66 -18 M36 8 C48 8 60 2 68 -6" fill="none" stroke-width="2"/>' +
        '<path d="M6 4 C14 14 28 14 34 8 C42 14 56 12 62 0" fill="none" stroke-width="1.5" opacity=".7"/>',
      bat: '<path d="M4 2 L20 -34 M10 6 L48 -38 M16 8 L76 -28" fill="none" stroke-width="2.5"/>',
      heart: '<path d="M20 2 C14 -10 26 -20 34 -10 C42 -20 56 -10 48 2 C44 8 38 12 34 16 C30 12 24 8 20 2 Z" fill-opacity=".35" stroke-width="1.5"/>',
      icy: '<path d="M10 0 L24 -14 L30 -6 L42 -24 M30 -6 L46 4 M50 -8 L60 -18" fill="none" stroke-width="1.8"/>' };
    var detCol = o.wingDetail || wcol[1];
    var sideD = function (sd) { return '<g transform="translate(' + (100 + sd * 50) + ' 198) scale(' + sd + ' 1)" stroke="' + detCol + '" fill="' + detCol + '" stroke-linecap="round">' + (DET[o.wings] || '') + (o.wingExtra || '') + '</g>'; };
    var wings = o.wings && o.wings !== "none" ? side(-1, WINGS[o.wings], wcol[0], wcol[1]) + sideD(-1) + side(1, WINGS[o.wings], wcol[0], wcol[1]) + sideD(1) : "";
    var s = base({ fur: fur, line: line, belly: o.belly || "#ffffff", limb: o.limb, noEyes: true, hrx: o.hrx, hry: o.hry,
      earsBack: wings +
        (o.mane !== undefined ? o.mane : (blobs([[34, 96, 22], [26, 124, 22], [30, 152, 20], [42, 176, 16], [48, 74, 20]], L) +      // mane down the left side
        blobs([[166, 96, 22], [174, 124, 22], [170, 152, 20], [158, 176, 16], [152, 74, 20]], R))),                                  // and the right side
      earsFront: o.ears || ('<path d="M56 74 L54 40 L80 60 Z M144 74 L146 40 L120 60 Z" fill="' + fur + '" stroke="' + line + '" stroke-width="2.5"/>'),
      face: (o.cheeks !== undefined ? o.cheeks : '<ellipse cx="52" cy="150" rx="13" ry="8" fill="#ff9ec4" opacity=".75"/><ellipse cx="148" cy="150" rx="13" ry="8" fill="#ff9ec4" opacity=".75"/>') +
        (o.mouth || '<path d="M90 150 Q95 157 100 150 Q105 157 110 150" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/>') + (o.extra || ""),
      top: (o.bangs !== undefined ? o.bangs : blobs([[78, 60, 13], [92, 52, 13], [108, 52, 13], [122, 60, 13]], L)) +   // fluffy bangs
        (o.hat || o.hornSvg || ('<path d="M90 56 L100 6 L110 56 Z" fill="' + (o.horn || "#fff6c9") + '" stroke="#d6b84a" stroke-width="2"/>' +
          '<g stroke="#e6c95a" stroke-width="2.5"><path d="M93 44 L107 39"/><path d="M95 32 L105 28"/><path d="M97 20 L103 17"/></g>')) +
        (o.eyes || '') + (o.prop || '') });
    if (o.tiny) s = s.replace(/(<svg[^>]*>)/, '$1<g transform="translate(16 46) scale(.84)">').replace(/<\/svg>$/, '</g></svg>');   // Tiny Frost really is tiny
    return s;
  }
  // eye styles for Tevy's unicorns
  var TE = {
    // big round eyes with a pink sparkle ring and lashes
    lashes: '<circle cx="68" cy="126" r="18" fill="#2b1d22"/><circle cx="132" cy="126" r="18" fill="#2b1d22"/><circle cx="68" cy="131" r="9" fill="#ff6fa8" opacity=".55"/><circle cx="132" cy="131" r="9" fill="#ff6fa8" opacity=".55"/>' +
      '<circle cx="74" cy="118" r="7" fill="#fff"/><circle cx="138" cy="118" r="7" fill="#fff"/><circle cx="63" cy="134" r="3" fill="#fff"/><circle cx="127" cy="134" r="3" fill="#fff"/>' +
      '<g stroke="#2b1d22" stroke-width="3.5" stroke-linecap="round"><path d="M52 116 L42 108"/><path d="M55 110 L48 99"/><path d="M148 116 L158 108"/><path d="M145 110 L152 99"/></g>',
    // stars in her eyes
    stars: '<ellipse cx="72" cy="124" rx="15" ry="18" fill="#2b1d22"/><ellipse cx="128" cy="124" rx="15" ry="18" fill="#2b1d22"/>' +
      '<path d="M72 111 l3.5 9 9 3.5 -9 3.5 -3.5 9 -3.5 -9 -9 -3.5 9 -3.5z M128 111 l3.5 9 9 3.5 -9 3.5 -3.5 9 -3.5 -9 -9 -3.5 9 -3.5z" fill="#fff6a0"/>',
    // happy closed eyes ^ ^
    closed: '<g stroke="#2b1d22" stroke-width="5" fill="none" stroke-linecap="round"><path d="M56 130 Q70 112 84 130"/><path d="M116 130 Q130 112 144 130"/></g>',
    // pumpkin eyes: friendly glowing triangles
    pumpkin: '<path d="M56 136 L70 110 L84 136 Z M116 136 L130 110 L144 136 Z" fill="#3b1a05" stroke="#3b1a05" stroke-width="4" stroke-linejoin="round"/><circle cx="70" cy="126" r="4" fill="#ffd23f"/><circle cx="130" cy="126" r="4" fill="#ffd23f"/>',
    // goofy turkey eyes: one big, one small
    goofy: '<circle cx="68" cy="122" r="20" fill="#fff" stroke="#2b1d22" stroke-width="3"/><circle cx="134" cy="126" r="14" fill="#fff" stroke="#2b1d22" stroke-width="3"/>' +
      '<circle cx="72" cy="126" r="9" fill="#2b1d22"/><circle cx="130" cy="129" r="7" fill="#2b1d22"/><circle cx="75" cy="122" r="3" fill="#fff"/><circle cx="132" cy="126" r="2.5" fill="#fff"/>',
    // heart eyes
    hearts: '<path d="M70 120 C64 108 50 112 52 124 C54 134 66 140 70 146 C74 140 86 134 88 124 C90 112 76 108 70 120Z M130 120 C124 108 110 112 112 124 C114 134 126 140 130 146 C134 140 146 134 148 124 C150 112 136 108 130 120Z" fill="#e91e63"/>' +
      '<circle cx="62" cy="120" r="3.5" fill="#fff"/><circle cx="122" cy="120" r="3.5" fill="#fff"/>',
    // puppy eyes: round, with a brown spot around one and little eyebrows
    puppy: '<ellipse cx="132" cy="126" rx="26" ry="24" fill="#b9784a" opacity=".8"/>' +
      '<circle cx="70" cy="128" r="13" fill="#2b1d22"/><circle cx="130" cy="128" r="13" fill="#2b1d22"/><circle cx="74" cy="123" r="4.5" fill="#fff"/><circle cx="134" cy="123" r="4.5" fill="#fff"/>' +
      '<g stroke="#8a5326" stroke-width="4" stroke-linecap="round"><path d="M60 106 Q70 100 80 105"/><path d="M120 105 Q130 100 140 106"/></g>'
  };
  var smile = '<path d="M90 150 Q95 157 100 150 Q105 157 110 150" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/>';

  /* ---- Tevy's clothes (see CHARS.tevy) ---- each one is the whole outfit: top, bottoms and shoes. */
  var TEVY_SK = "#e2a97f", TEVY_SL = "#bf7f55", RAIN = ["#ff4f6d", "#ff9a3c", "#ffd93d", "#4fcf70", "#3fa9f5", "#a05ce0"];
  var TEVY_LOCKS = '<path d="M150 82 C172 100 174 128 167 150 C161 170 173 184 164 204 C159 219 149 226 140 222 C150 206 141 190 148 171 C157 148 158 114 150 82Z" fill="#211713" stroke="#120b08" stroke-width="2" stroke-linejoin="round"/><path d="M160 112 Q164 140 156 162 Q150 182 156 202" stroke="#5a4238" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M36 112 C27 130 33 146 27 164 C22 182 33 194 29 212 C35 223 47 222 51 211 C46 196 54 184 47 166 C40 148 43 130 36 112Z" fill="#211713" stroke="#120b08" stroke-width="2" stroke-linejoin="round"/><path d="M35 140 Q38 156 36 170 Q35 188 41 204" stroke="#5a4238" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>';
  function tHeart(x, y, s, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 7 C-10 -1 -8 -8 -4 -8 C-2 -8 0 -6 0 -4 C0 -6 2 -8 4 -8 C8 -8 10 -1 0 7Z" fill="' + c + '"/>'; }
  function tShoes(c, e, h) { return [82, 118].map(function (x) { return '<path d="M' + (x - 16) + ' 264 Q' + (x - 17) + ' 249 ' + (x - 4) + ' 248 L' + (x + 4) + ' 248 Q' + (x + 17) + ' 249 ' + (x + 16) + ' 264Z" fill="' + c + '" stroke="' + e + '" stroke-width="2"/><rect x="' + (x - 17) + '" y="262" width="34" height="5" rx="2" fill="#fff" stroke="' + e + '" stroke-width="1.5"/>' + (h || tHeart(x, 256, .78, "#ff3f7f")); }).join(""); }
  function tPants(c, e) { return '<path d="M69 230 Q100 242 131 230 L128 251 Q116 255 104 251 L100 243 L96 251 Q84 255 72 251Z" fill="' + c + '" stroke="' + e + '" stroke-width="2.5" stroke-linejoin="round"/>'; }
  function tTop(c, e) {
    return '<circle cx="53" cy="235" r="7.5" fill="' + TEVY_SK + '" stroke="' + TEVY_SL + '" stroke-width="2"/><circle cx="147" cy="235" r="7.5" fill="' + TEVY_SK + '" stroke="' + TEVY_SL + '" stroke-width="2"/><ellipse cx="61" cy="213" rx="11" ry="21" fill="' + c + '" stroke="' + e + '" stroke-width="2.5" transform="rotate(20 61 213)"/><ellipse cx="139" cy="213" rx="11" ry="21" fill="' + c + '" stroke="' + e + '" stroke-width="2.5" transform="rotate(-20 139 213)"/>' +
      '<path d="M71 195 Q100 185 129 195 L135 236 Q100 248 65 236Z" fill="' + c + '" stroke="' + e + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M87 192 Q100 200 113 192" fill="none" stroke="' + e + '" stroke-width="3" stroke-linecap="round"/>'; }
  function tevyWear(k) {
    var jeans = tPants("#4a78c2", "#2c4f8c"), out = "";
    if (k === "overalls") return jeans + tTop("#ffe27a", "#d9a92c") + '<path d="M80 212 H120 L134 236 Q100 248 66 236Z" fill="#4a78c2" stroke="#2c4f8c" stroke-width="2.5" stroke-linejoin="round"/><path d="M83 213 L77 194 M117 213 L123 194" stroke="#4a78c2" stroke-width="7"/><rect x="89" y="219" width="22" height="14" rx="3" fill="#6d97dc" stroke="#2c4f8c" stroke-width="1.5"/><circle cx="83" cy="214" r="3.5" fill="#ffd34d"/><circle cx="117" cy="214" r="3.5" fill="#ffd34d"/>' + tShoes("#ff7ab8", "#c94f8c", " ");
    if (k === "hoodie") return jeans + tTop("#7fd6c2", "#3f9c88") + '<path d="M82 192 Q100 212 118 192" fill="none" stroke="#3f9c88" stroke-width="6" stroke-linecap="round"/><path d="M94 202 V214 M106 202 V214" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M82 226 H118 L122 240 Q100 245 78 240Z" fill="#62bfab" stroke="#3f9c88" stroke-width="1.5"/>' + tShoes("#ffffff", "#8a93a6");
    if (k === "dress") { out = tPants("#5b3fa8", "#3f2a7d") + tTop("#ff8fc0", "#d65a94") + '<path d="M70 214 Q100 222 130 214 L148 246 Q100 260 52 246Z" fill="#fff" stroke="#d65a94" stroke-width="2.5"/>';
      RAIN.forEach(function (c, i) { var y = 219 + i * 5, w = 31 + i * 2.7; out += '<path d="M' + (100 - w) + ' ' + y + ' Q100 ' + (y + 9) + ' ' + (100 + w) + ' ' + y + '" fill="none" stroke="' + c + '" stroke-width="5"/>'; }); return out + tShoes("#a05ce0", "#6d35a8", " "); }
    if (k === "stripes") { out = tPants("#2b3a69", "#1a2547") + tTop("#ffffff", "#c9b8d8"); [203, 212, 221, 230].forEach(function (y, i) { out += '<path d="M' + (71 - i * 1.3) + ' ' + y + ' Q100 ' + (y + 8) + ' ' + (129 + i * 1.3) + ' ' + y + '" fill="none" stroke="' + RAIN[[0, 2, 3, 4][i]] + '" stroke-width="4.5"/>'; }); return out + tShoes("#ffd93d", "#c99a10", " "); }
    if (k === "sporty") return tPants("#26303f", "#111823") + tTop("#a05ce0", "#6d35a8") + '<path d="M55 200 L48 226 M145 200 L152 226" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M100 206 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="#ffd93d" stroke="#d99a00" stroke-width="1.5"/>' + tShoes("#3fa9f5", "#1f6fb0", " ");
    out = jeans + tTop("#fff7fb", "#e59cc0");   // "hearts": the one she picked
    RAIN.forEach(function (c, i) { out += tHeart(100, 218 - i * .35, 2.15 - i * .34, c); });
    [[76, 206, RAIN[4]], [124, 206, RAIN[3]], [75, 230, RAIN[2]], [125, 230, RAIN[1]], [57, 214, RAIN[5]], [143, 214, RAIN[0]]].forEach(function (h) { out += tHeart(h[0], h[1], .55, h[2]); });
    return out + tShoes("#fff0f7", "#e0608f");
  }
  var CHARS = {
    kitty: { name: "Peaches", animal: "kitty", art: function () {
      return base({ fur: "#ffd7b5", line: "#f0b88a", belly: "#fff1e4",
        earsBack: '<path d="M34 92 L40 30 L84 62 Z M166 92 L160 30 L116 62 Z" fill="#ffd7b5" stroke="#f0b88a" stroke-width="2.5"/><path d="M44 78 L47 44 L72 62 Z M156 78 L153 44 L128 62 Z" fill="#ffb3c8"/>',
        face: '<g stroke="#f0a060" stroke-width="5" stroke-linecap="round"><path d="M88 58 l2 14"/><path d="M100 54 v16"/><path d="M112 58 l-2 14"/></g>' +
          '<ellipse cx="100" cy="143" rx="5" ry="3.5" fill="#ff7aa8"/>' + smile +
          '<g stroke="#c98a5e" stroke-width="2" stroke-linecap="round"><path d="M38 136 l-22 -4"/><path d="M38 144 l-22 2"/><path d="M162 136 l22 -4"/><path d="M162 144 l22 2"/></g>',
        top: '<g transform="translate(136 66)"><circle r="7" fill="#ffe27a"/><g fill="#8fd3ff"><circle cx="0" cy="-12" r="8"/><circle cx="11" cy="-4" r="8"/><circle cx="7" cy="10" r="8"/><circle cx="-7" cy="10" r="8"/><circle cx="-11" cy="-4" r="8"/></g><circle r="6" fill="#ffe27a"/></g>' });
    } },
    puppy: { name: "Biscuit", animal: "puppy", art: function () {
      return base({ fur: "#fff3df", line: "#e6cfa8", belly: "#ffffff",
        earsFront: '<ellipse cx="30" cy="122" rx="22" ry="44" fill="#c98a5e" transform="rotate(14 30 122)"/><ellipse cx="170" cy="122" rx="22" ry="44" fill="#c98a5e" transform="rotate(-14 170 122)"/>',
        face: '<ellipse cx="128" cy="126" rx="20" ry="18" fill="#e8c49a" opacity=".8"/><ellipse cx="100" cy="146" rx="9" ry="6" fill="#2b1d22"/>' +
          '<path d="M100 152 v6" stroke="#2b1d22" stroke-width="3"/><path d="M88 158 Q100 168 112 158" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M96 162 q4 10 8 0" fill="#ff7aa8"/>',
        body: '<path d="M62 192 Q100 206 138 192 L136 202 Q100 216 64 202 Z" fill="#4fb3ff"/><circle cx="100" cy="212" r="7" fill="#ffd34d" stroke="#e0a800" stroke-width="2"/>' });
    } },
    panda: { name: "Bamboo", animal: "panda", art: function () {
      return base({ fur: "#ffffff", line: "#d9d4e0", limb: "#3a3340",
        earsBack: '<circle cx="42" cy="64" r="24" fill="#3a3340"/><circle cx="158" cy="64" r="24" fill="#3a3340"/>',
        face: '<ellipse cx="68" cy="130" rx="20" ry="25" fill="#3a3340" transform="rotate(25 68 130)"/><ellipse cx="132" cy="130" rx="20" ry="25" fill="#3a3340" transform="rotate(-25 132 130)"/>' +
          '<ellipse cx="100" cy="146" rx="7" ry="5" fill="#2b1d22"/>' + smile,
        body: '<g transform="translate(146 206) rotate(-20)"><rect x="-4" y="-40" width="8" height="60" rx="3" fill="#6cc96c"/><path d="M4 -30 q18 -10 22 4 q-14 2 -22 -4z M-4 -14 q-18 -8 -22 6 q14 2 22 -6z" fill="#8ee08e"/></g>',
        top: '<circle cx="70" cy="128" r="0"/>' });
    } },
    duck: { name: "Puddles", animal: "duckling", art: function () {
      return base({ fur: "#ffe46b", line: "#f0c400", belly: "#fff3b0",
        face: '<ellipse cx="100" cy="150" rx="22" ry="10" fill="#ff9a2e"/><path d="M80 150 Q100 156 120 150" stroke="#e07a10" stroke-width="2" fill="none"/>',
        body: '<ellipse cx="54" cy="212" rx="12" ry="22" fill="#ffd21f" transform="rotate(30 54 212)"/><ellipse cx="146" cy="212" rx="12" ry="22" fill="#ffd21f" transform="rotate(-30 146 212)"/>',
        top: '<path d="M100 52 Q92 30 82 38 M100 52 Q100 24 110 30" stroke="#f0c400" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<g transform="translate(100 56)"><path d="M-40 0 Q0 -36 40 0 Z" fill="#4fb3ff"/><rect x="-46" y="-4" width="92" height="10" rx="5" fill="#fff"/><path d="M-6 -16 h12" stroke="#fff" stroke-width="4"/></g>' });
    } },
    lamb: { name: "Cloudy", animal: "lamb", art: function () {
      var puffs = '';
      [[40, 90], [60, 62], [92, 52], [126, 56], [156, 76], [168, 110], [32, 122]].forEach(function (p) { puffs += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="#fffaf2" stroke="#eadfcf" stroke-width="2.5"/>'; });
      return base({ fur: "#fff1f4", line: "#f0d6dc", limb: "#a9879a",
        earsBack: puffs + '<ellipse cx="24" cy="134" rx="22" ry="11" fill="#fff1f4" stroke="#f0d6dc" stroke-width="2.5" transform="rotate(-25 24 134)"/><ellipse cx="176" cy="134" rx="22" ry="11" fill="#fff1f4" stroke="#f0d6dc" stroke-width="2.5" transform="rotate(25 176 134)"/>',
        body: '<g fill="#fffaf2" stroke="#eadfcf" stroke-width="2"><circle cx="78" cy="210" r="14"/><circle cx="100" cy="204" r="15"/><circle cx="122" cy="210" r="14"/><circle cx="90" cy="230" r="14"/><circle cx="112" cy="230" r="14"/></g>',
        face: '<ellipse cx="100" cy="144" rx="6" ry="4" fill="#ff7aa8"/>' + smile,
        top: '<g fill="#fffaf2" stroke="#eadfcf" stroke-width="2.5"><circle cx="84" cy="62" r="16"/><circle cx="104" cy="54" r="17"/><circle cx="122" cy="64" r="15"/></g><path d="M118 52 l6 -10 l6 10 z" fill="#ff8fc8"/>' });
    } },
    alicorn: { name: "Rainbow", animal: "alicorn", art: function () {
      // white alicorn with a rainbow mane, gold horn, little wings, and Molly's sparkly face
      var mane = '', cols = ["#ff8fc8", "#7fe0a0", "#7cc4ff", "#ff8fc8", "#7fe0a0"];
      [[150, 64], [168, 88], [176, 116], [172, 146], [160, 170]].forEach(function (p, i) { mane += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="20" fill="' + cols[i] + '"/>'; });
      return base({ fur: "#ffffff", line: "#e2d6f5", limb: "#f1e8ff", belly: "#fbf6ff",
        earsBack: '<g fill="#ffffff" stroke="#e2d6f5" stroke-width="2.5">' +
            '<path d="M58 200 Q14 168 10 196 Q20 204 30 202 Q18 214 34 218 Q42 214 50 212 Q48 224 62 222 Z"/>' +
            '<path d="M142 200 Q186 168 190 196 Q180 204 170 202 Q182 214 166 218 Q158 214 150 212 Q152 224 138 222 Z"/></g>' +
          '<path d="M50 84 L58 26 L92 60 Z M150 84 L142 26 L108 60 Z" fill="#ffffff" stroke="#e2d6f5" stroke-width="2.5"/><path d="M60 72 L63 42 L82 60 Z M140 72 L137 42 L118 60 Z" fill="#ffc6e0"/>' + mane,
        top: '<path d="M90 60 L100 6 L110 60 Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/>' +
          '<g stroke="#e0a800" stroke-width="2.5" fill="none"><path d="M92 50 L108 44"/><path d="M94 38 L106 32"/><path d="M96 26 L104 21"/></g>' +
          '<circle cx="74" cy="66" r="16" fill="#ff8fc8"/><circle cx="96" cy="64" r="13" fill="#7fe0a0"/><circle cx="58" cy="80" r="12" fill="#7cc4ff"/>' +
          // Molly's face: big eyes with two sparkles, open smile with a tongue
          '<ellipse cx="70" cy="128" rx="11" ry="13" fill="#2b1d22"/><ellipse cx="130" cy="128" rx="11" ry="13" fill="#2b1d22"/>' +
          '<circle cx="74" cy="122" r="4" fill="#fff"/><circle cx="134" cy="122" r="4" fill="#fff"/><circle cx="66" cy="134" r="2" fill="#fff"/><circle cx="126" cy="134" r="2" fill="#fff"/>' +
          '<path d="M88 146 Q100 166 112 146 Z" fill="#8a2342"/><ellipse cx="100" cy="155" rx="6" ry="4" fill="#ff7fa8"/>' });
    } },
    /* Lavender Sparkle, by Isabel: from Isabel's purple unicorn plushie. Fluffy lavender fur, white fluffy muzzle, pink heart nose, sparkly purple horn,
       hot pink tuft of mane, big glittery eyes with lashes, a rainbow bead necklace with a little unicorn charm, and a bead bracelet. */
    lavender: { name: "Lavender Sparkle", animal: "unicorn", art: function () {
      var beads = "", cols = ["#ff5a7a", "#ffd93d", "#5fd068", "#4fb3ff", "#a66bff", "#ff8fc8"];
      // her necklace glows: a soft light pulses behind each bead, one after another, like it's sparkling
      for (var i = 0; i <= 12; i++) { var a = Math.PI * (0.08 + 0.84 * i / 12), bx = (100 - Math.cos(a) * 40).toFixed(1), by = (186 + Math.sin(a) * 22).toFixed(1);
        beads += '<circle cx="' + bx + '" cy="' + by + '" r="9" fill="' + cols[i % 6] + '" opacity=".15"><animate attributeName="opacity" values=".1;.75;.1" dur="1.8s" begin="' + (i * 0.14).toFixed(2) + 's" repeatCount="indefinite"/></circle>' +
          '<circle cx="' + bx + '" cy="' + by + '" r="4.6" fill="' + cols[i % 6] + '" stroke="#fff" stroke-width="1"/><circle cx="' + (bx - 1.5) + '" cy="' + (by - 1.5) + '" r="1.4" fill="#fff" opacity=".9"/>'; }
      var brace = ""; for (var j = 0; j < 5; j++) brace += '<circle cx="' + (132 + j * 4.5) + '" cy="' + (226 - j * 2) + '" r="3" fill="' + cols[(j + 2) % 6] + '"/>';
      var fluff = ""; [[70, 156], [78, 144], [100, 140], [122, 144], [130, 156], [122, 170], [100, 176], [78, 170]].forEach(function (q) { fluff += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="13"/>'; });
      return base({ fur: "#c9a8f0", line: "#a585d6", limb: "#c9a8f0", belly: "#d9c2f7",
        earsFront: '<path d="M46 92 L44 34 L86 66 Z M154 92 L156 34 L114 66 Z" fill="#c9a8f0" stroke="#a585d6" stroke-width="2.5"/>' +
          '<path d="M54 80 L53 48 L76 66 Z" fill="#9fd3ff"/><path d="M146 80 L147 48 L124 66 Z" fill="#ffb3e0"/>',
        face: '<g fill="#ffffff">' + fluff + '<ellipse cx="100" cy="158" rx="30" ry="20"/></g>' +
          '<path d="M100 150 C94 140 84 146 90 153 L100 162 L110 153 C116 146 106 140 100 150Z" fill="#ff6fa8"/>' +
          '<path d="M92 168 Q100 174 108 168" stroke="#a5527a" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
        top: // hot pink tuft, then the sparkly purple horn
          '<g stroke="#ff2f8f" stroke-width="9" stroke-linecap="round"><path d="M84 62 L72 30"/><path d="M90 58 L84 22"/><path d="M98 56 L98 18"/><path d="M106 58 L114 24"/><path d="M112 62 L126 32"/></g>' +
          '<path d="M90 58 L104 4 L114 56 Z" fill="#b38be8" stroke="#8a63c9" stroke-width="2"/>' +
          '<g stroke="#e6d6ff" stroke-width="2.5" fill="none"><path d="M93 46 L111 40"/><path d="M96 32 L109 27"/><path d="M99 20 L106 16"/></g>' +
          '<g fill="#fff"><circle cx="102" cy="36" r="1.6"/><circle cx="106" cy="48" r="1.4"/><circle cx="100" cy="24" r="1.2"/></g>' +
          '<circle cx="118" cy="62" r="7" fill="#ffe27a"/><circle cx="118" cy="62" r="3" fill="#ff9a2e"/>' +   // little yellow flower clip
          // big glittery eyes: silver sparkle ring, dark eye, shine, lashes
          '<circle cx="70" cy="122" r="17" fill="#e6e6f2" stroke="#b9b9d0" stroke-width="2"/><circle cx="130" cy="122" r="17" fill="#e6e6f2" stroke="#b9b9d0" stroke-width="2"/>' +
          '<circle cx="70" cy="123" r="12" fill="#2b1d22"/><circle cx="130" cy="123" r="12" fill="#2b1d22"/>' +
          '<circle cx="74" cy="118" r="4" fill="#fff"/><circle cx="134" cy="118" r="4" fill="#fff"/><circle cx="66" cy="128" r="2" fill="#fff"/><circle cx="126" cy="128" r="2" fill="#fff"/>' +
          '<g stroke="#2b1d22" stroke-width="3" stroke-linecap="round"><path d="M56 112 L46 104"/><path d="M60 106 L54 96"/><path d="M144 112 L154 104"/><path d="M140 106 L146 96"/></g>' +
          '<g fill="#fff" opacity=".8"><circle cx="58" cy="122" r="1.2"/><circle cx="82" cy="116" r="1.2"/><circle cx="118" cy="130" r="1.2"/><circle cx="142" cy="120" r="1.2"/></g>' +
          beads +   // rainbow bead necklace + unicorn charm
          '<circle cx="100" cy="212" r="15" fill="#fff6b0" opacity=".2"><animate attributeName="opacity" values=".1;.8;.1" dur="1.8s" repeatCount="indefinite"/></circle>' +
          '<path d="M114 200 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#ffe27a"><animate attributeName="opacity" values="0;1;0" dur="1.2s" repeatCount="indefinite"/></path>' +
          '<circle cx="100" cy="212" r="9" fill="#fff" stroke="#ffd23f" stroke-width="2"/><path d="M93 214 Q100 202 107 214" stroke="#ff8fc8" stroke-width="2.5" fill="none"/><path d="M95 216 Q100 208 105 216" stroke="#7cc4ff" stroke-width="2" fill="none"/>' +
          brace });
    } },
    /* Star and Sparkle, by Tevy: unicorn sisters from Tevy's drawing. White and fluffy with little wings and big shiny eyes.
       Star has green and blue hair; Sparkle has green hair and stars in her eyes. */
    star: { name: "Star", animal: "unicorn", art: function () { return tevyUni({ maneL: "#5fd068", maneR: "#3fc1c9", hrx: 86, hry: 66, wings: "cloud", eyes: TE.lashes,
      prop: '<path d="M146 222 L168 172" stroke="#d6b84a" stroke-width="5" stroke-linecap="round"/><path d="M170 150 l6 13 14 2 -10 10 3 14 -13 -7 -13 7 3 -14 -10 -10 14 -2z" fill="#ffd23f" stroke="#d69a00" stroke-width="2"/>' +
        '<path d="M100 -2 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffd23f" stroke="#d69a00" stroke-width="1.5"/>',
      mouth: '<path d="M86 150 Q100 172 114 150 Z" fill="#8a2342" stroke="#2b1d22" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="100" cy="161" rx="7" ry="4" fill="#ff7fa8"/>' }); } },
    sparkle: { name: "Sparkle", animal: "unicorn", art: function () { return tevyUni({ maneL: "#7ddf6a", maneR: "#7ddf6a", hrx: 72, hry: 74, wings: "feather", eyes: TE.stars, horn: "#fff6a0",
      prop: '<path d="M30 30 l3.0 7.0 7.0 3.0 -7.0 3.0 -3.0 7.0 -3.0 -7.0 -7.0 -3.0 7.0 -3.0z" fill="#ffd23f"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="0s" repeatCount="indefinite"/></path><path d="M176 26 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4z" fill="#9fe6ff"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="0.5s" repeatCount="indefinite"/></path><path d="M188 141 l2.6999999999999997 6.3 6.3 2.6999999999999997 -6.3 2.6999999999999997 -2.6999999999999997 6.3 -2.6999999999999997 -6.3 -6.3 -2.6999999999999997 6.3 -2.6999999999999997z" fill="#ffd23f"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="1s" repeatCount="indefinite"/></path><path d="M14 163 l2.1 4.8999999999999995 4.8999999999999995 2.1 -4.8999999999999995 2.1 -2.1 4.8999999999999995 -2.1 -4.8999999999999995 -4.8999999999999995 -2.1 4.8999999999999995 -2.1z" fill="#c6a6ff"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="0.3s" repeatCount="indefinite"/></path><path d="M60 233 l2.1 4.8999999999999995 4.8999999999999995 2.1 -4.8999999999999995 2.1 -2.1 4.8999999999999995 -2.1 -4.8999999999999995 -4.8999999999999995 -2.1 4.8999999999999995 -2.1z" fill="#9fe6ff"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="0.8s" repeatCount="indefinite"/></path><path d="M150 242 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4z" fill="#ffd23f"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="1.2s" repeatCount="indefinite"/></path>' +
        '<g fill="#fff"><circle cx="97" cy="40" r="1.8"/><circle cx="103" cy="28" r="1.5"/><circle cx="99" cy="18" r="1.3"/></g>',
      cheeks: '<g fill="#ffd23f"><path d="M50 150 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><path d="M150 150 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><circle cx="58" cy="160" r="2"/><circle cx="142" cy="160" r="2"/></g>',
      mouth: '<ellipse cx="100" cy="154" rx="6" ry="7" fill="#8a2342" stroke="#2b1d22" stroke-width="2.5"/>' }); } },
    /* Tiny Frost, by Tevy: the Christmas unicorn. Only comes to Wonderland at Christmas time. Icy blue, snowy mane, Santa hat, snowflakes. */
    tinyfrost: { name: "Tiny Frost", animal: "unicorn", season: "christmas", art: function () {
      return tevyUni({ fur: "#e3f4ff", line: "#9ccbe8", maneL: "#ffffff", maneR: "#bfe6ff", horn: "#bfe6ff", tiny: true, hrx: 76, hry: 62, wings: "icy", eyes: TE.closed,
        prop: '<path d="M146 236 L150 176 Q152 158 168 160 Q182 164 178 180" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>' +
          '<path d="M146 236 L150 176 Q152 158 168 160 Q182 164 178 180" stroke="#e53935" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="7 7"/>',
        cheeks: '<ellipse cx="54" cy="148" rx="12" ry="7" fill="#9fd3ff"/><ellipse cx="146" cy="148" rx="12" ry="7" fill="#9fd3ff"/>',
        mouth: '<path d="M93 150 Q100 160 107 150" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<path d="M62 178 Q100 196 138 178 L136 192 Q100 208 64 192 Z" fill="#e53935"/><path d="M118 190 L126 222 L112 220 Z" fill="#e53935"/><g stroke="#fff" stroke-width="3"><path d="M78 186 v8"/><path d="M100 190 v8"/><path d="M122 186 v8"/></g>',
        hat: '<g transform="rotate(-16 100 50)"><path d="M58 66 Q100 -10 150 58 Z" fill="#e53935" stroke="#a11d1d" stroke-width="2.5"/><circle cx="104" cy="8" r="12" fill="#fff"/>' +
          '<rect x="52" y="56" width="104" height="18" rx="9" fill="#fff"/></g>',
        extra: '<g fill="#fff" stroke="#9ccbe8" stroke-width="1"><path d="M40 196 l4 10 l10 -4 l-4 10 l10 4 l-10 4 l4 10 l-10 -4 l-4 10 l-4 -10 l-10 4 l4 -10 l-10 -4 l10 -4 l-4 -10 l10 4 z"/><path d="M166 182 l3 7 l7 -3 l-3 7 l7 3 l-7 3 l3 7 l-7 -3 l-3 7 l-3 -7 l-7 3 l3 -7 l-7 -3 l7 -3 l-3 -7 l7 3 z"/></g>' });
    } },
    /* Pumpkin, by Tevy: the Halloween unicorn. Orange like a pumpkin, with pumpkin ridges, a green stem and leaf, and a jack-o'-lantern smile. Only comes at Halloween. */
    pumpkin: { name: "Pumpkin", animal: "unicorn", season: "halloween", art: function () {
      return tevyUni({ fur: "#ff9a3c", line: "#d4661a", maneL: "#e8741f", maneR: "#e8741f", hrx: 90, hry: 60, wings: "bat", eyes: TE.pumpkin, mane: "", cheeks: "",
        hornSvg: '<path d="M88 60 L112 60 L100 8 Z" fill="#fff"/><path d="M88 60 L112 60 L107.5 40 L92.5 40 Z" fill="#ffc21a"/><path d="M92.5 40 L107.5 40 L104 24 L96 24 Z" fill="#ff8a2a"/><path d="M88 60 L100 8 L112 60 Z" fill="none" stroke="#c97a10" stroke-width="2" stroke-linejoin="round"/>',
        prop: '<path d="M140 206 Q160 176 180 206" stroke="#3b1a05" stroke-width="3" fill="none"/><ellipse cx="160" cy="222" rx="22" ry="18" fill="#ff8a2a" stroke="#c9550f" stroke-width="2.5"/>' +
          '<path d="M150 216 l4 -6 4 6z M162 216 l4 -6 4 6z" fill="#3b1a05"/><path d="M150 226 Q160 234 170 226" stroke="#3b1a05" stroke-width="3" fill="none"/>' +
          '<circle cx="150" cy="204" r="5" fill="#ff5a7a"/><circle cx="162" cy="202" r="5" fill="#5fd068"/><circle cx="172" cy="205" r="5" fill="#a66bff"/>',
        mouth: '<path d="M70 150 L80 158 L90 150 L100 160 L110 150 L120 158 L130 150 Q100 184 70 150Z" fill="#3b1a05"/>',
        bangs: '<g fill="none" stroke="#e07a24" stroke-width="3"><path d="M70 66 Q60 118 72 176"/><path d="M130 66 Q140 118 128 176"/></g>' +
          '<path d="M96 54 Q94 40 104 32" stroke="#3f8f2e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M104 40 C116 28 132 34 128 44 C120 48 110 46 104 40Z" fill="#5fd068"/>',
        extra: '' });
    } },
    /* Gobbles, by Tevy: the Thanksgiving unicorn who looks like a turkey. Brown, with a big fan of red, orange and yellow tail feathers behind her. Only comes at Thanksgiving. */
    gobbles: { name: "Gobbles", animal: "unicorn", season: "thanksgiving", art: function () {
      var fan = "", cols = ["#e53935", "#ff8a2a", "#ffc21a", "#8d5a2b", "#e53935", "#ff8a2a", "#ffc21a", "#8d5a2b", "#e53935"];
      for (var i = 0; i < 9; i++) { var a = Math.PI * (1.05 + i * 0.1125), x = (100 + Math.cos(a) * 92).toFixed(1), y = (150 + Math.sin(a) * 92).toFixed(1);
        fan += '<ellipse cx="' + x + '" cy="' + y + '" rx="22" ry="44" fill="' + cols[i] + '" stroke="#6b3d14" stroke-width="2" transform="rotate(' + (a * 180 / Math.PI + 90).toFixed(1) + ' ' + x + ' ' + y + ')"/>'; }
      return tevyUni({ fur: "#c08048", line: "#8a5326", maneL: "#8d5a2b", maneR: "#8d5a2b", mane: fan, bangs: "", hrx: 72, hry: 66, wings: "none", eyes: TE.goofy, limb: "#ffb02e", cheeks: "",
        hat: '<g transform="rotate(-8 100 50)"><rect x="64" y="52" width="72" height="10" rx="4" fill="#2b2b2b"/><path d="M76 54 L80 10 L120 10 L124 54 Z" fill="#2b2b2b"/><rect x="78" y="38" width="44" height="9" fill="#8d5a2b"/>' +
          '<rect x="92" y="35" width="16" height="15" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M100 10 L104 -6" stroke="#ffd23f" stroke-width="0"/></g>',
        prop: '<ellipse cx="158" cy="226" rx="26" ry="10" fill="#f2d3a0" stroke="#b07a3a" stroke-width="2.5"/><path d="M134 224 Q158 206 182 224 Z" fill="#e07a24" stroke="#b07a3a" stroke-width="2.5"/><circle cx="158" cy="214" r="5" fill="#fff"/>' +
          '<path d="M24 60 q8 -6 12 4 q-8 6 -12 -4z" fill="#e07a24"/><path d="M178 92 q8 -6 12 4 q-8 6 -12 -4z" fill="#ffc21a"/><path d="M20 210 q8 -6 12 4 q-8 6 -12 -4z" fill="#e53935"/>',
        mouth: '<path d="M88 146 L112 146 L100 162 Z" fill="#ffb02e" stroke="#c97a10" stroke-width="2"/><path d="M108 156 Q120 164 114 182 Q102 176 106 158Z" fill="#e53935"/>',
        extra: '' });
    } },
    /* Heartie, by Tevy: the Valentine's Day unicorn. Pink, and her hair is made of hearts. Only comes for Valentine's Day. */
    heartie: { name: "Heartie", animal: "unicorn", season: "valentine", art: function () {
      var heart = function (x, y, r, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + (r / 10) + ')" d="M0 -3 C-3 -11 -13 -10 -12 -1 C-11 6 -3 10 0 14 C3 10 11 6 12 -1 C13 -10 3 -11 0 -3Z" fill="' + c + '" stroke="#c2185b" stroke-width="' + (15 / r) + '"/>'; };
      var hs = function (pts) { var s = ""; pts.forEach(function (q, i) { s += heart(q[0], q[1], q[2], ["#ff4f8b", "#ff8fb8", "#e91e63"][i % 3]); }); return s; };
      return tevyUni({ fur: "#ffe1ee", line: "#f29bbf", maneL: "#ff4f8b", maneR: "#ff8fb8", horn: "#ffd1e3", hrx: 78, hry: 70, wings: "heart", eyes: TE.hearts,
        prop: '<path d="M150 214 Q160 150 176 110" stroke="#c2185b" stroke-width="2" fill="none"/>' +
          '<path d="M176 108 C168 88 142 94 146 114 C150 132 170 140 176 150 C182 140 202 132 206 114 C210 94 184 88 176 108Z" fill="#ff2f6d" stroke="#c2185b" stroke-width="2.5"><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2s" repeatCount="indefinite"/></path>' +
          '<rect x="38" y="204" width="34" height="24" rx="3" fill="#fff" stroke="#f29bbf" stroke-width="2"/><path d="M38 204 L55 218 L72 204" stroke="#f29bbf" stroke-width="2" fill="none"/><path d="M55 214 c-2 -4 -7 -3 -6 1 c1 3 4 4 6 6 c2 -2 5 -3 6 -6 c1 -4 -4 -5 -6 -1z" fill="#e91e63"/>',
        cheeks: heart(52, 152, 9, "#ff8fb8") + heart(148, 152, 9, "#ff8fb8"),
        mouth: '<path d="M96 152 Q100 148 102 152 Q100 156 96 158" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/>',
        mane: hs([[36, 92, 20], [28, 122, 20], [32, 152, 18], [44, 178, 14], [50, 70, 18], [164, 92, 20], [172, 122, 20], [168, 152, 18], [156, 178, 14], [150, 70, 18]]),
        bangs: hs([[78, 62, 12], [94, 54, 12], [110, 54, 12], [124, 62, 12]]) });
    } },
    /* Cakey, by Tevy: the birthday unicorn who looks like a puppy, with floppy ears and a birthday cake on her head. Only comes on her birthday. */
    cakey: { name: "Cakey", animal: "unicorn", season: "birthday", art: function () {
      return tevyUni({ fur: "#f6dcb8", line: "#c99a66", maneL: "#c98a5e", maneR: "#c98a5e", mane: "", bangs: "", hrx: 74, hry: 64, wings: "none", eyes: TE.puppy,
        prop: '<path d="M150 214 Q158 160 172 120" stroke="#666" stroke-width="2" fill="none"/><ellipse cx="174" cy="100" rx="20" ry="24" fill="#4fb3ff" stroke="#2a7fc0" stroke-width="2.5"><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2s" repeatCount="indefinite"/></ellipse>' +
          '<path d="M170 124 l4 -4 4 4z" fill="#2a7fc0"/><ellipse cx="167" cy="90" rx="5" ry="8" fill="#fff" opacity=".5"/>' +
          '<g><rect x="22" y="70" width="6" height="10" fill="#ff5a7a" transform="rotate(20 25 75)"/><rect x="36" y="210" width="6" height="10" fill="#ffd93d" transform="rotate(-30 39 215)"/><rect x="186" y="200" width="6" height="10" fill="#a66bff" transform="rotate(40 189 205)"/><circle cx="30" cy="150" r="4" fill="#5fd068"/><circle cx="186" cy="60" r="4" fill="#ff8a2a"/></g>',
        mouth: '<path d="M88 150 Q94 158 100 150 Q106 158 112 150" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M96 155 Q100 172 106 155Z" fill="#ff7f9a" stroke="#c2185b" stroke-width="1.5"/>',
        ears: '<ellipse cx="32" cy="124" rx="20" ry="42" fill="#b9784a" stroke="#8a5326" stroke-width="2.5" transform="rotate(14 32 124)"/>' +
          '<ellipse cx="168" cy="124" rx="20" ry="42" fill="#b9784a" stroke="#8a5326" stroke-width="2.5" transform="rotate(-14 168 124)"/>',
        hat: '<g transform="translate(0 14)">' +   // down a bit so the candle flames fit in the picture
          '<rect x="66" y="34" width="68" height="26" rx="6" fill="#ffb3d1" stroke="#c2185b" stroke-width="2.5"/>' +           // bottom layer
          '<rect x="76" y="14" width="48" height="22" rx="6" fill="#fff4d6" stroke="#c99a66" stroke-width="2.5"/>' +              // top layer
          '<path d="M66 42 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 10 0" fill="none" stroke="#fff" stroke-width="4"/>' +   // frosting
          '<g fill="#5fd068"><circle cx="84" cy="50" r="2.5"/></g><g fill="#4fb3ff"><circle cx="106" cy="52" r="2.5"/></g><g fill="#ffd93d"><circle cx="122" cy="48" r="2.5"/></g>' +
          '<g><rect x="88" y="0" width="5" height="16" fill="#4fb3ff"/><rect x="98" y="-2" width="5" height="18" fill="#ff5a7a"/><rect x="108" y="0" width="5" height="16" fill="#a66bff"/></g>' +   // candles
          '<g fill="#ffb02e"><ellipse cx="90.5" cy="-4" rx="3" ry="5"><animate attributeName="ry" values="5;6;5" dur=".6s" repeatCount="indefinite"/></ellipse>' +
          '<ellipse cx="100.5" cy="-6" rx="3" ry="5"><animate attributeName="ry" values="6;5;6" dur=".6s" repeatCount="indefinite"/></ellipse>' +
          '<ellipse cx="110.5" cy="-4" rx="3" ry="5"><animate attributeName="ry" values="5;6;5" dur=".7s" repeatCount="indefinite"/></ellipse></g></g>',
        extra: '<ellipse cx="100" cy="143" rx="7" ry="5" fill="#3b2418"/>' });   // puppy nose
    } },
    /* Sparkle Star, by Isabel: a purple unicorn (different from Lavender Sparkle). Deep purple, a starry night-sky mane with little stars in it,
       a gold star on her forehead, a gold horn, sparkly gold eyes and glittery wings. */
    sparklestar: { name: "Sparkle Star", animal: "unicorn", art: function () {
      var st = function (x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + ' l' + (r * .3) + ' ' + (r * .7) + ' ' + (r * .7) + ' ' + (r * .3) + ' -' + (r * .7) + ' ' + (r * .3) + ' -' + (r * .3) + ' ' + (r * .7) + ' -' + (r * .3) + ' -' + (r * .7) + ' -' + (r * .7) + ' -' + (r * .3) + ' ' + (r * .7) + ' -' + (r * .3) + 'z" fill="' + c + '"/>'; };
      var night = function (pts) { var s = ""; pts.forEach(function (q) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#3b2a8c"/>'; }); return s; };
      var mane = night([[34, 96, 23], [26, 124, 23], [30, 152, 21], [42, 178, 17], [48, 72, 21], [166, 96, 23], [174, 124, 23], [170, 152, 21], [158, 178, 17], [152, 72, 21]]) +
        st(30, 110, 6, "#ffe27a") + st(40, 160, 4, "#fff") + st(170, 100, 5, "#fff") + st(166, 150, 6, "#ffe27a") + st(50, 80, 3.5, "#fff") + st(154, 176, 3.5, "#fff");
      return tevyUni({ fur: "#a77bf0", line: "#7b4fc9", belly: "#d9c2f7", maneL: "#3b2a8c", maneR: "#3b2a8c", mane: mane, hrx: 80, hry: 70, wings: "feather",
        wingFill: "#f6f0ff", wingLine: "#7b4fc9", wingDetail: "#b58ff0",   // glittery wings: lilac feather rows with gold sparkles
        wingExtra: '<g fill="#ffd23f" stroke="none"><circle cx="30" cy="-12" r="2.2"/><circle cx="48" cy="-22" r="1.8"/><circle cx="58" cy="-4" r="2"/><circle cx="20" cy="2" r="1.6"/><circle cx="40" cy="0" r="1.4"/></g>',
        bangs: night([[80, 60, 13], [94, 52, 13], [108, 52, 13], [122, 60, 13]]) + st(88, 54, 3.5, "#fff") + st(114, 56, 3, "#ffe27a"),
        horn: "#ffd23f",
        eyes: '<circle cx="70" cy="126" r="17" fill="#2b1d22"/><circle cx="130" cy="126" r="17" fill="#2b1d22"/><circle cx="70" cy="128" r="13" fill="#e09a1c"/><circle cx="130" cy="128" r="13" fill="#e09a1c"/>' +
          '<circle cx="70" cy="127" r="9.5" fill="#2b1d22"/><circle cx="130" cy="127" r="9.5" fill="#2b1d22"/>' + st(76, 118, 6, "#fff") + st(136, 118, 6, "#fff") + '<circle cx="63" cy="136" r="2.5" fill="#fff"/><circle cx="123" cy="136" r="2.5" fill="#fff"/>',
        cheeks: '<ellipse cx="50" cy="150" rx="12" ry="7" fill="#ff8fd0" opacity=".7"/><ellipse cx="150" cy="150" rx="12" ry="7" fill="#ff8fd0" opacity=".7"/>',
        mouth: '<path d="M90 150 Q100 162 110 150" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/>',
        prop: st(100, 84, 9, "#ffd23f") +   // gold star on her forehead
          st(128, 234, 11, "#ff4fb0") +   // star "tattoo" on her hip, like the drawing
          '<g><animate attributeName="opacity" values=".3;1;.3" dur="1.4s" repeatCount="indefinite"/>' + st(18, 70, 7, "#ffe27a") + st(184, 60, 6, "#fff") + st(186, 210, 7, "#ffe27a") + st(14, 220, 5, "#fff") + '</g>' });
    } },
    /* Puffy, by Tevy: a round, puffy white puppy with kitty ears. One big fluffy ball (no neck), short little arms and feet,
       a puppy nose with a tongue poking out, a curly puff tail and a red collar with a bone tag.
       Eyes sit in the same spots as the other friends so hats and glasses fit. */
    puffy: { name: "Puffy", animal: "puppy", art: function () {
      var W = "#ffffff", L = "#cfcfdc";
      // fluffy scalloped ball: little bumps all the way around a big circle
      var ball = function (cx, cy, rx, ry, n, bump) { var d = "";
        for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
          if (i === 0) { d += "M" + x.toFixed(1) + " " + y.toFixed(1); continue; }
          var m = (i - .5) / n * Math.PI * 2, qx = cx + Math.cos(m) * (rx + bump), qy = cy + Math.sin(m) * (ry + bump);
          d += " Q" + qx.toFixed(1) + " " + qy.toFixed(1) + " " + x.toFixed(1) + " " + y.toFixed(1); }
        return d + "Z"; };
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg">' +
        // curly puff tail behind, on the right
        '<path d="' + ball(178, 200, 16, 16, 9, 6) + '" fill="' + W + '" stroke="' + L + '" stroke-width="2.5"/>' +
        // kitty ears (pointy, pink inside)
        '<path d="M40 96 L44 30 L92 62 Z M160 96 L156 30 L108 62 Z" fill="' + W + '" stroke="' + L + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M52 82 L54 46 L80 64 Z M148 82 L146 46 L120 64 Z" fill="#ffb3c8"/>' +
        // little feet
        '<ellipse cx="72" cy="254" rx="20" ry="12" fill="' + W + '" stroke="' + L + '" stroke-width="2.5"/><ellipse cx="128" cy="254" rx="20" ry="12" fill="' + W + '" stroke="' + L + '" stroke-width="2.5"/>' +
        '<g fill="#ffc6d6"><circle cx="66" cy="256" r="3"/><circle cx="72" cy="258" r="3"/><circle cx="78" cy="256" r="3"/><circle cx="122" cy="256" r="3"/><circle cx="128" cy="258" r="3"/><circle cx="134" cy="256" r="3"/></g>' +
        // the big round puffy body + head (all one ball)
        '<path d="' + ball(100, 152, 86, 100, 22, 7) + '" fill="' + W + '" stroke="' + L + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="70" cy="86" rx="28" ry="13" fill="#eef2ff" opacity=".9" transform="rotate(-20 70 86)"/>' +
        // short little arms
        '<ellipse cx="34" cy="186" rx="13" ry="20" fill="' + W + '" stroke="' + L + '" stroke-width="2.5" transform="rotate(30 34 186)"/>' +
        '<ellipse cx="166" cy="186" rx="13" ry="20" fill="' + W + '" stroke="' + L + '" stroke-width="2.5" transform="rotate(-30 166 186)"/>' +
        // eyes, cheeks
        '<ellipse cx="70" cy="128" rx="11" ry="13" fill="#2b1d22"/><ellipse cx="130" cy="128" rx="11" ry="13" fill="#2b1d22"/>' +
        '<circle cx="74" cy="122" r="4" fill="#fff"/><circle cx="134" cy="122" r="4" fill="#fff"/><circle cx="66" cy="133" r="2" fill="#fff"/><circle cx="126" cy="133" r="2" fill="#fff"/>' +
        '<ellipse cx="50" cy="152" rx="13" ry="8" fill="#ff5f9e" opacity=".7"/><ellipse cx="150" cy="152" rx="13" ry="8" fill="#ff5f9e" opacity=".7"/>' +
        // puppy nose, smile, little tongue
        '<ellipse cx="100" cy="144" rx="8" ry="5.5" fill="#2b1d22"/><circle cx="97" cy="142.5" r="1.8" fill="#fff" opacity=".8"/>' +
        '<path d="M100 149 v5" stroke="#2b1d22" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M88 154 Q94 160 100 154 Q106 160 112 154" stroke="#2b1d22" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M95 158 Q100 172 105 158Z" fill="#ff7f9a" stroke="#c2185b" stroke-width="1.5"/>' +
        // red collar with a gold bone tag
        '<path d="M44 188 Q100 210 156 188 L154 200 Q100 222 46 200 Z" fill="#e53935" stroke="#a11d1d" stroke-width="2"/>' +
        '<g transform="translate(100 218)"><rect x="-9" y="-3.5" width="18" height="7" rx="3" fill="#ffd34d" stroke="#d69a00" stroke-width="1.5"/>' +
        '<g fill="#ffd34d" stroke="#d69a00" stroke-width="1.5"><circle cx="-10" cy="-3.5" r="4"/><circle cx="-10" cy="3.5" r="4"/><circle cx="10" cy="-3.5" r="4"/><circle cx="10" cy="3.5" r="4"/></g>' +
        '<rect x="-9" y="-2.5" width="18" height="5" fill="#ffd34d"/></g>' +
        '</svg>';
    } },
    /* Shooting Star: drawn by Tevy, cleaned up. Flying unicorn with a gold striped horn, an extra-long blue/green/pink mane
       that comes out behind the horn and flows down one side (pink in front of the ear), little wings, round tummy.
       Drawn on a 400x440 canvas, scaled into the same box as the other friends so outfits sit about right. */
    shootingstar: { name: "Shooting Star", animal: "unicorn", art: function () {
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg"><g transform="translate(-10 32) scale(.55)">' +
        "<defs> <radialGradient id=\"ssbody\" cx=\".38\" cy=\".32\" r=\".75\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".55\" stop-color=\"#fbf1ff\"/><stop offset=\"1\" stop-color=\"#e2c9f2\"/></radialGradient> <radialGradient id=\"sswing\" cx=\".4\" cy=\".35\" r=\".8\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\"1\" stop-color=\"#d9e9ff\"/></radialGradient> <linearGradient id=\"sshorn\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff3a6\"/><stop offset=\".6\" stop-color=\"#ffd34d\"/><stop offset=\"1\" stop-color=\"#f0a92b\"/></linearGradient> <radialGradient id=\"sscheek\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#ff9ccc\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#ff9ccc\" stop-opacity=\"0\"/></radialGradient> <filter id=\"sssh\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feDropShadow dx=\"0\" dy=\"6\" stdDeviation=\"6\" flood-color=\"#7a3fb5\" flood-opacity=\".25\"/></filter> </defs> <ellipse cx=\"200\" cy=\"418\" rx=\"110\" ry=\"14\" fill=\"#000\" opacity=\".12\"/> <g filter=\"url(#sssh)\" stroke=\"#7a3fb5\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"> <path d=\"M214 70 C280 60 318 110 310 170 C302 230 340 270 330 330 C322 380 350 410 372 420\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"36\" stroke-linecap=\"round\"/><path d=\"M206 82 C262 84 290 130 282 180 C274 236 306 280 296 336 C290 372 306 398 326 414\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"32\" stroke-linecap=\"round\"/><path d=\"M198 92 C244 104 262 150 254 196 C246 246 272 286 262 334 C258 360 266 384 282 400\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"30\" stroke-linecap=\"round\"/><path d=\"M214 70 C280 60 318 110 310 170 C302 230 340 270 330 330 C322 380 350 410 372 420\" fill=\"none\" stroke=\"#6ec3ff\" stroke-width=\"26\" stroke-linecap=\"round\"/><path d=\"M206 82 C262 84 290 130 282 180 C274 236 306 280 296 336 C290 372 306 398 326 414\" fill=\"none\" stroke=\"#7be07b\" stroke-width=\"22\" stroke-linecap=\"round\"/><path d=\"M198 92 C244 104 262 150 254 196 C246 246 272 286 262 334 C258 360 266 384 282 400\" fill=\"none\" stroke=\"#ff7ad1\" stroke-width=\"20\" stroke-linecap=\"round\"/><path d=\"M214 70 C280 60 318 110 310 170 C302 230 340 270 330 330 C322 380 350 410 372 420\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"5\" stroke-linecap=\"round\" transform=\"translate(-3,-3)\"/><path d=\"M206 82 C262 84 290 130 282 180 C274 236 306 280 296 336 C290 372 306 398 326 414\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"4\" stroke-linecap=\"round\" transform=\"translate(-3,-3)\"/><path d=\"M198 92 C244 104 262 150 254 196 C246 246 272 286 262 334 C258 360 266 384 282 400\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"4\" stroke-linecap=\"round\" transform=\"translate(-3,-3)\"/>  <path d=\"M112 300 C70 280 40 300 50 330 C30 340 40 370 66 362 C70 384 104 378 112 356 C130 350 138 320 128 305Z\" fill=\"url(#sswing)\"/> <path d=\"M288 300 C330 280 360 300 350 330 C370 340 360 370 334 362 C330 384 296 378 288 356 C270 350 262 320 272 305Z\" fill=\"url(#sswing)\"/>  <ellipse cx=\"160\" cy=\"392\" rx=\"38\" ry=\"26\" fill=\"url(#ssbody)\"/> <ellipse cx=\"240\" cy=\"392\" rx=\"38\" ry=\"26\" fill=\"url(#ssbody)\"/>  <path d=\"M200 228 C130 228 100 290 104 335 C108 380 150 394 200 394 C250 394 292 380 296 335 C300 290 270 228 200 228Z\" fill=\"url(#ssbody)\"/>  <path d=\"M164 300 C150 300 146 326 158 336 C166 340 176 334 174 326\" fill=\"url(#ssbody)\"/> <path d=\"M236 300 C250 300 254 326 242 336 C234 340 224 334 226 326\" fill=\"url(#ssbody)\"/>  <path d=\"M128 70 C112 20 168 18 172 70 C174 96 150 112 136 104 C126 96 130 84 128 70Z\" fill=\"url(#ssbody)\"/> <path d=\"M272 70 C288 20 232 18 228 70 C226 96 250 112 264 104 C274 96 270 84 272 70Z\" fill=\"url(#ssbody)\"/> <path d=\"M140 66 C136 40 158 40 160 66\" fill=\"#ffc2e0\" stroke=\"none\"/> <path d=\"M260 66 C264 40 242 40 240 66\" fill=\"#ffc2e0\" stroke=\"none\"/>  <path d=\"M200 74 C136 74 112 120 116 168 C120 216 160 240 200 240 C240 240 280 216 284 168 C288 120 264 74 200 74Z\" fill=\"url(#ssbody)\"/> <path d=\"M196 70 C214 58 248 62 266 86 C280 104 282 124 292 136\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"30\" stroke-linecap=\"round\"/><path d=\"M190 80 C210 72 236 78 250 96 C262 112 264 128 274 140\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"27\" stroke-linecap=\"round\"/><path d=\"M196 70 C214 58 248 62 266 86 C280 104 282 124 292 136\" fill=\"none\" stroke=\"#6ec3ff\" stroke-width=\"20\" stroke-linecap=\"round\"/><path d=\"M190 80 C210 72 236 78 250 96 C262 112 264 128 274 140\" fill=\"none\" stroke=\"#7be07b\" stroke-width=\"17\" stroke-linecap=\"round\"/><path d=\"M196 70 C214 58 248 62 266 86 C280 104 282 124 292 136\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"4\" stroke-linecap=\"round\" transform=\"translate(-3,-3)\"/><path d=\"M190 80 C210 72 236 78 250 96 C262 112 264 128 274 140\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"3\" stroke-linecap=\"round\" transform=\"translate(-3,-3)\"/> <mask id=\"ssoffHead\"><rect x=\"0\" y=\"0\" width=\"400\" height=\"440\" fill=\"#fff\"/><path d=\"M200 74 C136 74 112 120 116 168 C120 216 160 240 200 240 C240 240 280 216 284 168 C288 120 264 74 200 74Z\" fill=\"#000\"/></mask> <g mask=\"url(#ssoffHead)\"><path d=\"M272 70 C288 20 232 18 228 70 C226 96 250 112 264 104 C274 96 270 84 272 70Z\" fill=\"url(#ssbody)\"/><path d=\"M260 66 C264 40 242 40 240 66\" fill=\"#ffc2e0\" stroke=\"none\"/></g> <path d=\"M186 90 C202 74 220 60 234 58 C246 58 248 76 244 98 C240 120 248 132 258 148\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"25\" stroke-linecap=\"round\"/><path d=\"M186 90 C202 74 220 60 234 58 C246 58 248 76 244 98 C240 120 248 132 258 148\" fill=\"none\" stroke=\"#ff7ad1\" stroke-width=\"15\" stroke-linecap=\"round\"/><path d=\"M186 90 C202 74 220 60 234 58 C246 58 248 76 244 98 C240 120 248 132 258 148\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"3\" stroke-linecap=\"round\" transform=\"translate(-3,-3)\"/>  <path d=\"M178 84 L200 10 L222 84 C210 92 190 92 178 84Z\" fill=\"url(#sshorn)\"/> </g> <g stroke=\"#e59a1e\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M186 62 L214 52\"/><path d=\"M182 76 L218 66\"/><path d=\"M192 44 L209 38\"/></g>  <g> <ellipse cx=\"166\" cy=\"160\" rx=\"17\" ry=\"20\" fill=\"#3a2340\"/><ellipse cx=\"234\" cy=\"160\" rx=\"17\" ry=\"20\" fill=\"#3a2340\"/> <circle cx=\"160\" cy=\"152\" r=\"6\" fill=\"#fff\"/><circle cx=\"228\" cy=\"152\" r=\"6\" fill=\"#fff\"/> <circle cx=\"172\" cy=\"168\" r=\"3\" fill=\"#fff\"/><circle cx=\"240\" cy=\"168\" r=\"3\" fill=\"#fff\"/> <g stroke=\"#3a2340\" stroke-width=\"4\" stroke-linecap=\"round\"><path d=\"M150 146 L140 138\"/><path d=\"M154 140 L148 130\"/><path d=\"M250 146 L260 138\"/><path d=\"M246 140 L252 130\"/></g> <ellipse cx=\"146\" cy=\"190\" rx=\"16\" ry=\"10\" fill=\"url(#sscheek)\"/><ellipse cx=\"254\" cy=\"190\" rx=\"16\" ry=\"10\" fill=\"url(#sscheek)\"/> <path d=\"M180 192 C184 210 198 210 200 196 C202 210 216 210 220 192\" fill=\"none\" stroke=\"#7a3fb5\" stroke-width=\"4.5\" stroke-linecap=\"round\"/> </g>  <ellipse cx=\"160\" cy=\"104\" rx=\"22\" ry=\"10\" fill=\"#fff\" opacity=\".8\" transform=\"rotate(-25 160 104)\"/> <g fill=\"#ffd34d\"><path d=\"M330 70 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5Z\"/><path d=\"M62 110 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z\"/></g> <path d=\"M352 200 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z\" fill=\"#ff7ad1\"/>" + '</g></svg>';
    } },
    /* Zay Zay: the little boy from the 3D character (zay-zay3d.js) drawn flat for the pickers. Oval head, short dark hair with choppy bangs
       cut square at the temples, brown almond eyes, little closed smile, royal blue dinosaur shirt, sage-green sweatpants, green foam clogs with a dinosaur on each.
       Same box as the other friends, with his eyes and shirt in the same spots, so hats, clothes and glasses sit right on him. */
    /* Chompers: a happy beaver (from a pen drawing): round brown head, a little tuft of hair on top, thick eyebrows, big round eyes,
       big black nose, wide smile with two big buck teeth, whiskers, little round ears and a flat paddle tail. */
    chompers: { name: "Chompers", animal: "beaver", art: function () {
      var F = "#a8703f", L = "#6e431f";
      return base({ fur: F, line: L, belly: "#e8c49a", noEyes: true,
        earsBack: '<g transform="rotate(25 150 238)"><ellipse cx="160" cy="238" rx="30" ry="18" fill="#6b4226" stroke="#4a2c16" stroke-width="2.5"/>' +
          '<g stroke="#4a2c16" stroke-width="1.5" opacity=".6"><path d="M140 232 L180 244 M140 244 L180 232 M150 224 L150 252 M166 224 L166 252"/></g></g>' +
          '<circle cx="32" cy="102" r="15" fill="' + F + '" stroke="' + L + '" stroke-width="2.5"/><circle cx="168" cy="102" r="15" fill="' + F + '" stroke="' + L + '" stroke-width="2.5"/>' +
          '<circle cx="32" cy="102" r="7" fill="#d9a77a"/><circle cx="168" cy="102" r="7" fill="#d9a77a"/>',
        face: '<path d="M78 54 L84 36 L92 50 L100 32 L106 50 L116 38 L118 56Z" fill="' + F + '" stroke="' + L + '" stroke-width="2.5" stroke-linejoin="round"/>' +   // tuft
          '<g fill="#4a2c16"><rect x="52" y="92" width="34" height="8" rx="4" transform="rotate(-8 69 96)"/><rect x="114" y="92" width="34" height="8" rx="4" transform="rotate(8 131 96)"/></g>' +   // brows
          '<circle cx="70" cy="124" r="20" fill="#fff" stroke="#2b1d22" stroke-width="3"/><circle cx="130" cy="124" r="20" fill="#fff" stroke="#2b1d22" stroke-width="3"/>' +
          '<circle cx="72" cy="122" r="7" fill="#2b1d22"/><circle cx="128" cy="122" r="7" fill="#2b1d22"/><circle cx="74" cy="119" r="2.2" fill="#fff"/><circle cx="130" cy="119" r="2.2" fill="#fff"/>' +
          '<ellipse cx="100" cy="146" rx="13" ry="9" fill="#2b1d22"/><ellipse cx="96" cy="143" rx="3.5" ry="2.5" fill="#fff" opacity=".8"/>' +   // nose
          '<path d="M76 152 Q100 176 124 152" stroke="#2b1d22" stroke-width="3" fill="#7a2a2a" stroke-linecap="round"/>' +   // smile
          '<rect x="90" y="155" width="10" height="16" rx="2" fill="#fff" stroke="#2b1d22" stroke-width="2"/><rect x="100" y="155" width="10" height="16" rx="2" fill="#fff" stroke="#2b1d22" stroke-width="2"/>' +   // buck teeth
          '<ellipse cx="54" cy="152" rx="11" ry="7" fill="#ff9ec4" opacity=".55"/><ellipse cx="146" cy="152" rx="11" ry="7" fill="#ff9ec4" opacity=".55"/>' +
          '<g stroke="#2b1d22" stroke-width="2" stroke-linecap="round"><path d="M36 136 l-24 -4"/><path d="M36 143 l-25 1"/><path d="M37 150 l-23 6"/><path d="M164 136 l24 -4"/><path d="M164 143 l25 1"/><path d="M163 150 l23 6"/></g>' });
    } },
    /* Buttons: a white bunny who is one big round ball (head and body together, like Puffy), long ears, little dot eyes and a tiny smile,
       in a purple shirt (no pants) with a row of gold buttons and a pocket. */
    buttons: { name: "Buttons", animal: "bunny", art: function () {
      var W = "#ffffff", L = "#2b1d22", P = "#5b3fc4", CX = 100, CY = 158, R = 92;
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="btCoat"><rect x="0" y="182" width="220" height="44"/></clipPath></defs>' +
        // ears
        '<ellipse cx="72" cy="46" rx="14" ry="36" fill="' + W + '" stroke="' + L + '" stroke-width="3" transform="rotate(-12 72 46)"/><ellipse cx="128" cy="46" rx="14" ry="36" fill="' + W + '" stroke="' + L + '" stroke-width="3" transform="rotate(12 128 46)"/>' +
        '<ellipse cx="72" cy="48" rx="6" ry="24" fill="#ffb3c8" transform="rotate(-12 72 48)"/><ellipse cx="128" cy="48" rx="6" ry="24" fill="#e86aa0" transform="rotate(12 128 48)"/>' +
        // feet
        '<ellipse cx="74" cy="254" rx="22" ry="11" fill="' + W + '" stroke="' + L + '" stroke-width="3"/><ellipse cx="126" cy="254" rx="22" ry="11" fill="' + W + '" stroke="' + L + '" stroke-width="3"/>' +
        // little arms in purple sleeves with white paws
        '<ellipse cx="14" cy="196" rx="12" ry="18" fill="' + P + '" stroke="' + L + '" stroke-width="3" transform="rotate(30 14 196)"/><circle cx="8" cy="212" r="8" fill="' + W + '" stroke="' + L + '" stroke-width="2.5"/>' +
        '<ellipse cx="186" cy="196" rx="12" ry="18" fill="' + P + '" stroke="' + L + '" stroke-width="3" transform="rotate(-30 186 196)"/><circle cx="192" cy="212" r="8" fill="' + W + '" stroke="' + L + '" stroke-width="2.5"/>' +
        // one big round ball: white on top, purple coat on the bottom
        '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="' + W + '"/>' +
        '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="' + P + '" clip-path="url(#btCoat)"/>' +
        '<path d="M8 182 H192 M14 226 H186" stroke="#3b2690" stroke-width="3"/>' +   // the shirt is a band: white bunny below it, no pants
        '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="none" stroke="' + L + '" stroke-width="3"/>' +
        '<ellipse cx="66" cy="98" rx="24" ry="11" fill="#eef2ff" opacity=".9" transform="rotate(-25 66 98)"/>' +
        '<path d="M100 182 V226" stroke="#3b2690" stroke-width="2.5"/>' +
        '<g fill="#ffd34d" stroke="#b08a00" stroke-width="1.5"><circle cx="100" cy="192" r="4.5"/><circle cx="100" cy="204" r="4.5"/><circle cx="100" cy="216" r="4.5"/></g>' +
        '<rect x="56" y="194" width="24" height="18" rx="3" fill="none" stroke="' + L + '" stroke-width="2.5"/>' +   // pocket
        // dot eyes with a little lash, tiny smile, cheeks
        '<circle cx="72" cy="134" r="7" fill="' + L + '"/><circle cx="128" cy="134" r="7" fill="' + L + '"/><circle cx="74" cy="131" r="2" fill="#fff"/><circle cx="130" cy="131" r="2" fill="#fff"/>' +
        '<g stroke="' + L + '" stroke-width="2.5" stroke-linecap="round"><path d="M65 130 l-9 -3"/><path d="M135 130 l9 -3"/></g>' +
        '<path d="M92 150 Q96 158 100 150 Q104 158 108 150" stroke="' + L + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M100 144 v6" stroke="' + L + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="52" cy="154" rx="12" ry="7" fill="#ff9ec4" opacity=".6"/><ellipse cx="148" cy="154" rx="12" ry="7" fill="#ff9ec4" opacity=".6"/>' +
        '</svg>';
    } },
    /* Rosie: a little girl with big brown hair, sparkly lash eyes, rosy cheeks and a "w" smile, a striped pink, green and blue shirt and a pink heart skirt. */
    rosie: { name: "Rosie", animal: "girl", art: function () {
      var S = "#ffc9a8", SL = "#e0a07c", H = "#7a5a48";
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="rsShirt"><path d="M62 192 Q100 182 138 192 L142 230 Q100 240 58 230Z"/></clipPath></defs>' +
        // big hair behind
        '<path d="M28 150 C10 100 30 34 100 34 C170 34 192 100 172 150 C184 176 160 196 140 186 L60 186 C40 196 16 176 28 150Z" fill="' + H + '" stroke="#5a3f30" stroke-width="2.5"/>' +
        '<g stroke="#5a3f30" stroke-width="2" fill="none" opacity=".6"><path d="M36 120 q-6 20 6 40"/><path d="M164 120 q6 20 -6 40"/><path d="M150 60 q16 16 14 40"/></g>' +
        // legs + feet
        '<rect x="80" y="236" width="14" height="20" rx="5" fill="' + S + '" stroke="' + SL + '" stroke-width="2"/><rect x="106" y="236" width="14" height="20" rx="5" fill="' + S + '" stroke="' + SL + '" stroke-width="2"/>' +
        '<ellipse cx="84" cy="258" rx="14" ry="8" fill="#ff7ab8" stroke="#c2185b" stroke-width="2"/><ellipse cx="116" cy="258" rx="14" ry="8" fill="#ff7ab8" stroke="#c2185b" stroke-width="2"/>' +
        // arms
        '<ellipse cx="50" cy="208" rx="12" ry="24" fill="' + S + '" stroke="' + SL + '" stroke-width="2.5" transform="rotate(45 50 208)"/><ellipse cx="150" cy="208" rx="12" ry="24" fill="' + S + '" stroke="' + SL + '" stroke-width="2.5" transform="rotate(-45 150 208)"/>' +
        // striped shirt
        '<g clip-path="url(#rsShirt)"><rect x="50" y="180" width="100" height="60" fill="#c9f0f5"/><rect x="50" y="190" width="100" height="12" fill="#ff6fc0"/><rect x="50" y="206" width="100" height="10" fill="#8fe07a"/><rect x="50" y="218" width="100" height="10" fill="#d7a6f5"/></g>' +
        '<path d="M62 192 Q100 182 138 192 L142 230 Q100 240 58 230Z" fill="none" stroke="#2b1d22" stroke-width="2"/>' +
        // heart skirt
        '<path d="M58 226 Q100 236 142 226 L150 246 Q100 256 50 246Z" fill="#ffd0e4" stroke="#e86aa0" stroke-width="2"/>' +
        '<g fill="#ff5a9a"><path d="M68 236 c-3 -4 -9 -1 -5 4 l5 4 l5 -4 c4 -5 -2 -8 -5 -4z"/><path d="M90 239 c-3 -4 -9 -1 -5 4 l5 4 l5 -4 c4 -5 -2 -8 -5 -4z"/><path d="M112 239 c-3 -4 -9 -1 -5 4 l5 4 l5 -4 c4 -5 -2 -8 -5 -4z"/><path d="M134 236 c-3 -4 -9 -1 -5 4 l5 4 l5 -4 c4 -5 -2 -8 -5 -4z"/></g>' +
        // round face
        '<circle cx="100" cy="118" r="70" fill="' + S + '" stroke="' + SL + '" stroke-width="2.5"/>' +
        // her hair in front: thick bangs swept to both sides, and long locks past her cheeks
        '<path d="M100 38 C52 34 22 74 27 122 C24 150 26 170 40 180 C48 166 40 146 42 126 C46 112 54 104 60 94 C66 102 78 100 86 88 C92 100 110 100 116 87 C124 100 136 102 141 94 C147 104 155 112 158 126 C160 146 152 166 160 180 C174 170 176 150 173 122 C178 74 148 34 100 38Z" fill="' + H + '" stroke="#5a3f30" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<g stroke="#a5806a" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"><path d="M58 66 Q74 50 96 50"/><path d="M146 66 Q136 54 122 51"/></g><g stroke="#5a3f30" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"><path d="M86 88 Q92 74 90 62"/><path d="M116 87 Q112 74 114 62"/><path d="M60 94 Q60 82 66 72"/><path d="M141 94 Q142 82 136 72"/></g>' +
        // sparkly lash eyes, cheeks, cat smile
        '<ellipse cx="74" cy="126" rx="10" ry="12" fill="#2b1d22"/><ellipse cx="126" cy="126" rx="10" ry="12" fill="#2b1d22"/>' +
        '<circle cx="77" cy="121" r="3.5" fill="#fff"/><circle cx="129" cy="121" r="3.5" fill="#fff"/><circle cx="71" cy="131" r="1.6" fill="#fff"/><circle cx="123" cy="131" r="1.6" fill="#fff"/>' +
        '<g stroke="#2b1d22" stroke-width="2.5" stroke-linecap="round"><path d="M66 116 l-7 -7"/><path d="M71 113 l-3 -9"/><path d="M134 116 l7 -7"/><path d="M129 113 l3 -9"/></g>' +
        '<ellipse cx="54" cy="148" rx="13" ry="7" fill="#ff5f9e" opacity=".6"/><ellipse cx="146" cy="148" rx="13" ry="7" fill="#ff5f9e" opacity=".6"/>' +
        '<path d="M100 140 v8 M86 150 Q93 158 100 148 Q107 158 114 150" stroke="#2b1d22" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        '</svg>';
    } },
    /* Izzy: a little girl (a cartoon of her photos): dark hair pulled up in a ponytail with a pink bow and a white ribbon, big dark
       eyes, a little smile, a navy blue dress with white flowers and a fluffy white collar. Same family look as Zay Zay. */
    izzy: { name: "Izzy", animal: "girl", art: function () {
      var SK = "#e6ae7c", SL = "#c98755", H = "#2b1d18", NV = "#26335c", NL = "#141d3b", FL = "";
      [[74, 214], [94, 224], [114, 212], [130, 228], [66, 236], [84, 243], [106, 242], [126, 246], [52, 247], [146, 247]].forEach(function (p, i) {
        FL += '<g transform="translate(' + p[0] + " " + p[1] + ") scale(" + (i % 2 ? 1 : 1.25) + ')">' + [0, 72, 144, 216, 288].map(function (a) { return '<circle cx="' + (Math.sin(a * Math.PI / 180) * 2.4).toFixed(1) + '" cy="' + (-Math.cos(a * Math.PI / 180) * 2.4).toFixed(1) + '" r="1.7" fill="' + (i % 3 ? "#fff" : "#a9c4ee") + '"/>'; }).join("") + '<circle r="1.2" fill="#ffd34d"/></g>'; });
      var eye = function (cx, sd) {
        return '<ellipse cx="' + cx + '" cy="126" rx="14" ry="13" fill="#fff"/><circle cx="' + cx + '" cy="127" r="10" fill="#3b2419"/><circle cx="' + cx + '" cy="127" r="5.5" fill="#140b07"/><circle cx="' + (cx + 3.5) + '" cy="122.5" r="3.4" fill="#fff"/><circle cx="' + (cx - 3.5) + '" cy="131" r="1.6" fill="#fff"/>' +
          '<path d="M' + (cx - 15) + ' 125 Q' + cx + ' 106 ' + (cx + 15) + ' 125" fill="none" stroke="#2a170d" stroke-width="3.2" stroke-linecap="round"/><path d="M' + (cx + sd * 13) + ' 119 l' + sd * 7 + ' -5 M' + (cx + sd * 9) + ' 114 l' + sd * 5 + ' -7" stroke="#2a170d" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M' + (cx - 13) + ' 101 Q' + cx + ' 92 ' + (cx + 13) + ' 100" fill="none" stroke="' + H + '" stroke-width="3" stroke-linecap="round" opacity=".85"/>'; };
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg">' +
        // the ponytail, up high and swinging to the side
        '<path d="M134 48 C176 20 206 60 194 112 C190 136 182 150 172 158 C178 132 170 104 150 84Z" fill="' + H + '" stroke="#150d0a" stroke-width="2.5" stroke-linejoin="round"/><path d="M152 52 C180 60 188 96 180 138" stroke="#5b433a" stroke-width="2.5" fill="none" opacity=".7"/>' +
        // legs, white tights, navy shoes
        '<rect x="80" y="240" width="14" height="16" rx="5" fill="#fff" stroke="#d9d4de" stroke-width="2"/><rect x="106" y="240" width="14" height="16" rx="5" fill="#fff" stroke="#d9d4de" stroke-width="2"/><ellipse cx="84" cy="260" rx="14" ry="7.5" fill="' + NV + '" stroke="' + NL + '" stroke-width="2"/><ellipse cx="116" cy="260" rx="14" ry="7.5" fill="' + NV + '" stroke="' + NL + '" stroke-width="2"/>' +
        // puffy sleeves and little hands
        '<circle cx="50" cy="230" r="8" fill="' + SK + '" stroke="' + SL + '" stroke-width="2"/><circle cx="150" cy="230" r="8" fill="' + SK + '" stroke="' + SL + '" stroke-width="2"/><ellipse cx="59" cy="211" rx="13" ry="20" fill="' + NV + '" stroke="' + NL + '" stroke-width="2.5" transform="rotate(26 59 211)"/><ellipse cx="141" cy="211" rx="13" ry="20" fill="' + NV + '" stroke="' + NL + '" stroke-width="2.5" transform="rotate(-26 141 211)"/>' +
        // the dress and its flowers
        '<path d="M68 194 Q100 184 132 194 L136 218 L158 248 Q100 264 42 248 L64 218Z" fill="' + NV + '" stroke="' + NL + '" stroke-width="2.5" stroke-linejoin="round"/>' + FL +
        // fluffy white collar
        [[62, 195], [71, 201], [81, 205], [91, 208], [100, 209], [109, 208], [119, 205], [129, 201], [138, 195]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#fffaf0" stroke="#e3d8c4" stroke-width="1.6"/>'; }).join("") + '<path d="M62 195 Q100 212 138 195" stroke="#fffaf0" stroke-width="10" fill="none" stroke-linecap="round"/>' +
        // hair cap behind the ears, ears, face
        '<path d="M34 128 C26 60 62 34 102 34 C144 34 174 62 166 128Z" fill="' + H + '" stroke="#150d0a" stroke-width="2.5"/><circle cx="33" cy="130" r="11" fill="' + SK + '" stroke="' + SL + '" stroke-width="2.5"/><circle cx="167" cy="130" r="11" fill="' + SK + '" stroke="' + SL + '" stroke-width="2.5"/>' +
        '<path d="M36 122 C36 84 66 68 100 68 C134 68 164 84 164 122 C164 164 136 188 100 188 C64 188 36 164 36 122Z" fill="' + SK + '" stroke="' + SL + '" stroke-width="2.5"/>' +
        // hair combed back off the forehead
        '<path d="M36 118 C38 72 66 52 104 46 C140 52 162 76 164 118 C156 92 134 74 100 74 C66 74 44 92 36 118Z" fill="' + H + '"/><g stroke="#5b433a" stroke-width="2" fill="none" opacity=".7"><path d="M52 88 Q80 58 128 50"/><path d="M76 74 Q104 58 132 54"/><path d="M148 88 Q142 66 134 54"/></g>' +
        eye(72, -1) + eye(128, 1) + '<ellipse cx="52" cy="150" rx="11" ry="6.5" fill="#ff8f8f" opacity=".45"/><ellipse cx="148" cy="150" rx="11" ry="6.5" fill="#ff8f8f" opacity=".45"/>' +
        '<path d="M95 146 Q100 150 105 146" stroke="' + SL + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M84 158 Q100 174 116 158 Q100 163 84 158Z" fill="#fff" stroke="#a8503f" stroke-width="2.8" stroke-linejoin="round"/>' +
        // white ribbon and pink bow
        '<path d="M140 50 l16 30 l5 -8 l8 5 l-14 -30Z" fill="#fff" stroke="#ddd3df" stroke-width="1.8"/><g transform="translate(136 44) rotate(18)"><path d="M0 0 C-10 -18 -28 -16 -26 0 C-28 16 -10 18 0 0 C10 -18 28 -16 26 0 C28 16 10 18 0 0Z" fill="#ff9ec7" stroke="#e0608f" stroke-width="2.5" stroke-linejoin="round"/><circle r="6.5" fill="#ff6fa8" stroke="#e0608f" stroke-width="2"/></g></svg>';
    } },
    /* Tevy: a little girl (a cartoon, drawn by hand): long dark wavy hair swept to one side, dark brown eyes, a big smile. She wears a shirt with
       a heart in lots of colors, jeans, and sneakers with hearts. Her other clothes are in tevyWear (Dress Up in Molly's Wonderland). */
    tevy: { name: "Tevy", animal: "girl", art: function () {
      var SK = "#e2a97f", SL = "#bf7f55", H = "#211713", HL = "#5a4238";
      var eye = function (cx, sd) {
        return '<ellipse cx="' + cx + '" cy="124" rx="13.5" ry="12.5" fill="#fff"/><circle cx="' + cx + '" cy="125" r="10" fill="#3a2217"/><circle cx="' + cx + '" cy="125" r="5.5" fill="#120a06"/><circle cx="' + (cx + 3.5) + '" cy="120.5" r="3.4" fill="#fff"/><circle cx="' + (cx - 3.5) + '" cy="129" r="1.6" fill="#fff"/>' +
          '<path d="M' + (cx - 15) + ' 122 Q' + cx + ' 105 ' + (cx + 15) + ' 122" fill="none" stroke="#2a170d" stroke-width="3.2" stroke-linecap="round"/><path d="M' + (cx + sd * 13) + ' 117 l' + sd * 6 + ' -4" stroke="#2a170d" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M' + (cx - 14) + ' 101 Q' + (cx + sd * 2) + ' 92 ' + (cx + 14) + ' 100" fill="none" stroke="' + H + '" stroke-width="4" stroke-linecap="round" opacity=".85"/>'; };
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg">' +
        // long wavy hair behind her
        '<path d="M100 28 C50 28 22 66 25 116 C26 144 12 156 18 182 C22 200 14 212 28 226 C44 236 60 226 62 204 L138 204 C140 230 160 240 174 226 C188 212 176 200 183 180 C189 158 174 144 176 116 C178 66 150 28 100 28Z" fill="' + H + '" stroke="#120b08" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="91" y="178" width="18" height="20" rx="6" fill="' + SK + '" stroke="' + SL + '" stroke-width="2"/>' + tevyWear("hearts") +
        // ear, face, cheeks
        '<circle cx="35" cy="130" r="10" fill="' + SK + '" stroke="' + SL + '" stroke-width="2.5"/>' +
        '<path d="M36 120 C36 82 66 64 100 64 C134 64 164 82 164 120 C164 162 136 188 100 188 C64 188 36 162 36 120Z" fill="' + SK + '" stroke="' + SL + '" stroke-width="2.5"/>' +
        '<ellipse cx="55" cy="148" rx="11" ry="6.5" fill="#f0807a" opacity=".42"/><ellipse cx="145" cy="148" rx="11" ry="6.5" fill="#f0807a" opacity=".42"/>' +
        // hair over the top, parted on one side
        '<path d="M34 124 C30 72 58 40 98 38 C142 36 170 70 166 128 C162 100 148 84 124 74 C100 65 78 70 62 86 C48 100 40 110 34 124Z" fill="' + H + '" stroke="#120b08" stroke-width="2"/>' +
        '<g stroke="' + HL + '" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"><path d="M46 92 Q62 62 92 54"/><path d="M80 66 Q112 50 142 76"/><path d="M96 48 Q136 48 156 88"/></g>' +
        eye(72, -1) + eye(128, 1) +
        // nose, big smile
        '<path d="M94 143 Q100 148 106 143" stroke="' + SL + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M76 154 Q100 163 124 154 Q119 179 100 179 Q81 179 76 154Z" fill="#8c3036" stroke="#a5493f" stroke-width="2.6" stroke-linejoin="round"/><path d="M80 157 Q100 165 120 157 Q118 166 100 168 Q82 166 80 157Z" fill="#fff"/>' +
        TEVY_LOCKS + '</svg>';
    } },
    zayzay: { name: "Zay Zay", animal: "boy", art: function () {
      var SKIN = "#e2a36d", SKL = "#c98755", HAIR = "#2c1c12", BLUE = "#2a3fc7", BLL = "#1c2a8f", GREEN = "#b6d1a5", GRL = "#8fb07c";
      var eye = function (cx) {
        return '<path d="M' + (cx - 16) + ' 127 Q' + cx + ' 108 ' + (cx + 16) + ' 125 Q' + cx + ' 142 ' + (cx - 16) + ' 127Z" fill="#fff"/>' +
          '<circle cx="' + cx + '" cy="126" r="8" fill="#8a5024" stroke="#4d2a13" stroke-width="1.5"/><circle cx="' + cx + '" cy="126" r="3.8" fill="#1c0e07"/>' +
          '<circle cx="' + (cx + 3) + '" cy="122.5" r="2.6" fill="#fff"/><circle cx="' + (cx - 3) + '" cy="129.5" r="1.2" fill="#fff"/>' +
          '<path d="M' + (cx - 16) + ' 127 Q' + cx + ' 108 ' + (cx + 16) + ' 125" fill="none" stroke="#2a170d" stroke-width="3" stroke-linecap="round"/>';
      };
      return '<svg viewBox="-6 0 218 270" xmlns="http://www.w3.org/2000/svg">' +
        // dinosaur clogs (foam, with holes and a heel strap), sweatpants
        [82, 118].map(function (x) { return '<g transform="translate(' + x + ' 258)"><path d="M-17 6 Q-19 -9 -5 -11 L5 -11 Q19 -9 17 6 Q17 10 12 10 H-12 Q-17 10 -17 6Z" fill="#35c46a" stroke="#1f8a47" stroke-width="2"/><path d="M-16.5 5 H16.5" stroke="#d8ffe4" stroke-width="2.5"/>' +
          '<g fill="#1f8a47"><circle cx="-12" cy="-2" r="1.5"/><circle cx="12" cy="-2" r="1.5"/><circle cx="-9" cy="-7" r="1.4"/><circle cx="9" cy="-7" r="1.4"/></g>' +
          '<path d="M1 -5 l2 -4 l2 3.4 l3 -2 l.4 4 l3 0 l-2 3Z" fill="#22b5a8"/><ellipse cx="1.5" cy="-.5" rx="5.6" ry="4" fill="#f4561d"/><circle cx="-4" cy="-4" r="3.6" fill="#f4561d"/><path d="M5 1 Q10 1 11 5 Q6 5 3 3Z" fill="#f4561d"/><circle cx="-5" cy="-5" r="1.2" fill="#fff"/><circle cx="-5.2" cy="-5" r=".6" fill="#1c1c22"/></g>'; }).join('') +
        '<path d="M70 232 Q100 242 130 232 L127 254 Q116 258 104 254 L100 244 L96 254 Q84 258 73 254Z" fill="' + GREEN + '" stroke="' + GRL + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        // arms hanging at his sides (blue sleeves, little hands), neck, shirt
        '<ellipse cx="62" cy="215" rx="10" ry="21" fill="' + BLUE + '" stroke="' + BLL + '" stroke-width="2.5" transform="rotate(20 62 215)"/><circle cx="54" cy="236" r="7.5" fill="' + SKIN + '" stroke="' + SKL + '" stroke-width="2"/>' +
        '<ellipse cx="138" cy="215" rx="10" ry="21" fill="' + BLUE + '" stroke="' + BLL + '" stroke-width="2.5" transform="rotate(-20 138 215)"/><circle cx="146" cy="236" r="7.5" fill="' + SKIN + '" stroke="' + SKL + '" stroke-width="2"/>' +
        '<rect x="92" y="178" width="16" height="18" rx="5" fill="' + SKIN + '" stroke="' + SKL + '" stroke-width="2"/>' +
        '<path d="M72 196 Q100 186 128 196 L134 236 Q100 247 66 236Z" fill="' + BLUE + '" stroke="' + BLL + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M88 193 Q100 199 112 193" fill="none" stroke="' + BLL + '" stroke-width="3" stroke-linecap="round"/>' +
        // the dinosaur on his shirt
        '<g transform="translate(100 218)"><path d="M3 -8 l5 -6 l2 7 M9 -3 l6 -4 l0 7 M13 3 l6 -2 l-2 6" fill="#22b5a8"/><path d="M2 -2 Q16 -2 21 10 Q10 8 0 9Z" fill="#f4561d"/>' +
          '<ellipse cx="1" cy="3" rx="10" ry="8.5" fill="#f4561d"/><ellipse cx="-7" cy="-7" rx="8" ry="6" fill="#f4561d"/><ellipse cx="-2" cy="5" rx="5" ry="5.5" fill="#ffb469"/>' +
          '<rect x="-6" y="9" width="5" height="7" rx="2" fill="#f4561d"/><rect x="3" y="9" width="5" height="7" rx="2" fill="#d9431a"/>' +
          '<circle cx="-7" cy="-9" r="2" fill="#fff"/><circle cx="-7.5" cy="-9" r="1" fill="#1c1c22"/><path d="M-14 -5 l8 1 l-7 3z" fill="#7a1420"/></g>' +
        // ears, oval head
        '<ellipse cx="38" cy="126" rx="10" ry="16" fill="' + SKIN + '" stroke="' + SKL + '" stroke-width="2.5"/><ellipse cx="38" cy="126" rx="4.5" ry="9" fill="' + SKL + '"/>' +
        '<ellipse cx="162" cy="126" rx="10" ry="16" fill="' + SKIN + '" stroke="' + SKL + '" stroke-width="2.5"/><ellipse cx="162" cy="126" rx="4.5" ry="9" fill="' + SKL + '"/>' +
        '<ellipse cx="100" cy="116" rx="60" ry="70" fill="' + SKIN + '" stroke="' + SKL + '" stroke-width="2.5"/>' +
        // short dark hair: straight choppy bangs with a small point in the middle, square corners at the temples
        '<path d="M41 122 C30 66 62 42 100 42 C138 42 170 66 159 122 L151 124 L151 92 L143 97 L136 91 L128 97 L120 91 L112 96 L105 92 L100 99 L95 92 L88 96 L80 91 L72 97 L64 91 L57 97 L49 92 L49 124Z" fill="' + HAIR + '"/>' +
        '<path d="M64 62 Q82 50 104 50" fill="none" stroke="#5a3d2a" stroke-width="5" stroke-linecap="round" opacity=".45"/>' +
        // eyebrows, eyes, nose, closed smile
        '<g fill="none" stroke="#4a3020" stroke-width="3.5" stroke-linecap="round" opacity=".85"><path d="M57 109 Q70 104 82 108"/><path d="M118 108 Q130 104 143 109"/></g>' +
        eye(70) + eye(130) +
        '<path d="M95 147 Q100 152 105 147" fill="none" stroke="' + SKL + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M86 161 Q100 171 114 161" fill="none" stroke="#8a3f33" stroke-width="3" stroke-linecap="round"/><path d="M93 169 Q100 172 107 169" fill="none" stroke="#cd8068" stroke-width="2.5" stroke-linecap="round"/>' +
        '</svg>';
    } }
  };
  window.KawaiiFriends = {
    tevyClothes: function (k, only) { return tevyWear(k) + (only ? "" : TEVY_LOCKS); },   // over her picture, with her hair in front again (only: just the clothes)
    CHARS: CHARS,
    ids: Object.keys(CHARS),
    art: function (id) { return CHARS[id] ? CHARS[id].art() : ""; },
    name: function (id) { return CHARS[id] ? CHARS[id].name : ""; }
  };
})();
