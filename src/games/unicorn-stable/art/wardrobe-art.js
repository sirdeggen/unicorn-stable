// What Plum can wear, drawn as felt: mane styles, wings, horn ornaments, marks and extras (free play).
import { button, circlePts, felt, knot, running, satin, sequin, smooth } from './felt.js';
import { C, CHEEK, INK, THREAD, darker, lighter } from './palette.js';

const star = (x, y, r) => [[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]];
const heart = (x, y, r) => [[x, y + r], [x - r * 1.1, y - r * 0.1], [x - r * 0.7, y - r * 0.85], [x, y - r * 0.4], [x + r * 0.7, y - r * 0.85], [x + r * 1.1, y - r * 0.1]];
const tc = (t, i) => t[i % t.length];

/** The mane: [behind the neck, over the neck]. crest runs from the poll down to the withers. */
export function maneArt(style, crest, threads, sheet) {
  const T = (i) => tc(threads, i);
  if (style === 'curl') return ['', crest.map(([x, y], i) => satin(smooth(circlePts(x - 22, y + 20, 22 - i, 20 - i, 9, i), true), T(i))).join('')];
  if (style === 'braid') return ['', crest.map(([x, y], i) => felt(circlePts(x - 18, y + 26, 13, 22, 8, i), T(i), { deep: '#2A0F2E', seed: 70 + i, stitch: null, fuzz: 0.4 })).join('') + running(`M${crest[0][0] - 8} ${crest[0][1] + 6}L${crest[5][0] - 24} ${crest[5][1] + 40}`, THREAD, 2.2, [6, 7], 0.7)];
  if (style === 'fluff') return [crest.map(([x, y], i) => satin(smooth(circlePts(x + 6, y - 6, 30, 26, 9, i), true), T(i + 1))).join(''), crest.map(([x, y], i) => satin(smooth(circlePts(x - 14, y + 18, 26, 22, 9, i + 2), true), T(i))).join('')];
  if (style === 'pigtails') { const [x, y] = crest[0]; return ['', `${satin(smooth([[x - 4, y], [x - 50, y + 30], [x - 62, y + 100], [x - 30, y + 84], [x - 18, y + 40]], true), T(0))}${satin(smooth([[x + 8, y - 6], [x + 38, y + 40], [x + 40, y + 108], [x + 14, y + 84], [x + 6, y + 30]], true), T(1))}${felt(heart(x - 8, y + 6, 12), C.raspberry.base, { deep: C.raspberry.deep, seed: 8 })}`]; }
  if (style === 'buns') { const [x, y] = crest[0]; return [sheet(crest, [20, -24], 5, T(1), 0.5), `${satin(smooth(star(x + 22, y - 36, 34).map(([a, b]) => [a, b]), true), T(0))}${satin(smooth(star(x - 34, y + 6, 28), true), T(1))}${sheet(crest.map(([a, b]) => [a + 2, b + 2]), [-40, 46], 9, T(0), 0)}`]; }
  return [sheet(crest, [20, -24], 5, T(1), 0.5), sheet(crest.map(([x, y]) => [x + 2, y + 2]), [-40, 46], 9, T(0), 0) + sheet(crest.slice(0, 5).map(([x, y]) => [x + 10, y + 12]), [-26, 30], 6, T(1), 2.2)];
}

