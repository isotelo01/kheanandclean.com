/* Player Tracker test people, shared by every Player Tracker page (player-tracker, players, dealers,
   dealer-table, floor, waitlist). All made up.
   - 1,300 test players, card numbers 100001-101300 (100201-100300 added Dec 2026, mostly Park West and Capitol regulars; 100301-101300 added Dec 18 2026), each with a full profile (fake 555-01xx phone,
     example.com email, birthday, notes). The first 10 are the original test players.
   - 10 test dealers. Each dealer's four-digit number is their ID and what they enter on the
     Dealers page keypad to log in. */

/* The computer version (local-server) hands its casinos and their staff to the page in window.PT_LOCAL. On the website
   there isn't one, and the three casinos below are used. */
const LOCAL = globalThis.PT_LOCAL || null;
export const CASINOS = (LOCAL && LOCAL.casinos) || { edh: "EDH Casino", capitol: "Capitol Casino", parkwest: "Park West Cordova Casino" };   // a new casino starts blank
const qsCasino = new URLSearchParams(location.search).get("casino");
let pick = CASINOS[qsCasino] ? qsCasino : null;
try { if (pick && !new URLSearchParams(location.search).has("bg")) localStorage.setItem("playerTracker.casino", pick); else if (!pick) pick = localStorage.getItem("playerTracker.casino"); } catch (e) {}
export const CASINO = CASINOS[pick] ? pick : CASINOS.edh ? "edh" : Object.keys(CASINOS)[0] || "edh", CASINO_NAME = CASINOS[CASINO] || "";
/* The casino's chips: [dollars, color]. White 1, red 5, green 25, black 100. The 500 is pink at Cordova. */
export const CHIPS = [[1, "#f4f4f4"], [5, "#d62828"], [25, "#1f9d55"], [100, "#1b1b1b"], [500, CASINO === "parkwest" ? "#f472b6" : "#7b3fbf"]];
/* Off the tables but on the floor helping: Cordova calls it Up, everybody else Brush. Cordova also posts a dealer as the host. */
export const UP_NAME = CASINO === "parkwest" ? "Up" : "Brush", HOSTS = CASINO === "parkwest";
/* FRESH: a casino somebody set up themselves on the computer version. Real names only: its own staff, no test players,
   no simulation, no other casino's logo. */
export const FRESH = !!(LOCAL && (!LOCAL.casinos[CASINO] || (LOCAL.staff || {})[CASINO]));

const FIRST10 = ["Doyle Brunson", "Phil Ivey", "Stu Ungar", "Johnny Moss", "Amarillo Slim",
  "Puggy Pearson", "Wild Bill Hickok", "Doc Holliday", "Poker Alice", "Wyatt Earp"];
/* Fake 555 numbers. 100002 and 100009 share the last 4 (0142) to test the "full number" step. */
const PHONES10 = ["9165550101", "9165550142", "9165550103", "9165550104", "9165550105",
  "9165550106", "9165550107", "9165550108", "2095550142", "9165550110"];

const FIRSTS = ["James", "Maria", "Robert", "Linda", "Michael", "Patricia", "David", "Jennifer", "Carlos", "Elizabeth",
  "Daniel", "Susan", "Anthony", "Jessica", "Kevin", "Sarah", "Brian", "Karen", "Jose", "Nancy",
  "Thomas", "Lisa", "Ryan", "Betty", "Eric", "Sandra", "Jason", "Ashley", "Luis", "Kimberly",
  "Gary", "Donna", "Tony", "Michelle", "Frank", "Emily", "Ray", "Angela", "Victor", "Diane"];
const LASTS = ["Nguyen", "Garcia", "Smith", "Johnson", "Lopez", "Williams", "Brown", "Martinez", "Lee", "Davis",
  "Hernandez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Perez", "Thompson",
  "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen",
  "King", "Wright", "Scott", "Torres", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker",
  "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts", "Patel", "Chen", "Kim", "Singh"];
const GAMES = ["Blackjack", "Baccarat", "Poker", "Three Card Poker", "Ultimate Texas Hold'em"];
const DRINKS = ["coffee, black", "Diet Coke", "water, no ice", "iced tea", "Sprite", "hot tea", "orange juice", "club soda with lime"];
const NOTES = ["Likes seat 1.", "Prefers end seats.", "Regular on weekends.", "Usually comes in after work.",
  "Plays a long session.", "Likes a quiet table.", "Ask about comps.", "Tips well.", "New this year.", "Weeknight regular."];
const pad = (n, w) => String(n).padStart(w, "0");

export const ROSTER = {}, TEST_PHONES = {}, TEST_INFO = {};
export const TEST_COUNT = FRESH ? 0 : 1300;   // 100301-101300 added Dec 18 2026 (1,000 more)
for (let i = 1; i <= TEST_COUNT; i++) {
  const c = String(100000 + i);
  let name;
  if (i <= 10) name = FIRST10[i - 1];
  else { const k = i - 11; name = FIRSTS[k % FIRSTS.length] + " " + LASTS[(k * 7 + Math.floor(k / FIRSTS.length)) % LASTS.length]; }
  ROSTER[c] = name;
  TEST_PHONES[c] = i <= 10 ? PHONES10[i - 1] : i <= 300 ? (i <= 100 ? "530" : i <= 200 ? "707" : "559") + "55501" + pad(i % 100, 2)
    : ["916", "279", "209", "925", "510", "408", "415", "650", "661", "760"][Math.floor((i - 301) / 100)] + "55501" + pad(i % 100, 2);   // the 1,000 added: their own area codes, so no phone repeats
  const [f, ...l] = name.toLowerCase().replace(/[^a-z ]/g, "").split(" ");
  TEST_INFO[c] = {
    email: f + "." + (l.join("") || "player") + i + "@example.com",
    bday: (1950 + (i * 7) % 52) + "-" + pad(1 + (i * 5) % 12, 2) + "-" + pad(1 + (i * 11) % 28, 2),
    notes: "Favorite game: " + GAMES[i % GAMES.length] + ". Drink: " + DRINKS[i % DRINKS.length] + ". " + NOTES[i % NOTES.length]
  };
}

/* Test aliases: about 1 in 4 of the everyday-named test players has one (not the famous gamblers). Most are nicknames; some just go by their initials (J.R., "TK"). */
const NICKS = ["Ace", "Big Mike", "The Rock", "Lucky", "Cowboy", "Doc", "Slick", "Nuts", "Shark", "Bubbles", "Tex", "Sarge",
  "Coach", "Smokey", "Rounder", "Junior", "Red", "Pockets", "Bigfoot", "Chip", "Duke", "Moose", "Sunny", "Viper", "Boots",
  "Queenie", "Stretch", "Maverick", "Grinder", "Hollywood"];
/* Test logins (the Customer App): about 3 in 5 test players have one. Username = their name, password = their phone
   number (digits). The rest have a card but no login. The list is on the Test logins page (test-logins.html). */
export const TEST_LOGIN = {};
for (let i = 1; i <= TEST_COUNT; i++) if (i <= 10 || i % 5 === 1 || i % 5 === 2 || i % 5 === 4) TEST_LOGIN[String(100000 + i)] = true;
export const TEST_ALIAS = {};
for (let i = 1; i <= TEST_COUNT; i++) {
  if (i <= 10 || i % 4 !== 2) continue;   // about 1 in 4; the first 10 (Phil Ivey, Amarillo Slim ...) keep their famous names
  const c = String(100000 + i), w = ROSTER[c].split(" ");
  TEST_ALIAS[c] = i % 3 === 0 ? (i % 24 === 6 ? w[0][0] + "." + w[w.length - 1][0] + "." : w[0][0] + w[w.length - 1][0])   // initials: "K.W." or "KW"
                              : NICKS[(i * 7) % NICKS.length];
}

