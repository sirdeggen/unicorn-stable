// The little felt things she moves: flags, beads, sacks, weights, patches, pails, apples, cubby items and tags.
// Each returns an <svg> string for an HTML piece (no filters: flat felt, stitched edges, a fibre fringe).
import { blanket, button, circlePts, felt, knot, running, sample, sequin, smooth } from './felt.js';
import { C, LETTER, PLUM, THREAD, darker, lighter } from './palette.js';

const svg = (vb, inner, cls = '') => { const [, , w, h] = vb.split(' ').map(Number); return `<svg viewBox="${vb}" class="art a-${cls}" style="aspect-ratio:${w}/${h}" aria-hidden="true">${inner}</svg>`; };
const f1 = (n) => Math.round(n * 10) / 10;

/** A pennant flag on a loop of thread. letter R T M L. */
export const flag = (letter) => { const c = LETTER[letter]; return svg('0 0 100 130', `<path d="M10 4Q50 -2 90 4" stroke="#7A5A3A" stroke-width="6" fill="none" stroke-linecap="round"/>${felt([[10, 12], [90, 12], [50, 118]], c.base, { sharp: true, deep: c.deep, seed: letter.charCodeAt(0), stitch: lighter(c.base, 0.75), gap: 11, len: 6, shadow: true })}${button(50, 38, 8, lighter(c.base, 0.4))}`, 'flag'); };
export const flagSlot = () => svg('0 0 100 130', `<path d="M10 12H90L50 118Z" fill="rgba(255,248,234,.08)" stroke="#FFF1DA" stroke-width="3.5" stroke-dasharray="9 8" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`, 'slot');
export const bead = (letter) => { const c = LETTER[letter]; return svg('0 0 100 100', `${felt(circlePts(50, 50, 40, 40, 11, 1), c.base, { deep: c.deep, seed: letter.charCodeAt(0), stitch: lighter(c.base, 0.7), gap: 10, len: 5, shadow: true })}<circle cx="50" cy="50" r="10" fill="${darker(c.base, 0.5)}"/><circle cx="50" cy="50" r="10" fill="none" stroke="${lighter(c.base, 0.5)}" stroke-width="2"/>`, 'bead'); };
export const beadSlot = () => svg('0 0 100 100', `<circle cx="50" cy="50" r="38" fill="rgba(255,248,234,.08)" stroke="#FFF1DA" stroke-width="3.5" stroke-dasharray="9 8" opacity=".85"/>`, 'slot');
/** A bowl of felt flags or beads. */
export const bowl = (letter, bead_ = false) => { const c = LETTER[letter]; return svg('0 0 130 110', `${felt([[10, 40], [120, 40], [104, 100], [26, 100]], c.deep, { sharp: true, deep: PLUM, seed: 5 + letter.charCodeAt(0), stitch: lighter(c.base, 0.6), gap: 11, len: 5 })}${bead_ ? [0, 1, 2].map((i) => felt(circlePts(36 + i * 30, 34, 20, 20, 8, i), c.base, { deep: c.deep, seed: i, fuzz: 0.4 })).join('') : [0, 1, 2].map((i) => felt([[22 + i * 30, 44], [50 + i * 30, 44], [36 + i * 30, 6 + (i % 2) * 8]], c.base, { sharp: true, deep: c.deep, seed: i + 2, fuzz: 0.4 })).join('')}`, 'bowl'); };

