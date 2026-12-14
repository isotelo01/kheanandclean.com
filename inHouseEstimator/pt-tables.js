/* Master table shapes for the Player Tracker pages (Dealer Control, Testing page, Floor plan).
   Change a table's shape here and every page that draws it follows.

   Table games (blackjack, baccarat, Three Card, UTH, Pai Gow): half-moon with a straight dealer side and a curved
   dealer cutout in the middle; black padded rail around the curve only, thin black edge along the dealer side.
   Poker: a rectangle with big rounded corners (not a football oval). */

/* Black padded leather rail: stacked strokes, dark outside to a grey shine on top. [width, color] */
export const RAIL_BLACK = [[17, "#030303"], [14, "#121212"], [11, "#262626"], [7, "#3d3d3d"], [4, "#5e5e5e"], [1.5, "#8c8c8c"]];

/* Poker corner radius, as a share of the table's half height. */
export const POKER_CORNER = 0.72;

/* Dealer cutout on table games, as a share of the table's radius: half its width, and how deep it goes. */
const CUT_W = 58 / 170, CUT_D = 22 / 170;

/* Table game felt: flat dealer side at y = cy (dealer above it), curve below, cutout in the middle. */
export function tgPath(cx, cy, r) {
  const w = r * CUT_W, d = r * CUT_D, nr = (w * w + d * d) / (2 * d);
  return `M${cx - r} ${cy} L${cx - w} ${cy} A ${nr} ${nr} 0 0 0 ${cx + w} ${cy} L${cx + r} ${cy} A ${r} ${r} 0 0 1 ${cx - r} ${cy} Z`;
}
/* Thin edge along the dealer side (cutout included), running ext past each end of the felt to cover the rail ends. */
export function tgBackPath(cx, cy, r, ext) {
  const w = r * CUT_W, d = r * CUT_D, nr = (w * w + d * d) / (2 * d);
  return `M${cx - r - ext} ${cy} L${cx - w} ${cy} A ${nr} ${nr} 0 0 0 ${cx + w} ${cy} L${cx + r + ext} ${cy}`;
}
/* Padded rail on the curve only, centered m from the table's center. */
export const tgRailPath = (cx, cy, m) => `M${cx - m} ${cy} A ${m} ${m} 0 0 0 ${cx + m} ${cy}`;

/* Point on a rounded rectangle (half width A, half height B, corner radius K) in direction a, from its center. */
export function rrPt(a, A, B, K) {
  const c = Math.cos(a), s = Math.sin(a), t0 = Math.min(Math.abs(c) > 1e-9 ? A / Math.abs(c) : Infinity, Math.abs(s) > 1e-9 ? B / Math.abs(s) : Infinity);
  let x = c * t0, y = s * t0;
  if (K > 0 && Math.abs(x) > A - K && Math.abs(y) > B - K) {   // in a corner: meet the corner's circle
    const qx = Math.sign(c) * (A - K), qy = Math.sign(s) * (B - K), d = c * qx + s * qy, t = d + Math.sqrt(Math.max(0, d * d - qx * qx - qy * qy + K * K));
    x = c * t; y = s * t;
  }
  return [x, y];
}

/* Angle (from the center) of the point frac of the way around a rounded rectangle, starting at the dealer (top
   middle) and going to the dealer's left: poker seats spaced evenly along the rail, not by equal angles. */
export function evenAng(frac, A, B, K) {
  const N = 720, pts = [], len = [0];
  for (let i = 0; i <= N; i++) pts.push(rrPt(-Math.PI / 2 + i * 2 * Math.PI / N, A, B, K));
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const want = frac * len[N]; let i = 1; while (i < N && len[i] < want) i++;
  return -Math.PI / 2 + i * 2 * Math.PI / N;
}
