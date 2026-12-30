/* The email login. An email and password account (confirmed by a link, reset by email), and one spare key for each account, so a reset can unlock
   what's saved. What leaves the phone: the email, the password (straight to the login service), that key, and the locked copy of what they put in
   (cloud.js). Never a schedule picture. Once somebody is signed up, signing in works with no signal. */
import * as V from "./vault.js"; import * as C from "./cloud.js"; const { K, DB } = C;
const MADE = "Rotation Buddy";
const SAY = { EMAIL_EXISTS: "That email already has a login. Go to Sign in, or tap Forgot password.", INVALID_LOGIN_CREDENTIALS: "Wrong email or password. Capital letters count.", INVALID_PASSWORD: "Wrong email or password. Capital letters count.", EMAIL_NOT_FOUND: "Wrong email or password. Capital letters count.", INVALID_EMAIL: "That email doesn't look right.", MISSING_EMAIL: "Put your email in first.", WEAK_PASSWORD: "Make the password at least 6 letters or numbers.", TOO_MANY_ATTEMPTS_TRY_LATER: "Too many tries. Wait a few minutes, then try again.", USER_DISABLED: "That login is turned off." };
const web = async (u, o) => { try { return await fetch(u, { ...o, cache: "no-store" }); } catch (e) { throw Object.assign(new Error("This part needs the internet. Get online and try again."), { net: true }); } };
const ask = async (what, body) => { const r = await web(`https://identitytoolkit.googleapis.com/v1/accounts:${what}?key=${K}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (r.ok) return j; const c = String((j.error || {}).message || "").split(" ")[0]; throw Object.assign(new Error(SAY[c] || "That didn't work. Try again in a minute."), { code: c }); };
const b64 = a => btoa(String.fromCharCode(...a)), un = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
export const isMail = s => /^[^\s@|]+@[^\s@|]+\.[^\s@|]+$/.test(String(s).trim());
const login = (email, password) => ask("signInWithPassword", { email: email.trim(), password, returnSecureToken: true });
const look = async t => ((await ask("lookup", { idToken: t.idToken })).users || [])[0] || {};
export const confirmed = async t => !!(await look(t)).emailVerified;
export const sendLink = t => ask("sendOobCode", { requestType: "VERIFY_EMAIL", idToken: t.idToken });
export const forgot = email => ask("sendOobCode", { requestType: "PASSWORD_RESET", email: email.trim() }).catch(e => { if (e.code !== "EMAIL_NOT_FOUND") throw e; });

/* The links in the emails (confirm.js). With a password it's a reset, without one it confirms the email. */
const dead = e => { throw /^(EXPIRED|INVALID)_OOB_CODE$/.test(e.code) ? Object.assign(e, { dead: true }) : e; };
export const useCode = (oobCode, newPassword) => (newPassword ? ask("resetPassword", { oobCode, newPassword }) : ask("update", { oobCode })).catch(dead);
export const checkCode = oobCode => ask("resetPassword", { oobCode }).catch(dead);

/* The account's spare key: made the first time, the same one after that. */
const at = (t, more = "") => `${DB}rotationKeys${more}`, auth = t => ({ Authorization: "Bearer " + t.idToken });
async function spare(t) { const get = async () => { const r = await web(at(t, "/" + t.localId), { headers: auth(t) }); if (r.status === 404) return null; if (!r.ok) throw new Error("Couldn't get your key. Try again in a minute."); return un((await r.json()).fields.key.stringValue); };
  const had = await get(); if (had) return had; const raw = crypto.getRandomValues(new Uint8Array(32));
  const r = await web(at(t, "?documentId=" + t.localId), { method: "POST", headers: { ...auth(t), "Content-Type": "application/json" }, body: JSON.stringify({ fields: { key: { stringValue: b64(raw) }, at: { integerValue: String(Date.now()) } } }) }); if (r.ok) return raw; const now = r.status === 409 && await get(); if (now) return now; throw new Error("Couldn't save your key. Try again in a minute."); }

/* -> null when they're in, or the login that still has to be confirmed */
export async function signUp(email, pw) { if (!isMail(email)) throw new Error("That email doesn't look right."); if (pw.length < 6) throw new Error(SAY.WEAK_PASSWORD); const t = await ask("signUp", { email: email.trim(), password: pw, returnSecureToken: true }); await ask("update", { idToken: t.idToken, displayName: MADE }).catch(() => {}); await sendLink(t); return t; }
export async function signIn(name, pw) { const here = await V.has(name);
  if (here) try { await V.enter(name, pw); if (isMail(name)) try { const t = await login(name, pw); if (await confirmed(t)) { if (await V.rekey(name, pw, await spare(t))) await C.fresh(); await C.link(t); await C.soon(10000); } } catch (e) {} return null; } catch (e) { if (!isMail(name)) throw e; }
  if (!isMail(name)) throw new Error("Sign in with your email.");
  let t; try { t = await login(name, pw); } catch (e) { throw here && e.net ? new Error("Wrong password. If you just reset it, get online and try again.") : e; }
  if (!await confirmed(t)) return t; const raw = await spare(t); here ? await V.relock(name, raw, pw) : await V.make(name, pw, raw); await C.link(t); if (here) await C.soon(10000); else try { await C.sync(); } catch (e) { await V.leave(); throw new Error("Couldn't load your setup. Check your internet and try again."); } return null; }

export async function newPass(old, pw) { const n = await V.who(); if (isMail(n)) { if (pw.length < 6) throw new Error(SAY.WEAK_PASSWORD); const t = await login(n, old); await C.link(await ask("update", { idToken: t.idToken, password: pw, returnSecureToken: true })); } await V.newPass(old, pw); }
/* Loads a backup. If the password was reset since it was made, the new one opens it too. */
export async function restore(text, pw) { let n = "", t = null; try { n = JSON.parse(text).name; } catch (x) {}
  try { await V.restore(text, pw); } catch (e) { if (!e.locked || !isMail(n)) throw e; t = await login(n, pw); if (!await confirmed(t)) throw e; await V.restore(text, pw, await spare(t)); }
  if (isMail(n)) try { t = t || await login(n, pw); if (await confirmed(t)) { await C.link(t); await C.soon(10000); } } catch (e) {} }
/* Erasing takes the copy online, the spare key and the login too. */
export async function erase(pw) { const n = await V.who(); await V.check(pw); if (isMail(n)) { const t = await login(n, pw); await C.wipe(t); const r = await web(at(t, "/" + t.localId), { method: "DELETE", headers: auth(t) }); if (!r.ok && r.status !== 404) throw new Error("Couldn't erase it all. Try again in a minute."); await ask("delete", { idToken: t.idToken }); } await V.erase(pw); }