/** A sack of scoops: n dots, or hidden (letter on a stitched tag). */
export function sack(n, { letter = '', color = C.straw, hidden = false, sealed = false } = {}) {
  const dots = n ? Array.from({ length: n }, (_, i) => { const row = n > 5 ? (i < 4 ? 0 : 1) : 0; const cnt = n > 5 ? (row ? n - 4 : 4) : n; const idx = n > 5 ? (row ? i - 4 : i) : i; return `<circle cx="${50 + (idx - (cnt - 1) / 2) * 15}" cy="${62 + row * 16}" r="5.4" fill="${C.wine.base}"/>`; }).join('') : '';
  return svg('0 0 100 110', `${felt([[22, 30], [78, 30], [92, 96], [8, 96]], color.base, { deep: color.deep, seed: 7 + n, stitch: lighter(color.base, 0.7), gap: 12, len: 5, shadow: true })}${felt([[26, 22], [74, 22], [66, 34], [34, 34]], color.deep, { sharp: true, seed: 3, puff: false, fuzz: 0.3 })}<path d="M30 28Q50 36 70 28" stroke="${C.wine.base}" stroke-width="4" fill="none" stroke-linecap="round"/>${hidden ? '' : dots}${letter ? `<text x="50" y="76" text-anchor="middle" font-family="Sniglet,sans-serif" font-weight="800" font-size="34" fill="${C.wine.base}">${letter}</text>` : ''}${sealed ? `<path d="M30 20L70 20" stroke="${C.raspberry.base}" stroke-width="6" stroke-linecap="round"/>${knot(50, 20, 6, C.marigold.base)}` : ''}`, 'sack');
}
export const weightPiece = (n) => svg('0 0 100 100', `<ellipse cx="50" cy="82" rx="36" ry="9" fill="${PLUM}" opacity=".35"/>${felt([[20, 80], [80, 80], [70, 30], [30, 30]], '#C9A04F', { sharp: true, deep: '#7A5A1A', seed: 3 + n, stitch: '#FFE9A8', gap: 10, len: 4 })}<circle cx="50" cy="26" r="13" fill="none" stroke="#B8923F" stroke-width="7"/><text x="50" y="68" text-anchor="middle" font-family="Sniglet,sans-serif" font-weight="800" font-size="34" fill="#4A3410">${n}</text>`, 'weight');

/** Cubby items: brush, blanket roll, ribbon spool, in the colour of whose they are, with a trim of stitches. */
const OWNER = { L: C.lilac, R: C.raspberry, T: C.teal, M: C.marigold };
const trimPath = (trim, x, y, w, c) => trim === 'running' ? running(`M${x} ${y}h${w}`, c, 3, [7, 5]) : trim === 'blanket-stitch' ? `<path d="M${x} ${y}h${w}${Array.from({ length: Math.floor(w / 9) }, (_, i) => `M${x + 4 + i * 9} ${y}v8`).join('')}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : trim === 'cross' ? `<path d="${Array.from({ length: Math.floor(w / 11) }, (_, i) => `M${x + 2 + i * 11} ${y - 5}l7 10m0 -10l-7 10`).join('')}" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : '';
export function cubbyItem(kind, whose, trim = null) {
  const o = OWNER[whose] || C.cream; let art = '';
  if (kind === 'brush') art = `${felt([[16, 40], [84, 28], [88, 52], [20, 64]], '#B8603C', { sharp: true, deep: '#6A2E1C', seed: 21, stitch: '#F6E3A6', gap: 12, len: 4, shadow: true })}${felt([[70, 24], [92, 20], [96, 64], [72, 70]], o.base, { sharp: true, deep: o.deep, seed: 22, fuzz: 0.9, stitch: null })}<path d="M78 28V64M84 26V62M90 24V60" stroke="${o.deep}" stroke-width="2" opacity=".6"/>`;
  else if (kind === 'blanket') art = `${felt([[14, 30], [86, 30], [86, 74], [14, 74]], o.base, { deep: o.deep, seed: 23, stitch: THREAD, gap: 12, len: 5, shadow: true })}${felt(circlePts(86, 52, 22, 22, 9, 2), darker(o.base, 0.12), { deep: o.deep, seed: 24, stitch: THREAD, gap: 10, len: 4 })}<circle cx="86" cy="52" r="7" fill="${o.deep}"/><path d="M26 42H72M26 60H72" stroke="${lighter(o.base, 0.5)}" stroke-width="2.4" stroke-dasharray="7 6" opacity=".7"/>`;
  else {
    // a spool of ribbon: two wooden flanges, ribbon wound between them, and a tail with a swallow-tail cut that curls out (no handle: it must not read as a mug)
    const bands = [34, 42, 50, 58].map((y) => `<path d="M30 ${y}H70" stroke="${lighter(o.base, 0.45)}" stroke-width="2" stroke-dasharray="6 5" opacity=".75"/>`).join('');
    art = `${felt([[22, 14], [78, 14], [78, 24], [22, 24]], '#B98A56', { sharp: true, deep: '#6A4630', seed: 25, puff: true, stitch: '#F6E3A6', gap: 10, len: 3, shadow: true })}${felt([[28, 24], [72, 24], [72, 68], [28, 68]], o.base, { sharp: true, deep: o.deep, seed: 26, stitch: null, shadow: false })}${bands}${felt([[22, 68], [78, 68], [78, 78], [22, 78]], '#B98A56', { sharp: true, deep: '#6A4630', seed: 27, puff: true, stitch: '#F6E3A6', gap: 10, len: 3 })}${felt([[56, 56], [74, 56], [76, 72], [78, 88], [66, 81], [56, 89], [58, 72]], o.base, { sharp: true, deep: o.deep, seed: 28, stitch: THREAD, gap: 9, len: 3, shadow: true })}<circle cx="50" cy="46" r="6" fill="#6A4630"/><circle cx="50" cy="46" r="6" fill="none" stroke="#F6E3A6" stroke-width="1.6" stroke-dasharray="2 3"/>`;
  }
  return svg('0 0 100 90', `${art}${trim ? trimPath(trim, 18, 84, 64, THREAD) : ''}`, 'item');
}
/** A label tag: whose (a coloured portrait), what (a picture) or the stitch. */
export function labelTag(attr, value) {
  if (attr === 'whose') { const o = OWNER[value]; return svg('0 0 100 90', `${felt([[10, 14], [90, 14], [90, 80], [10, 80]], o.base, { sharp: true, deep: o.deep, seed: 31, stitch: THREAD, gap: 11, len: 5, shadow: true })}${felt(circlePts(50, 52, 20, 18, 9, 1), lighter(o.base, 0.35), { deep: o.deep, seed: 32, puff: false, fuzz: 0.3 })}${felt([[44, 40], [50, 18], [56, 40]], '#FFF1DA', { sharp: true, seed: 33, deep: C.cream.deep })}<circle cx="56" cy="52" r="3.4" fill="#241028"/><path d="M26 28L36 36M72 36L62 26" stroke="${o.deep}" stroke-width="5" stroke-linecap="round"/>`, 'tag'); }
  if (attr === 'kind') return svg('0 0 100 90', `${felt([[10, 14], [90, 14], [90, 80], [10, 80]], C.cream.base, { sharp: true, deep: C.cream.deep, seed: 34, stitch: C.raspberry.base, gap: 11, len: 5, shadow: true })}<g transform="translate(14 8) scale(.72)">${cubbyItem(value, 'M').replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`, 'tag');
  return svg('0 0 100 90', `${felt([[10, 14], [90, 14], [90, 80], [10, 80]], C.cream.base, { sharp: true, deep: C.cream.deep, seed: 35, stitch: C.teal.base, gap: 11, len: 5, shadow: true })}${trimPath(value, 24, 48, 52, C.raspberry.base)}`, 'tag');
}

