// The places of the story, each drawn once in two orientations from functions (DESIGN.md 6.7).
// A view is { far, mid, near, fore }: four SVG inner strings sharing one viewBox (1600x1200 or 1200x1600).
import { SKY } from './palette.js';
import { C, PLUM, THREAD, darker, lighter, mix } from './palette.js';
import { band, daisy, disc, felt, glow, grad, knot, pine, planks, plaque, quiltFill, radial, running, sequin, shingles, tufts, uid, circlePts, blanket, sample, smooth, rng } from './scenery.js';

export const size = (landscape) => (landscape ? { W: 1600, H: 1200 } : { W: 1200, H: 1600 });
const f = (v) => Math.round(v * 10) / 10;
const lite = (inner) => `<g filter="url(#felt-lite)">${inner}</g>`;
const sky = (day, W, H, to = 0.72) => { const id = uid('sky'); const s = SKY[day].stops; return `<defs>${grad(id, [[0, s[0]], [0.55, s[1]], [to, s[2]], [1, s[2]]])}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`; };
const cloudStrip = (x, y, w, h, color, o = 0.9, seed = 1) => { const r = rng(seed); const pts = []; const k = Math.max(4, Math.round(w / 90)); for (let i = 0; i <= k; i++) pts.push([x + (i / k) * w, y - h * 0.5 - (i % 2 ? h * 0.5 : 0) - r() * 10]); for (let i = k; i >= 0; i--) pts.push([x + (i / k) * w, y + h * 0.5 + r() * 8]); return `<g opacity="${o}">${felt(pts, color, { seed, fuzz: 0.3 })}</g>`; };
const star = (x, y, r, c = '#FFF1B8') => `<path d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z" fill="${c}"/>`;

// ---------------------------------------------------------------- DAY 1: dusk and rain
function barnExterior(o) {
  const { W, H, land } = o; const bw = land ? 0.7 * W : 0.96 * W; const bx = (W - bw) / 2; const wallTop = land ? 0.42 * H : 0.43 * H; const ground = 0.8 * H; const apex = land ? 0.15 * H : 0.2 * H; const cx = W / 2;
  const dw = land ? 0.27 * W : 0.34 * W; const dTop = 0.52 * H;
  const wallCols = ['#8A2B55', '#7A2250', '#93305C', '#7A2250'];
  const roofPts = [[bx - 44, wallTop + 10], [cx, apex], [bx + bw + 44, wallTop + 10], [bx + bw + 44, wallTop + 40], [bx - 44, wallTop + 40]];
  // the open arched door with warm light inside
  const dl = cx - dw / 2; const dr = cx + dw / 2; const arch = `M${f(dl)} ${f(ground)}V${f(dTop + dw / 2)}A${f(dw / 2)} ${f(dw / 2)} 0 0 1 ${f(dr)} ${f(dTop + dw / 2)}V${f(ground)}Z`;
  const lid = uid('light'); const cid = uid('clip');
  let door = `<defs>${grad(lid, [[0, '#FFD38A'], [0.45, '#F2A25A'], [1, '#8A3A4A']])}<clipPath id="${cid}"><path d="${arch}"/></clipPath></defs><path d="${arch}" fill="url(#${lid})"/>`;
  door += `<g clip-path="url(#${cid})">`;
  door += `<rect x="${f(dl)}" y="${f(ground - 40)}" width="${f(dw)}" height="60" fill="#E8C873"/>${tufts(dl, ground - 10, dw, 36, '#B8923F', { h: 18, seed: 3 })}`;
  door += felt([[dl + dw * 0.08, ground - 40], [dl + dw * 0.4, ground - 40], [dl + dw * 0.4, ground - 150], [dl + dw * 0.08, ground - 150]], '#D8B25A', { sharp: true, deep: '#8A6420', seed: 5, stitch: '#FFE9A8', gap: 12, len: 5 });
  door += `<rect x="${f(dl + dw * 0.58)}" y="${f(dTop + dw * 0.5)}" width="${f(dw * 0.04)}" height="${f(ground - dTop - dw * 0.5)}" fill="#6A2A38" opacity=".7"/><rect x="${f(dl + dw * 0.58)}" y="${f(dTop + dw * 0.52)}" width="${f(dw * 0.4)}" height="${f(dw * 0.05)}" fill="#6A2A38" opacity=".7"/>`;
  door += disc(dl + dw * 0.78, ground - 40, dw * 0.1, C.teal.base, { stitch: THREAD, ry: dw * 0.12, seed: 4 });
  door += glow(cx, ground - dw * 0.4, dw * 0.9, '#FFD38A', 0.55) + `</g>`;
  // door frame in cream felt and the two door leaves swung open
  const frame = `<path d="${arch}" fill="none" stroke="${C.cream.base}" stroke-width="16" stroke-linejoin="round"/>` + running(arch, '#F2B31F', 3, [10, 8], 0.9);
  const leaf = (x0, dir) => felt([[x0, ground], [x0 + dir * dw * 0.34, ground - 24], [x0 + dir * dw * 0.34, dTop + dw * 0.36], [x0, dTop + dw * 0.5]], '#2B8A95', { sharp: true, deep: C.teal.deep, seed: 9, stitch: THREAD, gap: 14, len: 6 }) + `<path d="M${x0 + dir * dw * 0.05} ${dTop + dw * 0.6}L${x0 + dir * dw * 0.3} ${ground - 60}M${x0 + dir * dw * 0.3} ${dTop + dw * 0.48}L${x0 + dir * dw * 0.05} ${ground - 40}" stroke="#7FD3D8" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>`;
  const wall = `<rect x="${f(bx)}" y="${f(wallTop)}" width="${f(bw)}" height="${f(ground - wallTop)}" fill="#7A2250"/>` + planks(bx, wallTop, bw, ground - wallTop, wallCols, { seed: 6 }) + `<path d="M${f(bx)} ${f(wallTop)}L${f(cx)} ${f(apex + 36)}L${f(bx + bw)} ${f(wallTop)}Z" fill="#7A2250"/>`;
  const gable = `<defs><clipPath id="${cid}g"><path d="M${f(bx)} ${f(wallTop + 12)}L${f(cx)} ${f(apex + 40)}L${f(bx + bw)} ${f(wallTop + 12)}Z"/></clipPath></defs><g clip-path="url(#${cid}g)">${planks(bx, apex, bw, wallTop - apex + 12, wallCols, { seed: 7 })}</g>`;
  // round gable window with a glow
  const wy = apex + (wallTop - apex) * 0.62; const wr = land ? 46 : 52;
  const win = glow(cx, wy, wr * 3, '#FFD38A', 0.4) + disc(cx, wy, wr + 10, C.cream.base, { seed: 3 }) + `<circle cx="${cx}" cy="${f(wy)}" r="${wr}" fill="#FFC76B"/><circle cx="${cx}" cy="${f(wy)}" r="${wr}" fill="url(#puff)"/><path d="M${cx - wr} ${f(wy)}H${cx + wr}M${cx} ${f(wy - wr)}V${f(wy + wr)}" stroke="${C.cream.base}" stroke-width="7"/>`;
  const roof = felt(roofPts, '#4E1F4F', { deep: '#2A0F2E', seed: 8, fuzz: 0.6, puff: true }) + `<defs><clipPath id="${cid}r"><path d="${smooth(roofPts, false).replace(/C.*/, '')}"/></clipPath></defs>`;
  const roofShingles = `<defs><clipPath id="${cid}rr"><polygon points="${roofPts.map((p) => p.join(',')).join(' ')}"/></clipPath></defs><g clip-path="url(#${cid}rr)">${shingles(bx - 60, apex, bw + 120, wallTop + 40 - apex, ['#5A2656', '#4E1F4F', '#6A2E62', '#4A1C4A'], { seed: 2, r0: land ? 38 : 40 })}</g>`;
  const trim = `<path d="M${f(bx - 44)} ${f(wallTop + 20)}L${f(cx)} ${f(apex - 4)}L${f(bx + bw + 44)} ${f(wallTop + 20)}" fill="none" stroke="${C.cream.base}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` + running(`M${f(bx - 44)} ${f(wallTop + 20)}L${f(cx)} ${f(apex - 4)}L${f(bx + bw + 44)} ${f(wallTop + 20)}`, C.raspberry.base, 3, [11, 8]);
  // lantern on a bracket to the right of the door
  const lx = dr + (land ? 90 : 70); const ly = dTop + 30;
  const lantern = `<path d="M${f(lx - 60)} ${f(ly - 60)}H${f(lx)}V${f(ly - 20)}" fill="none" stroke="#3A1E3C" stroke-width="8" stroke-linecap="round"/>` + glow(lx, ly + 20, 220, '#FFD38A', 0.7) + `<path d="M${lx} ${ly - 20}V${ly - 4}" stroke="#3A1E3C" stroke-width="4"/>${felt([[lx - 22, ly], [lx + 22, ly], [lx + 24, ly + 70], [lx - 24, ly + 70]], '#FFE4A0', { sharp: true, deep: C.marigold.deep, seed: 11, stitch: null })}<ellipse cx="${lx}" cy="${f(ly + 36)}" rx="10" ry="18" fill="#FFF8E0"/><rect x="${lx - 30}" y="${ly - 8}" width="60" height="12" rx="5" fill="#5A2F3C"/><rect x="${lx - 28}" y="${ly + 66}" width="56" height="12" rx="5" fill="#5A2F3C"/>`;
  return { wall: lite(wall + gable), roof: lite(roof) + roofShingles + trim, door: lite(door) + `<g filter="url(#felt-lite)">${frame}${leaf(dl - 4, -1)}${leaf(dr + 4, 1)}</g>`, win, lantern, geo: { cx, dl, dr, dTop, ground, dw, lx, ly, bx, bw, wallTop, apex } };
}

