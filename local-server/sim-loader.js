/* Lets the test casinos (pt-sim.js) run inside the local server: their Firebase links go to sim-fb/, which reads and writes
   the server's own data directly. Each casino loads its own copy (?sim=edh, ?sim=parkwest ...), so all of them run at once. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { transform } from "./transform.mjs";
const MAP = { "firebase-firestore": "firestore.js", "firebase-app": "app.js", "firebase-auth": "auth.js" };
export async function resolve(spec, ctx, next) {
  const m = spec.match(/^\/fb\/(firebase-[a-z]+)\.js$/);
  if (m && MAP[m[1]]) return { url: new URL("./sim-fb/" + MAP[m[1]], import.meta.url).href, shortCircuit: true };
  const from = ctx.parentURL && ctx.parentURL.match(/\?sim=([\w-]+)$/), r = await next(spec, ctx);
  return from && r.url.startsWith("file:") && !r.url.includes("?") ? { ...r, url: r.url + "?sim=" + from[1] } : r;
}
export async function load(url, ctx, next) {
  if (/^file:.*\.js\?sim=/.test(url)) { const f = fileURLToPath(url.split("?")[0]); return { format: "module", shortCircuit: true, source: transform(f.split(/[\\/]/).pop(), readFileSync(f, "utf8")) }; }
  if (url.startsWith("file:") && url.endsWith(".js")) return next(url, { ...ctx, format: "module" });
  return next(url, ctx);
}
