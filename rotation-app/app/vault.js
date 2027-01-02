/* The lock. Each profile's data is kept in this phone's own storage, encrypted with a random key; that key is itself locked with the
   password (PBKDF2 + AES-256-GCM). The password isn't saved here. With an email login the random key is the account's spare key (account.js), so a
   password reset by email can lock it again with the new password.
   users: { id, name, salt, iv, key (locked) }   docs: { "<user>|<doc>": { iv, data } }   session: who's signed in, with a key the page can use but not read out. */
const ROUNDS = 600000, enc = new TextEncoder(), dec = new TextDecoder(), rnd = n => crypto.getRandomValues(new Uint8Array(n));
let dbp = null;
const open = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open("dealerRotation2", 1); r.onupgradeneeded = () => { for (const s of ["users", "docs", "session"]) r.result.createObjectStore(s); }; r.onsuccess = () => { const d = r.result; d.onclose = () => { dbp = null; }; ok(d); }; r.onerror = () => no(r.error); }));
/* An iPhone can cut a page off from its storage (after a crash, or after being in another app), and then nothing saves: it errors, or never answers.
   So a try that fails or takes too long is made again on a new connection. */
const once = async (p, store, mode, fn) => { const t = (await p).transaction(store, mode), q = fn(t.objectStore(store)); return new Promise((ok, no) => { t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error("Couldn't save")); }); };
const run = async (...a) => { for (let i = 0; ; i++) { const p = open(); let w; try { return await Promise.race([once(p, ...a), new Promise((_, no) => { w = setTimeout(() => no(new Error("The phone's storage didn't answer")), 2500 + i * 1500); })]); } catch (e) { if (dbp === p) dbp = null; p.then(d => d.close()).catch(() => {}); if (i > 1) throw e; } finally { clearTimeout(w); } } };
const all = async (store, range) => { const k = await run(store, "readonly", o => o.getAllKeys(range)), v = await run(store, "readonly", o => o.getAll(range)); return k.map((x, i) => [x, v[i]]); };
const mine = u => IDBKeyRange.bound(u + "|", u + "|\uffff");
const idOf = n => String(n).trim().toLowerCase().replace(/\s+/g, " ");
const pwKey = async (pw, salt) => crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS }, await crypto.subtle.importKey("raw", enc.encode(pw.normalize("NFKC")), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
const lockKey = async (raw, pw) => { const salt = rnd(16), iv = rnd(12); return { salt, iv, key: new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await pwKey(pw, salt), raw)) }; };
const openKey = async (u, pw) => { try { return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.iv }, await pwKey(pw, u.salt), u.key)); } catch (e) { throw Object.assign(new Error("Wrong password. Capital letters count."), { locked: true }); } };
const use = async (id, raw) => { const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]); await run("session", "readwrite", o => o.put({ id, key }, "now")); };

export const names = async () => (await all("users")).map(([, u]) => u.name);
export const has = async n => !!await run("users", "readonly", o => o.get(idOf(n)));
export async function make(name, pw, raw = rnd(32)) { const id = idOf(name); if (!id || id.includes("|")) throw new Error("Put your email in."); if (pw.length < 6) throw new Error("Make the password at least 6 letters or numbers."); if (await run("users", "readonly", o => o.get(id))) throw new Error("That login is already on this phone."); const u = { id, name: String(name).trim(), at: Date.now(), ...(await lockKey(raw, pw)) }; await run("users", "readwrite", o => o.put(u, id)); await use(id, raw); }
export async function enter(name, pw) { const u = await run("users", "readonly", o => o.get(idOf(name))); if (!u) throw new Error("That login isn't on this phone."); await use(u.id, await openKey(u, pw)); }
export async function newPass(old, pw) { if (pw.length < 6) throw new Error("Make the password at least 6 letters or numbers."); const s = await session(), u = await run("users", "readonly", o => o.get(s.id)), lk = await lockKey(await openKey(u, old), pw); await run("users", "readwrite", o => o.put({ ...u, ...lk }, u.id)); }
/* After a reset: the spare key opens what's here, then the new password locks it. */
const fits = async (raw, docs) => { if (!docs.length) return; try { await crypto.subtle.decrypt({ name: "AES-GCM", iv: docs[0].iv }, await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]), docs[0].data); } catch (e) { throw new Error("That password doesn't open what's saved here. Try your old one."); } };
export async function relock(name, raw, pw) { const u = await run("users", "readonly", o => o.get(idOf(name))); await fits(raw, (await all("docs", mine(u.id))).map(x => x[1])); const lk = await lockKey(raw, pw); await run("users", "readwrite", o => o.put({ ...u, ...lk }, u.id)); await use(u.id, raw); }
/* A login made before the online copy has its own key here. This puts everything here under the account's key, the one every phone uses. -> true if it had to. */
export async function rekey(name, pw, raw) { const u = await run("users", "readonly", o => o.get(idOf(name))), old = await openKey(u, pw); if (old.length === raw.length && old.every((x, i) => x === raw[i])) return false;
  const imp = k => crypto.subtle.importKey("raw", k, "AES-GCM", false, ["encrypt", "decrypt"]), a = await imp(old), b = await imp(raw), op = (k, v) => crypto.subtle.decrypt({ name: "AES-GCM", iv: v.iv }, k, v.data).catch(() => null), out = [];
  for (const [k, v] of await all("docs", mine(u.id))) { const t = await op(a, v), iv = rnd(12); if (t) out.push([k, { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, b, t)) }]); else if (!await op(b, v)) out.push([k, null]); }
  await run("docs", "readwrite", o => { for (const [k, v] of out) v ? o.put(v, k) : o.delete(k); }); const lk = await lockKey(raw, pw); await run("users", "readwrite", o => o.put({ ...u, ...lk }, u.id)); await use(u.id, raw); return true; }
