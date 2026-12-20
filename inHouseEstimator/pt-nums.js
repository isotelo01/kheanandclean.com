/* Player numbers: every player has a universal number (their player key, the same at every casino) and a short
   casino number that each casino hands out in order (1001, 1002, ...). Old card numbers from other systems are
   not kept. Casino numbers live in playerTracker/casinoNums (per casino): { next: 1003, n: { <key>: 1001, ... } }.
   watchNums() keeps a live copy and gives a number to any player who doesn't have one yet (in a transaction, so
   two screens never hand out the same number). */
export const NUM_START = 1001;
export function watchNums({ db, ref, onSnapshot, runTransaction, keys, onChange }) {
  let n = {}, busy = false;
  const fill = async () => {
    if (busy) return; const miss = keys().filter(k => n[k] == null); if (!miss.length) return;
    busy = true;
    try { await runTransaction(db, async tx => {
      const s = await tx.get(ref), d = s.exists() ? s.data() : {}, have = d.n || {}; let next = d.next || NUM_START; const add = {};
      for (const k of miss) if (have[k] == null) add[k] = next++;
      if (Object.keys(add).length) tx.set(ref, { next, n: add }, { merge: true });
    }); } catch (e) {} finally { busy = false; }
  };
  onSnapshot(ref, s => { n = (s.exists() && s.data().n) || {}; onChange(n); setTimeout(fill, 1500); }, () => {});
  return { fill, get: () => n };
}
/* The player key for a casino number (or "" if none). */
export const keyOfNum = (n, num) => { const v = parseInt(String(num).replace(/\D/g, ""), 10); if (!v) return ""; return Object.keys(n).find(k => n[k] === v) || ""; };