/* ---- Player types for the test players (made-up history uses these). Percent of players; how often they come in
   (visits a week), how long they play (hours), and how big they play: table-game average bet range and poker stakes.
   Each test player gets one type; the shuffle is fixed so the same player keeps the same type. ---- */
export const PLAYER_TYPES = {
  whale:   { name: "Whale",          pct: 2,  color: "#c084fc", perWk: 1,   hrs: [4, 9],   bet: [500, 5000], stakes: ["10/20", "25/50"], games: ["Baccarat", "Blackjack", "Poker"] },
  high:    { name: "High roller",    pct: 10, color: "#E3B64A", perWk: 1.5, hrs: [3, 6],   bet: [100, 500],  stakes: ["5/10", "10/20"],  games: ["Baccarat", "Blackjack", "Ultimate Texas Hold'em", "Poker"] },
  grinder: { name: "Poker grinder",  pct: 8,  color: "#7dd3fc", perWk: 4,   hrs: [5, 10],  bet: [0, 0],      stakes: ["1/3", "2/5"],     games: ["Poker"] },
  regular: { name: "Regular",        pct: 25, color: "#4ade80", perWk: 2.5, hrs: [2, 4],   bet: [25, 100],   stakes: ["1/3", "2/5"],     games: ["Blackjack", "Poker", "Three Card Poker", "Ultimate Texas Hold'em"] },
  weekend: { name: "Weekend player", pct: 25, color: "#fb923c", perWk: 1,   hrs: [2, 5],   bet: [15, 50],    stakes: ["1/2", "1/3"],     games: ["Blackjack", "Three Card Poker", "Poker"], days: [5, 6, 0] },
  casual:  { name: "Casual",         pct: 30, color: "#cbd5e1", perWk: .4,  hrs: [.75, 2], bet: [10, 25],    stakes: ["1/2", "1/3"],     games: ["Blackjack", "Three Card Poker", "Ultimate Texas Hold'em"] }
};
export const TEST_TYPE = {};
{
  /* the first 200 keep the exact types they always had; the newer players get their own shuffle */
  [[Object.keys(ROSTER).filter(c => +c <= 100200), 777], [Object.keys(ROSTER).filter(c => +c > 100200), 2024]].forEach(([cards, seed]) => {
    let x = seed; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
    for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    let k = 0;
    Object.entries(PLAYER_TYPES).forEach(([t, v], n, all) => {
      const cnt = n === all.length - 1 ? cards.length - k : Math.round(cards.length * v.pct / 100);
      cards.slice(k, k + cnt).forEach(c => TEST_TYPE[c] = t); k += cnt;
    });
  });
}

/* ---- Each test player's own profile: when they like to come in, what they play, how long they stick around, and a
   short made-up backstory. Fixed per player (same every load); the always-running test casino (pt-sim.js) uses the
   time window so they show up when they usually do. when: [from hour, to hour] (to past 24 = after midnight). ---- */
export const TEST_STORY = {};
{
  const WHEN = { morning: ["Mornings", 8, 13], afternoon: ["Afternoons", 12, 18], evening: ["Evenings", 17, 23], late: ["Late nights", 21, 28] };
  const STORIES = {
    whale:   ["Owns a chain of car washes; plays big when a deal closes.", "Retired surgeon who treats baccarat like a hobby.", "Real estate developer; brings a friend and plays every hand.", "Flies in from Reno once a month and stays all day."],
    high:    ["Contractor who celebrates every finished job at the tables.", "Restaurant owner; comes in after closing up for the night.", "Day trader who plays like they trade: fast and big.", "Retired pilot; likes the bigger games and a quiet table.", "Sells boats; busy season means bigger bets."],
    grinder: ["Plays poker for a living; keeps a notebook on everybody.", "College dropout grinding 1/3 to pay rent.", "Ex-accountant who quit to play full time.", "Plays six days a week; always asks for seat 9.", "Night-shift nurse who grinds on days off."],
    regular: ["Retired mailman; knows every dealer by name.", "Comes in after work to unwind before going home.", "Plays with a brother-in-law every week.", "Teacher who plays a few hours on days off.", "Truck driver; stops in between routes.", "Likes the free coffee and the friendly table."],
    weekend: ["Works Monday to Friday; weekends are for cards.", "Brings their partner on Saturday nights for dinner and blackjack.", "Comes in with friends before or after the game.", "Saves up during the week for a Saturday session."],
    casual:  ["First time in a while; a friend talked them into it.", "Celebrating a birthday with the family.", "In town visiting relatives.", "Saw the promo on Facebook and came to check it out.", "Waiting for a table at the restaurant.", "Just learned blackjack on YouTube."]
  };
  const PREF = { whale: ["evening", "late", "afternoon"], high: ["evening", "late", "afternoon"], grinder: ["afternoon", "evening", "morning"],
    regular: ["afternoon", "evening", "morning"], weekend: ["evening", "afternoon"], casual: ["evening", "afternoon", "late"] };
  let x = 4242; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (const c of Object.keys(ROSTER)) {
    const t = TEST_TYPE[c] || "casual", T = PLAYER_TYPES[t], w = WHEN[PREF[t][Math.floor(r() * PREF[t].length)]];
    const stay = T.hrs[0] + r() * (T.hrs[1] - T.hrs[0]);
    TEST_STORY[c] = { story: STORIES[t][Math.floor(r() * STORIES[t].length)], when: [w[1], w[2]], whenName: w[0],
      game: T.games[Math.floor(r() * T.games.length)], stay: Math.round(stay * 2) / 2 };
  }
}

/* ---- Jobs: every test player has a job, and the job decides WHEN they can come in. wk = Mon-Fri window, we = Sat/Sun
   window, [from hour, to hour] (past 24 = after midnight; null = can't come those days, they're working).
   pay: "fri" = paid weekly on Friday (more come in Fri/Sat), "semi" = paid the 1st and 15th (busier those days).
   rot: 24-on/48-off shifts (firefighter) = free 2 days out of 3. home: days a week a long-haul driver is home.
   curfew: has to be up early on work days, so they leave by the end of their weeknight window. Each player keeps the
   same job every load. The simulation (pt-sim.js) uses jobFree() to pick who walks in each hour. ---- */
