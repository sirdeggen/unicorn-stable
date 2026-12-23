// Quiet things that move in the open parts of a place (DESIGN.md 6.6): bunting that flutters, a weathervane that swings,
// birds that cross the sky, tools on a peg rail and a lantern on its cord. Static shapes here; the motion is CSS (game.css, .dc-*),
// and it stops under prefers-reduced-motion. They are drawn into the far layer, so they ride the slow parallax with the sky.
import { felt, knot } from './felt.js';
import { C, THREAD } from './palette.js';

const f1 = (n) => Math.round(n * 10) / 10;
const PENNANT = [C.raspberry, C.teal, C.marigold, C.lilac];

/** A sagging string of felt pennants from (x1, y1) to (x2, y2). */
function bunting(x1, y1, x2, y2, sag, n, seed = 1) {
  const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)];
  let out = `<path d="M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2 + sag * 2)} ${f1(x2)} ${f1(y2)}" stroke="#7A5A3A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n); const c = PENNANT[(i + seed) % 4]; const w = (x2 - x1) / n * 0.7;
    out += `<g class="dc-flag" style="transform-origin:${f1(x)}px ${f1(y)}px;animation-delay:${(i * 0.37).toFixed(2)}s"><g transform="translate(${f1(x)} ${f1(y)})">${felt([[-w / 2, 0], [w / 2, 0], [0, w * 1.15]], c.base, { sharp: true, deep: c.deep, seed: seed * 7 + i, stitch: THREAD, gap: 12, len: 4, shadow: true })}</g></g>`;
  }
  return out + knot(x1, y1, 7, C.marigold.base) + knot(x2, y2, 7, C.marigold.base);
}

/** A weathervane: a post with a felt arrow that swings a little in the wind. */
function vane(x, y, s = 1) {
  const arrow = felt([[-46, 0], [-20, -12], [20, -12], [46, 0], [20, 12], [-20, 12]].map(([a, b]) => [a * s, b * s]), C.raspberry.base, { sharp: true, deep: C.raspberry.deep, seed: 5, stitch: THREAD, gap: 10, len: 4 });
  const tail = felt([[-46, -22], [-70, -34], [-70, 34], [-46, 22]].map(([a, b]) => [a * s, b * s]), C.marigold.base, { sharp: true, deep: C.marigold.deep, seed: 6, stitch: null });
  return `<path d="M${f1(x)} ${f1(y)}V${f1(y - 84 * s)}" stroke="#4A2E1A" stroke-width="${f1(6 * s)}" stroke-linecap="round"/><g class="dc-vane" style="transform-origin:${f1(x)}px ${f1(y - 84 * s)}px"><g transform="translate(${f1(x)} ${f1(y - 84 * s)})">${tail}${arrow}</g></g><circle cx="${f1(x)}" cy="${f1(y - 84 * s)}" r="${f1(7 * s)}" fill="${C.marigold.base}"/>`;
}

/** A few small birds that cross the sky, each flapping at its own pace. */
const birds = (W, H, list) => list.map(([y, d, k], i) => `<g class="dc-bird" style="--dur:${d}s;--w:${W}px;animation-delay:-${(i * 17) % d}s"><g transform="translate(0 ${f1(H * y)}) scale(${k})"><path class="dc-wing" d="M0 0Q12 -14 26 -2Q40 -14 52 0" stroke="#3A1E3C" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join('');

