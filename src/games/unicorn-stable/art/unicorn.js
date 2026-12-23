// The felt unicorns, as separate parts so a rig can pose them (DESIGN.md 6.5). SVG strings only.
// One body generator, four unicorns: Thimble the foal, Clover, Biscuit, Maple, and Plum the felt doll.
import { blanket, button, circlePts, felt, knot, running, sample, satin, sequin, smooth } from './felt.js';
import { C, CHEEK, INK, PLUM, THREAD, darker, lighter } from './palette.js';
import { extrasArt, hornExtras, hornStripe, maneArt, markArt, wingSvg } from './wardrobe-art.js';

export const BOX = { w: 640, h: 600 };
const DY = 56;
const T = (pts, dx = 0, dy = 0, sx = 1, sy = 1, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + (x - ox) * sx + dx, oy + (y - oy) * sy + dy]);

export const UNICORNS = {
  thimble: { id: 'thimble', coat: C.lilac.base, belly: C.lilac.light, deep: C.lilac.deep, foal: true, lift: 34, barrel: [0.94, 0.9], horn: { h: 84, w: 44, color: '#FFF1DA' }, mane: ['M', 'R'], tail: ['R', 'M'], eyeR: 13, ears: 1, marks: ['tag'], ribbon: null, grey: false },
  clover: { id: 'clover', coat: C.raspberry.light, belly: '#FFC4D9', deep: C.raspberry.deep, lift: 10, barrel: [1.04, 1.0], horn: { h: 108, w: 44, color: '#FFF1DA' }, mane: ['T', 'L'], tail: ['T', 'L'], eyeR: 11, ears: 1, marks: ['freckles', 'socks'], ribbon: C.lilac.base, grey: false },
  biscuit: { id: 'biscuit', coat: '#F6D98A', belly: '#FFF0C2', deep: C.marigold.deep, lift: 0, barrel: [1.16, 1.18], horn: { h: 96, w: 44, color: '#FFF1DA' }, mane: ['R', 'R'], tail: ['R', 'R'], eyeR: 12, ears: 1, marks: ['heart', 'bib'], ribbon: null, grey: false },
  maple: { id: 'maple', coat: C.teal.base, belly: '#6CC3C9', deep: C.teal.deep, lift: 6, barrel: [1.08, 1.0], horn: { h: 104, w: 44, color: '#EFE0C4', worn: true }, mane: ['L', 'C'], tail: ['L', 'C'], eyeR: 11, ears: 1, marks: ['bandage', 'whiskers', 'muzzle'], ribbon: null, grey: true },
};

/** Plum, the felt toy: a spec from a wardrobe look (see wardrobe-data.js). */
export function plumSpec(look = {}) { return { id: 'plum', doll: true, coat: look.coatBase || C.cream.base, belly: lighter(look.coatBase || C.cream.base, 0.5), deep: darker(look.coatBase || C.cream.base, 0.3), lift: 8, barrel: [1.1, 1.06], horn: { h: 100, w: 44, color: look.hornColor || C.marigold.base }, mane: look.mane || ['R', 'M'], tail: look.mane || ['R', 'M'], eyeR: 10, ears: 1, marks: (look.extras || []).includes('socks') ? ['socks'] : [], extras: look.extras || [], look }; }


const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const wrap = (inner, up = 0) => `<g transform="translate(0 ${DY - up})">${inner}</g>`;
const SEAM = (poly, color = THREAD, o = {}) => blanket(poly, color, { gap: 12, len: 5, width: 2, inward: false, closed: false, ...o });