/** A quilt patch: four triangles clockwise from the top (n e s w). */
export function patch(str, { stitch = true, seed = 1 } = {}) {
  const [n, e, s, w] = [...str].map((c) => LETTER[c]);
  const tri = (pts, c, i) => felt(pts, c.base, { sharp: true, deep: c.deep, seed: seed + i, puff: true, fuzz: 0.5, rim: true });
  return svg('0 0 100 100', `${tri([[0, 0], [100, 0], [50, 50]], n, 0)}${tri([[100, 0], [100, 100], [50, 50]], e, 1)}${tri([[100, 100], [0, 100], [50, 50]], s, 2)}${tri([[0, 100], [0, 0], [50, 50]], w, 3)}<path d="M0 0L50 50L100 0M100 100L50 50L0 100" stroke="${THREAD}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="6 5" fill="none"/>${stitch ? `<rect x="3" y="3" width="94" height="94" fill="none" stroke="#FFF1DA" stroke-width="2.4" stroke-dasharray="8 6" stroke-linecap="round" opacity=".8"/>` : ''}`, 'patch');
}
export const patchSlot = () => svg('0 0 100 100', `<rect x="4" y="4" width="92" height="92" rx="6" fill="rgba(255,248,234,.07)" stroke="#FFF1DA" stroke-width="3" stroke-dasharray="9 8" opacity=".7"/>`, 'slot');

/**
 * A felt bucket with a wire handle, a stitched rim band and cup marks; its height grows with the cups it holds.
 * The viewBox is 100 wide and hh + 34 tall; the body runs from y 26 to 26 + hh (the water level uses the same numbers).
 */