/** Tools hung on a peg rail on a wall, and a lantern that swings on its cord. */
function tools(x, y, s = 1) {
  const rail = felt([[0, 0], [300 * s, 0], [300 * s, 22 * s], [0, 22 * s]], '#B98A56', { sharp: true, deep: '#6A4630', seed: 21, stitch: '#F6E3A6', gap: 14, len: 5, shadow: true });
  const pegs = [40, 120, 200, 270].map((p) => `<circle cx="${p * s}" cy="${11 * s}" r="${7 * s}" fill="#6A4630"/>`).join('');
  const rake = `<path d="M40 ${20 * s}V${150 * s}" stroke="#7A5A3A" stroke-width="${7 * s}" stroke-linecap="round" transform="scale(${s} 1)"/>` + felt([[18 * s, 150 * s], [62 * s, 150 * s], [62 * s, 168 * s], [18 * s, 168 * s]], '#9A9AA8', { sharp: true, deep: '#5A5A6A', seed: 22, stitch: null }) + [22, 32, 42, 52, 60].map((a) => `<path d="M${a * s} ${168 * s}v${20 * s}" stroke="#5A5A6A" stroke-width="${4 * s}" stroke-linecap="round"/>`).join('');
  const shovel = `<path d="M${120 * s} ${20 * s}V${130 * s}" stroke="#7A5A3A" stroke-width="${7 * s}" stroke-linecap="round"/>` + felt([[100 * s, 130 * s], [140 * s, 130 * s], [136 * s, 180 * s], [120 * s, 196 * s], [104 * s, 180 * s]], '#9A9AA8', { sharp: true, deep: '#5A5A6A', seed: 23, stitch: THREAD, gap: 9, len: 3 });
  const pail = `<path d="M${180 * s} ${24 * s}Q${200 * s} ${70 * s} ${220 * s} ${24 * s}" stroke="#3A1E3C" stroke-width="${3.5 * s}" fill="none"/>` + felt([[176 * s, 64 * s], [224 * s, 64 * s], [216 * s, 118 * s], [184 * s, 118 * s]], C.teal.base, { sharp: true, deep: C.teal.deep, seed: 24, stitch: THREAD, gap: 9, len: 4 });
  const cord = `<path d="M${270 * s} ${22 * s}V${60 * s}" stroke="#4A2E1A" stroke-width="${3 * s}"/>` + felt([[258 * s, 60 * s], [282 * s, 60 * s], [286 * s, 108 * s], [254 * s, 108 * s]], '#D8B878', { sharp: true, deep: '#8A6A3A', seed: 25, stitch: null }) + `<rect x="${262 * s}" y="${72 * s}" width="${16 * s}" height="${26 * s}" rx="${4 * s}" fill="#FFE9A8"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)})">${rail}${pegs}${rake}${shovel}${pail}${cord}</g>`;
}

/** What each place adds in its far layer, given its size and the geometry its builder returned. */
export function decor(name, { W, H, land }, geo = {}, { noBunting = false } = {}) {
  if (name === 'paddock') {
    const roofX = geo.bx + geo.bw / 2; const roofY = geo.top - geo.bw * 0.3;
    return (noBunting ? '' : bunting(W * (land ? 0.36 : 0.3), H * 0.1, W * 0.94, H * (land ? 0.17 : 0.14), 70, land ? 9 : 7, 1)) + vane(roofX, roofY + 6, land ? 1 : 0.9) + birds(W, H, land ? [[0.3, 70, 1], [0.34, 90, 0.8], [0.24, 120, 0.7]] : [[0.3, 80, 1], [0.35, 110, 0.8]]);
  }
  if (name === 'meadow') return (noBunting ? '' : bunting(W * (land ? 0.5 : 0.35), H * 0.2, W * 0.97, H * 0.27, 60, land ? 8 : 6, 2)) + birds(W, H, [[0.13, 80, 1], [0.2, 100, 0.8], [0.09, 130, 0.7]]);
  if (name === 'shed') return tools(W * (land ? 0.56 : 0.4), H * 0.12, land ? 1 : 0.9) + `<g class="dc-lantern" style="transform-origin:${f1(W * 0.46)}px 0px"><path d="M${f1(W * 0.46)} 0V${f1(H * 0.13)}" stroke="#4A2E1A" stroke-width="4"/>${felt([[W * 0.46 - 26, H * 0.13], [W * 0.46 + 26, H * 0.13], [W * 0.46 + 30, H * 0.13 + 64], [W * 0.46 - 30, H * 0.13 + 64]], '#8A6A3A', { sharp: true, deep: '#4A2E1A', seed: 31, stitch: null })}<rect x="${f1(W * 0.46 - 18)}" y="${f1(H * 0.13 + 12)}" width="36" height="40" rx="8" fill="#FFE9A8"/><circle cx="${f1(W * 0.46)}" cy="${f1(H * 0.13 + 32)}" r="42" fill="#FFE9A8" opacity=".25"/></g>`;
  return '';
}