/** A satin-stitched lock: a teardrop from (x, y) toward angle (degrees from straight down), length, thickness. */
function lock(x, y, ang, len, w, thread, curve = 0) {
  const a = (ang * Math.PI) / 180; const dx = Math.sin(a); const dy = Math.cos(a); const nx = dy; const ny = -dx;
  const mid = [x + dx * len * 0.5 + nx * curve, y + dy * len * 0.5 + ny * curve]; const end = [x + dx * len + nx * curve * 1.6, y + dy * len + ny * curve * 1.6];
  const p = (px, py) => `${px.toFixed(1)} ${py.toFixed(1)}`;
  const d = `M${p(x - nx * w * 0.5, y - ny * w * 0.5)}C${p(mid[0] - nx * w * 0.9, mid[1] - ny * w * 0.9)} ${p(end[0] - nx * w * 0.5, end[1] - ny * w * 0.5)} ${p(end[0], end[1])}C${p(end[0] + nx * w * 0.4, end[1] + ny * w * 0.4)} ${p(mid[0] + nx * w * 0.9, mid[1] + ny * w * 0.9)} ${p(x + nx * w * 0.5, y + ny * w * 0.5)}Z`;
  return satin(d, thread);
}

/** A flowing mane sheet: a ribbon along the crest whose lower edge waves. */
function sheet(crest, fall, wave, thread, phase = 0) {
  const n = crest.length;
  const bot = crest.map(([x, y], i) => { const k = 0.7 + 0.3 * Math.sin(i * 1.4 + phase); return [x - fall[0] * k, y + fall[1] * k + Math.sin(i * 2.1 + phase) * wave]; }).reverse();
  const mid = bot.flatMap((p, i) => { const q = bot[i + 1]; return q ? [p, [(p[0] + q[0]) / 2 - 3, (p[1] + q[1]) / 2 + wave * 0.9]] : [p]; });
  void n;
  return satin(smooth([...crest, ...mid], true), thread);
}
const eyeSvg = (x, y, r, s) => {
  const white = `<g class="e-white"><ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * 1.4}" fill="#FFF8EA"/></g>`;
  const open = `<g class="e-open"><circle cx="${x}" cy="${y}" r="${r}" fill="#241028"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.32}" r="${r * 0.36}" fill="#fff"/><circle cx="${x - r * 0.38}" cy="${y + r * 0.38}" r="${r * 0.18}" fill="#fff" opacity=".7"/></g>`;
  const doll = `<g class="e-open">${button(x, y, r * 1.25, '#2A1330', { holes: 4, thread: '#FFF1DA' })}</g>`;
  const shut = `<g class="e-shut"><path d="M${x - r * 1.1} ${y} Q${x} ${y + r * 1.1} ${x + r * 1.1} ${y}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/></g>`;
  return white + (s.doll ? doll : open) + shut;
};

/**
 * Returns the parts: { name: { svg, pivot: [x, y] } } in box coordinates (the vertical offset is included),
 * back to front in PART_ORDER.
 */