/** Wings at the withers, rising behind the back. */
export function wingSvg(id) {
  if (id === 'none') return '';
  const W = (pts, c, o = {}) => felt(pts, c.base || c, { deep: c.deep || darker(c.base || c, 0.3), seed: 11, stitch: lighter(c.base || c, 0.7), gap: 11, len: 5, ...o });
  const feather = (c, dx = 0, dy = 0, s = 1) => W([[290, 250], [250, 150], [206, 70], [188, 96], [196, 150], [168, 140], [186, 196], [270, 268]].map(([x, y]) => [290 + (x - 290) * s + dx, 250 + (y - 250) * s + dy]), c);
  const quill = running('M284 244Q240 160 200 92M268 222Q214 190 178 150', THREAD, 2.4, [8, 6], 0.8);
  switch (id) {
    case 'butterfly': return W([[286, 248], [226, 130], [160, 90], [140, 150], [200, 210]], C.lilac) + W([[286, 252], [210, 250], [160, 290], [190, 330], [260, 290]], { base: '#F29BBE', deep: '#B04466' }) + button(210, 180, 9, C.marigold.base);
    case 'cloud': return W([[290, 250], [250, 160], [200, 140], [150, 150], [150, 200], [190, 200], [180, 236], [250, 270]], C.cream) + [[180, 130, 28], [230, 118, 24], [150, 180, 24]].map(([x, y, r], i) => felt(circlePts(x, y, r, r * 0.85, 8, i), '#FFFFFF', { deep: C.cream.deep, seed: 30 + i, stitch: null })).join('');
    case 'fairy': return W([[288, 248], [240, 120], [214, 36], [200, 70], [216, 150], [262, 250]], '#CFEFF5', { puff: false }) + running('M274 236Q246 140 214 52', THREAD, 2, [6, 6], 0.8);
    case 'heart': return W(heart(220, 150, 76), C.raspberry) + W(heart(262, 214, 44), { base: '#F29BBE', deep: '#B04466' });
    case 'star': return W(star(216, 140, 88), C.marigold) + W(star(262, 216, 46), C.raspberry);
    case 'rainbow': return [[C.raspberry, 1], [C.marigold, 0.82], [C.meadow, 0.64], [C.teal, 0.46], [C.lilac, 0.28]].map(([c, s], i) => feather(c, 0, 0, s)).join('') + quill;
    default: {
      // a fan of felt plumes with a stitched quill each, the long ones in the middle
      const plume = (deg, len, wd, c, seed) => {
        const a = (deg * Math.PI) / 180; const cx = 290 + Math.cos(a) * len * 0.5; const cy = 250 + Math.sin(a) * len * 0.5;
        const pts = [...Array(12)].map((_, k) => { const t = (k / 12) * Math.PI * 2; const ex = Math.cos(t) * len * 0.5; const ey = Math.sin(t) * wd * 0.5; return [cx + ex * Math.cos(a) - ey * Math.sin(a), cy + ex * Math.sin(a) + ey * Math.cos(a)]; });
        return felt(pts, c.base, { deep: c.deep, seed, stitch: lighter(c.base, 0.75), gap: 12, len: 5 }) + running(`M290 250L${(290 + Math.cos(a) * len * 0.9).toFixed(1)} ${(250 + Math.sin(a) * len * 0.9).toFixed(1)}`, THREAD, 2.2, [7, 5], 0.85);
      };
      const rows = [[-128, 130, 50, { base: '#9CC4E4', deep: '#5A86B0' }], [-112, 168, 56, { base: '#A9CEEA', deep: '#5A86B0' }], [-96, 188, 58, { base: '#B9D8F0', deep: '#6A9AC0' }], [-80, 184, 56, { base: '#C6E0F4', deep: '#6A9AC0' }], [-64, 160, 52, { base: '#D4E9F8', deep: '#7AA6C8' }], [-48, 126, 46, { base: '#E4F2FB', deep: '#8AB4D0' }]];
      return rows.map(([d, l, w, c], i) => plume(d, l, w, c, 11 + i)).join('');
    }
  }
}
/** Ornaments on the horn tip and different horn stripes. */
export function hornExtras(id, hx, tipX, tipY) {
  if (id === 'heart') return felt(heart(tipX, tipY - 8, 12), C.raspberry.base, { deep: C.raspberry.deep, seed: 4 });
  if (id === 'star') return felt(star(tipX, tipY - 6, 16), C.marigold.light, { deep: C.marigold.deep, seed: 5, sharp: true });
  if (id === 'moon') return felt([[tipX - 8, tipY - 18], [tipX + 10, tipY - 8], [tipX + 12, tipY + 10], [tipX - 2, tipY + 8], [tipX + 4, tipY - 4]], '#F6E3A6', { deep: C.marigold.deep, seed: 6 });
  if (id === 'rose') return felt(circlePts(tipX, tipY - 6, 12, 12, 8, 2), '#E8688F', { deep: '#8C1F4E', seed: 7, stitch: THREAD, gap: 7, len: 3 });
  return '';
}
export const hornStripe = (id) => ({ candy: '#D83C78', crystal: '#7FD3D8', rainbow: '#D83C78', heart: '#F06A9B', rose: '#F06A9B', star: '#F2B31F', moon: '#B79AE3', gold: '#B07C08' }[id] || '#F2B31F');

