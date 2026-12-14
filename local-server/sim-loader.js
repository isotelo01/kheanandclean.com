/* Lets the test casino (pt-sim.js) run inside the local server: its Firebase links go to sim-fb/, which reads and
   writes the server's own data directly. */
const MAP = { "firebase-firestore": "firestore.js", "firebase-app": "app.js", "firebase-auth": "auth.js" };
export async function resolve(spec, ctx, next) {
  const m = spec.match(/^https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\/(firebase-[a-z]+)\.js$/);
  if (m && MAP[m[1]]) return { url: new URL("./sim-fb/" + MAP[m[1]], import.meta.url).href, shortCircuit: true };
  return next(spec, ctx);
}
/* The website's .js files are browser modules: load them as modules. */
export async function load(url, ctx, next) {
  if (url.startsWith("file:") && url.endsWith(".js")) return next(url, { ...ctx, format: "module" });
  return next(url, ctx);
}