export function unicornParts(s) {
  const [bx, by] = s.barrel; const lift = s.lift || 0;
  const ox = 240; const oy = 270;
  const B = (pts) => T(pts, 0, 0, bx, by, ox, oy);
  const barrel = B([[96, 262], [112, 222], [170, 196], [250, 190], [330, 200], [382, 226], [396, 272], [372, 322], [300, 346], [216, 352], [142, 342], [104, 308]]);
  const base = oy + 82 * by - lift; const feet = 500; const top = base - 64 * by; const legH = feet - top;
  const hindX = 160 - (bx - 1) * 50; const foreX = 344 + (bx - 1) * 50;
  const coat = s.coat; const farCoat = darker(coat, 0.24); const stitchC = s.doll ? THREAD : lighter(coat, 0.55);
  const hoofC = s.doll ? C.wine.base : C.raspberry.deep;
  const W = s.foal ? 44 : 52 + (by - 1) * 20;
  const legPts = (cx, w, bend, lean) => [[cx - w * 0.64, top], [cx + w * 0.64, top - 4], [cx + w * 0.54 + lean * 0.4, top + legH * 0.36], [cx + w * 0.34 + bend, top + legH * 0.7], [cx + w * 0.3 + lean, feet - 18], [cx - w * 0.3 + lean, feet - 18], [cx - w * 0.34 + bend * 0.5, top + legH * 0.7], [cx - w * 0.52 + lean * 0.4, top + legH * 0.36]];
  const legShape = (cx, w, fill, o = {}) => {
    const lean = o.lean || 0; let out = felt(legPts(cx, w, o.bend || 0, lean), fill, { deep: darker(fill, 0.3), seed: o.seed || 2, fuzz: 0.5 });
    if (s.marks.includes('socks') && !o.noSock) out += felt([[cx - w * 0.36 + lean, feet - 70], [cx + w * 0.36 + lean, feet - 70], [cx + w * 0.38 + lean, feet - 18], [cx - w * 0.38 + lean, feet - 18]], C.cream.base, { deep: C.cream.deep, seed: 50, puff: false, fuzz: 0.3, sharp: true, stitch: C.raspberry.base, gap: 9, len: 4 });
    if (o.band) out += felt(T([[cx - w * 0.5, feet - 138], [cx + w * 0.5, feet - 138], [cx + w * 0.5, feet - 92], [cx - w * 0.5, feet - 92]]), C.cream.base, { deep: C.cream.deep, stitch: C.raspberry.base, gap: 9, len: 4, seed: 33, fuzz: 0.4, sharp: true });
    out += felt([[cx - w * 0.4 + lean, feet - 22], [cx + w * 0.4 + lean, feet - 22], [cx + w * 0.5 + lean, feet - 2], [cx - w * 0.54 + lean, feet - 1]], hoofC, { deep: PLUM, seed: 4, puff: false, fuzz: 0.3, sharp: true });
    out += `<path d="M${cx - w * 0.22 + lean} ${feet - 11}q${w * 0.22} 6 ${w * 0.44} 0" fill="none" stroke="${C.cream.base}" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3" opacity=".85"/>`;
    return out;
  };
  const parts = {};
  const PL = s.doll && s.look && s.look.look ? s.look.look : null;
  const EX = PL ? extrasArt(s.extras || [], { hx: 500, hy: 44, eyeX: 506, eyeY: 112, tx: 108, ty: 232 + (by - 1) * -46 - lift * 0.9, coat }) : null;
  parts.legFar = { svg: wrap(legShape(hindX + 42, W, farCoat, { bend: -3, seed: 8, noSock: false }) + legShape(foreX - 44, W, farCoat, { bend: 3, seed: 9 })), pivot: [320, 360] };
  // tail
  const tx = 108; const ty = 232 + (by - 1) * -46 - lift * 0.9;
  const tl = s.foal ? 0.9 : 1.1;
  const tailLocks = [[-30, 118, 28, -6, 0], [-14, 168, 32, 8, 1], [2, 190, 30, -8, 0], [18, 150, 26, 8, 1]].map(([ang, len, w, c, k]) => lock(tx - 6 + k * 5, ty + k * 8, ang, len * tl, w, s.tail[k], c)).join('');
  parts.tail = { svg: wrap(tailLocks + (s.ribbon ? `<g>${felt([[tx - 16, ty + 62], [tx + 4, ty + 56], [tx + 24, ty + 72], [tx + 8, ty + 90], [tx - 22, ty + 88]], s.ribbon, { deep: darker(s.ribbon, 0.3), seed: 60, stitch: THREAD, gap: 8, len: 4 })}${knot(tx - 6, ty + 74, 6, C.marigold.base)}</g>` : '') + sequin(tx - 22, ty + 108, 5, '#FFE08A') + (EX ? EX.tail : ''), lift), pivot: [tx + 12, ty + 14 + DY - lift] };
  // body with near hind leg
  let body = legShape(hindX, W + 6, coat, { bend: -4, seed: 5 });
  body += felt(barrel, coat, { deep: darker(coat, 0.3), seed: 1, fuzz: 0.5 });
  const belly = B([[128, 320], [200, 340], [300, 336], [372, 300], [354, 328], [300, 350], [216, 354], [144, 344]]);
  body += felt(belly, s.belly, { puff: false, fuzz: 0, seed: 6 });
  body += SEAM(sample(B([[150, 308], [220, 334], [300, 330], [360, 298]]), false, 6), s.doll ? C.raspberry.base : stitchC);
  const hx0 = 240 + (180 - 240) * bx; const hy0 = 270 + (250 - 270) * by;
  if (s.doll) body += SEAM(sample([[hx0 + 14, hy0 - 24], [hx0 + 24, hy0 + 20], [hx0 + 28, hy0 + 66]], false, 6), C.raspberry.base, { gap: 10, inward: true });
  if (PL) body += markArt(PL.cutie, 232, 262 * by + 8);
  if (PL) body += EX.body;
  if (s.marks.includes('heart')) { const mx = 232; const my = 262 * by + 8; body += felt([[mx, my + 44], [mx - 38, my + 6], [mx - 26, my - 24], [mx, my - 8], [mx + 26, my - 24], [mx + 38, my + 6]], C.raspberry.base, { deep: C.raspberry.deep, stitch: THREAD, gap: 9, len: 5, seed: 12 }) + button(mx, my - 2, 8, C.marigold.base); }
  parts.body = { svg: wrap(body, lift), pivot: [240, 300 + DY - lift] };
  // near foreleg, from a rounded shoulder
    parts.legNear = { svg: wrap(legShape(foreX + 4, W + 4, coat, { bend: 3, seed: 7, band: s.marks.includes('bandage') }) + SEAM(sample(B([[300, 262], [338, 244], [376, 262]]), false, 6), stitchC, { gap: 10 }), lift), pivot: [foreX + 6, top + DY - lift + 24] };
  // neck and head
  const sw = (bx - 1) * 36;
  const neck = [[298 + sw, 236], [330 + sw, 200], [376 + sw, 168], [424, 142], [466, 120], [506, 168], [490, 214], [454, 250], [424, 284], [398 + sw, 314], [348 + sw, 320], [302 + sw, 294]];
  const head = [[438, 96], [456, 56], [500, 40], [548, 58], [576, 98], [596, 128], [598, 162], [574, 186], [530, 192], [488, 182], [454, 154], [438, 124]];
  let nh = '';
  const crest = [[452, 120], [426, 136], [398, 154], [368, 178], [342, 206], [318, 236]];
  const mane = s.doll && s.look && s.look.look ? maneArt(s.look.look.maneStyle, crest, s.mane, sheet) : null;
  nh += mane ? mane[0] : sheet(crest, [20, -24], 5, s.mane[1], 0.5);
  nh += felt(neck, coat, { seed: 21, fuzz: 0.5, puff: false, rim: false });
  if (EX) nh += EX.neck;
  nh += mane ? mane[1] : sheet(crest.map(([x, y]) => [x + 2, y + 2]), [-40, 46], 9, s.mane[0], 0) + sheet(crest.slice(0, 5).map(([x, y]) => [x + 10, y + 12]), [-26, 30], 6, s.mane[1], 2.2);
  nh += '<g transform="translate(0 26)">' + felt(head, coat, { deep: darker(coat, 0.3), seed: 22, fuzz: 0.5 });
  const muzzle = [[548, 140], [578, 128], [602, 152], [594, 184], [560, 192], [540, 168]];
  nh += felt(muzzle, s.marks.includes('muzzle') ? C.cream.base : lighter(coat, s.doll ? 0.5 : 0.6), { puff: false, seed: 23, fuzz: 0.3 });
  nh += `<ellipse cx="492" cy="158" rx="21" ry="15" fill="${CHEEK}" opacity=".85"/>`;
  nh += `<ellipse cx="590" cy="150" rx="5.5" ry="3.4" fill="none" stroke="${INK}" stroke-width="2.2" class="nostril" transform="rotate(30 590 150)"/>`;
  nh += running('M566 182q14 6 30 -4', INK, 2.4, [4, 3]);
  nh += eyeSvg(506, 112, s.eyeR, s);
  nh += running(`M${506 - s.eyeR * 1.3} ${112 - s.eyeR * 1.3}q${s.eyeR * 1.3} -${s.eyeR} ${s.eyeR * 2.6} 0`, INK, 2.2, [3, 2], 0.85);
  if (s.marks.includes('freckles')) for (const [x, y] of [[556, 150], [566, 160], [548, 160], [568, 146], [556, 172], [542, 150]]) nh += knot(x, y, 2.6, C.cream.base);
  if (s.marks.includes('whiskers')) nh += `<path d="M570 176l22 8M568 182l16 14M562 186l8 16" stroke="${C.cream.base}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  if (s.marks.includes('tag')) nh += `<g><path d="M458 112q-2 44 40 72" fill="none" stroke="${C.teal.base}" stroke-width="8" stroke-linecap="round"/>${running('M460 114q-2 42 36 68', C.cream.base, 1.6, [4, 3])}<path d="M546 128q14 26 8 62" fill="none" stroke="${C.teal.base}" stroke-width="8" stroke-linecap="round"/>${felt([[484, 184], [506, 180], [512, 212], [488, 216]], C.teal.base, { deep: C.teal.deep, stitch: C.cream.base, gap: 7, len: 3.5, seed: 40, fuzz: 0.2 })}<text x="498" y="207" text-anchor="middle" font-family="Sniglet,sans-serif" font-weight="800" font-size="19" fill="${C.cream.base}">T</text></g>`;
  if (s.marks.includes('bib')) nh += felt([[348, 218], [468, 200], [500, 238], [472, 270], [354, 262]], C.teal.base, { deep: C.teal.deep, stitch: THREAD, gap: 9, len: 5, seed: 41 }) + knot(440, 236, 5, C.marigold.base);
  nh += lock(476, 52, -26, 44, 24, s.mane[0], 6);
  // the horn rides inside the head too, on top of the ears: a straight cone with slanting stitches
  const hn = s.horn; const hx = 524; const hy = 88; const tipX = hx + 26; const tipY = hy - hn.h;
  const L = [hx - hn.w / 2, hy + 8]; const R = [hx + hn.w / 2, hy + 4]; const tip = [tipX, tipY];
  let hornSvg = felt([L, R, tip], hn.color, { deep: C.cream.deep, seed: 24, fuzz: 0.4, sharp: true });
  for (let i = 1; i <= 5; i++) { const t = i / 6.2; const a = lerp(L, tip, t); const b = lerp(R, tip, t + 0.1); hornSvg += running(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`, hn.worn && i === 3 ? C.cream.deep : PL ? (PL.horn === 'rainbow' ? [C.raspberry.base, C.marigold.base, C.meadow.base, C.teal.base, C.lilac.base][i - 1] : hornStripe(PL.horn)) : C.marigold.base, 3.6, [14, 0.1], 1); }
  if (PL) hornSvg += hornExtras(PL.horn, hx, tipX, tipY);
  parts.horn = { svg: wrap(hornSvg, lift), pivot: [372 + sw, 290 + DY - lift] };
  parts.neckHead = { svg: wrap(nh, lift), pivot: [372 + sw, 290 + DY - lift] };
  const ear = (dx, fill, id, inner) => '<g transform="translate(0 26)">' +  felt([[462 + dx, 84], [462 + dx, 46], [480 + dx, 12], [502 + dx, 30], [504 + dx, 76], [492 + dx, 92]], fill, { deep: darker(fill, 0.3), seed: id, fuzz: 0.4 }) + (inner ? felt([[472 + dx, 74], [472 + dx, 50], [482 + dx, 30], [492 + dx, 40], [492 + dx, 68]], CHEEK, { puff: false, seed: id + 1, fuzz: 0 }) : '') + '</g>';
  parts.earFar = { svg: wrap(ear(-20, farCoat, 31, false), lift), pivot: [460, 110 + DY - lift] };
  parts.earNear = { svg: wrap(ear(-8, coat, 30, true), lift), pivot: [478, 112 + DY - lift] };
  if (PL && PL.wings !== 'none') parts.wings = { svg: wrap(wingSvg(PL.wings), lift), pivot: [290, 250 + DY - lift] };
  if (EX && EX.cape) parts.cape = { svg: wrap(EX.cape, lift), pivot: [240, 300 + DY - lift] };
  parts.wet = { svg: wrap(felt(barrel, PLUM, { puff: false, rim: false, fuzz: 0.3, seed: 85 }).replace('<g>', '<g opacity=".3">') + `<g opacity=".2" fill="${PLUM}"><path d="${smooth(legPts(hindX, W + 6, -4, 0), true)}"/><path d="${smooth(legPts(foreX + 4, W + 4, 3, 0), true)}"/></g>`, lift), pivot: [240, 300 + DY - lift] };
  // overlays that facts switch on: a quilted blanket, mud, wet drops, a rumbling tummy, sleepy z's
  const bl = B([[120, 236], [190, 206], [300, 208], [372, 238], [366, 318], [300, 330], [190, 330], [124, 316]]);
  parts.blanket = { svg: wrap(felt(bl, C.marigold.base, { deep: C.marigold.deep, stitch: THREAD, gap: 12, len: 6, seed: 81, fuzz: 0.5 }) + [0, 1, 2].map((i) => `<path d="M${150 + i * 66} 222L${150 + i * 66 - 26} 322" stroke="${C.marigold.deep}" stroke-opacity=".55" stroke-width="2.4" stroke-dasharray="7 6" fill="none" stroke-linecap="round"/>`).join('') + button(246, 246, 11, C.raspberry.base) + button(176, 292, 8, C.teal.base) + button(322, 290, 8, C.lilac.base), lift), pivot: [240, 300 + DY - lift] };
  const mudAt = [[hindX - 6, feet - 120], [hindX + 12, feet - 70], [foreX + 2, feet - 100], [foreX - 14, feet - 50], [250, base - 10], [300, base - 22]];
  parts.mud = { svg: wrap(mudAt.map(([x, y], i) => felt(circlePts(x, y, 14 + (i % 3) * 5, 10 + (i % 2) * 5, 7, i), '#7A5236', { deep: '#4A3020', seed: 90 + i, fuzz: 0.5 })).join('')), pivot: [240, 300 + DY] };
  parts.drops = { svg: wrap([0, 1, 2, 3].map((i) => `<path d="M${170 + i * 46} ${base + 12}v${14 + (i % 2) * 8}" stroke="${C.teal.light}" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 7" class="drip d${i}"/>`).join(''), lift), pivot: [240, 300 + DY] };
  parts.rumble = { svg: wrap(`<path d="M${200} ${base - 36}l12 -10l12 10l12 -10l12 10M${240} ${base - 14}l12 -10l12 10l12 -10" stroke="${C.raspberry.deep}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, lift), pivot: [240, 300 + DY] };
  parts.zzz = { svg: wrap(`<g font-family="Sniglet,sans-serif" font-weight="800" fill="${C.cream.base}" stroke="${C.lilac.deep}" stroke-width="3" paint-order="stroke"><text x="540" y="40" font-size="46" class="z z1">z</text><text x="568" y="-6" font-size="36" class="z z2">z</text><text x="590" y="-40" font-size="28" class="z z3">z</text></g>`, lift), pivot: [540, 40 + DY] };
  parts.tongue = { svg: wrap(`<path d="M566 186q-4 22 8 22q12 0 6 -22z" fill="#F08AA6" stroke="#B04466" stroke-width="2"/>`, lift - 0).replace('translate(0 ', 'translate(0 '), pivot: [572, 190 + DY] };
  return parts;
}

export const PART_ORDER = ['legFar', 'wings', 'tail', 'body', 'cape', 'wet', 'blanket', 'mud', 'drops', 'rumble', 'legNear', 'neckHead', 'tongue', 'earFar', 'earNear', 'horn', 'zzz'];