export function pail(cap, { color = C.teal } = {}) {
  const hh = 46 + cap * 11; const bottom = 26 + hh;
  const marks = Array.from({ length: cap }, (_, i) => { const y = bottom - 10 - (i + 1) * ((hh - 22) / cap); const x0 = 22 - (y - 26) * 0.1; return `<path d="M${f1(x0)} ${f1(y)}H${i % 5 === 4 ? 44 : 34}" stroke="${THREAD}" stroke-width="3" stroke-linecap="round" opacity=".95"/>`; }).join('');
  const body = felt([[8, 26], [92, 26], [82, bottom], [18, bottom]], color.base, { sharp: true, deep: color.deep, seed: 40 + cap, stitch: THREAD, gap: 12, len: 5, shadow: true });
  const band = felt([[6, 22], [94, 22], [93, 36], [7, 36]], color.deep, { sharp: true, deep: darker(color.deep, 0.3), seed: 70 + cap, stitch: lighter(color.base, 0.6), gap: 10, len: 4, fuzz: 0.5 });
  const foot = felt([[17, bottom - 8], [83, bottom - 8], [82, bottom + 1], [18, bottom + 1]], color.deep, { sharp: true, seed: 90 + cap, puff: false, fuzz: 0.3 });
  const handle = `<path d="M10 30Q50 -14 90 30" stroke="#3A1E3C" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M10 30Q50 -14 90 30" stroke="#8A7A9A" stroke-width="1.8" fill="none" stroke-dasharray="1 7" stroke-linecap="round" opacity=".8"/><circle cx="10" cy="30" r="4.4" fill="#F2B31F" stroke="#B07C08" stroke-width="1.4"/><circle cx="90" cy="30" r="4.4" fill="#F2B31F" stroke="#B07C08" stroke-width="1.4"/>`;
  return { hh, H: hh + 34, svg: svg(`0 0 100 ${hh + 34}`, `${body}${foot}${marks}${band}${handle}`, 'pail') };
}
export const apple = (n, { leaf = true } = {}) => svg('0 0 100 100', `${felt(circlePts(50, 58, 34, 32, 11, 3), '#E04A5A', { deep: '#8A1F34', seed: 50 + n, stitch: null, shadow: true })}<path d="M50 28Q50 16 60 10" stroke="#5A3A2A" stroke-width="5" fill="none" stroke-linecap="round"/>${leaf ? felt([[56, 20], [76, 10], [72, 28]], '#6FC3A8', { sharp: true, deep: C.meadow.deep, seed: 60 + n, fuzz: 0.4 }) : ''}<ellipse cx="38" cy="46" rx="8" ry="5" fill="#fff" opacity=".3" transform="rotate(-30 38 46)"/><text x="50" y="76" text-anchor="middle" font-family="Sniglet,sans-serif" font-weight="800" font-size="24" fill="#FFF1DA" stroke="#8A1F34" stroke-width="2" paint-order="stroke">${n}</text>`, 'apple');
export const leafMarker = (kind) => svg('0 0 40 40', felt([[6, 34], [10, 8], [34, 6], [30, 30]], kind === 'maybe' ? '#6FC3A8' : '#9A9A9A', { deep: kind === 'maybe' ? C.meadow.deep : '#5A5A5A', seed: 71, fuzz: 0.3 }), 'leafm');

/** A felt balance: beam, post and base; the pans are drawn separately and move with the beam. */
export const scaleBeam = () => svg('0 0 400 40', `${felt([[10, 12], [390, 12], [394, 28], [6, 28]], '#C9A04F', { sharp: true, deep: '#7A5A1A', seed: 81, stitch: '#FFE9A8', gap: 14, len: 5 })}${button(200, 20, 13, '#F2B31F')}`, 'beam');
export const scalePost = () => svg('0 0 120 400', `${felt([[44, 0], [76, 0], [84, 330], [36, 330]], '#B98A56', { sharp: true, deep: '#6A4A2A', seed: 82, stitch: '#F6E3A6', gap: 14, len: 5, shadow: true })}${felt([[0, 330], [120, 330], [110, 392], [10, 392]], '#8A5A3A', { sharp: true, deep: '#4A2E1A', seed: 83, stitch: '#F6E3A6', gap: 14, len: 5 })}`, 'post');
export const scalePan = () => svg('0 0 200 90', `<path d="M100 0L20 60M100 0L180 60" stroke="#7A5A3A" stroke-width="3" fill="none"/>${felt([[6, 58], [194, 58], [172, 86], [28, 86]], '#C9A04F', { sharp: true, deep: '#7A5A1A', seed: 84, stitch: '#FFE9A8', gap: 12, len: 4, shadow: true })}`, 'pan');
export const roseText = (t, color = C.cream.base) => `<text font-family="Sniglet,sans-serif" font-weight="800" fill="${color}">${t}</text>`;
void blanket; void sample; void smooth; void sequin; void THREAD;
