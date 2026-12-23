// Quilt squares drawn live from what she did (DESIGN.md 5.1): never stored as pictures. 200 x 200 design units.
import { patch as patchArt, sack as sackArt, apple as appleArt } from './props.js';
import { blanket, button, circlePts, felt, knot, pinked, running, sample, satin, sequin } from './felt.js';
import { icon } from './icons.js';
import { C, LETTER, SKY, THREAD, PLUM, darker, lighter } from './palette.js';
import { UNICORNS } from './unicorn.js';

const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const place = (svg, x, y, w, h) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
let n = 0;
const GROUND = { 1: '#6B3F7A', 2: '#D9B8E0', 3: '#F6D98A', 4: '#C45A6B', 5: '#3A2559', 6: '#8FD6C7' };
const UNI = { 1: 'thimble', 2: 'clover', 3: 'biscuit', 4: 'maple', 5: 'thimble', 6: 'thimble' };

/** A unicorn bust in appliqué: neck, head, ear, horn, mane, with a blanket stitch and a button eye. */
function bust(id, x, y, s) {
  const u = UNICORNS[id]; const t = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const neck = t([[0, 70], [10, 30], [30, 6], [54, 0], [70, 14], [66, 52], [50, 70], [40, 100], [8, 100]]);
  const head = t([[44, 4], [66, -8], [92, 6], [104, 28], [96, 48], [74, 52], [54, 40]]);
  return `<g>${felt(neck, u.coat, { deep: u.deep, seed: 91, stitch: lighter(u.coat, 0.6), gap: 9, len: 5, fuzz: 0.4 })}${felt(t([[26, 6], [38, -16], [50, 4]]), u.coat, { sharp: true, deep: u.deep, seed: 92 })}${satin(`M${x + 16 * s} ${y + 8 * s}Q${x - 14 * s} ${y + 40 * s} ${x - 4 * s} ${y + 84 * s}Q${x + 22 * s} ${y + 60 * s} ${x + 34 * s} ${y + 18 * s}Z`, u.mane[0])}${felt(head, u.coat, { deep: u.deep, seed: 93, stitch: lighter(u.coat, 0.6), gap: 9, len: 5, fuzz: 0.4 })}${felt(t([[60, -6], [70, -40], [78, -4]]), '#FFF1DA', { sharp: true, seed: 94, deep: C.cream.deep })}${button(x + 76 * s, y + 18 * s, 5.5 * s, '#2A1330', { holes: 2 })}${felt(circlePts(x + 98 * s, y + 38 * s, 9 * s, 7 * s, 7, 1), '#FFF1DA', { puff: false, seed: 95, fuzz: 0.3 })}</g>`;
}

const WORK = {
  1(save) { const log = (save.work['c3-two'] || [['hand', 'thimble'], ['towel', 'thimble'], ['blanket', 'thimble']]).map((l) => l[0]); const cards = [...new Set(log)].slice(-3); return cards.map((c, i) => place(icon(c, { color: '#FFF8EA' }), 22 + i * 44, 148, 36, 36)).join(''); },
  2(save) { const s = (save.work['p4-ways'] || ['RTRTRTRTR'])[0]; return `<path d="M14 154H186" stroke="#7A5A3A" stroke-width="3"/>${[...s].map((c, i) => felt([[16 + i * 19, 156], [30 + i * 19, 156], [23 + i * 19, 184]], LETTER[c].base, { sharp: true, deep: LETTER[c].deep, seed: i, fuzz: 0.3 })).join('')}`; },
  3(save) { const o = save.work['s2-order'] || [3, 0, 2, 1]; return o.map((idx, i) => place(sackArt(0, { letter: 'ABCD'[idx], color: C.straw }), 18 + i * 42, 150, 36, 40)).join(''); },
  4(save) { const w = save.work['t3-make-labels'] || { rowAttr: 'kind', colAttr: 'whose' }; const col = { whose: [C.lilac, C.raspberry, C.teal], kind: [C.marigold, C.cream, C.wine], trim: [C.meadow, C.straw, C.cream] }; return Array.from({ length: 9 }, (_, i) => { const r = Math.floor(i / 3); const c = i % 3; return felt([[60 + c * 24, 144 + r * 18], [82 + c * 24, 144 + r * 18], [82 + c * 24, 160 + r * 18], [60 + c * 24, 160 + r * 18]], (col[w.colAttr][c] || C.cream).base, { sharp: true, deep: PLUM, seed: i, fuzz: 0.2, puff: false }) + `<circle cx="${71 + c * 24}" cy="${152 + r * 18}" r="3.4" fill="${(col[w.rowAttr][r] || C.cream).base}"/>`; }).join(''); },
  5(save) { const g = (save.work['q3-fold-or-turn'] || {}).grid || [['LTTL', 'MMRR', 'RRRR', 'TTLL'], ['TLLT', 'LRRL', 'TTLL', 'RRLL'], ['LLTT', 'RRLL', 'LTTL', 'LRRL'], ['TTLL', 'RMMR', 'RRRR', 'LTTL']]; return g.map((row, r) => row.map((p, c) => place(patchArt(p, { stitch: false, seed: r * 4 + c }), 62 + c * 19, 128 + r * 15, 19, 15)).join('')).join(''); },
  6(save) { return `${[0, 1].map((i) => felt([[30 + i * 36, 146], [58 + i * 36, 146], [54 + i * 36, 184], [34 + i * 36, 184]], C.teal.base, { sharp: true, deep: C.teal.deep, seed: i, stitch: THREAD, gap: 8, len: 3 })).join('')}${Array.from({ length: 9 }, (_, i) => place(appleArt(i + 1, { leaf: false }).replace(/<text.*?<\/text>/, ''), 108 + (i % 5) * 16, 148 + Math.floor(i / 5) * 18, 17, 17)).join('')}`; },
};
/** The mark of her choice: what she did, drawn small, without good or bad. */
function mark(day, save) {
  const c = save.story.choices[day]; const m = { 1: { walk: 'walk', wait: 'wait' }, 2: { gentle: 'gentle', sharp: 'sorry' }, 3: { more: 'scoop', enough: 'enough' }, 4: { tell: 'tell', quiet: 'quiet' }, 5: { stay: 'stay', rest: 'moon' } }[day]?.[c];
  return m ? place(icon(m, { color: '#FFF8EA', w: 3.6 }), 158, 148, 32, 32) : '';
}

