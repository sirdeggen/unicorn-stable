// Building blocks for the quilted landscapes and the little buildings in them. SVG strings only.
import { blanket, circlePts, densify, felt, knot, rng, running, sample, sequin, smooth } from './felt.js';
import { C, PLUM, THREAD, darker, lighter, mix } from './palette.js';

let n = 0;
export const uid = (p = 'u') => `${p}${++n}`;
const f = (v) => Math.round(v * 10) / 10;

export const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const radial = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

/** A quilting overlay for any shape: padded diamonds with stitched seams. Returns { defs, fill }. */
export function quiltFill(color, cell = 64, seam = null, o = 0.5) {
  const id = uid('q'); const h = cell / 2; const sc = seam || lighter(color, 0.55);
  const defs = `<pattern id="${id}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><path d="M${h} 0L${cell} ${h}L${h} ${cell}L0 ${h}Z" fill="url(#puff)"/><path d="M0 0L${cell} ${cell}M${cell} 0L0 ${cell}" stroke="${sc}" stroke-opacity="${o}" stroke-width="2" stroke-dasharray="7 6" stroke-linecap="round" fill="none"/></pattern>`;
  return { defs, fill: `url(#${id})` };
}
/** A landscape band: wavy top edge, quilted, from the curve down to the bottom of the box. */
export function band(W, H, y, amp, waves, phase, color, { seam = null, cell = 64, seed = 1, filter = true, bottom = H + 40 } = {}) {
  const pts = []; const steps = Math.max(8, Math.round(waves * 6));
  for (let i = 0; i <= steps; i++) { const t = i / steps; pts.push([-40 + t * (W + 80), y + Math.sin(t * waves * Math.PI * 2 + phase) * amp + Math.sin(t * waves * 5.1 + phase * 2) * amp * 0.3]); }
  const d = smooth(pts, false) + `L${W + 40} ${bottom}L-40 ${bottom}Z`;
  const q = quiltFill(color, cell, seam);
  const shape = `<path d="${d}" fill="${color}"/><path d="${d}" fill="${q.fill}"/><path d="${smooth(pts, false)}" fill="none" stroke="${lighter(color, 0.35)}" stroke-opacity=".5" stroke-width="2.4" stroke-dasharray="8 6" stroke-linecap="round" transform="translate(0 7)"/>`;
  return `<defs>${q.defs}</defs><g${filter ? ' filter="url(#felt-lite)"' : ''}>${shape}</g>`;
}
/** Vertical planks, each a felt strip with stitched seams. */
export function planks(x, y, w, h, colors, { seed = 4, gapW = 3, count = null, stitch = null } = {}) {
  const r = rng(seed); const k = count || Math.max(3, Math.round(w / 70)); const pw = w / k; let out = '';
  for (let i = 0; i < k; i++) {
    const c = colors[i % colors.length]; const x0 = x + i * pw; const j = (r() - 0.5) * 6;
    out += `<rect x="${f(x0)}" y="${f(y + j * 0.3)}" width="${f(pw + 0.6)}" height="${f(h)}" fill="${c}"/><rect x="${f(x0)}" y="${y}" width="${f(pw * 0.34)}" height="${h}" fill="#fff" opacity=".07"/><rect x="${f(x0 + pw - gapW)}" y="${y}" width="${gapW}" height="${h}" fill="${PLUM}" opacity=".28"/>`;
    out += `<path d="M${f(x0 + pw * 0.5 + j)} ${y + 8}V${y + h - 8}" stroke="${stitch || lighter(c, 0.35)}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="7 7" stroke-linecap="round" fill="none"/>`;
  }
  return out;
}
/** Scalloped roof shingles in rows. */
export function shingles(x, y, w, h, colors, { seed = 2, r0 = 34 } = {}) {
  const r = rng(seed); let out = ''; const rows = Math.ceil(h / (r0 * 0.7));
  for (let row = 0; row < rows; row++) {
    const yy = y + row * r0 * 0.7; const off = row % 2 ? r0 / 2 : 0;
    for (let x0 = x - r0 + off; x0 < x + w; x0 += r0) out += `<path d="M${f(x0)} ${f(yy)}h${r0}v${f(r0 * 0.4)}a${r0 / 2} ${r0 / 2} 0 0 1 ${-r0} 0Z" fill="${colors[Math.floor(r() * colors.length)]}" stroke="${PLUM}" stroke-opacity=".25" stroke-width="1.5"/>`;
  }
  return out;
}
/** Tufts of straw or grass: short slanted strokes. */
export function tufts(x, y, w, count, color, { h = 26, seed = 8, lean = 0.3 } = {}) {
  const r = rng(seed); let d = ''; for (let i = 0; i < count; i++) { const px = x + r() * w; const hh = h * (0.5 + r() * 0.8); const l = (r() - 0.5 + lean) * hh * 0.7; d += `M${f(px)} ${f(y)}q${f(l * 0.3)} ${f(-hh * 0.6)} ${f(l)} ${f(-hh)}`; }
  return `<path d="${d}" fill="none" stroke="${PLUM}" stroke-opacity=".3" stroke-width="3.4" stroke-linecap="round" transform="translate(.8 1.2)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
}
/** A round felt disc with a stitched edge (daisy centres, coins, puddles). */
export const disc = (cx, cy, r, fill, { stitch = null, ry = r, seed = 3, puff = true } = {}) => felt(circlePts(cx, cy, r, ry, 9, seed), fill, { stitch, gap: 8, len: 4, seed, puff, fuzz: 0.4 });
export const daisy = (cx, cy, r, petal = '#FFF8EA', centre = C.marigold.base, seed = 5) => `<g>${Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + seed; return felt(circlePts(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, r * 0.62, r * 0.5, 6, a), petal, { puff: true, fuzz: 0.3, seed: seed + i }); }).join('')}${disc(cx, cy, r * 0.55, centre, { seed })}</g>`;
/** A pine or a felt tree: stacked triangles. */
export function pine(x, y, w, h, color, seed = 1) {
  let out = `<rect x="${f(x - w * 0.06)}" y="${f(y - h * 0.18)}" width="${f(w * 0.12)}" height="${f(h * 0.2)}" fill="#5A2F3C"/>`;
  for (let i = 0; i < 3; i++) { const t = i / 3; const ww = w * (1 - t * 0.35); const yy = y - h * 0.12 - t * h * 0.3; out += felt([[x - ww / 2, yy], [x, yy - h * 0.46], [x + ww / 2, yy]], mix(color, '#FFFFFF', t * 0.08), { sharp: true, deep: darker(color, 0.35), seed: seed + i, fuzz: 0.5 }); }
  return out;
}
/** Soft glow of a light on a surface. */
export const glow = (cx, cy, r, color, a = 0.6) => { const id = uid('g'); return `<defs>${radial(id, [[0, color, a], [0.5, color, a * 0.35], [1, color, 0]])}</defs><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${id})"/>`; };
/** A stitched label tag or plaque with text drawn as satin lettering. */
export const plaque = (x, y, w, h, fill, text, color, size = 28) => `<g>${felt([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, { sharp: true, deep: darker(fill, 0.3), stitch: THREAD, gap: 10, len: 4.5, seed: 17 })}<text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" text-anchor="middle" font-family="Sniglet,sans-serif" font-weight="800" font-size="${size}" fill="${color}">${text}</text></g>`;
export { blanket, circlePts, densify, felt, knot, rng, running, sample, sequin, smooth };
