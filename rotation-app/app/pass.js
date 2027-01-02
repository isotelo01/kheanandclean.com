/* Carries a photo from the page it was taken on to the page that reads it. Locked with the login's key on the way, and gone as soon as it's read (not before, so a page that
   crashes in the middle can pick it up again). */
import * as V from "./vault.js";
const C = "pass-rb2", U = "./passed-photo";
export async function give(f) { const s = await V.session(), iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, s.key, await f.arrayBuffer())); await (await caches.open(C)).put(U, new Response(new Blob([iv, d]), { headers: { "x-type": f.type || "image/jpeg" } })); }
export async function take() { const c = await caches.open(C), r = await c.match(U); if (!r) return null; const s = await V.session(), b = new Uint8Array(await r.arrayBuffer()); return new File([await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, s.key, b.slice(12))], "schedule", { type: r.headers.get("x-type") }); }
export const drop = () => caches.delete(C).catch(() => {});