export const JOBS = {
  office:    { name: "Office job (9 to 5)",            wk: [17.5, 23.5], we: [11, 26], pay: "semi", curfew: true,  whenName: "After work and weekends" },
  teacher:   { name: "Teacher",                        wk: [16, 22],     we: [12, 24], pay: "semi", curfew: true,  whenName: "After school and weekends" },
  construct: { name: "Construction worker",            wk: [15.5, 22],   we: [12, 25], pay: "fri",  curfew: true,  whenName: "After work (gets off early)" },
  nurse:     { name: "Night-shift nurse",              wk: [8, 14],      we: [8, 14],  pay: "semi",                whenName: "Mornings after a shift" },
  warehouse: { name: "Graveyard warehouse worker",     wk: [7, 13],      we: [7, 16],  pay: "fri",                 whenName: "Mornings after work" },
  retired:   { name: "Retired",                        wk: [9, 18],      we: [10, 18],                             whenName: "Daytime" },
  bartender: { name: "Bartender",                      wk: [25, 29.5],   we: [13, 18], pay: "fri",                 whenName: "After the bars close (2 AM)" },
  chef:      { name: "Restaurant owner",               wk: [22, 27],     we: [22.5, 28],                           whenName: "Late, after closing" },
  trucker:   { name: "Long-haul truck driver",         wk: [12, 26],     we: [12, 26], home: 3,                    whenName: "Whenever he's home off the road" },
  realtor:   { name: "Real estate agent",              wk: [11, 17],     we: [19, 25],                             whenName: "Weekday afternoons" },
  trader:    { name: "Day trader",                     wk: [13.5, 21],   we: [12, 24],                             whenName: "After the market closes (1 PM)" },
  owner:     { name: "Small-business owner",           wk: [12, 26],     we: [12, 26],                             whenName: "Any time he wants" },
  student:   { name: "College student",                wk: [20, 27],     we: [14, 28],                             whenName: "Late nights" },
  fire:      { name: "Firefighter (24 on, 48 off)",    wk: [10, 24],     we: [10, 24], rot: true,                  whenName: "Days off from the station" },
  rideshare: { name: "Uber driver",                    wk: [24, 30],     we: [15, 19], pay: "fri",                 whenName: "Between rides, late nights" },
  dealer:    { name: "Dealer at another card room",    wk: [27, 32],     we: [27, 32],                             whenName: "Early mornings after a graveyard shift" },
  pro:       { name: "Plays poker for a living",       wk: [13, 28],     we: [12, 28],                             whenName: "Afternoons into the night" },
  between:   { name: "Between jobs",                   wk: [10, 24],     we: [10, 24],                             whenName: "Any time, lately a lot" }
};
const JOB_POOL = {
  whale:   ["owner", "owner", "trader", "realtor", "retired", "chef"],
  high:    ["owner", "trader", "realtor", "construct", "chef", "retired", "office"],
  grinder: ["pro", "pro", "pro", "between", "nurse", "student", "dealer"],
  regular: ["office", "construct", "retired", "retired", "nurse", "warehouse", "bartender", "trucker", "teacher", "fire", "rideshare", "dealer", "between"],
  weekend: ["office", "office", "teacher", "construct", "realtor", "nurse"],
  casual:  ["office", "teacher", "student", "retired", "construct", "rideshare", "warehouse"]
};
export const TEST_JOB = {};
{
  let x = 3131; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (const c of Object.keys(ROSTER)) {
    const t = TEST_TYPE[c] || "casual", pool = JOB_POOL[t] || JOB_POOL.casual, job = pool[Math.floor(r() * pool.length)], J = JOBS[job];
    TEST_JOB[c] = { job, off: Math.floor(r() * 3),   /* firefighter: which day of three he's on shift */
      homeDays: J.home ? [0, 1, 2, 3, 4, 5, 6].sort(() => r() - .5).slice(0, J.home) : null };   /* truck driver: days he's home */
    if (TEST_STORY[c]) { TEST_STORY[c].when = J.wk; TEST_STORY[c].whenName = J.whenName; TEST_STORY[c].job = J.name; }
  }
}
const inHours = (h, w) => !!w && ((h >= w[0] && h < w[1]) || (h + 24 >= w[0] && h + 24 < w[1]));
/* How likely this player is to walk in at this date/time because of their job: 3 = free and it's their usual time,
   .3 = could but usually doesn't, .05 = working. Paydays bump it up. */
export function jobFree(c, d = new Date()) {
  const tj = TEST_JOB[c]; if (!tj) return 1;
  const J = JOBS[tj.job], h = d.getHours() + d.getMinutes() / 60, day = d.getDay();
  // after midnight still counts as the night before (a 2 AM bartender on "Friday night" is Saturday on the clock)
  const prev = new Date(d.getTime() - 86400000), dayFor = h < 8 ? prev.getDay() : day;
  const weekend = dayFor === 0 || dayFor === 6;
  if (J.rot) { const doy = Math.floor(d.getTime() / 86400000); if ((doy + tj.off) % 3 === 0) return .05; }   // on shift at the fire station
  if (tj.homeDays && !tj.homeDays.includes(dayFor)) return .05;                                         // out on the road
  const w = weekend ? J.we : J.wk;
  let f = inHours(h, w) ? 3 : .3;
  if (J.pay === "fri" && (dayFor === 5 || dayFor === 6)) f *= 1.6;                                      // just got paid
  if (J.pay === "semi" && [1, 2, 15, 16].includes(d.getDate())) f *= 1.5;
  return f;
}
/* ---- Players share the casinos: each has a home casino and sometimes plays somewhere else. casinoToday() picks where
   they go on a given day (same answer all day). The first 200 are mostly EDH people, the newer 100 mostly Park West and
   Capitol. ---- */
export const TEST_HOME = {};
{
  let x = 5151; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (const c of Object.keys(ROSTER)) { const q = r();
    TEST_HOME[c] = +c <= 100200 ? (q < .7 ? "edh" : q < .9 ? "parkwest" : "capitol") : (q < .5 ? "parkwest" : q < .8 ? "capitol" : "edh"); }
}
export function casinoToday(c, d = new Date()) {
  const ds = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), h = Math.abs(Math.sin(+c * 12.9898 + ds * 78.233) * 43758.5453) % 1;
  const homeC = TEST_HOME[c] || "edh"; if (h < .75) return homeC;   // usually their home casino
  const others = Object.keys(CASINOS).filter(k => k !== homeC); return others[Math.floor((h - .75) / .25 * others.length)] || homeC;
}
/* Everybody sleeps. [bed, up] in hours (past 24 = after midnight), their own and the same every day: most go to bed between 11 PM and 2 AM
   and sleep 7 to 9 hours; people who work or play at night sleep in the day. An hour and a half later on Friday and Saturday night. */
export function sleepOf(c, d = new Date(), night = false) {
  const J = JOBS[(TEST_JOB[c] || {}).job], n = k => Math.abs(Math.sin(+c * k) * 43758.5453) % 1, end = J && J.wk ? J.wk[1] : 0, day = J && ["nurse", "warehouse"].includes((TEST_JOB[c] || {}).job);
  const ev = new Date(d.getTime() - 12 * 3600000).getDay(), late = !day && (ev === 5 || ev === 6) ? 1.5 : 0, bed = day ? end + n(7.31) : Math.max(night ? 29 : 23, end > 24 ? end + .5 : 0) + n(7.31) * (night ? 2 : 3) + late; return [bed, bed + 7 + n(3.77) * 2];
}
export function asleep(c, d = new Date(), night = false) { const h = d.getHours() + d.getMinutes() / 60, [b, u] = sleepOf(c, d, night); return [0, 24].some(x => h + x >= b && h + x < u); }
/* Their next bedtime (ms). */
export function bedtime(c, d = new Date(), night = false) { const m = new Date(d); m.setHours(0, 0, 0, 0); const b = sleepOf(c, d, night)[0]; for (const x of [-24, 0, 24]) { const t = m.getTime() + (b + x) * 3600000; if (t > d.getTime()) return t; } return Infinity; }
/* Work in the morning: when this player has to leave by (ms), or Infinity. */
export function jobCurfew(c, d = new Date()) {
  const tj = TEST_JOB[c]; if (!tj) return Infinity;
  const J = JOBS[tj.job], day = d.getDay(); if (!J.curfew) return Infinity;
  const workTomorrow = day >= 0 && day <= 4;   // Sun-Thu nights: work in the morning
  if (!workTomorrow) return Infinity;
  const end = new Date(d); end.setHours(0, 0, 0, 0); return end.getTime() + J.wk[1] * 3600000 + (Math.random() * 45 - 15) * 60000;
}

/* ---- Casinos. Each casino has its own tables, seats, wait list, calls, floor plan, building and log.
   Players (roster, profiles, phone sign-in) are shared, so one player works at every casino.
   EDH keeps the original documents (playerTracker/poc ...); Capitol's get a prefix (playerTracker/capitol_poc ...).
   Which casino: ?casino= in the link (the Personal page sub menu sets it), else the last one used on this device. */
/* (CASINOS, CASINO and CASINO_NAME are worked out at the top of this file: the test players depend on them.) */
const SHARED = ["roster", "profiles", "phoneIndex", "simPersonas", "dealerProfiles"];
/* Use in place of Firestore's doc(): only playerTracker documents change. */
export const casinoDoc = fsDoc => (db, col, name, ...rest) =>
  fsDoc(db, col, col === "playerTracker" && CASINO !== "edh" && name && !SHARED.includes(name) ? CASINO + "_" + name : name, ...rest);
