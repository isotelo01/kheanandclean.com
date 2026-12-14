/* Player Tracker test people, shared by every Player Tracker page (player-tracker, players, dealers,
   dealer-table, floor, waitlist). All made up.
   - 200 test players, card numbers 100001-100200, each with a full profile (fake 555-01xx phone,
     example.com email, birthday, notes). The first 10 are the original test players.
   - 10 test dealers. Each dealer's four-digit number is their ID and what they enter on the
     Dealers page keypad to log in. */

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
for (let i = 1; i <= 200; i++) {
  const c = String(100000 + i);
  let name;
  if (i <= 10) name = FIRST10[i - 1];
  else { const k = i - 11; name = FIRSTS[k % FIRSTS.length] + " " + LASTS[(k * 7 + Math.floor(k / FIRSTS.length)) % LASTS.length]; }
  ROSTER[c] = name;
  TEST_PHONES[c] = i <= 10 ? PHONES10[i - 1] : (i <= 100 ? "530" : "707") + "55501" + pad(i % 100, 2);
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
for (let i = 1; i <= 200; i++) if (i <= 10 || i % 5 === 1 || i % 5 === 2 || i % 5 === 4) TEST_LOGIN[String(100000 + i)] = true;
export const TEST_ALIAS = {};
for (let i = 1; i <= 200; i++) {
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
  const cards = Object.keys(ROSTER); let x = 777;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  let k = 0;
  Object.entries(PLAYER_TYPES).forEach(([t, v], n, all) => {
    const cnt = n === all.length - 1 ? cards.length - k : Math.round(cards.length * v.pct / 100);
    cards.slice(k, k + cnt).forEach(c => TEST_TYPE[c] = t); k += cnt;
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

/* ---- Casinos. Each casino has its own tables, seats, wait list, calls, floor plan, building and log.
   Players (roster, profiles, phone sign-in) are shared, so one player works at every casino.
   EDH keeps the original documents (playerTracker/poc ...); Capitol's get a prefix (playerTracker/capitol_poc ...).
   Which casino: ?casino= in the link (the Personal page sub menu sets it), else the last one used on this device. */
export const CASINOS = { edh: "EDH Casino", capitol: "Capitol Casino", parkwest: "Park West Cordova Casino" };   // a new casino starts blank
const qsCasino = new URLSearchParams(location.search).get("casino");
let pick = CASINOS[qsCasino] ? qsCasino : null;
try { if (pick) localStorage.setItem("playerTracker.casino", pick); else pick = localStorage.getItem("playerTracker.casino"); } catch (e) {}
export const CASINO = CASINOS[pick] ? pick : "edh", CASINO_NAME = CASINOS[CASINO];
const SHARED = ["roster", "profiles", "phoneIndex"];
/* Use in place of Firestore's doc(): only playerTracker documents change. */
export const casinoDoc = fsDoc => (db, col, name, ...rest) =>
  fsDoc(db, col, col === "playerTracker" && CASINO !== "edh" && name && !SHARED.includes(name) ? CASINO + "_" + name : name, ...rest);
/* Links that go to a player's phone (QR codes, copied links) carry the casino. */
export const withCasino = u => u + (u.includes("?") ? "&" : "?") + "casino=" + CASINO;
/* Links between Player Tracker pages carry it too, so two tabs on two casinos don't mix up. */
const PT_PAGES = /(player-tracker|players|dealers|dealer-table|floor|waitlist|measure|player-tracker-hardware|promotions|wait-history|waitlist-display|table-underside|table-underside-11|seat-module|table-profile|game-map|game-profiles|tournaments|tournament-hub|tournament-calendar|tournament-signups|tournament-clock|tournament-dealer|tournament-live|floor-display|dealer-schedule|dealer-history)\.html/;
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
   tables = playerTracker/tables { n: { open } }, list = playerTracker/tablelist { n: { variant, stakes, deleted } }. */
/* Phoned-in names fall off the wait list an hour after they're added. */
export const CALL_MS = 60 * 60000;
export const expired = v => !!(v && v.call && Date.now() - (v.at || 0) > CALL_MS);
export const openGameNames = (tables, list) => new Set(Object.entries(list || {})
  .filter(([n, t]) => t && t.variant && !t.deleted && tables && tables[n] && tables[n].open)
  .map(([, t]) => (t.stakes ? t.stakes + " " : "") + t.variant));
export function liveLists(games, wait, tables, list) {
  const open = openGameNames(tables, list), out = [];
  for (const [gid, g] of Object.entries(games || {})) {
    if (!g || !g.name) continue;
    const count = Object.values(wait || {}).filter(v => v && v.name && v.game === gid && !expired(v)).length;
    const isOpen = open.has(g.name);
    if (!isOpen && !count && !g.manual) continue;   // hidden
    out.push({ gid, name: g.name, at: g.at || 0, count, open: isOpen, interest: !isOpen && count > 0, table: !!g.table });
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

/* 10 test dealers: four-digit number -> name. */
export const DEALERS = {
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
  "6748": "Burn Card Bev",    "7859": "Straddle Steve",   "8961": "Rivered Rosa",    "9073": "Bad Beat Bart"
};

/* 10 test chip runners: number -> name (scheduled on the Dealer Schedule page, Chip runners tab). */
export const RUNNERS = {
  "R101": "Rack Rodriguez", "R102": "Stack Stevens", "R103": "Chip Carter",  "R104": "Penny Nickels", "R105": "Tray Thompson",
  "R106": "Rollie Bankroll", "R107": "Marker Mike",  "R108": "Cash Cassidy", "R109": "Token Tina",    "R110": "Sweep Sullivan",
  "R111": "Color Up Connie", "R112": "Fill Slip Phil", "R113": "Dual Duty Dana (runner / dealer)"
};
/* 9 test floor managers (2 a shift, whole shift). */
export const FLOOR = {
  "F201": "Boss Man Bennett", "F202": "Pit Boss Paula", "F203": "Comp Card Carl", "F204": "Floor Call Fiona", "F205": "Seat Open Sean",
  "F206": "Ruling Rachel",    "F207": "Table Change Tom", "F208": "Must Move Mia", "F209": "Final Say Frank"
};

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