/** One day's square as an SVG string. */
export function daySquare(day, save) {
  const id = `ds${++n}`; const g = GROUND[day]; const q = `<pattern id="${id}" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M16 0L32 16L16 32L0 16Z" fill="url(#puff)"/><path d="M0 0L32 32M32 0L0 32" stroke="${lighter(g, 0.6)}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="5 4"/></pattern>`;
  return `<svg viewBox="-6 -6 212 212" class="sq" role="img" aria-label="Day ${day}"><defs>${q}</defs><g class="g-ground"><path d="${pinked(200, 200, 8)}" fill="${g}"/><path d="${pinked(200, 200, 8)}" fill="url(#${id})"/><rect x="10" y="10" width="180" height="180" fill="none" stroke="#FFF1DA" stroke-width="3" stroke-dasharray="9 7" stroke-linecap="round" opacity=".9" class="g-border"/></g><g class="g-uni">${bust(UNI[day], 98, 34, 0.78)}</g><g class="g-work">${WORK[day](save)}</g><g class="g-mark">${mark(day, save)}</g><g class="g-label"><text x="22" y="40" font-family="Sniglet,sans-serif" font-weight="800" font-size="25" fill="none" stroke="#FFF8EA" stroke-width="2.2" stroke-dasharray="3.5 3" stroke-linecap="round">Day ${day}</text>${button(172, 28, 9, C.marigold.base)}</g></svg>`;
}

const THREADS = { R: C.raspberry, T: C.teal, M: C.marigold };
/** A square she stitched herself in the sewing room. */
export function freeSquare(sq, { size = 200 } = {}) {
  const bg = { R: C.raspberry, T: C.teal, L: C.lilac, M: C.marigold, C: C.cream }[sq.bg] || C.cream;
  let out = `<path d="${pinked(200, 200, 8)}" fill="${bg.base}"/><rect x="12" y="12" width="176" height="176" fill="none" stroke="${lighter(bg.base, 0.7)}" stroke-width="3" stroke-dasharray="9 7" stroke-linecap="round"/>`;
  const shape = (k, c) => ({ heart: [[0, 12], [-16, -4], [-9, -14], [0, -6], [9, -14], [16, -4]], star: [[0, -16], [4, -5], [16, -4], [7, 3], [10, 15], [0, 8], [-10, 15], [-7, 3], [-16, -4], [-4, -5]], moon: [[-6, -16], [8, -12], [14, 0], [8, 12], [-6, 16], [4, 6], [4, -6]], flower: [[0, -16], [8, -8], [16, 0], [8, 8], [0, 16], [-8, 8], [-16, 0], [-8, -8]], leaf: [[-14, 14], [-10, -8], [14, -14], [10, 10]], drop: [[0, -16], [10, 2], [8, 12], [0, 16], [-8, 12], [-10, 2]] }[k]);
  for (const it of sq.items) {
    const c = THREADS[it.c] || (/^#/.test(it.c) ? { base: it.c, deep: darker(it.c, 0.3) } : C.marigold); const x = it.x * 200; const y = it.y * 200;
    if (it.t === 'felt') out += `<g transform="translate(${x} ${y}) rotate(${it.r}) scale(${it.s * 1.5})">${felt(shape(it.shape, c), c.base, { deep: c.deep, seed: 5, stitch: lighter(c.base, 0.7), gap: 8, len: 3.5, fuzz: 0.3 })}</g>`;
    else if (it.t === 'button') out += button(x, y, 8 * it.s * 1.3, c.base, { holes: it.h === 4 ? 4 : 2 });
    else if (it.t === 'sequin') out += sequin(x, y, 6 * it.s * 1.2, c.base);
    else if (it.t === 'thread' && it.pts.length > 1) {
      // a running stitch: dashes of round thread along her line, each with a soft shadow, over a faint guide line; cream stays cream and gets a darker underlay so it shows on any cloth
      const d = `M${it.pts.map(([a, b]) => `${(a * 200).toFixed(1)} ${(b * 200).toFixed(1)}`).join('L')}`; const cream = c.base === C.cream.base; const under = cream ? 'rgba(122,47,102,.55)' : 'rgba(42,15,46,.35)';
      out += `<path d="${d}" fill="none" stroke="${under}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path d="${d}" fill="none" stroke="${under}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 6.5" transform="translate(1 2)"/><path d="${d}" fill="none" stroke="${c.base}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 6.5"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 6.5" transform="translate(-.8 -1.2)"/>`;
    }
  }
  return `<svg viewBox="-6 -6 212 212" class="sq free" width="${size}" height="${size}" role="img" aria-label="A square she stitched">${out}</svg>`;
}
void blanket; void knot; void sample; void SKY; void inner;