export const check = async pw => { const s = await session(); await openKey(await run("users", "readonly", o => o.get(s.id)), pw); };
export const session = () => run("session", "readonly", o => o.get("now"));
export const who = async () => { const s = await session(), u = s && await run("users", "readonly", o => o.get(s.id)); return u ? u.name : ""; };
export const leave = () => run("session", "readwrite", o => o.delete("now"));
export async function erase(pw) { const s = await session(), u = await run("users", "readonly", o => o.get(s.id)); await openKey(u, pw); await run("docs", "readwrite", o => o.delete(mine(u.id))); await run("users", "readwrite", o => o.delete(u.id)); await run("session", "readwrite", o => o.delete("sync|" + u.id)); await leave(); }

/* One piece that won't open doesn't sign anybody out. */
export async function readAll(s) { const out = {}, L = await all("docs", mine(s.id)); let err = null; for (const [k, v] of L) try { out[k.slice(s.id.length + 1)] = await openRaw(s, v); } catch (e) { err = e; } if (err && !Object.keys(out).length) throw err; return out; }
export async function readOne(s, n) { const v = await run("docs", "readonly", o => o.get(s.id + "|" + n)); return v ? JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: v.iv }, s.key, v.data))) : undefined; }
export async function writeOne(s, n, d) { const iv = rnd(12), v = { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, s.key, enc.encode(JSON.stringify(d)))) }; await run("docs", "readwrite", o => o.put(v, s.id + "|" + n)); }

/* For the copy that's kept with the login (cloud.js): the locked pieces as they are, and what's been matched up. */
export const rawNames = async id => (await all("docs", mine(id))).map(([k]) => k.slice(id.length + 1)), rawDoc = (id, n) => run("docs", "readonly", o => o.get(id + "|" + n)), putRaw = (id, n, v) => run("docs", "readwrite", o => o.put(v, id + "|" + n)), dropDocs = id => run("docs", "readwrite", o => o.delete(mine(id)));
export const openRaw = async (s, v) => JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: v.iv }, s.key, v.data)));
export const syncOf = async id => (await run("session", "readonly", o => o.get("sync|" + id))) || {};
export const syncSet = (id, fn) => run("session", "readwrite", o => { const q = o.get("sync|" + id); q.onsuccess = () => o.put(fn(q.result || {}), "sync|" + id); return q; });

/* The backup file is the same locked data: no use to anybody without the password it had when it was made. */
const b64 = a => { let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); }, un = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
export async function backup() { const s = await session(), u = await run("users", "readonly", o => o.get(s.id)), D = {}; for (const [k, v] of await all("docs", mine(s.id))) D[k.slice(s.id.length + 1)] = [b64(v.iv), b64(v.data)]; return JSON.stringify({ app: "dealer-rotation", v: 1, name: u.name, at: u.at, salt: b64(u.salt), iv: b64(u.iv), key: b64(u.key), docs: D }); }
export async function restore(text, pw, spare) { let B; try { B = JSON.parse(text); if (B.app !== "dealer-rotation" || B.v !== 1) throw 0; } catch (e) { throw new Error("That isn't a backup from this app."); }
  const u = { id: idOf(B.name), name: B.name, at: B.at, salt: un(B.salt), iv: un(B.iv), key: un(B.key) }, raw = spare || await openKey(u, pw); if (spare) { await fits(raw, Object.values(B.docs).map(([iv, d]) => ({ iv: un(iv), data: un(d) }))); Object.assign(u, await lockKey(raw, pw)); }
  await run("docs", "readwrite", o => o.delete(mine(u.id))); await run("docs", "readwrite", o => { for (const [k, [iv, d]] of Object.entries(B.docs)) o.put({ iv: un(iv), data: un(d) }, u.id + "|" + k); }); await run("users", "readwrite", o => o.put(u, u.id)); await syncSet(u.id, x => ({ rt: x.rt, force: true })); await use(u.id, raw); }
