/* Who works here: only the people this floor man put in (or snapped). Same names as pt-people.js, without any of its casinos or test people. */
import { peek } from "./store.js";
const R = peek("room"), clean = s => String(s || "").trim();
export const CASINO = "room", CASINO_NAME = clean(R.name) || "Dealer rotation", CASINOS = { room: CASINO_NAME }, UP_NAME = clean(R.up) || "Brush", HOSTS = !!R.hosts, FRESH = true;
export const DEALERS = {}, FLOOR = {}, DUAL = [], RUNNERS = {}, SHIFTMGR = {}, SERVERS = {}, TDS = {}, CAGE = {}, GM = {}, ROSTER = {};
const L = { floor: FLOOR, dealer: DEALERS, dual: DEALERS }, NUM = { floor: ["F", 201], dealer: ["", 3001], dual: ["", 3001] };
export let staffAdded = {};
export function mergeStaff(v) { for (const o of [DEALERS, FLOOR]) for (const k of Object.keys(o)) delete o[k]; DUAL.length = 0; staffAdded = v || {}; for (const [id, p] of Object.entries(staffAdded)) if (p && p.name && !p.gone && L[p.role]) { L[p.role][id] = p.name; if (p.role === "dual") DUAL.push(id); } }
export function nextStaffId(role) { const [pre, from] = NUM[role]; let n = from; while (staffAdded[pre + n]) n++; return pre + n; }
const T = {}; export const tLbl = n => T[n] || "Table " + n, setLabels = l => { for (const k of Object.keys(T)) delete T[k]; for (const [n, t] of Object.entries(l || {})) if (t && t.label) T[n] = String(t.label); };
export const casinoDoc = f => f, withCasino = u => u;
mergeStaff(peek("staffAdded")); setLabels(peek("tablelist"));
