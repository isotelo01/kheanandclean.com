/* Player Tracker installers: the list (install/files.json, made by local-server/installers.mjs) and downloading one: gets its pieces,
   puts them together, checks them and saves one file. Used by install.html and big-blind.html. say(text, bad) shows how it's going. */
export const installers = () => fetch("./install/files.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw 0; return r.json(); });
export async function getInstaller(x, say) {
  try { let got = 0; const bits = [];
    for (const p of x.parts) { const r = await fetch("./install/" + p.f); if (!r.ok) throw 0; const rd = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; bits.push(value); n += value.length; got += value.length; say("Downloading... " + Math.floor(got / x.size * 100) + "%"); } if (n !== p.n) throw 0; }
    say("Checking it..."); const all = new Blob(bits, { type: "application/octet-stream" }), h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await all.arrayBuffer()))].map(b => b.toString(16).padStart(2, "0")).join(""); if (h !== x.sha256) throw 0;
    const a = document.createElement("a"); a.href = URL.createObjectURL(all); a.download = x.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); say("Saved in Downloads as " + x.name + ".");
  } catch (err) { say("The download didn't finish. Check the internet and try again.", true); }
}
