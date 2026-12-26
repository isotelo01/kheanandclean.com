/* TV app: the casino code typed on the TV (tv-app.html) for each casino. Digits only, so it's quick with a remote.
   It only picks which casino's screens show (what customers see anyway); it isn't a password. */
export const TV_CODES = { edh: "3341", capitol: "2271", parkwest: "7921" };
export const casinoForCode = c => Object.keys(TV_CODES).find(k => TV_CODES[k] === c) || "";
