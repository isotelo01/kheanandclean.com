/* Online link-up for the local server (turn on with --cloud): the PC keeps its own copy of everything (works with no
   internet), and when the internet is up it stays in step with the cloud (Firebase), both ways.
   - Start: pulls every Player Tracker document from the cloud.
   - Every change made on the local network goes up to the cloud a few seconds later (held and retried while offline).
   - Every 30 seconds it pulls the cloud again, so changes made over the internet (players' phones off-site) come down.
     A document with a change still waiting to go up isn't overwritten.
   Uses Firestore's web address (REST) with the site's public key, so nothing extra to install. */
import fs from "node:fs";
import net from "node:net";
const PENDING = new URL("./pending.json", import.meta.url);   // changes not sent up yet survive a restart
const PROJECT = "khean-estimator-78f3e", KEY = "AIzaSyCC1AXsqeWVBS792gor4BA6MLmz1yLypqg";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const toFS = v => v === null || v === undefined ? { nullValue: null }
  : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) && Math.abs(v) < 9e15 ? { integerValue: String(v) } : { doubleValue: v })
  : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(toFS) } }
  : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toFS(x)])) } };
const fromFS = f => "nullValue" in f ? null : "booleanValue" in f ? f.booleanValue : "integerValue" in f ? +f.integerValue : "doubleValue" in f ? f.doubleValue
  : "stringValue" in f ? f.stringValue : "timestampValue" in f ? Date.parse(f.timestampValue) : "arrayValue" in f ? (f.arrayValue.values || []).map(fromFS)
  : "mapValue" in f ? Object.fromEntries(Object.entries(f.mapValue.fields || {}).map(([k, x]) => [k, fromFS(x)])) : null;
const enc = p => p.split("/").map(encodeURIComponent).join("/");

/* Each casino's setup as it is on the website right now: { "playerTracker/floorplan": {...} }. Used by "Get my casinos from the
   website". Only the setup (floor plan, tables, walls, game settings, promotions): the database lets anyone open those one by one,
   and nothing else. A document the website doesn't have is left out. Only reads: nothing here ever changes the website. */
export const SETUP = ["floorplan", "tablelist", "rooms", "walls", "building", "podiums", "floorSettings", "floorLayouts", "gameProfiles", "pokergames", "structTemplates", "promos"];
export async function pullSetup(prefixes, ms = 30000) {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);   // Node gives up on a connection after a quarter second, too soon for an old computer on a slow line
  const open = async (u, tries = 3) => { for (let i = 1; ; i++) { try { return await fetch(u, { signal: AbortSignal.timeout(ms) }); } catch (e) { if (i === tries) throw e; await new Promise(f => setTimeout(f, 1000 * i)); } } };
  const out = {}, get = async id => { const r = await open(`${process.env.PT_CLOUD || BASE}/playerTracker/${encodeURIComponent(id)}?key=${KEY}`);
    if (r.status === 404) return null; if (!r.ok) throw new Error("the website said " + r.status);
    return out["playerTracker/" + id] = fromFS({ mapValue: { fields: (await r.json()).fields || {} } }); };
  for (const P of prefixes) { for (let i = 0; i < SETUP.length; i += 4) await Promise.all(SETUP.slice(i, i + 4).map(k => get(P + k)));   // a few at a time
    for (const room of Object.keys(out["playerTracker/" + P + "rooms"] || {})) await Promise.all([get(P + "walls_" + room), get(P + "building_" + room)]); }
  return out;
}

export async function pullDoc(id) { const r = await fetch(`${process.env.PT_CLOUD || BASE}/playerTracker/${encodeURIComponent(id)}?key=${KEY}`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error("the website said " + r.status); return fromFS({ mapValue: { fields: (await r.json()).fields || {} } }); }   // one document as it is on the website

export function startCloudSync({ read, write, watch }) {
  const status = { online: false, lastPull: 0, lastPush: 0, waiting: 0, error: "" };
  let dirty = new Map();   // path -> when it changed here
  try { dirty = new Map(JSON.parse(fs.readFileSync(PENDING, "utf8"))); } catch (e) {}
  const keep = () => fs.writeFile(PENDING, JSON.stringify([...dirty]), () => {});
  let pulling = false, fromCloud = false;
  watch(p => { if (!fromCloud && p.startsWith("playerTracker/")) { dirty.set(p, Date.now()); status.waiting = dirty.size; keep(); } });
  async function pull() {
    if (pulling) return; pulling = true;
    try {
      let token = "", n = 0;
      do {
        const r = await fetch(`${BASE}/playerTracker?pageSize=300&key=${KEY}${token ? "&pageToken=" + token : ""}`);
        if (!r.ok) throw new Error("cloud said " + r.status);
        const j = await r.json();
        for (const d of j.documents || []) {
          const p = "playerTracker/" + decodeURIComponent(d.name.split("/documents/playerTracker/")[1]);
          n++;
          if (dirty.has(p)) continue;   // our change goes up first
          const data = fromFS({ mapValue: { fields: d.fields || {} } });
          if (JSON.stringify(data) !== JSON.stringify(read(p))) { fromCloud = true; write(p, data, false); fromCloud = false; }
        }
        token = j.nextPageToken || "";
      } while (token);
      if (!status.online) console.log("Linked to the cloud:", n, "documents in step.");
      status.online = true; status.lastPull = Date.now(); status.error = "";
    } catch (e) { if (status.online || !status.error) console.log("Cloud link down (working offline):", e.message); status.online = false; status.error = e.message; }
    pulling = false;
  }
  async function push() {
    for (const [p, t] of [...dirty]) {
      if (Date.now() - t < 3000) continue;   // let quick bursts of changes settle
      const data = read(p);
      try {
        const r = data === null ? await fetch(`${BASE}/${enc(p)}?key=${KEY}`, { method: "DELETE" })
          : await fetch(`${BASE}/${enc(p)}?key=${KEY}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: toFS(data).mapValue.fields }) });
        if (!r.ok) throw new Error("cloud said " + r.status);
        if (dirty.get(p) === t) dirty.delete(p);
        status.lastPush = Date.now(); status.online = true;
      } catch (e) { status.online = false; status.error = e.message; break; }   // offline: try again later
    }
    status.waiting = dirty.size; keep();
  }
  /* ready: the first pull is done (or the internet is down), so local changes can't write over the cloud's newer copy */
  status.ready = Promise.race([pull(), new Promise(r => setTimeout(r, 15000))]);
  setInterval(pull, 30000); setInterval(push, 2000);
  return status;
}
