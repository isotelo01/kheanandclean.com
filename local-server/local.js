/* First thing every page loads on the computer version. The server puts the casinos and their staff in front of this. */
(function () {
  var q = new URLSearchParams(location.search).get("casino"), C = PT_LOCAL.casinos, ids = Object.keys(C), id = C[q] ? q : null;
  try { if (!id) id = localStorage.getItem("playerTracker.casino"); } catch (e) {}
  window.PT_FAR = false;
  /* The address that goes in a link or a code somebody scans. Customers aren't on the casino's Wi-Fi, so for the casinos that are on the website it's the
     website's address, never this computer's. A casino set up only here isn't on the website: that one keeps this computer's address. */
  window.ptHere = function () { var web = ["edh", "capitol", "parkwest"].indexOf(id) >= 0 && !PT_LOCAL.staff[id] && window.PT_WEB; return web ? web + location.pathname.split("/").pop() : (window.PT_ORIGIN || location.origin) + location.pathname; };
  if (location.pathname.indexOf("/app/") === 0) {
    if (!ids.length || (q && !C[q])) { location.replace("/"); return; }   // no casino (or it was removed): back to the title page
    if (!C[id]) id = ids[0];
    if ((PT_LOCAL.far || []).indexOf(id) >= 0) {   // one of Big Blind's casinos, seen from Player Tracker: everything on this page comes from Big Blind (far.mjs), and running it is done there
      window.PT_FAR = true; document.documentElement.classList.add("pt-far");
      var f = document.createElement("style"); f.textContent = '.pt-far :is([data-p^="casino-sim"],[data-p^="sim-players"],[href*="casino-sim.html"],[href*="sim-players.html"]),.pt-far section:has(#simSw){display:none!important}'; document.head.appendChild(f);
    }
    if (PT_LOCAL.staff[id]) {   // a casino somebody set up: the test-casino tools don't apply
      document.documentElement.classList.add("pt-fresh");
      var s = document.createElement("style"); s.textContent = '.pt-fresh :is([data-p^="casino-sim"],[data-p^="test-logins"],[data-p^="sim-players"],[data-p^="demo-script"]),.pt-fresh section:has(#simSw),.pt-fresh section.be{display:none!important}'; document.head.appendChild(s);
    }
  }
  /* Tablets open this over the casino's own Wi-Fi (http), where browsers leave out crypto.subtle. The pages only use it to
     scramble passwords and PINs (SHA-256), so here is that one piece. */
  if (window.crypto && !crypto.subtle) Object.defineProperty(crypto, "subtle", { value: { digest: async function (alg, data) {
    var b = new Uint8Array(data.buffer ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) : data), K = [], H = [], n = 2, i, j;
    var frac = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
    while (K.length < 64) { for (i = 2, j = true; i * i <= n; i++) if (n % i === 0) { j = false; break; } if (j) { if (H.length < 8) H.push(frac(Math.pow(n, 1 / 2))); K.push(frac(Math.pow(n, 1 / 3))); } n++; }
    var L = b.length, N = ((L + 8) >> 6) + 1, m = new Uint8Array(N * 64), v = new DataView(m.buffer), w = new Int32Array(64), r = function (x, k) { return (x >>> k) | (x << (32 - k)); };
    m.set(b); m[L] = 128; v.setUint32(N * 64 - 8, Math.floor(L / 536870912)); v.setUint32(N * 64 - 4, L << 3);
    for (i = 0; i < N; i++) { for (j = 0; j < 16; j++) w[j] = v.getInt32(i * 64 + j * 4);
      for (; j < 64; j++) { var x = w[j - 15], y = w[j - 2]; w[j] = (w[j - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[j - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
      var a = H.slice(); for (j = 0; j < 64; j++) { var t = (a[7] + (r(a[4], 6) ^ r(a[4], 11) ^ r(a[4], 25)) + ((a[4] & a[5]) ^ (~a[4] & a[6])) + K[j] + w[j]) | 0, u = ((r(a[0], 2) ^ r(a[0], 13) ^ r(a[0], 22)) + ((a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]))) | 0; a.pop(); a.unshift((t + u) | 0); a[4] = (a[4] + t) | 0; }
      for (j = 0; j < 8; j++) H[j] = (H[j] + a[j]) | 0; }
    var o = new DataView(new ArrayBuffer(32)); H.forEach(function (h, k) { o.setInt32(k * 4, h); }); return o.buffer;
  } } });
  /* The camera only works on the secure address. On the regular one, asking for it offers to set that up. */
  if (!window.isSecureContext && !navigator.mediaDevices) { var asked = false; Object.defineProperty(navigator, "mediaDevices", { value: { enumerateDevices: function () { return Promise.resolve([]); }, getUserMedia: function () {
    if (!asked) { asked = true; if (confirm("This tablet needs a one-time setup before Player Tracker can use its camera. Do it now?")) location.href = "/camera"; }
    return Promise.reject(new Error("The camera needs the secure address.")); } } }); }
})();
