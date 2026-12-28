/* A small WebSocket server (the live connection to each page), so there's nothing to install. Text messages only. */
import crypto from "node:crypto";
export function accept(req, socket, head, on, MAX = 32 * 1024 * 1024) {   // MAX: the biggest message taken
  const key = req.headers["sec-websocket-key"]; if (!key || (req.headers.upgrade || "").toLowerCase() !== "websocket") { socket.destroy(); return null; }
  socket.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + crypto.createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64") + "\r\n\r\n");
  socket.setNoDelay(true); socket.setTimeout(0);
  let buf = head && head.length ? head : Buffer.alloc(0), parts = [], size = 0, dead = false, heard = Date.now();
  const frame = (op, data) => { const n = data.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : Buffer.alloc(10); if (n >= 65536) { h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); } socket.write(h); socket.write(data); };
  const end = () => { if (dead) return; dead = true; clearInterval(beat); on.close(); socket.destroy(); };
  const beat = setInterval(() => { if (Date.now() - heard > 65000) return end(); if (!dead) frame(9, Buffer.alloc(0)); }, 25000);   // a tablet that fell asleep or left the Wi-Fi
  const take = chunk => {
    if (chunk) buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
    while (!dead && buf.length >= 2) {
      const fin = buf[0] & 128, op = buf[0] & 15, masked = buf[1] & 128; let n = buf[1] & 127, at = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; } else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); at = 10; }
      if (!masked || n > MAX) return end();
      if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4), d = Buffer.from(buf.subarray(at + 4, at + 4 + n)); for (let i = 0; i < n; i++) d[i] ^= mask[i & 3]; buf = buf.subarray(at + 4 + n); heard = Date.now();
      if (op === 8) return end(); if (op === 9) { frame(10, d); continue; } if (op === 10) continue;
      parts.push(d); size += n; if (size > MAX) return end();
      if (fin) { const s = Buffer.concat(parts).toString("utf8"); parts = []; size = 0; try { on.message(s); } catch (e) { console.error("Bad message:", e.message); } }
    }
  };
  socket.on("data", take); socket.on("close", end); socket.on("error", end); if (buf.length) setImmediate(() => take());
  return { send: s => { if (dead) return; if (socket.writableLength > 64 * 1024 * 1024) return end(); frame(1, Buffer.from(s, "utf8")); }, bin: b => { if (dead) return; if (socket.writableLength > 64 * 1024 * 1024) return end(); frame(2, b); }, roomy: () => { MAX = 32 * 1024 * 1024; }, end };   // way behind: drop it, it reconnects and catches up
}
