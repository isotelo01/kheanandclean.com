/* Player Tracker's line to Big Blind. Big Blind runs the casinos; Player Tracker shows what happens in them. A page on one of Big Blind's
   casinos talks straight through this computer to Big Blind (pass), so there is only one copy of the data: Big Blind's. The casinos somebody
   set up in Player Tracker itself never go through here.
   Which computer Big Blind is on is saved in local/bigblind. Not there anymore (its address changed): it looks around for it again. */
import http from "node:http";
import net from "node:net";
export function openFar(S) {
  const KEY = "local/bigblind"; let I = null, at = 0, looked = 0, busy = false;
  const saved = () => S.read(KEY), ok = () => !!I && Date.now() - at < 16000;
  const ask = (host, port, ms) => new Promise(done => { const r = http.get({ host, port, path: "/api/info", timeout: ms, agent: false }, res => { let b = ""; res.setEncoding("utf8"); res.on("data", c => { b += c; if (b.length > 1e6) r.destroy(); }); res.on("end", () => { try { const i = JSON.parse(b); done(i.app === "Player Tracker" && i.demo === true ? i : null); } catch (e) { done(null); } }); res.on("error", () => done(null)); res.on("close", () => done(null)); }); r.on("timeout", () => r.destroy()); r.on("error", () => done(null)); });
  const got = i => { I = i; at = Date.now(); };
  function keep(host, port, i) { got(i); const c = Object.fromEntries(i.casinos.filter(c => c.test).map(c => [c.id, String(c.name)])); const v = { host, port, casinos: c }; if (JSON.stringify(v) !== JSON.stringify(saved())) S.write(KEY, v); }
  async function look(address) {   // this computer first, then everything on the same network
    for (const p of [8080, 8081, 8082]) { const i = await ask("127.0.0.1", p, 1500); if (i) return keep("127.0.0.1", p, i), true; }
    const m = /^(\d+\.\d+\.\d+)\.\d+$/.exec(address || ""); if (!m) return false;
    const L = Array.from({ length: 254 }, (_, i) => m[1] + "." + (i + 1)).filter(a => a !== address); let hit = null;
    await Promise.all(Array.from({ length: 64 }, async () => { while (L.length && !hit) { const a = L.shift(), i = await ask(a, 8080, 1500); if (i && !hit) hit = [a, i]; } }));
    return hit ? (keep(hit[0], 8080, hit[1]), true) : false;
  }
  async function connect(m, address) {
    if (m.off) { S.write(KEY, null); I = null; return {}; }
    if (busy) throw new Error("Still looking. Give it a moment."); busy = true;
    try {
      if (m.at) { const x = /^\s*(?:https?:\/\/)?([\w.-]+)(?::(\d{2,5}))?\/?\s*$/.exec(String(m.at)); if (!x) throw new Error("That doesn't look like an address. It's on Big Blind's own screen, like 192.168.1.20:8080."); const i = await ask(x[1], +(x[2] || 8080), 4000); if (!i) throw new Error("Big Blind didn't answer there."); keep(x[1], +(x[2] || 8080), i); return {}; }
      if (!await look(address)) throw new Error("Couldn't find Big Blind. Is it on, and on the same network as this computer?"); return {};
    } finally { busy = false; } }
  setInterval(async () => { const s = saved(); if (!s || busy) return; const i = await ask(s.host, s.port, 4000); if (!saved()) return; if (i) return keep(s.host, s.port, i);
    if (Date.now() - at > 60000 && Date.now() - looked > 300000) { looked = Date.now(); busy = true; try { await look(openFar.address && openFar.address()); } finally { busy = false; } } }, 5000);
  const s = saved(); if (s) ask(s.host, s.port, 3000).then(i => i && keep(s.host, s.port, i));
  /* One page's connection, handed to Big Blind as it is. Big Blind off: it's closed, and the page keeps trying. */
  function pass(req, socket, head) {
    const s = saved(); if (!s) return socket.destroy();
    const up = net.connect(s.port, s.host), end = () => { up.destroy(); socket.destroy(); }; up.setTimeout(6000, end);
    for (const x of [up, socket]) { x.on("error", end); x.on("close", end); x.setNoDelay(true); }
    up.on("connect", () => { up.setTimeout(0); const h = { ...req.headers, host: s.host + ":" + s.port }; delete h.origin;   // (checked here already)
      up.write("GET /live HTTP/1.1\r\n" + Object.entries(h).map(([k, v]) => k + ": " + v + "\r\n").join("") + "\r\n"); if (head && head.length) up.write(head); socket.pipe(up); up.pipe(socket); });
  }
  return { connect, pass, casinos: () => (saved() || {}).casinos || {},
    list: () => { const s = saved(); return s ? Object.entries(s.casinos).map(([id, name]) => { const c = ok() && I.casinos.find(x => x.id === id); return { id, name, far: true, ...(c ? { tables: c.tables, players: c.players, off: (I.off || []).includes(id) } : { gone: true }) }; }) : []; },
    info: () => { const s = saved(); return s ? { on: ok(), at: s.host === "127.0.0.1" ? "this computer" : s.host + (s.port === 8080 ? "" : ":" + s.port) } : null; } };
}
