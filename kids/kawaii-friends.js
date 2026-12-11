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
    s += '<ellipse cx="100" cy="118" rx="80" ry="68" fill="' + o.fur + '" stroke="' + o.line + '" stroke-width="2.5"/>' +
      '<ellipse cx="72" cy="80" rx="26" ry="12" fill="#fff" opacity=".45"/>';
    s += o.earsFront || '';
    s += o.face || '';
    // eyes + cheeks (shared)
    s += '<ellipse cx="70" cy="128" rx="8" ry="10" fill="#2b1d22"/><ellipse cx="130" cy="128" rx="8" ry="10" fill="#2b1d22"/>' +
      '<circle cx="72.5" cy="124" r="3" fill="#fff"/><circle cx="132.5" cy="124" r="3" fill="#fff"/>' +
      '<ellipse cx="52" cy="150" rx="13" ry="8" fill="#ff9ec4" opacity=".75"/><ellipse cx="148" cy="150" rx="13" ry="8" fill="#ff9ec4" opacity=".75"/>';
    s += o.top || '';
    return s + '</svg>';
  }
  var smile = '<path d="M90 150 Q95 157 100 150 Q105 157 110 150" stroke="#2b1d22" stroke-width="3" fill="none" stroke-linecap="round"/>';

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
    } }
  };
  window.KawaiiFriends = {
    CHARS: CHARS,
    ids: Object.keys(CHARS),
    art: function (id) { return CHARS[id] ? CHARS[id].art() : ""; },
    name: function (id) { return CHARS[id] ? CHARS[id].name : ""; }
  };
})();
