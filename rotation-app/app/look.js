/* The colors, before anything is drawn. [name, page, card, box, darkest, highlight] */
var LOOKS = { navy: ["Navy and gold", "#172239", "#0e1628", "#070b15", "#0b1220", "#e3b64a"], green: ["Green and gold", "#0f3b2c", "#0a2a1f", "#051710", "#08241a", "#e3b64a"], wine: ["Burgundy and gold", "#451220", "#300c16", "#1a060c", "#280a12", "#f0c05a"], black: ["Black and orange", "#161616", "#222222", "#0a0a0a", "#0d0d0d", "#fb923c"], blue: ["Blue", "#0c3a5e", "#082a45", "#041726", "#072338", "#7dd3fc"], purple: ["Purple", "#2c1a47", "#1f1233", "#110a1d", "#1a0f2b", "#e9b4ff"] };
function useLook(k) { var L = LOOKS[k] || LOOKS.navy, s = document.documentElement.style; ["--navy", "--card", "--field", "--deep", "--gold"].forEach(function (v, i) { s.setProperty(v, L[i + 1]); }); var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = L[1]; }
function lookNow() { try { return localStorage.getItem("rb2Look") || "navy"; } catch (e) { return "navy"; } }
useLook(lookNow());
try { if (sessionStorage.getItem("rb2Open")) document.documentElement.classList.add("seen"); } catch (e) {}   // the opening screen was already up this time