const TONES = {
  1: { sky: SKY[1].stops, stars: true, clouds: ['#4B3068', '#5C3A7C', '#7A4A86'], hill1: '#4A2B5E', hill2: '#5C3470', pine: '#2E1A48', ground: '#2F5E6A', seam: '#7FD3D8', glow: 0.7, win: 0.4, puddles: true, tuft: '#E8C873' },
  2: { sky: ['#C9B5E8', '#F4D3E0', '#FFE9C9'], clouds: ['#E8CFE8', '#F6DCE0', '#FFE6D0'], hill1: '#A58AD0', hill2: '#7FB7B7', pine: '#7A6AA8', ground: '#6FB3A4', seam: '#D9F2E6', glow: 0.35, win: 0.25, tuft: '#F6E3A6' },
  3: { sky: ['#8FD6E6', '#C8EBE0', '#FFF1C2'], clouds: ['#FFFFFF', '#F4FBF6', '#E8F6EE'], hill1: '#7CC8A8', hill2: '#5FB08F', pine: '#3F8F7A', ground: '#6FC3A8', seam: '#E4F7E0', glow: 0.1, win: 0.05, tuft: '#F6E3A6' },
  4: { sky: SKY[4].stops, clouds: ['#E88A6A', '#F2A06A', '#FFC27A'], hill1: '#8A3A66', hill2: '#6A2A58', pine: '#4A1C48', ground: '#5E6A4A', seam: '#E8C873', glow: 0.5, win: 0.3, tuft: '#E8B060' },
  5: { sky: ['#14102C', '#241A44', '#3A2559'], stars: true, clouds: ['#2C2250', '#3A2E66', '#4A3A7A'], hill1: '#2A2050', hill2: '#34286A', pine: '#1A1238', ground: '#24485A', seam: '#6FA7C0', glow: 0.8, win: 0.5, puddles: true, tuft: '#B8923F' },
};
function day1ext(o, tone = 1) {
  const { W, H, land } = o; const T = TONES[tone] || TONES[1]; const b = barnExterior(o); const g = b.geo;
  let far = `<defs>${grad('sky' + tone, [[0, T.sky[0]], [0.55, T.sky[1]], [0.62, T.sky[2]], [1, T.sky[2]]])}</defs><rect width="${W}" height="${H}" fill="url(#sky${tone})"/>`;
  if (T.stars) far += star(W * 0.12, H * 0.07, 6) + star(W * 0.82, H * 0.1, 5) + star(W * 0.35, H * 0.05, 4) + star(W * 0.62, H * 0.14, 4) + (tone === 5 ? star(W * 0.9, H * 0.22, 5) + star(W * 0.05, H * 0.25, 4) + star(W * 0.25, H * 0.12, 6) + star(W * 0.72, H * 0.04, 5) : '');
  if (tone === 3) far += disc(W * 0.86, H * 0.13, 70, '#FFE680', { seed: 9 }) + glow(W * 0.86, H * 0.13, 300, '#FFF3C4', 0.5);
  if (tone === 2) far += glow(W * 0.14, H * 0.62, 420, '#FFE2B8', 0.7);
  far += cloudStrip(-40, H * 0.2, W * 0.5, 54, T.clouds[0], 0.85, 2) + cloudStrip(W * 0.52, H * 0.12, W * 0.55, 64, T.clouds[1], 0.8, 3) + cloudStrip(W * 0.1, H * 0.34, W * 0.6, 44, T.clouds[2], 0.7, 4);
  far += band(W, H, H * 0.58, 26, 1.4, 0.4, T.hill1, { cell: 72 }) + `<g>${[0.1, 0.17, 0.22, 0.86, 0.9, 0.95].map((t, i) => pine(W * t, H * 0.64, 40 + (i % 3) * 8, 90 + (i % 2) * 24, T.pine, i)).join('')}</g>`;
  far += band(W, H, H * 0.66, 20, 1.8, 1.2, T.hill2, { cell: 72 });
  let mid = b.wall + b.roof + b.win + b.door + b.lantern;
  const rx = g.bx + 20; const ry = g.ground;
  mid += lite(felt([[rx - 70, ry - 120], [rx + 70, ry - 120], [rx + 80, ry], [rx - 80, ry]], '#B98A56', { sharp: true, deep: '#6A4A2A', seed: 12, stitch: null })) + `<rect x="${rx - 78}" y="${ry - 100}" width="156" height="16" fill="${C.teal.base}"/><rect x="${rx - 80}" y="${ry - 40}" width="160" height="16" fill="${C.teal.base}"/>` + running(`M${rx - 78} ${ry - 92}H${rx + 78}M${rx - 80} ${ry - 32}H${rx + 80}`, THREAD, 2.2, [8, 6]);
  const near = band(W, H, H * 0.79, 12, 2, 0.5, T.ground, { cell: 80, seam: T.seam }) + (T.puddles ? puddles(W, H, o) : daisies(W, H));
  const fore = tufts(0, H * 0.99, W, land ? 60 : 44, T.tuft, { h: 54, seed: 9 }) + tufts(0, H * 1.0, W, 30, darker(T.tuft, 0.25), { h: 70, seed: 14, lean: -0.2 });
  return { far, mid, near, fore, geo: g };
}
function daisies(W, H) { return `<g>${[[0.1, 0.88], [0.3, 0.93], [0.55, 0.9], [0.8, 0.94], [0.93, 0.87], [0.42, 0.97]].map(([x, y], i) => daisy(W * x, H * y, 16 + (i % 3) * 5, '#FFF8EA', i % 2 ? C.marigold.base : C.raspberry.light, i)).join('')}</g>`; }
function puddles(W, H, o) {
  let out = '';
  [[0.22, 0.9, 150, 26], [0.68, 0.93, 190, 30], [0.5, 0.86, 120, 20], [0.9, 0.88, 120, 20]].forEach(([x, y, rx, ry], i) => { out += felt(circlePts(W * x, H * y, rx, ry, 10, i), '#2B7E8F', { puff: false, fuzz: 0.3, seed: 40 + i, stitch: '#7FD3D8', gap: 12, len: 3 }) + `<ellipse cx="${W * x - rx * 0.3}" cy="${H * y - ry * 0.2}" rx="${rx * 0.4}" ry="${ry * 0.22}" fill="#fff" opacity=".28"/>` + sequin(W * x + rx * 0.3, H * y + ry * 0.1, 6, '#CFF3F5'); });
  return `<g>${out}</g>`;
}