/* Table labels (Floor Plan "Table label": BJ1, PK2...). tLbl(5) = "BJ1", or "Table 5" when it has no label; tShort = "BJ1" or "T5".
   A page keeps them current with watchLabels(<its tablelist doc>, onSnapshot, redraw). */
const T_LABELS = {};
export const tLbl = n => T_LABELS[n] || "Table " + n, tShort = n => T_LABELS[n] || "T" + n;
export const seatLbl = s => String(s == null ? "" : s).replace(/Table (\d+)/g, (m, n) => tLbl(n));   // "Table 5, seat 3" -> "BJ1, seat 3" (shown only; the saved seat keeps the number)
export function setLabels(list) { for (const k of Object.keys(T_LABELS)) delete T_LABELS[k]; for (const [n, t] of Object.entries(list || {})) if (t && t.label) T_LABELS[n] = String(t.label); }
export function watchLabels(ref, onSnap, cb) { return onSnap(ref, s => { setLabels(s.exists() ? s.data() : {}); try { cb && cb(); } catch (e) {} }, () => {}); }
/* Links that go to a player's phone (QR codes, copied links) carry the casino. */
export const withCasino = u => u + (u.includes("?") ? "&" : "?") + "casino=" + CASINO;
/* Links between Player Tracker pages carry it too, so two tabs on two casinos don't mix up. */
const PT_PAGES = /(player-tracker|seat-qr|players|dealer-profile|sim-players|test-logins|lucky-chip|dealers|dealer-table|floor|waitlist|measure|player-tracker-hardware|promotions|wait-history|waitlist-display|table-underside|table-underside-11|seat-module|table-profile|game-map|game-profiles|tournaments|tournament-hub|tournament-calendar|tournament-signups|tournament-clock|tournament-dealer|tournament-live|floor-display|dealer-schedule|dealer-rotation|rotation-demo|dealer-history|cage|servers|kitchen|labor|last-year|floor-alerts|gm|staff-logins|demo-script|network|install|pt-settings)\.html/;
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
  const h = a.getAttribute("href");
  if (!h || /casino=/.test(h) || /^(https?:|mailto:|tel:|#)/.test(h)) return;
  if (PT_PAGES.test(h) || /^\?/.test(h)) a.setAttribute("href", withCasino(h));
}, true);
const markHeads = () => {
  document.title += " · " + CASINO_NAME;
  document.querySelectorAll(".top h1:not([id])").forEach(h => {
    const s = document.createElement("div"); s.textContent = CASINO_NAME;
    s.style.cssText = "font:600 13px system-ui,sans-serif;color:rgba(255,255,255,.7);letter-spacing:.04em";
    h.appendChild(s);
  });
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", markHeads); else markHeads();

/* ---- Live wait lists (Floor and Waitlist pages). A list builds off the games that are running:
   - an open poker table with a game picked (e.g. "1/2 No-Limit Hold'em") has a live list;
   - when no open table runs that game, a list that still has names stays as an interest list;
   - an empty list with no open table hides. Lists started by hand (Start list bubbles) always show.
   - a favorite (its star on Game Profiles: keep) always keeps its list, even with nobody on it.
   tables = playerTracker/tables { n: { open } }, list = playerTracker/tablelist { n: { variant, stakes, deleted } }. */
/* Phoned-in names fall off the wait list an hour after they're added. */
export const CALL_MS = 60 * 60000;
export const expired = v => !!(v && v.call && Date.now() - (v.at || 0) > CALL_MS);
/* A tournament table (set on the floor plan, or borrowed by the test casino's tournament): no wait list for it. */
const isTourneyTbl = t => !!(t.tourney || t.simTourney) || /tournament/i.test(t.variant || "");
export const openGameNames = (tables, list) => new Set(Object.entries(list || {})
  .filter(([n, t]) => t && t.variant && !t.deleted && !isTourneyTbl(t) && tables && tables[n] && tables[n].open)
  .map(([, t]) => (t.stakes ? t.stakes + " " : "") + t.variant));
export function liveLists(games, wait, tables, list) {
  const open = openGameNames(tables, list), out = [];
  for (const [gid, g] of Object.entries(games || {})) {
    if (!g || !g.name || /tournament/i.test(g.name)) continue;   // tournaments don't use the wait list
    const count = Object.values(wait || {}).filter(v => v && v.name && v.game === gid && !expired(v)).length;
    const isOpen = open.has(g.name);
    if (!isOpen && !count && !g.manual && !g.keep) continue;   // hidden
    out.push({ gid, name: g.name, at: g.at || 0, count, open: isOpen, interest: !isOpen && count > 0, table: !!g.table, keep: !!g.keep });
  }
  return out.sort((a, b) => b.open - a.open || a.at - b.at);
}

/* ---- Hours only count at an open table. When a player sits down (or comes back from break) the clock starts
   only if their table is open (playerTracker/tables { n: { open } }); closing a table stops everyone's clock there
   and opening it starts them again (Floor page). tables = null means this page can't see table status (a player's
   phone), so the clock starts. */
export const clockStart = (tables, t) => !tables || (tables[t || 1] && tables[t || 1].open) ? Date.now() : null;

/* ---- Table 1 chairs (same layout as player-tracker.html: table centre 200,40, radius 170, 7 seats, ~45 units a foot).
   The chair that goes with a seat: the chair sitting closest to that seat (from playerTracker/layout, where chairs
   were dragged), or chair n for seat n if no chair is near it. Used when the dealer moves a player who's logged in
   by chair: their login moves to the chair at their new seat. */
export function chairForSeat(layout, s, seats = 7) {
  const cx = 200, cy = 40, r = 170, ang = i => Math.PI * (i / (seats + 1));
  const pos = i => layout && layout[i] ? [layout[i].x, layout[i].y] : [cx + Math.cos(ang(i)) * (r + 40), cy + Math.sin(ang(i)) * (r + 40)];
  let best = 0, bd = Infinity;
  for (let i = 1; i <= seats; i++) {
    const [x, y] = pos(i);
    let near = 0, nd = Infinity;
    for (let k = 1; k <= seats; k++) { const d = Math.hypot(x - (cx + Math.cos(ang(k)) * r), y - (cy + Math.sin(ang(k)) * r)); if (d < nd) { nd = d; near = k; } }
    if (near === s && nd < bd) { bd = nd; best = i; }
  }
  return best || s;
}

/* ===== Staff: every casino has its own people (they don't share employees). EDH's test crew is below; the other
   casinos (Capitol, Park West) start blank for now: no staff until they're added.
   Roles: dealers (some dual rate: also floor), chip runners, floor managers, shift managers, cage cashiers, servers,
   tournament directors and a general manager. Everything that lists staff (schedule, rotation, Labor, GM page,
   simulation, Cage) uses only the casino you're in. ===== */
/* 10 test dealers: four-digit number -> name. */
const EDH_DEALERS = {
  "4821": "Ace in the Hole",  "7350": "Shuffle Off Home", "1946": "Chip Stackhouse", "6083": "River Turner",
  "3517": "Flop Martinez",    "8264": "Dee Ling",         "5172": "Cutter Deck",     "2690": "Penny Ante",
  "9438": "Hank Pair",        "1305": "Lucky Seven",
  /* ten more test dealers */
  "2047": "Rake Robinson",    "3189": "Nita Nuts",        "4562": "Max Bet",         "5803": "Ivy Stacks",
  "6731": "Bo Button",        "7294": "Sal Shuffle",      "8016": "Rita River",      "8670": "Ken Kicker",
  "9152": "Molly Muck",       "1478": "Tex Turner",       "6402": "Jack Pott",
  "7718": "Dot Dealer",       "2365": "Gus Gutshot",      "4097": "Fay Fold",        "5531": "Cal Checkraise",   /* 21-25: so every shift in the test schedule is filled */
  "3846": "Snake Eyes Sam",   "6159": "Royal Flush Rhonda", "2908": "Double Down Dan", "8423": "High Roller Holly",
  "1762": "Jackpot Jake",     "5094": "Pocket Rockets Ray", "7381": "Wild Card Wanda", "4615": "Boxcar Bobby",
  /* 30-37: enough dealers for the test schedule's busy weekends, nobody over 40 hours */
  "2213": "Splash Pot Pete",  "3374": "Kicker Kim",       "4486": "Nuts Nolan",      "5627": "Muck Mandy",
  "6748": "Burn Card Bev",    "7859": "Straddle Steve",   "8961": "Rivered Rosa",    "9073": "Bad Beat Bart",
  /* 38-40: dual rates (DUAL below) */
  "1129": "Two Hats Hank",    "2740": "Dual Rate Dee",    "3955": "Split Shift Sal"
};
/* Dual rates: dealers who also run the floor. On the schedule each covers one shift's floor manager on that manager's two
   days off, and deals three days. */
const EDH_DUAL = ["1129", "2740", "3955"];

/* 10 test chip runners: number -> name (scheduled on the Dealer Schedule page, Chip runners tab). */
const EDH_RUNNERS = {
  "R101": "Rack Rodriguez", "R102": "Stack Stevens", "R103": "Chip Carter",  "R104": "Penny Nickels", "R105": "Tray Thompson",
  "R106": "Rollie Bankroll", "R107": "Marker Mike",  "R108": "Cash Cassidy", "R109": "Token Tina",    "R110": "Sweep Sullivan",
  "R111": "Color Up Connie", "R112": "Fill Slip Phil", "R113": "Dual Duty Dana (runner / dealer)"
};
/* 9 test floor managers. One works each shift (the first three are on the schedule, five shifts a week each; the dual
   rates above cover their days off). */
/* Test shift managers (scheduled on the Dealer Schedule page, Shift managers tab): one a shift, the whole shift. */
const EDH_SHIFTMGR = { "M301": "Shift Boss Shelly", "M302": "Comp Queen Quinn", "M303": "Night Owl Nate", "M304": "Clipboard Cleo", "M305": "Walkie Talkie Walt" };
/* Test servers (food and drinks; Dealer Schedule page, Servers tab): 2 on day and swing, 1 on graveyard. */
const EDH_SERVERS = { "S501": "Tray Table Tina", "S502": "Refill Rick", "S503": "Napkin Nora", "S504": "Club Soda Cody",
  "S505": "Fresh Pot Pam", "S506": "Side Order Sid", "S507": "Ice Bucket Ivy", "S508": "Late Night Lou" };
/* Test tournament directors (Dealer Schedule page, Tournament tab): one a day, in at 10 AM for the daily tournament. */
const EDH_TDS = { "T601": "Shuffle Up Shawn", "T602": "Blinds Up Bree" };
/* General manager: on salary, not on the shift schedule (counted on the Labor page). */
const EDH_GM = { "G401": "Big Boss Barbara" };
const EDH_FLOOR = {
  "F201": "Boss Man Bennett", "F202": "Pit Boss Paula", "F203": "Comp Card Carl", "F204": "Floor Call Fiona", "F205": "Seat Open Sean",
  "F206": "Ruling Rachel",    "F207": "Table Change Tom", "F208": "Must Move Mia", "F209": "Final Say Frank"
};

const EDH_CAGE = { "C701": "Counter Carla", "C702": "Fill Slip Fred", "C703": "Window Wendy", "C704": "Bank Roll Bill",
  "C705": "Cash Drawer Dora", "C706": "Rack Count Rex", "C707": "Marker Marge", "C708": "Teller Ted" };   // cage cashiers: 2 on day and swing, 1 on graveyard

/* Park West Cordova test crew: a full staff for 12 running tables (their own people, none shared with EDH).
   66 dealers (the last 3 are dual rates), 9 floor managers, 13 chip runners, 5 shift managers, 11 servers
   (2 graveyard, 2 day, 3 swing), 8 cage cashiers and a general manager (no tournament directors: Cordova runs no tournaments). Names are made up. */
const PW_FIRST = ["Alma","Benny","Carmen","Dario","Elena","Felix","Gina","Hector","Iris","Joaquin","Kara","Leo","Marisol","Nico","Olivia","Pablo","Quinn","Rosa",
  "Sergio","Tanya","Ulises","Vera","Wes","Ximena","Yolanda","Zane","Adriana","Bruno","Celia","Diego","Esme","Frankie","Gabe","Hazel","Ignacio","Jade"];
const PW_LAST = ["Cordova","Folsom","Mather","Sunrise","Zinfandel","Kilgore","Bradshaw","Sloughhouse","Riverbend","Goldcountry","Rancho","Hazelwood","Coloma","Natoma","Prairie","Mills"];
const pwNames = (ids, off) => Object.fromEntries(ids.map((id, i) => { const k = i + off; return [id, PW_FIRST[k % PW_FIRST.length] + " " + PW_LAST[(k * 7 + Math.floor(k / PW_FIRST.length)) % PW_LAST.length]]; }));
const pwIds = (pre, from, n) => Array.from({ length: n }, (_, i) => pre + (from + i));
const PW_DEALERS = pwNames(pwIds("", 2101, 66), 0);
const PW_DUAL = ["2164", "2165", "2166"];
const PW_RUNNERS = pwNames(pwIds("R", 101, 13), 66), PW_FLOOR = pwNames(pwIds("F", 201, 9), 79), PW_SHIFTMGR = pwNames(pwIds("M", 301, 5), 88);
const PW_SERVERS = pwNames(pwIds("S", 501, 11), 93), PW_CAGE = pwNames(pwIds("C", 701, 8), 104), PW_GM = pwNames(["G401"], 114);

const STAFF = CASINO === "edh" ? { dealers: EDH_DEALERS, dual: EDH_DUAL, runners: EDH_RUNNERS, floor: EDH_FLOOR, shiftmgr: EDH_SHIFTMGR, cage: EDH_CAGE, servers: EDH_SERVERS, tds: EDH_TDS, gm: EDH_GM }
  : CASINO === "parkwest" ? { dealers: PW_DEALERS, dual: PW_DUAL, runners: PW_RUNNERS, floor: PW_FLOOR, shiftmgr: PW_SHIFTMGR, cage: PW_CAGE, servers: PW_SERVERS, tds: {}, gm: PW_GM }
  : FRESH && (LOCAL.staff || {})[CASINO] ? { dealers: {}, dual: [], runners: {}, floor: {}, shiftmgr: {}, cage: {}, servers: {}, tds: {}, gm: {}, ...LOCAL.staff[CASINO] }   // the names typed in when it was set up
  : { dealers: {}, dual: [], runners: {}, floor: {}, shiftmgr: {}, cage: {}, servers: {}, tds: {}, gm: {} };   // other casinos start blank: no staff until they hire
export const DEALERS = STAFF.dealers, DUAL = STAFF.dual, RUNNERS = STAFF.runners, FLOOR = STAFF.floor, SHIFTMGR = STAFF.shiftmgr,
  CAGE = STAFF.cage, SERVERS = STAFF.servers, TDS = STAFF.tds, GM = STAFF.gm;

/* Phone boxes (+ New player, a player's profile): format as you type, e.g. (310) 261-4809. Saving still takes
   just the digits. A leading 1 is dropped. */
export const fmtPhoneTyping = v => {
  let d = String(v || "").replace(/\D/g, ""); if (d.length === 11 && d[0] === "1") d = d.slice(1); d = d.slice(0, 10);
  return d.length < 4 ? d : d.length < 7 ? "(" + d.slice(0, 3) + ") " + d.slice(3) : "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
};
document.addEventListener("input", e => {
  const el = e.target; if (!el || !/^(npPhone|pf_phone)$/.test(el.id)) return;
  const f = fmtPhoneTyping(el.value); if (f !== el.value) el.value = f;
});

/* ---- Simulator personalities (test players only, not part of the real system): how each test player gambles.
   Built from their player type with each player's own twist. Staff can change any of it on the Player personalities
   page (sim-players.html); changes are saved in playerTracker/simPersonas and the test casino uses them.
   style: what they play; poker: share of visits they go to poker (0 to 1); games: table games they play;
   bet: table-game bet range per hand; stakes: poker stakes; perWk: visits a week; hrs: hours a visit; label + traits + bio: who they are. ---- */
export const SIM_PERSONA = {};
{
  let x = 9091; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280, pick = a => a[Math.floor(r() * a.length)];
  const TG = ["Blackjack", "Baccarat", "Three Card Poker", "Ultimate Texas Hold'em"];
  const LABELS = {
    whale: ["Whale", "Big fish", "Old money", "Crypto whale"], high: ["High roller", "Baccarat shark", "Big bettor", "Rich uncle"],
    grinder: ["Poker grinder", "Reg", "Nit", "Semi-pro", "Rock"], regular: ["Regular", "Degenerate gambler", "Calling station", "Action junkie", "Lifer"],
    weekend: ["Weekend warrior", "Date-night player", "Paycheck player", "Tourist"], casual: ["Casual", "Recreational", "Birthday player", "Lost tourist", "Sunday drinker"] };
  const TRAITS = ["Tilts hard after a bad beat", "Tips the dealer every win", "Never tips", "Talks the whole time", "Headphones, says nothing",
    "Superstitious, same seat every time", "Chases losses", "Quits when up $200", "Plays every hand", "Folds everything but aces",
    "Slow-rolls", "Complains about the cards", "Buys the table a round", "Asks for a new deck every hour", "Drinks free coffee all night",
    "Takes long smoke breaks", "Splits tens", "Never splits, never doubles", "Always plays the bonus bet", "Lucky shirt on Fridays",
    "Brings their own card protector", "Here for the comps", "Shot-taker, plays up when winning", "Rabbit-hunts every hand", "Calls the floor over nothing"];
  const OPEN = ["Retired", "Contractor", "Nurse on night shift", "Truck driver", "Real estate agent", "Bartender", "Small-business owner", "Retired cop",
    "Software guy", "Car salesman", "Teacher on summer break", "Plumber", "Day trader", "Restaurant owner", "Hair stylist", "Union electrician", "Landscaper", "Dentist"];
  const HOME = ["Married, three kids", "Divorced twice, pays alimony", "Single, lives alone", "Widowed, kids are grown", "Lives with mom", "Married, wife doesn't know how much they play",
    "Engaged, says this is the last year of gambling", "Single dad, every other weekend", "Empty nester", "Recently divorced, here a lot more lately", "Married, plays with the spouse", "Lives with roommates", "Has a new baby at home"];
  const WARN = ["Warning: slow play, holding up the game", "Warning: too drunk, cut off from drinks", "Warning: bad language at the table", "Warning: throwing cards at the dealer",
    "Warning: angle shooting (acting out of turn on purpose)", "Warning: arguing with the floor over a ruling", "Suspended 1 week: yelled at a dealer", "Suspended 30 days: fight in the parking lot",
    "Warning: touching another player's chips", "Warning: phone at the table during a hand", "Warning: chip dumping suspected", "Warning: left chips on the table over an hour"];
  const MERIT = ["Commended: turned in a lost wallet", "Commended: calmed down a heated table", "Commended: helped a new player learn the game", "Commended: reported a cheater",
    "Commended: always kind to the dealers", "Commended: big holiday tips for the staff", "Commended: helped a player who fell", "Commended: brought in 5 new players this year"];
  const WHY = ["thinks they have a system", "just likes the noise", "is here to get away from home", "is chasing last month's losses", "treats it like a second job",
    "comes in to see their friends", "won big once and never forgot it", "plays to unwind after work", "is always looking for a juicy game", "likes the free food"];
  for (const c of Object.keys(ROSTER)) {
    const t = TEST_TYPE[c] || "casual", T = PLAYER_TYPES[t], st = TEST_STORY[c] || {};
    /* what they play */
    let style, poker, games;
    const roll = r();
    if (t === "grinder") { style = "Poker only"; poker = 1; games = []; }
    else if (t === "whale" || t === "high") { style = roll < .55 ? "Table games only" : roll < .85 ? "Mostly table games" : "Half and half"; }
    else if (t === "regular") { style = roll < .3 ? "Poker only" : roll < .55 ? "Half and half" : roll < .75 ? "Mostly table games" : roll < .9 ? "Table games only" : "One game"; }
    else { style = roll < .15 ? "Poker only" : roll < .35 ? "Half and half" : roll < .7 ? "Table games only" : "One game"; }
    if (style === "Poker only") { poker = 1; games = []; }
    else {
      poker = { "Table games only": 0, "Mostly table games": .2, "Half and half": .5, "One game": 0 }[style] ?? 0;
      const pool = T.games.filter(g => g !== "Poker").concat(TG).filter((g, i, a) => a.indexOf(g) === i);
      games = style === "One game" ? [pick(pool)] : pool.filter(() => r() < .6); if (!games.length) games = [pick(pool)];
    }
    if (style === "Mostly poker") poker = .8;
    /* how big: the type's range, nudged per player and rounded to the $5 */
    const lo = T.bet[0] ? Math.max(5, Math.round(T.bet[0] * (.7 + r() * .6) / 5) * 5) : 0, hi = T.bet[1] ? Math.max(lo + 5, Math.round(T.bet[1] * (.7 + r() * .6) / 5) * 5) : 0;
    const POKERY = ["Nit", "Rock", "Reg", "Semi-pro", "Calling station", "Poker grinder"];
    let label = pick(LABELS[t]); if (!poker && POKERY.includes(label)) label = pick(LABELS[t].filter(l => !POKERY.includes(l))) || "Regular";
    const traits = [pick(TRAITS), pick(TRAITS)].filter((v, i, a) => a.indexOf(v) === i);
    const first = ROSTER[c].split(" ")[0];
    const job = TEST_JOB[c] ? JOBS[TEST_JOB[c].job].name + ". " : pick(OPEN) + ". ";   // their job (it sets when they come in)
    const home = pick(HOME);
    const bio = `${first}. ${job}${home}. ${st.story || ""} ${first} ${pick(WHY)}. ${style === "Poker only" ? "Only plays poker, " + T.stakes.join(" or ") : style === "Table games only" ? "Never touches the poker room" : style === "One game" ? "Only plays " + games[0] : "Splits time between poker and the tables"}${hi && style !== "Poker only" ? `, bets $${lo} to $${hi} a hand` : ""}.`.replace(/\s+/g, " ").trim();
    /* what kind of gambler, and whether they're a night owl */
    const kind = t === "grinder" ? (r() < .6 ? "Professional" : "Semi-pro") : t === "whale" || t === "high" ? pick(["Recreational", "Drinker", "Degenerate", "Comp hunter"])
      : pick(["Recreational", "Recreational", "Recreational", "Drinker", "Drinker", "Degenerate", "Comp hunter", t === "regular" ? "Semi-pro" : "Recreational"]);
    const night = st.whenName === "late" || (kind === "Degenerate" && r() < .6) || (kind === "Professional" && r() < .3) || r() < .08;
    const warnings = r() < (kind === "Degenerate" || kind === "Drinker" ? .35 : .1) ? [pick(WARN)].concat(r() < .3 ? [pick(WARN)] : []).filter((v, i, a) => a.indexOf(v) === i) : [];
    const merits = r() < .18 ? [pick(MERIT)] : [];
    SIM_PERSONA[c] = { job: TEST_JOB[c] ? JOBS[TEST_JOB[c].job].name : "", label, kind, night, home, warnings, merits, style, poker, games: games || [], bet: [lo, hi], stakes: T.stakes.slice(), perWk: Math.round(T.perWk * (.6 + r() * .8) * 10) / 10,
      hrs: [Math.round(T.hrs[0] * (.8 + r() * .4) * 4) / 4, Math.round(T.hrs[1] * (.8 + r() * .4) * 4) / 4], days: T.days || null, traits, bio };
  }
}

/* Mostly a poker crowd: nearly everybody plays poker first and the other games on the side. (Their type, job, habits and money stay as they were
   built above.) POKER_MIX: what share of that the simulation goes by when it picks where somebody sits, so the table games still fill. */
export let POKER_MIX = 1;
{
  let was = 0, now = 0; const u = (c, k) => Math.abs(Math.sin(+c * 12.9898 + k * 37.719) * 43758.5453) % 1;
  for (const [c, P] of Object.entries(SIM_PERSONA)) { was += P.poker * P.perWk;
    if (P.style === "Poker only") { if (u(c, 1) < .75) { P.poker = .85; P.style = "Mostly poker"; P.games = u(c, 2) < .6 ? ["Blackjack"] : u(c, 2) < .8 ? ["Blackjack", "Ultimate Texas Hold'em"] : ["Three Card Poker"]; if (!P.bet[1]) P.bet = [10, 50]; } }
    else if (P.style === "Half and half") { P.poker = .75; P.style = "Mostly poker"; }
    else if (P.style === "Mostly table games") { P.poker = .6; P.style = "Half and half"; }
    else if (u(c, 3) < .75) { P.poker = .5; P.style = "Half and half"; } else { P.poker = .25; P.style = "Mostly table games"; }
    now += P.poker * P.perWk; }
  POKER_MIX = now ? was / now : 1;
  /* The everyday regulars: a few players (about 8 in 100) who are here most days and stay like it's their shift, 8 to 13 hours, same table and
     seat when it's open. More than half of them are graveyard people. They don't get up because they're ahead or behind; they buy in again, and a few
     of them go through a lot of money. Only people whose job leaves the time. Some of the poker ones are the room's props: paid to keep a short game going. */
  for (const [c, P] of Object.entries(SIM_PERSONA)) { const t = TEST_TYPE[c], j = (TEST_JOB[c] || {}).job; if (!["regular", "grinder", "high"].includes(t) || !["retired", "between", "pro", "rideshare", "owner", "dealer", "bartender", undefined].includes(j) || u(c, 11) > .4) continue;
    P.lifer = u(c, 12) < .58 ? "grave" : u(c, 12) < .8 ? "swing" : "day"; P.night = P.lifer === "grave"; P.perWk = Math.round((5 + u(c, 13) * 1.8) * 10) / 10; P.days = null; P.hrs = [8, 10 + Math.round(u(c, 14) * 6) / 2];
    if (t !== "high" && P.poker >= .8 && u(c, 15) < .3) { P.prop = 1; P.label = "House prop"; P.hrs = [8, 8.5]; P.traits = ["Paid by the room to keep short games going"]; }
    else { P.label = t === "high" ? "Big regular" : P.lifer === "grave" ? "Graveyard regular" : "Everyday regular"; if (!/same seat/i.test(P.traits.join())) P.traits = P.traits.slice(0, 1).concat("Superstitious, same seat every time"); }
    P.traits = P.traits.filter(x => !/quits when up/i.test(x)); }
}

/* ---- Dealer profiles (test dealers): made-up work history and personality for each dealer, shown on the Dealer
   profile page (dealer-profile.html?d=4821). Edits are saved in playerTracker/dealerProfiles (shared by all casinos). ---- */
export const DEALER_PERSONA = {};
{
  let x = 5150; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280, pick = a => a[Math.floor(r() * a.length)];
  const GAMES = ["Poker", "Blackjack", "Baccarat", "Three Card Poker", "Ultimate Texas Hold'em", "Pai Gow"];
  const HOME = ["Married, two kids", "Single, lives alone", "Divorced, kids every other week", "Lives with their partner", "Single parent", "Married, new baby", "Lives with parents, saving up", "Empty nester"];
  const STYLE = ["Fast and clean, about 35 hands an hour", "Steady, about 30 hands an hour", "Slow but never makes a mistake", "Chatty, players love them", "All business, quiet",
    "Great with new players", "Keeps the table under control", "Funny, keeps the mood up"];
  const PREF = ["Days", "Swing", "Graveyard", "Any shift"];
  const HAB = ["Always on time", "Late a few times a month", "Picks up extra shifts", "Never calls out", "Trades shifts a lot", "Takes long breaks", "Helps train new dealers",
    "Counts down the deck fast", "Pitches clean", "Talks too much with players", "Great with the floor", "Argues with the floor sometimes"];
  const WARN = ["Write-up: late 3 times in a month", "Verbal warning: phone on the table", "Write-up: misdealt a big pot", "Verbal warning: arguing with a player",
    "Write-up: left the table without relief", "Verbal warning: dress code", "Final warning: no-call no-show"];
  const MERIT = ["Commended: caught a past-post", "Commended: dealer of the month", "Commended: covered a double on a holiday", "Commended: player wrote in to praise them",
    "Commended: perfect attendance this year", "Commended: calmed down a fight at the table", "Commended: trained 3 new dealers"];
  const FROM = ["Thunder Valley", "Capitol Casino", "Casino Royale", "Red Hawk", "Stones", "dealer school", "a Reno casino", "a Vegas casino", "Cache Creek"];
  for (const d of Object.keys(DEALERS)) {
    const yrs = Math.max(0, Math.round((r() * r()) * 25)), from = pick(FROM), games = GAMES.filter((g, i) => i === 0 || r() < .6);
    DEALER_PERSONA[d] = {
      years: yrs, from, games, style: pick(STYLE), shift: pick(PREF), home: pick(HOME),
      traits: [pick(HAB), pick(HAB)].filter((v, i, a) => a.indexOf(v) === i),
      warnings: r() < .2 ? [pick(WARN)] : [], merits: r() < .3 ? [pick(MERIT)] : [],
      bio: `${DEALERS[d].split(" ")[0]}. ${yrs ? yrs + (yrs === 1 ? " year" : " years") + " in the business, " + (from === "dealer school" ? "started out of dealer school." : "came over from " + from + ".") : "Brand new, fresh out of dealer school."} Deals ${games.join(", ")}.`
    };
  }
}

/* ---- Employees added on the Staff page (staff-logins.html), on top of the built-in names above.
   playerTracker/staffAdded { id: { name, role, at, gone } }   gone = removed (the number is never given to anybody else)
   pt-gate.js, on every staff page, watches it and keeps a copy on the device, so the names are there the moment a page opens. ---- */
const ADD_KEY = "ptStaffAdded_" + CASINO, ADD_LIST = { floor: FLOOR, shiftmgr: SHIFTMGR, gm: GM, runner: RUNNERS, cage: CAGE, dealer: DEALERS, dual: DEALERS, server: SERVERS, td: TDS };
const NUM_FROM = { floor: ["F", 201], shiftmgr: ["M", 301], gm: ["G", 401], runner: ["R", 101], cage: ["C", 701], server: ["S", 501], td: ["T", 601], dealer: ["", 3001], dual: ["", 3001] };   // dealers: four digits, what they log in with
export let staffAdded = {};
export function mergeStaff(v, keep) {
  for (const [id, p] of Object.entries(staffAdded)) if (p && ADD_LIST[p.role]) { delete ADD_LIST[p.role][id]; if (DUAL.includes(id)) DUAL.splice(DUAL.indexOf(id), 1); }
  staffAdded = v || {};
  for (const [id, p] of Object.entries(staffAdded)) if (p && p.gone && ADD_LIST[p.role]) { delete ADD_LIST[p.role][id]; if (DUAL.includes(id)) DUAL.splice(DUAL.indexOf(id), 1); }   // let go (built-in names too)
  for (const [id, p] of Object.entries(staffAdded)) if (p && p.name && !p.gone && ADD_LIST[p.role]) { ADD_LIST[p.role][id] = p.name; if (p.role === "dual" && !DUAL.includes(id)) DUAL.push(id); }
  if (keep) try { localStorage.setItem(ADD_KEY, JSON.stringify(staffAdded)); } catch (e) {}
}
export function nextStaffId(role) { const [pre, from] = NUM_FROM[role]; let n = from; while (staffAdded[pre + n] || ADD_LIST[role][pre + n]) n++; return pre + n; }
try { mergeStaff(JSON.parse(localStorage.getItem(ADD_KEY) || "{}")); } catch (e) {}

/* ---- Each casino's colors: the same pages in its own colors. Swaps the navy blues (and the gold) in the page's styles, and in
   anything drawn later (style, fill and stroke). Picked on the Settings page (pt-settings.html) and saved in
   playerTracker/floorSettings { look: { main, accent } }; pt-gate.js watches it and keeps a copy on the device, so a page opens in
   the right colors. Nothing picked: Park West Cordova is green, everybody else is navy and gold.
   Chairs and lines on the floor plan stay gold: there gold means seated, next to blue (break), red and purple (guest). ---- */
const LOOK_KEY = "ptLook_" + CASINO, HEX = /^#[0-9a-f]{6}$/i, rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const STANDARD = CASINO === "parkwest" ? { main: "#0f3b2c", accent: "#e3b64a" } : { main: "#172239", accent: "#e3b64a" };
const okLook = l => l && HEX.test(l.main) && HEX.test(l.accent) ? { main: l.main.toLowerCase(), accent: l.accent.toLowerCase() } : null;
let savedLook = null; try { savedLook = okLook(JSON.parse(localStorage.getItem(LOOK_KEY) || "null")); } catch (e) {}
export const LOOK = savedLook || STANDARD;   // the colors this page opened with
export const shade = (h, k) => "#" + rgbOf(h).map(v => Math.round(v * k).toString(16).padStart(2, "0")).join("");
let painted = false;
export function keepLook(l) {   // new colors from the Settings page: a page that's still in the standard navy changes right away, others the next time they open
  l = okLook(l); if (JSON.stringify(l) === JSON.stringify(savedLook)) return; savedLook = l;
  try { l ? localStorage.setItem(LOOK_KEY, JSON.stringify(l)) : localStorage.removeItem(LOOK_KEY); } catch (e) {}
  if (l && !painted) paint(lookMap(l), l); }
function lookMap(l) {   // every navy becomes the same step of the new color, every gold the new highlight
  const from = [["#172239", 1], ["#0b1220", .52], ["#0e1628", .66], ["#101a2e", .76], ["#0f172a", .69], ["#070b15", .33], ["#141828", .72]], gold = ["#e3b64a", "#e8b84a"], used = new Set([...from.map(f => f[0]), ...gold]), M = [];
  const add = (a, b) => { while (used.has(b)) b = b.slice(0, 5) + (parseInt(b.slice(5), 16) ^ 1).toString(16).padStart(2, "0"); const [x, y] = [rgbOf(a), rgbOf(b)]; M.push([a, b], [`rgb(${x.join(", ")})`, `rgb(${y.join(", ")})`], [`rgba(${x.join(",")},`, `rgba(${y.join(",")},`], [`rgba(${x.join(", ")},`, `rgba(${y.join(", ")},`]); };
  if (l.main !== "#172239") from.forEach(([a, k]) => add(a, shade(l.main, k))); if (l.accent !== "#e3b64a") gold.forEach(a => add(a, l.accent)); return M; }
const CORDOVA = [["#172239", "#0f3b2c"], ["#0b1220", "#062019"], ["#0e1628", "#08261c"], ["#101a2e", "#0a2c20"], ["#0f172a", "#072a1d"],
    ["rgb(23, 34, 57)", "rgb(15, 59, 44)"], ["rgb(11, 18, 32)", "rgb(6, 32, 25)"], ["rgb(14, 22, 40)", "rgb(8, 38, 28)"], ["rgb(16, 26, 46)", "rgb(10, 44, 32)"], ["rgb(15, 23, 42)", "rgb(7, 42, 29)"], ["rgba(20,24,40,", "rgba(6,32,25,"], ["rgba(20, 24, 40,", "rgba(6, 32, 25,"]];
function paint(MAP, look) {
  if (painted || !MAP.length || typeof document === "undefined" || new URLSearchParams(location.search).has("bg")) return; painted = true;
  const isGold = m => /^(#e3b64a|#e8b84a|rgba?\((227|232), ?18[24])/i.test(m);
  const RX = new RegExp(MAP.map(([a]) => a.replace(/[()]/g, "\\$&")).join("|"), "gi"), TO = Object.fromEntries(MAP.map(([a, b]) => [a.toLowerCase(), b]));
  const swap = (s, drawn) => s.replace(RX, m => drawn && isGold(m) ? m : TO[m.toLowerCase()] || m);   // drawn: a picture's fill or line
  const has = s => s && (RX.lastIndex = 0, RX.test(s));
  const sheets = () => { for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } if (!rules || sh.__pw) continue; sh.__pw = 1;
    const walk = rs => { for (const r of rs) { if (r.style && has(r.style.cssText)) r.style.cssText = swap(r.style.cssText); if (r.cssRules) walk(r.cssRules); } }; walk(rules); } };
  const fix = el => { if (!el || el.nodeType !== 1 || el.hasAttribute("data-raw")) return;   // data-raw: a color sample, shown as it is
    const st = el.getAttribute("style"); if (has(st)) el.setAttribute("style", swap(st));
    for (const a of ["fill", "stroke", "stop-color", "bgcolor"]) { const v = el.getAttribute(a); if (has(v)) { const w = swap(v, true); if (w !== v) el.setAttribute(a, w); } } };
  const deep = el => { if (!el || el.nodeType !== 1) return; fix(el); el.querySelectorAll("[style],[fill],[stroke],[stop-color]").forEach(fix); };
  const start = () => {
    document.documentElement.style.setProperty("--navy", look.main); if (look.accent !== "#e3b64a") document.documentElement.style.setProperty("--gold", look.accent);
    sheets(); deep(document.body);
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", look.main);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === "attributes") fix(m.target); else m.addedNodes.forEach(n => { if (n.nodeName === "STYLE" || n.nodeName === "LINK") setTimeout(sheets, 50); else deep(n); }); } })
      .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "fill", "stroke"] });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}
