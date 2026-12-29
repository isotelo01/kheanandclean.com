/* Updates are by hand: download the installer again from the website's Install page and install it over this one. Everything entered stays.
   (It used to update itself from GitHub every hour. A copy that came that way is still in the data folder until a newer one is installed;
   launch.mjs counts its starts, so once it's been running fine for a minute the count goes back to 0.) */
import fs from "node:fs"; import path from "node:path";
export function settle({ DATA, version }) { setTimeout(() => { const F = path.join(DATA, "update/current.json"); try { const c = JSON.parse(fs.readFileSync(F, "utf8")); if (c.tries && c.dir === version.dir) fs.writeFileSync(F, JSON.stringify({ ...c, tries: 0 })); } catch (e) {} }, 60000); }
