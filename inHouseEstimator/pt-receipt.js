/* Tournament entry receipts (80 mm receipt paper), shared by the Sign-ups page (printing), the Tournament Creator's
   Receipt builder (preview) and the customer app (a player's own receipts). No Firebase here. */
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const money = n => "$" + Math.round(n || 0).toLocaleString();
/* The layout is set in the Tournament Creator's Receipt builder and
   saved in playerTracker/tourneyReceipt { show: { field: true|false }, header, footer }. Fields left unset show. */
export const RECEIPT_FIELDS = [["casino", "Casino name"], ["tournament", "Tournament"], ["player", "Player name"], ["seat", "Table and seat"],
  ["entry", "Entry #"], ["buyin", "Buy-in"], ["fee", "Fee"], ["paid", "Total paid"], ["date", "Date"], ["time", "Time"]];
export function receiptHTML(R, d) {   // R = the saved layout; d = { casino, tournament, player, guest, seat, entry, buyin, fee, at }
  const on = k => !R.show || R.show[k] !== false, row = (k, x) => `<tr><td>${k}</td><td style="text-align:right"><b>${x}</b></td></tr>`, at = new Date(d.at || Date.now());
  return `<style>.rc{width:72mm;padding:3mm 4mm;box-sizing:border-box;font:12px/1.35 system-ui,sans-serif;color:#000;background:#fff}.rc td{padding:1px 0}.rc hr{border:0;border-top:1px dashed #000}</style>
  <div class="rc"><div style="text-align:center">${on("casino") ? `<b style="font-size:15px">${esc(d.casino)}</b><br>` : ""}${on("tournament") ? `<b>${esc(d.tournament || "Tournament")}</b><br>` : ""}${R.header ? esc(R.header) : "Tournament entry"}</div><hr>
  <table style="width:100%;border-collapse:collapse">${on("player") ? row("Player", esc(d.player) + (d.guest ? " (guest)" : "")) : ""}${on("seat") ? row("Seat", d.seat ? esc(d.seat) : "To be drawn") : ""}
  ${on("entry") ? row("Entry #", d.entry) : ""}${on("buyin") && d.buyin ? row("Buy-in", money(d.buyin)) : ""}${on("fee") && d.fee ? row("Fee", money(d.fee)) : ""}${on("paid") ? row("Total paid", money((d.buyin || 0) + (d.fee || 0))) : ""}
  ${on("date") ? row("Date", at.toLocaleDateString("en-US")) : ""}${on("time") ? row("Time", at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })) : ""}</table><hr>
  <div style="text-align:center">${esc(R.footer || "Good luck! Thank you")}</div></div>`;
}