function day1int(o, tone = 1) {
  const { W, H, land } = o; const floor = 0.74 * H; const cx = W / 2; const night = tone === 5;
  const wid = uid('wall');
  let far = `<defs>${grad(wid, night ? [[0, '#1D1432'], [1, '#3A2559']] : [[0, '#4A1C4A'], [1, '#7A2250']])}</defs><rect width="${W}" height="${H}" fill="url(#${wid})"/>`;
  far += planks(0, 0, W, floor + 20, night ? ['#34265A', '#2C2050', '#3C2E64', '#2C2050'] : ['#6B2250', '#5E1D48', '#74295A', '#5E1D48'], { seed: 12, count: Math.round(W / 78) });
  // roof beams
  far += `<rect x="0" y="${H * 0.04}" width="${W}" height="${H * 0.045}" fill="#3C1840"/><rect x="${W * 0.14}" y="0" width="${W * 0.04}" height="${floor}" fill="#3C1840" opacity=".85"/><rect x="${W * 0.82}" y="0" width="${W * 0.04}" height="${floor}" fill="#3C1840" opacity=".85"/>` + running(`M0 ${H * 0.062}H${W}`, '#7A4A86', 2.4, [10, 8], 0.8);
  // window with rain
  const wx = land ? W * 0.07 : W * 0.06; const wy = H * 0.16; const ww = land ? 220 : 190; const wh = land ? 280 : 250;
  far += glow(wx + ww / 2, wy + wh / 2, 360, '#7FA7D0', 0.25) + `<rect x="${wx - 16}" y="${wy - 16}" width="${ww + 32}" height="${wh + 32}" rx="14" fill="${C.cream.base}"/><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="8" fill="#2F2447"/><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="8" fill="url(#puff)"/><path d="M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh / 2}H${wx + ww}" stroke="${C.cream.base}" stroke-width="10"/>` + running(`M${wx + 20} ${wy + 20}l30 90M${wx + 90} ${wy + 10}l24 80M${wx + 150} ${wy + 30}l26 100M${wx + 60} ${wy + 160}l28 80`, '#7FD3D8', 3, [14, 10], 0.7);
  // lantern pool of light on the wall
  far += glow(land ? W * 0.58 : W * 0.55, H * 0.42, W * (night ? 0.4 : 0.56), night ? '#FFC76B' : '#FFD38A', night ? 0.42 : 0.5);
  let mid = '';
  // stall partition at the left, hay bales and the shelf at the right
  const px = land ? W * 0.22 : W * 0.04; const pw = land ? W * 0.18 : W * 0.16;
  mid += lite(planks(px, H * 0.36, pw, floor - H * 0.36 + 10, ['#9A5A44', '#8A4C3C', '#A5654C'], { seed: 15, count: 4 }) + `<rect x="${px - 10}" y="${H * 0.34}" width="${pw + 20}" height="26" fill="#5A2F3C"/>`);
  const sx = land ? W * 0.66 : W * 0.58;
  // hay bales
  const bale = (x, y, w, h, seed) => felt([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#E8C873', { sharp: true, deep: '#9A7A2A', seed, stitch: '#B8923F', gap: 14, len: 6 }) + `<path d="M${x + w * 0.3} ${y}V${y + h}M${x + w * 0.7} ${y}V${y + h}" stroke="#5A4A2A" stroke-width="5"/>` + tufts(x, y + h * 0.55, w, 18, '#F6E3A6', { h: 16, seed: seed + 3, lean: 0 });
  mid += lite(bale(sx + (land ? 0 : 0), floor - 150, 250, 150, 21) + bale(sx + 270, floor - 120, 210, 120, 22) + bale(sx + 40, floor - 300, 200, 150, 23));
  // apple basket and bucket on the bale
  const ax = land ? W * 0.43 : W * 0.4; const ay = floor - 5;
  mid += lite(felt([[ax - 70, ay - 70], [ax + 70, ay - 70], [ax + 56, ay], [ax - 56, ay]], '#A5744A', { sharp: true, deep: '#5E3A22', seed: 24, stitch: '#F6E3A6', gap: 11, len: 5 }) + [[-30, -78], [4, -84], [34, -76], [-12, -96], [20, -100]].map(([dx, dy], i) => disc(ax + dx, ay + dy, 22, i % 2 ? C.raspberry.base : '#E04A5A', { stitch: null, seed: 50 + i })).join('') + `<path d="M${ax + 4} ${ay - 106}q8 -18 22 -20" stroke="#3F8F7A" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  const bx2 = ax + 150; mid += lite(felt([[bx2 - 40, ay - 90], [bx2 + 40, ay - 90], [bx2 + 32, ay], [bx2 - 32, ay]], C.teal.base, { sharp: true, deep: C.teal.deep, seed: 25, stitch: THREAD, gap: 10, len: 4.5 }) + `<path d="M${bx2 - 38} ${ay - 90}q38 -50 76 0" fill="none" stroke="#3A1E3C" stroke-width="5"/>`);
  // hanging lantern
  const lx = cx + (land ? 40 : 0); const ly = H * 0.2;
  mid += `<path d="M${lx} ${H * 0.04}V${ly - 30}" stroke="#2A0F2E" stroke-width="5"/>` + glow(lx, ly + 40, 420, '#FFD38A', 0.65) + lite(felt([[lx - 30, ly], [lx + 30, ly], [lx + 34, ly + 90], [lx - 34, ly + 90]], '#FFE4A0', { sharp: true, deep: C.marigold.deep, seed: 26 })) + `<ellipse cx="${lx}" cy="${ly + 46}" rx="14" ry="24" fill="#FFF8E0"/><rect x="${lx - 40}" y="${ly - 14}" width="80" height="16" rx="7" fill="#5A2F3C"/><rect x="${lx - 38}" y="${ly + 86}" width="76" height="16" rx="7" fill="#5A2F3C"/>`;
  if (night) {
    const fx = land ? W * 0.34 : W * 0.3; const fy = H * 0.34;
    mid += lite(`<rect x="${fx}" y="${fy}" width="${W * 0.025}" height="${floor - fy}" fill="#8A5A3A"/><rect x="${fx + W * 0.2}" y="${fy}" width="${W * 0.025}" height="${floor - fy}" fill="#8A5A3A"/><rect x="${fx - 10}" y="${fy - 8}" width="${W * 0.245 + 20}" height="${H * 0.03}" fill="#A5704A"/><rect x="${fx - 10}" y="${fy + H * 0.26}" width="${W * 0.245 + 20}" height="${H * 0.03}" fill="#A5704A"/>`);
    mid += lite(felt([[fx + W * 0.04, fy + H * 0.03], [fx + W * 0.19, fy + H * 0.03], [fx + W * 0.2, fy + H * 0.12], [fx + W * 0.16, fy + H * 0.25], [fx + W * 0.1, fy + H * 0.2], [fx + W * 0.05, fy + H * 0.25]], '#B8603C', { deep: '#6A2E1C', seed: 90, stitch: '#F6E3A6', gap: 12, len: 5 })) + `<path d="M${fx + W * 0.09} ${fy + H * 0.12}l22 18M${fx + W * 0.14} ${fy + H * 0.08}l-16 26" stroke="#3A1E3C" stroke-width="5" stroke-linecap="round"/>`;
    mid += plaque(W * (land ? 0.1 : 0.06), floor - H * 0.1, 150, 48, '#FFF1DA', 'MAPLE', '#3A1E3C', 22) + plaque(W * (land ? 0.78 : 0.74), floor - H * 0.12, 170, 48, '#FFF1DA', 'THIMBLE', '#3A1E3C', 22);
  }
  const near = `<g>${band(W, H, floor, 8, 2, 0.4, night ? '#8A7A4A' : '#C9A04F', { cell: 90, seam: night ? '#D8C78A' : '#F6E3A6', filter: true })}</g>` + `<rect x="0" y="${floor + 6}" width="${W}" height="${H}" fill="#C9A04F" opacity=".0"/>` + tufts(0, floor + 40, W, 80, '#E8C873', { h: 30, seed: 31, lean: 0 }) + tufts(0, floor + 120, W, 70, '#F6E3A6', { h: 40, seed: 32, lean: 0.1 });
  const fore = tufts(0, H * 1.0, W, land ? 50 : 34, '#F6E3A6', { h: 70, seed: 33, lean: 0.2 }) + lite(felt([[-60, H * 0.93], [W * 0.14, H * 0.9], [W * 0.2, H + 40], [-60, H + 40]], '#E8C873', { sharp: false, deep: '#9A7A2A', seed: 34, stitch: '#B8923F', gap: 14, len: 6 }));
  return { far, mid, near, fore };
}

// ---------------------------------------------------------------- DAY 2: the misty paddock at dawn
function paddock(o) {
  const { W, H, land } = o;
  let far = `<defs>${grad('skyp', [[0, '#C9B5E8'], [0.45, '#F4D3E0'], [0.64, '#FFE9C9'], [1, '#FFE9C9']])}</defs><rect width="${W}" height="${H}" fill="url(#skyp)"/>` + glow(W * 0.12, H * 0.6, 520, '#FFE2B8', 0.8);
  far += cloudStrip(W * 0.05, H * 0.16, W * 0.5, 50, '#F6DCE8', 0.8, 5) + cloudStrip(W * 0.5, H * 0.26, W * 0.6, 44, '#EBD3EE', 0.7, 6);
  far += band(W, H, H * 0.5, 30, 1.2, 0.2, '#B79AE3', { cell: 76, seam: '#E4D6F6' }) + band(W, H, H * 0.58, 24, 1.7, 1.4, '#7FB7B7', { cell: 76, seam: '#D9F2E6' });
  far += `<g>${[0.78, 0.84, 0.93, 0.07].map((t, i) => pine(W * t, H * 0.62, 44, 100 + (i % 2) * 22, '#6A8AB0', i)).join('')}</g>`;
  far += band(W, H, H * 0.65, 18, 2.1, 0.3, '#8FCDB0', { cell: 80, seam: '#E4F7E0' });
  // the barn at the left with its half door open
  const bw = land ? W * 0.3 : W * 0.5; const bx = land ? W * 0.02 : W * -0.06; const top = H * (land ? 0.44 : 0.5); const gr = H * 0.7;
  let mid = lite(`<rect x="${bx}" y="${top}" width="${bw}" height="${gr - top}" fill="#8A2B55"/>` + planks(bx, top, bw, gr - top, ['#8A2B55', '#7A2250', '#93305C'], { seed: 6 }) + felt([[bx - 24, top + 8], [bx + bw / 2, top - bw * 0.3], [bx + bw + 24, top + 8], [bx + bw + 24, top + 34], [bx - 24, top + 34]], '#5A2656', { deep: '#2A0F2E', seed: 8, fuzz: 0.6 }));
  const dw = bw * 0.34; const dx = bx + bw * 0.33;
  mid += lite(`<path d="M${dx} ${gr}V${top + 90}Q${dx + dw / 2} ${top + 30} ${dx + dw} ${top + 90}V${gr}Z" fill="#3A1A40"/>` + glow(dx + dw / 2, gr - 70, dw, '#FFD38A', 0.5) + felt([[dx, top + 130], [dx + dw, top + 130], [dx + dw, gr], [dx, gr]], '#2B8A95', { sharp: true, deep: C.teal.deep, seed: 9, stitch: THREAD, gap: 14, len: 6 }));
  // white felt rails and posts across the paddock
  const fy = H * 0.7; let fence = '';
  for (let x = -20; x < W + 80; x += land ? 150 : 140) fence += felt([[x, fy - 90], [x + 28, fy - 90], [x + 28, fy + 16], [x, fy + 16]], '#FFF8EA', { sharp: true, deep: '#CFC0A0', seed: 70 + x, stitch: null });
  fence += [fy - 70, fy - 30].map((yy, i) => felt([[-30, yy], [W + 30, yy], [W + 30, yy + 18], [-30, yy + 18]], '#FFF8EA', { sharp: true, deep: '#CFC0A0', seed: 90 + i, stitch: '#D83C78', gap: 18, len: 5, puff: true })).join('');
  mid += lite(fence);
  const near = band(W, H, H * 0.76, 12, 2.2, 0.8, '#6FB3A4', { cell: 84, seam: '#D9F2E6' }) + daisies(W, H) + `<g>${Array.from({ length: 26 }, (_, i) => sequin(W * ((i * 0.137 + 0.05) % 1), H * (0.8 + ((i * 0.071) % 0.18)), 4, '#EFFFF8')).join('')}</g>`;
  const fore = tufts(0, H * 0.99, W, land ? 64 : 46, '#F6E3A6', { h: 56, seed: 19 }) + tufts(0, H * 1.0, W, 30, '#8FCDB0', { h: 74, seed: 20, lean: -0.2 });
  return { far, mid, near, fore, geo: { fy, bx, bw, top, gr } };
}

// ---------------------------------------------------------------- DAY 3: the feed shed at noon
function shed(o) {
  const { W, H, land } = o; const floor = 0.76 * H;
  let far = `<rect width="${W}" height="${H}" fill="#F2DFB4"/>` + planks(0, 0, W, floor + 10, ['#EAD3A0', '#E3CA94', '#F0DDB0', '#E3CA94'], { seed: 31, count: Math.round(W / 80), stitch: '#B8923F' });
  far += `<rect x="0" y="${H * 0.05}" width="${W}" height="${H * 0.04}" fill="#B88A56"/><rect x="${W * 0.5}" y="0" width="${W * 0.035}" height="${floor}" fill="#B88A56" opacity=".7"/>`;
  const wx = W * 0.06; const wy = H * 0.12; const ww = land ? 260 : 230; const wh = land ? 300 : 270;
  const sid = uid('sun');
  far += `<defs>${grad(sid, [[0, '#FFF3C4', 0.9], [1, '#FFF3C4', 0]], 1, 1)}</defs><polygon points="${wx + 20},${wy + 20} ${wx + 120},${wy + 20} ${wx + W * 0.52},${floor + 40} ${wx + W * 0.3},${floor + 40}" fill="url(#${sid})" opacity=".5"/><polygon points="${wx + 150},${wy + 40} ${wx + 230},${wy + 30} ${wx + W * 0.7},${floor + 40} ${wx + W * 0.5},${floor + 40}" fill="url(#${sid})" opacity=".35"/>`;
  far += `<rect x="${wx - 16}" y="${wy - 16}" width="${ww + 32}" height="${wh + 32}" rx="14" fill="${C.cream.base}"/><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="8" fill="#BFE9F2"/><circle cx="${wx + ww * 0.7}" cy="${wy + wh * 0.3}" r="40" fill="#FFF3A0"/><path d="M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh / 2}H${wx + ww}" stroke="${C.cream.base}" stroke-width="10"/>`;
  let mid = '';
  const bin = (x, y, w, hh, fill, label, seed) => lite(felt([[x, y], [x + w, y], [x + w - 8, y + hh], [x + 8, y + hh]], fill, { sharp: true, deep: darker(fill, 0.3), seed, stitch: THREAD, gap: 14, len: 6 })) + `<rect x="${x - 10}" y="${y - 14}" width="${w + 20}" height="22" rx="8" fill="${darker(fill, 0.2)}"/>` + plaque(x + w * 0.2, y + hh * 0.38, w * 0.6, 52, C.cream.base, label, '#3A1E3C', 24);
  const by = floor - 20; const bw = land ? 230 : 190;
  mid += bin(W * (land ? 0.34 : 0.28), by - 230, bw, 230, '#B98A56', 'OATS', 33) + bin(W * (land ? 0.34 : 0.28) + bw + 60, by - 230, bw, 230, '#C9A04F', 'HAY', 34);
  mid += lite([0, 1, 2].map((i) => felt([[W * 0.8 + i * 30, floor - 40 - i * 80], [W * 0.8 + i * 30 + 190, floor - 40 - i * 80], [W * 0.8 + i * 30 + 180, floor - 120 - i * 80], [W * 0.8 + i * 30 + 12, floor - 124 - i * 80]], ['#D8B878', '#E3C890', '#CFA868'][i], { deep: '#8A6A3A', seed: 40 + i, stitch: '#8A6A3A', gap: 16, len: 5 })).join(''));
  // a sleeping felt cat on the sacks
  mid += lite(felt(circlePts(W * 0.9, floor - 262, 54, 36, 9, 2), '#F6B880', { deep: '#B87A40', seed: 42, stitch: null }) + felt(circlePts(W * 0.9 - 46, floor - 270, 22, 20, 7, 1), '#F6B880', { deep: '#B87A40', seed: 43 }) + `<path d="M${W * 0.9 - 56} ${floor - 272}q8 6 16 0" stroke="#3A1E3C" stroke-width="3" fill="none" stroke-linecap="round"/>` + running(`M${W * 0.9 + 40} ${floor - 262}q40 6 30 -30`, '#F6B880', 12, [30, 0.1]));
  // carrots hung to dry
  mid += `<path d="M${W * 0.2} ${H * 0.2}H${W * 0.34}" stroke="#7A5A3A" stroke-width="6"/>` + [0, 1, 2, 3].map((i) => felt([[W * 0.21 + i * 34 - 8, H * 0.2], [W * 0.21 + i * 34 + 8, H * 0.2], [W * 0.21 + i * 34, H * 0.2 + 90]], '#F2802F', { sharp: true, deep: '#A85014', seed: 50 + i, fuzz: 0.4 })).join('');
  const near = `<rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="#C9A04F"/>` + band(W, H, floor, 6, 2, 0.4, '#C9A04F', { cell: 90, seam: '#F6E3A6' }) + planks(0, floor + 4, W, H, ['#C9A04F', '#BE9544'], { seed: 36, count: 0 + Math.round(W / 140) }).replace(/<rect/g, '<rect opacity=".0"') + tufts(0, floor + 50, W, 40, '#E8C873', { h: 30, seed: 35, lean: 0 });
  const fore = tufts(0, H * 1.0, W, 40, '#F6E3A6', { h: 70, seed: 37, lean: 0.2 });
  return { far, mid, near, fore };
}

// ---------------------------------------------------------------- DAY 4: the tack room in amber light
function tack(o) {
  const { W, H, land } = o; const floor = 0.76 * H;
  const wid = uid('tw');
  let far = `<defs>${grad(wid, [[0, '#6A2A58'], [1, '#4A1C48']])}</defs><rect width="${W}" height="${H}" fill="url(#${wid})"/>` + planks(0, 0, W, floor + 10, ['#6E2B5E', '#62244F', '#74315F'], { seed: 51, count: Math.round(W / 90) });
  // the amber window with a clearing sky and a felt rainbow
  const wx = land ? W * 0.62 : W * 0.5; const wy = H * 0.1; const ww = land ? W * 0.3 : W * 0.44; const wh = land ? H * 0.42 : H * 0.28; const cid = uid('c');
  far += `<defs><clipPath id="${cid}"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="10"/></clipPath>${grad(cid + 's', [[0, '#F7B26B'], [0.6, '#F29A7A'], [1, '#C45A6B']])}</defs><rect x="${wx - 18}" y="${wy - 18}" width="${ww + 36}" height="${wh + 36}" rx="16" fill="${C.cream.base}"/><g clip-path="url(#${cid})"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="url(#${cid}s)"/>${[['#D83C78', 0], ['#F2B31F', 14], ['#6FC3A8', 28], ['#1F9AA6', 42], ['#B79AE3', 56]].map(([c, r]) => `<path d="M${wx + ww * 0.1 + r} ${wy + wh}A${ww * 0.4 - r} ${ww * 0.4 - r} 0 0 1 ${wx + ww * 0.9 - r} ${wy + wh}" fill="none" stroke="${c}" stroke-width="16" opacity=".85"/>`).join('')}${cloudStrip(wx, wy + wh * 0.82, ww, 36, '#FFD9A8', 0.9, 3)}</g><path d="M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh / 2}H${wx + ww}" stroke="${C.cream.base}" stroke-width="10"/>` + glow(wx + ww / 2, wy + wh, ww * 1.4, '#FFC27A', 0.55);
  far += `<polygon points="${wx + 10},${wy + wh} ${wx + ww - 10},${wy + wh} ${wx - W * 0.2},${floor + 30} ${wx - W * 0.45},${floor + 30}" fill="#FFC27A" opacity=".16"/>`;
  let mid = '';
  // saddles on racks and a shelf of brushes
  const sad = (x, y, k) => lite(`<rect x="${x - 10}" y="${y - 6}" width="${130}" height="16" rx="7" fill="#3C1840"/>` + felt([[x, y], [x + 110, y], [x + 120, y + 50], [x + 100, y + 80], [x + 10, y + 80], [x - 6, y + 50]], '#B8603C', { deep: '#6A2E1C', seed: 60 + k, stitch: '#F6E3A6', gap: 12, len: 5 }) + felt([[x + 20, y + 20], [x + 90, y + 20], [x + 86, y + 56], [x + 24, y + 56]], '#D8884E', { deep: '#6A2E1C', seed: 64 + k, puff: false }));
  mid += `<g transform="translate(${W * 0.03} ${H * 0.16}) scale(1.35)">${sad(0, 0, 0)}</g><g transform="translate(${W * 0.03} ${H * 0.4}) scale(1.35)">${sad(0, 0, 1)}</g>`;
  const clx = W * (land ? 0.42 : 0.3); const cly = H * 0.17;
  mid += lite(disc(clx, cly, 62, '#FFF1DA', { stitch: '#D83C78', seed: 3 })) + `<path d="M${clx} ${cly}V${cly - 38}M${clx} ${cly}L${clx + 28} ${cly + 14}" stroke="#3A1E3C" stroke-width="6" stroke-linecap="round"/>` + [0, 1, 2, 3].map((i) => `<circle cx="${clx + Math.cos(i * 1.571) * 46}" cy="${cly + Math.sin(i * 1.571) * 46}" r="4" fill="#7A2F66"/>`).join('');
  mid += [0, 1, 2].map((i) => { const hx = W * (land ? 0.34 : 0.22) + i * 80; const hy = H * 0.57; return `<path d="M${hx - 22} ${hy + 14}V${hy - 6}A22 22 0 1 1 ${hx + 22} ${hy - 6}V${hy + 14}" fill="none" stroke="#6A6A78" stroke-width="13" stroke-linecap="round" transform="translate(2 3)" opacity=".5"/><path d="M${hx - 22} ${hy + 14}V${hy - 6}A22 22 0 1 1 ${hx + 22} ${hy - 6}V${hy + 14}" fill="none" stroke="#C9C9D0" stroke-width="11" stroke-linecap="round"/><circle cx="${hx - 22}" cy="${hy}" r="2.6" fill="#6A6A78"/><circle cx="${hx + 22}" cy="${hy}" r="2.6" fill="#6A6A78"/>`; }).join('');
  mid += lite(`<rect x="${W * 0.06}" y="${H * 0.62}" width="${W * 0.2}" height="16" fill="#3C1840"/>` + [0, 1, 2, 3].map((i) => felt([[W * 0.07 + i * 62, H * 0.62 - 12], [W * 0.07 + i * 62 + 44, H * 0.62 - 12], [W * 0.07 + i * 62 + 40, H * 0.62 - 70], [W * 0.07 + i * 62 + 4, H * 0.62 - 70]], [C.raspberry.base, C.teal.base, C.lilac.base, C.marigold.base][i], { sharp: true, deep: PLUM, seed: 70 + i, stitch: THREAD, gap: 10, len: 4 })).join(''));
  mid += `<path d="M${W * 0.3} ${H * 0.2}q40 70 0 150M${W * 0.36} ${H * 0.2}q-30 90 10 170" stroke="#F2B31F" stroke-width="9" fill="none" stroke-linecap="round"/>` + running(`M${W * 0.3} ${H * 0.2}q40 70 0 150`, '#FFF1DA', 2.4, [8, 7]);
  // a cobweb stitched in the corner
  mid += `<g stroke="#FFF1DA" stroke-opacity=".5" stroke-width="2" fill="none" stroke-dasharray="6 5"><path d="M0 0L170 170M0 60L120 120M60 0L120 120M0 120Q50 60 120 120Q60 50 120 0"/></g>`;
  const near = `<rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="#8A4A3C"/>` + band(W, H, floor, 4, 1, 0.3, '#8A4A3C', { cell: 90, seam: '#D8A070' }) + planks(0, floor + 8, W, H - floor, ['#9A5640', '#8A4A3C'], { seed: 53, count: Math.round(W / 150) }) + glow(W * 0.45, floor + 90, W * 0.4, '#FFC27A', 0.4);
  const fore = '';
  return { far, mid, near, fore };
}

// ---------------------------------------------------------------- DAY 6: the wide meadow after the storm
function meadow(o) {
  const { W, H, land } = o;
  let far = `<defs>${grad('skym', [[0, '#8FD6C7'], [0.45, '#C8EBA8'], [0.62, '#FFF1C2'], [1, '#FFF1C2']])}</defs><rect width="${W}" height="${H}" fill="url(#skym)"/>` + disc(W * 0.8, H * 0.12, 64, '#FFE680', { seed: 4 }) + glow(W * 0.8, H * 0.12, 360, '#FFF3C4', 0.6);
  far += [['#D83C78', 0], ['#F2B31F', 26], ['#6FC3A8', 52], ['#1F9AA6', 78], ['#B79AE3', 104]].map(([c, r]) => `<path d="M${W * 0.08 + r} ${H * 0.52}A${W * 0.3 - r} ${W * 0.3 - r} 0 0 1 ${W * 0.68 - r} ${H * 0.52}" fill="none" stroke="${c}" stroke-width="26" opacity=".55" stroke-linecap="round"/>`).join('') + running(`M${W * 0.1} ${H * 0.52}A${W * 0.28} ${W * 0.28} 0 0 1 ${W * 0.66} ${H * 0.52}`, '#FFFFFF', 3, [10, 12], 0.6);
  far += cloudStrip(W * 0.04, H * 0.14, W * 0.42, 44, '#FFFFFF', 0.9, 2) + cloudStrip(W * 0.4, H * 0.24, W * 0.5, 40, '#F4FBF6', 0.8, 3) + [[0.62, 0.2], [0.7, 0.16], [0.76, 0.22]].map(([x, y]) => `<path d="M${W * x} ${H * y}q16 -16 32 0q16 -16 32 0" stroke="#3A1E3C" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
  // patchwork fields on the far hills
  const field = (y, amp, cols, seed, cell) => band(W, H, y, amp, 1.2, seed, cols, { cell, seam: '#F2FFE8' });
  far += field(H * 0.5, 28, '#9ED8A0', 0.3, 70) + field(H * 0.56, 22, '#6FC3A8', 1.4, 76) + field(H * 0.62, 20, '#8CD08A', 2.6, 80);
  let patches = ''; [[0.05, 0.54, 0.2, 0.05, '#F2D56A'], [0.28, 0.58, 0.24, 0.05, '#E8A0C0'], [0.58, 0.56, 0.22, 0.05, '#B79AE3'], [0.8, 0.6, 0.2, 0.05, '#F2B31F']].forEach(([x, y, w, hh, c], i) => { patches += `<path d="M${W * x} ${H * y}h${W * w}l${W * 0.04} ${H * hh}h${-W * w}Z" fill="${c}" opacity=".75"/>` + running(`M${W * x} ${H * y}h${W * w}l${W * 0.04} ${H * hh}h${-W * w}Z`, THREAD, 2, [8, 6], 0.6); });
  far += patches;
  // the stable far to the left and a gate
  const sx = W * (land ? 0.06 : 0.0); const sy = H * 0.5;
  let mid = lite(felt([[sx, sy + 90], [sx + 150, sy + 90], [sx + 150, sy + 30], [sx + 75, sy - 20], [sx, sy + 30]], '#8A2B55', { sharp: true, deep: '#4A1C48', seed: 5, stitch: THREAD, gap: 14, len: 5 }) + felt([[sx + 50, sy + 90], [sx + 100, sy + 90], [sx + 100, sy + 50], [sx + 50, sy + 50]], '#FFD38A', { sharp: true, seed: 6, puff: false }));
  const gx = W * (land ? 0.3 : 0.2); const gy = H * 0.66;
  mid += lite([0, 1].map((i) => felt([[gx + i * 190, gy - 100], [gx + i * 190 + 24, gy - 100], [gx + i * 190 + 24, gy + 20], [gx + i * 190, gy + 20]], '#FFF8EA', { sharp: true, deep: '#CFC0A0', seed: 7 + i, stitch: null })).join('') + [gy - 78, gy - 36].map((yy, i) => felt([[gx, yy], [gx + 214, yy], [gx + 214, yy + 14], [gx, yy + 14]], '#FFF8EA', { sharp: true, deep: '#CFC0A0', seed: 9 + i, stitch: C.raspberry.base, gap: 16, len: 4 })).join(''));
  // a banner on the gate that flutters
  mid += `<path d="M${gx} ${gy - 100}q60 -30 107 0t107 0" stroke="#7A5A3A" stroke-width="3" fill="none"/>` + [0, 1, 2, 3, 4].map((i) => felt([[gx + 14 + i * 40, gy - 100 + (i % 2 ? 4 : -8)], [gx + 44 + i * 40, gy - 100 + (i % 2 ? 4 : -8)], [gx + 29 + i * 40, gy - 62 + (i % 2 ? 4 : -8)]], [C.raspberry.base, C.teal.base, C.marigold.base, C.lilac.base, C.raspberry.base][i], { sharp: true, seed: 11 + i, deep: PLUM, fuzz: 0.4 })).join('');
  // the well on the right and the trough at the top centre
  const wx = W * (land ? 0.89 : 0.84); const wy = H * (land ? 0.62 : 0.72);
  mid += lite(felt([[wx - 70, wy], [wx + 70, wy], [wx + 62, wy + 100], [wx - 62, wy + 100]], '#B8A090', { sharp: true, deep: '#6A5A4A', seed: 12, stitch: THREAD, gap: 12, len: 5 }) + `<path d="M${wx - 80} ${wy}L${wx} ${wy - 70}L${wx + 80} ${wy}Z" fill="#8A2B55" stroke="#4A1C48" stroke-width="3"/><rect x="${wx - 76}" y="${wy - 70}" width="8" height="70" fill="#7A5A3A"/><rect x="${wx + 68}" y="${wy - 70}" width="8" height="70" fill="#7A5A3A"/>`);
  const near = band(W, H, H * 0.68, 16, 1.6, 0.9, '#6FC3A8', { cell: 84, seam: '#E4F7E0' }) + daisies(W, H) + [[0.08, 0.9], [0.14, 0.94], [0.7, 0.92], [0.76, 0.88]].map(([x, y], i) => daisy(W * x, H * y, 18, i % 2 ? '#F4A1C2' : '#FFF8EA', C.marigold.base, i + 3)).join('');
  const fore = tufts(0, H * 0.99, W, land ? 70 : 50, '#B5E3C2', { h: 60, seed: 61 }) + tufts(0, H * 1.0, W, 36, '#6FC3A8', { h: 76, seed: 62, lean: -0.2 });
  return { far, mid, near, fore, geo: { wx, wy, gx, gy } };
}

const BUILDERS = { 'barn-ext': day1ext, 'barn-int': day1int, paddock, shed, tack, meadow };
export const VIEW_NAMES = Object.keys(BUILDERS);
export function buildView(name, landscape, tone = 1) {
  const { W, H } = size(landscape); const o = { W, H, land: landscape };
  const v = BUILDERS[name](o, tone);
  return { W, H, layers: { far: v.far, mid: v.mid, near: v.near, fore: v.fore }, geo: v.geo || null };
}