/* ---- Each casino's logo, put in on the Settings page: a small picture saved with the colors, floorSettings { logo: { src, w, h } }.
   It replaces the built-in one everywhere. LOGO is null when there isn't one. Pages that are open hear about a new one with "ptlogo". ---- */
const LOGO_KEY = "ptLogo_" + CASINO, okLogo = l => l && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(l.src) && l.src.length < 4e5 && l.w > 0 && l.h > 0 ? { src: l.src, w: +l.w, h: +l.h } : null;
export let LOGO = null; try { LOGO = okLogo(JSON.parse(localStorage.getItem(LOGO_KEY) || "null")); } catch (e) {}
export function keepLogo(l) { l = okLogo(l); if ((l && l.src) === (LOGO && LOGO.src)) return; LOGO = l;
  try { l ? localStorage.setItem(LOGO_KEY, JSON.stringify(l)) : localStorage.removeItem(LOGO_KEY); } catch (e) {}
  dispatchEvent(new Event("ptlogo")); }
export const logoOnFelt = (x, y, w, h) => `<image href="${LOGO.src}" x="${x - w / 2}" y="${y}" width="${w}" height="${h}" opacity=".9"/>`;   // fits inside the box, whatever its shape

if (savedLook) paint(lookMap(savedLook), savedLook); else if (CASINO === "parkwest") paint(CORDOVA, STANDARD);
