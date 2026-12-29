/* What the shared pages take from tourney.js and pt-alerts.js, for this app. */
import { setDoc, onSnapshot, deleteField } from "./store.js";
export { setDoc, onSnapshot, deleteField };
export const db = {}, $ = id => document.getElementById(id), esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const sub = (ref, set) => onSnapshot(ref, s => set(s.exists() ? s.data() : {}));
export const ALERTS_DOC = "floorAlerts", dealerCash = () => ({}), watchAlerts = () => {};   // no cash here
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js").catch(() => {});
