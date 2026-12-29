/* Starts Big Blind. It runs the newest copy there is: the one that was installed, or a newer one it downloaded by itself back when it did
   that (update.mjs, kept in the data folder). A downloaded copy that fails to start three times in a row is skipped, and the installed one runs instead. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), at = process.argv.indexOf("--data"), DATA = path.resolve(at > 0 ? process.argv[at + 1] : path.join(HERE, "../data")), read = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } };
if (at < 0) process.argv.push("--data", DATA);
const F = path.join(DATA, "update/current.json"), cur = read(F), own = read(path.join(HERE, "version.json")) || {}; let run = HERE;
if (cur && /^app-[\w.-]+$/.test(cur.dir || "") && (cur.made || "") > (own.made || "") && (cur.tries || 0) < 3 && fs.existsSync(path.join(DATA, "update", cur.dir, "server.js"))) { run = path.join(DATA, "update", cur.dir); try { fs.writeFileSync(F, JSON.stringify({ ...cur, tries: (cur.tries || 0) + 1 })); } catch (e) {} }
globalThis.PT_LAUNCHED = true;
await import(pathToFileURL(path.join(run, "server.js")).href);
