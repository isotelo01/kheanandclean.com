/* Local stand-in for Firebase App (Player Tracker local server). */
const apps = [];
export const initializeApp = (cfg) => { const a = { name: "[DEFAULT]", options: cfg || {}, local: true }; apps.push(a); return a; };
export const getApp = () => apps[0] || initializeApp({});
export const getApps = () => apps.slice();