/** The mark on her flank. */
export function markArt(id, x, y) {
  switch (id) {
    case 'stars': return [[0, 0, 18], [34, -12, 11], [-28, 18, 10]].map(([dx, dy, r], i) => felt(star(x + dx, y + dy, r), i ? '#FFD966' : C.marigold.base, { deep: C.marigold.deep, seed: 20 + i, sharp: true, fuzz: 0.4 })).join('');
    case 'comet': return felt(circlePts(x + 14, y - 8, 16, 16, 9, 1), C.marigold.base, { deep: C.marigold.deep, seed: 21, stitch: THREAD, gap: 8, len: 3 }) + running(`M${x + 2} ${y} L${x - 44} ${y + 36}M${x + 6} ${y + 10} L${x - 34} ${y + 44}`, '#FFD966', 4, [9, 5]);
    case 'flower': return [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * 6.28; return felt(circlePts(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 12, 12, 7, i), '#F4A1C2', { deep: '#B04466', seed: 22 + i, puff: true, fuzz: 0.3 }); }).join('') + felt(circlePts(x, y, 11, 11, 7, 2), C.marigold.base, { deep: C.marigold.deep, seed: 28, stitch: null });
    case 'moon': return felt([[x - 6, y - 30], [x + 22, y - 14], [x + 24, y + 18], [x - 4, y + 32], [x + 8, y + 8], [x + 10, y - 14]], '#F6E3A6', { deep: C.marigold.deep, seed: 23, stitch: THREAD, gap: 9, len: 4 });
    case 'gem': return felt([[x, y - 28], [x + 24, y - 6], [x, y + 28], [x - 24, y - 6]], '#7FD3D8', { sharp: true, deep: C.teal.deep, seed: 24, stitch: THREAD, gap: 9, len: 4 }) + `<path d="M${x - 24} ${y - 6}H${x + 24}M${x - 8} ${y - 6}L${x} ${y - 28}L${x + 8} ${y - 6}L${x} ${y + 28}Z" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/>`;
    case 'rainbow': return [[C.raspberry, 30], [C.marigold, 22], [C.meadow, 14]].map(([c, r]) => `<path d="M${x - r} ${y + 16}A${r} ${r} 0 0 1 ${x + r} ${y + 16}" fill="none" stroke="${c.base}" stroke-width="8" stroke-linecap="round"/>`).join('');
    case 'cupcake': return felt([[x - 20, y], [x + 20, y], [x + 14, y + 26], [x - 14, y + 26]], '#F29BBE', { sharp: true, deep: '#B04466', seed: 25, stitch: THREAD, gap: 8, len: 3 }) + felt([[x - 22, y], [x - 12, y - 16], [x, y - 24], [x + 12, y - 16], [x + 22, y]], '#FFF1DA', { deep: C.cream.deep, seed: 26 }) + knot(x, y - 28, 5, C.raspberry.base);
    default: return felt(heart(x - 4, y, 26), C.raspberry.base, { deep: C.raspberry.deep, stitch: THREAD, gap: 9, len: 5, seed: 12 }) + button(x - 4, y - 6, 8, C.marigold.base);
  }
}
/** Extras: { head, neck, tail, body, cape } strings in unicorn box coordinates. */
export function extrasArt(list, ctx) {
  const o = { head: '', neck: '', tail: '', body: '', cape: '' }; const has = (k) => list.includes(k);
  const { hx, hy, eyeX, eyeY, tx, ty, coat } = ctx;
  if (has('crown')) o.head += felt([[hx - 30, hy + 14], [hx - 26, hy - 14], [hx - 12, hy + 2], [hx, hy - 20], [hx + 12, hy + 2], [hx + 26, hy - 14], [hx + 30, hy + 14]], C.marigold.base, { sharp: true, deep: C.marigold.deep, seed: 30, stitch: THREAD, gap: 9, len: 4 }) + [[-26, -14], [0, -20], [26, -14]].map(([dx, dy], i) => sequin(hx + dx, hy + dy, 5, ['#F06A9B', '#7FD3D8', '#F06A9B'][i])).join('');
  if (has('bow')) { const bow = (x, y, c) => felt([[x, y], [x - 28, y - 16], [x - 28, y + 16]], c, { sharp: true, deep: darker(c, 0.3), seed: 31 }) + felt([[x, y], [x + 28, y - 16], [x + 28, y + 16]], c, { sharp: true, deep: darker(c, 0.3), seed: 32 }) + knot(x, y, 7, C.marigold.base); o.head += bow(hx - 62, hy + 30, C.raspberry.base); o.tail += bow(tx - 6, ty + 66, C.raspberry.base); }
  if (has('garland')) o.neck += [0, 1, 2, 3, 4, 5].map((i) => { const x = 330 + i * 26; const y = 254 - Math.sin(i / 5 * 3.14) * -26 - 22 + i * -6; return felt(circlePts(x, y, 13, 12, 7, i), ['#F4A1C2', '#FFF1DA', '#FFD966'][i % 3], { deep: '#8C1F4E', seed: 40 + i, stitch: null, fuzz: 0.3 }) + knot(x, y, 4, C.marigold.base); }).join('');
  if (has('necklace')) o.neck += [0, 1, 2, 3, 4, 5, 6].map((i) => sequin(344 + i * 22, 286 - Math.sin((i / 6) * 3.14) * -14 + i * -6, 6.4, ['#FFD966', '#F06A9B', '#7FD3D8'][i % 3])).join('') + '';
  if (has('glasses')) o.head += `<g>${felt(heart(eyeX - 14, eyeY + 4, 15), 'rgba(255,255,255,.15)', { deep: C.raspberry.base, seed: 50, puff: false, stitch: null, fuzz: 0 })}${felt(heart(eyeX + 30, eyeY + 10, 15), 'rgba(255,255,255,.15)', { deep: C.raspberry.base, seed: 51, puff: false, stitch: null, fuzz: 0 })}<path d="M${eyeX + 2} ${eyeY + 2}Q${eyeX + 8} ${eyeY - 2} ${eyeX + 16} ${eyeY + 4}" stroke="${C.raspberry.base}" stroke-width="4" fill="none"/></g>`;
  if (has('dapples')) o.body += [[190, 250], [250, 232], [310, 258], [222, 292], [290, 300], [350, 240], [160, 284]].map(([x, y], i) => felt(star(x, y, 9 + (i % 3) * 2), '#FFF1DA', { sharp: true, deep: coat, seed: 60 + i, fuzz: 0.2, puff: false })).join('');
  if (has('cape')) o.cape = felt([[130, 214], [300, 196], [396, 250], [352, 330], [300, 372], [250, 336], [200, 376], [150, 338], [112, 300]], C.raspberry.base, { deep: C.raspberry.deep, seed: 70, stitch: THREAD, gap: 12, len: 6 }) + button(330, 232, 10, C.marigold.base) + running('M170 250Q240 270 320 244', THREAD, 2.4, [7, 6], 0.8);
  return o;
}
void CHEEK; void INK;
