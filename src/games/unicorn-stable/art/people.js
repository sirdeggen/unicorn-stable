// The felt people (DESIGN.md 6.5): one builder, natural round faces, fully covering practical clothes.
import { blanket, button, felt, knot, running, sample, satin } from './felt.js';
import { C, CHEEK, HAIR, INK, PLUM, THREAD, darker, lighter } from './palette.js';

export const PERSON_BOX = { w: 240, h: 420 };

/** Clothes and hair per person. kind 'child' or 'adult' sets the proportions. */
export const PEOPLE = {
  audrey: { kind: 'child', hair: HAIR.audrey, style: 'ponytail', tie: C.teal.base, top: C.raspberry.base, topDeep: C.raspberry.deep, bottom: C.teal.base, bib: true, boots: '#8A5A3A' },
  mommy: { kind: 'adult', hair: HAIR.mommy, style: 'plait', top: C.cream.base, cardigan: C.raspberry.base, bottom: '#1F5E66', boots: '#6E4A33' },
  daddy: { kind: 'adult', hair: HAIR.daddy, style: 'short', top: C.teal.base, check: true, bottom: '#C9A36A', boots: '#6E4A33' },
  mia: { kind: 'child', hair: HAIR.mia, style: 'long', band: C.lilac.base, top: C.lilac.base, topDeep: C.lilac.deep, bottom: '#5A3B78', boots: '#4A3326' },
  hugh: { kind: 'child', hair: HAIR.hugh, style: 'short', top: C.marigold.base, topDeep: C.marigold.deep, bottom: '#3C6E9A', boots: '#6A4630' },
  olivia: { kind: 'child', hair: HAIR.olivia, style: 'bun', top: C.teal.base, topDeep: C.teal.deep, bottom: '#2B7E88', boots: '#C9A36A' },
  bella: { kind: 'child', hair: HAIR.bella, style: 'long', top: C.lilac.base, topDeep: C.lilac.deep, bottom: C.raspberry.base, bib: true, boots: '#6A4630' },
  luke: { kind: 'child', hair: HAIR.luke, style: 'swept', top: C.teal.base, topDeep: C.teal.deep, bottom: '#4A5A8C', boots: '#4A3326' },
  tristan: { kind: 'child', hair: HAIR.tristan, style: 'short', top: C.cream.base, topDeep: C.cream.deep, bottom: C.marigold.deep, vest: '#7A5A3A', boots: '#6A4630' },
};

/** Poses: hand targets (box units), legs mode, head turn, smile, prop. */
export const POSES = {
  idle: { lh: [58, 262], rh: [182, 262], legs: 'stand', smile: 0 },
  reach: { lh: [60, 258], rh: [236, 214], legs: 'stand', smile: 0, lean: 6 },
  sit: { lh: [86, 330], rh: [154, 330], legs: 'sit', smile: 0, drop: 84 },
  glad: { lh: [26, 150], rh: [214, 150], legs: 'stand', smile: 1 },
  think: { lh: [58, 262], rh: [118, 160], legs: 'stand', smile: 0, tilt: -7 },
  carry: { lh: [58, 262], rh: [196, 262], legs: 'stand', smile: 0, prop: 'pail' },
  lantern: { lh: [58, 262], rh: [190, 226], legs: 'stand', smile: 0, prop: 'lantern' },
  stroke: { lh: [60, 258], rh: [226, 196], legs: 'stand', smile: 0, lean: 8 },
  kneel: { lh: [96, 276], rh: [150, 276], legs: 'kneel', smile: 0, drop: 60 },
  wave: { lh: [58, 262], rh: [214, 120], legs: 'stand', smile: 1 },
  point: { lh: [58, 262], rh: [230, 176], legs: 'stand', smile: 0 },
  hips: { lh: [40, 244], rh: [200, 244], legs: 'stand', smile: 0 },
  hold: { lh: [96, 236], rh: [144, 236], legs: 'stand', smile: 0 },
  // a grown-up bending a little to talk to a child: one hand open, the head tilted toward her
  tell: { lh: [64, 250], rh: [206, 196], legs: 'stand', smile: 1, lean: 9, tilt: -6 },
};

const tube = (d, w, fill, deep) => `<path d="${d}" fill="none" stroke="${deep}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="${w * 0.3}" stroke-linecap="round" transform="translate(-${w * 0.18} -${w * 0.18})"/>`;

/** A child's or grown-up's hand: a palm, four fingers (the middle two longer) fanned a little, and a thumb, each with a soft outline and two stitched finger lines. The arm ends at (0,0); the fingers point away along +y. */
function mitten(x, y, ang, r, skin) {
  const line = `stroke="${skin.deep}" stroke-opacity=".55" stroke-width="1.2"`;
  const fingers = [[-0.56, 0.78, 0.5, 12], [-0.19, 0.98, 0.58, 4], [0.2, 1.0, 0.58, -4], [0.56, 0.82, 0.5, -12]].map(([fx, fy, ry, rot]) => `<ellipse cx="${(fx * r).toFixed(1)}" cy="${(fy * r + r * 0.55).toFixed(1)}" rx="${(r * 0.23).toFixed(1)}" ry="${(r * ry).toFixed(1)}" fill="${skin.base}" ${line} transform="rotate(${rot} ${(fx * r).toFixed(1)} ${(fy * r).toFixed(1)})"/>`).join('');
  const thumb = `<ellipse cx="${(-r * 0.92).toFixed(1)}" cy="${(r * 0.5).toFixed(1)}" rx="${(r * 0.3).toFixed(1)}" ry="${(r * 0.62).toFixed(1)}" fill="${skin.base}" ${line} transform="rotate(32 ${(-r * 0.92).toFixed(1)} ${(r * 0.5).toFixed(1)})"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${ang})"><ellipse cx="0" cy="${r * 0.5}" rx="${r * 0.95}" ry="${r * 1.2}" fill="${skin.deep}" opacity=".45" transform="translate(1.4 2)"/>${fingers}<ellipse cx="0" cy="${r * 0.18}" rx="${r * 0.9}" ry="${r * 0.82}" fill="${skin.base}" ${line}/>${thumb}<path d="M${-r * 0.12} ${r * 1.1}v${r * 0.55}M${r * 0.3} ${r * 1.1}v${r * 0.55}" stroke="${skin.deep}" stroke-width="1.3" stroke-linecap="round" opacity=".7"/></g>`;
}

/** The whole person as one SVG string (the ponytail is a separate group, class "tail", so it can sway). */
function build(who, poseName = 'idle') {
  const s = PEOPLE[who] || PEOPLE.audrey; const pose = POSES[poseName] || POSES.idle;
  const adult = s.kind === 'adult'; const sk = C.skin;
  const cx = 120; const drop = pose.drop || 0;
  const headR = adult ? 46 : 56; const headY = (adult ? 70 : 82) + drop; const neckY = headY + headR - 6;
  const torsoTop = neckY - 4; const torsoH = adult ? 130 : 108; const hipY = torsoTop + torsoH;
  const legLen = adult ? 150 : 96;
  const lean = pose.lean || 0; const tilt = pose.tilt || 0;
  let out = '';
  // the back of long hair hangs behind the body
  { const hx0 = cx + tilt * 0.6; const hy0 = headY;
  if (s.style === 'long' || s.style === 'plait') out += felt([[hx0 - headR - 8, hy0 + 10], [hx0 - headR + 6, hy0 - 40], [hx0, hy0 - headR - 8], [hx0 + headR - 6, hy0 - 40], [hx0 + headR + 8, hy0 + 10], [hx0 + headR + 6, hy0 + headR + 52], [hx0 + headR - 14, hy0 + headR + 60], [hx0 - headR + 14, hy0 + headR + 60], [hx0 - headR - 6, hy0 + headR + 52]], s.hair, { deep: darker(s.hair, 0.4), seed: 21, fuzz: 0.5 }); }
  // legs and boots
  const footY = pose.legs === 'stand' ? hipY + legLen : hipY + 34;
  if (pose.legs === 'stand') {
    for (const sx of [-1, 1]) {
      const x = cx + sx * 21; out += tube(`M${x} ${hipY - 6}L${x + sx * 2} ${footY - 10}`, adult ? 36 : 40, s.bottom, darker(s.bottom, 0.3));
      out += felt([[x - 19, footY - 24], [x + 19, footY - 24], [x + 21, footY - 8], [x - 21, footY - 8]], darker(s.bottom, 0.1), { deep: darker(s.bottom, 0.35), sharp: true, puff: false, seed: 9, fuzz: 0.3, stitch: lighter(s.bottom, 0.5), gap: 8, len: 3.5 });
      out += felt([[x - 22 + sx * 3, footY - 8], [x + 22 + sx * 3, footY - 8], [x + 26 + sx * 6, footY + 12], [x - 24 + sx * 3, footY + 12]], s.boots, { deep: darker(s.boots, 0.4), seed: 7, fuzz: 0.3 });
      out += `<path d="M${x - 20 + sx * 3} ${footY + 8}h${44}" stroke="${darker(s.boots, 0.45)}" stroke-width="4" stroke-linecap="round"/>`;
    }
  } else if (pose.legs === 'sit') {
    out += tube(`M${cx - 18} ${hipY - 4}Q${cx - 64} ${hipY + 20} ${cx + 10} ${hipY + 34}`, 40, s.bottom, darker(s.bottom, 0.3));
    out += tube(`M${cx + 18} ${hipY - 4}Q${cx + 64} ${hipY + 20} ${cx - 10} ${hipY + 34}`, 40, s.bottom, darker(s.bottom, 0.3));
    out += felt([[cx - 34, hipY + 22], [cx + 4, hipY + 20], [cx + 10, hipY + 44], [cx - 36, hipY + 46]], s.boots, { deep: darker(s.boots, 0.4), seed: 7, fuzz: 0.3 }) + felt([[cx - 4, hipY + 22], [cx + 36, hipY + 20], [cx + 34, hipY + 46], [cx - 10, hipY + 44]], s.boots, { deep: darker(s.boots, 0.4), seed: 8, fuzz: 0.3 });
  } else {
    out += tube(`M${cx - 20} ${hipY - 4}L${cx - 44} ${hipY + 30}`, 40, s.bottom, darker(s.bottom, 0.3)) + tube(`M${cx + 20} ${hipY - 4}L${cx + 40} ${hipY + 34}`, 40, s.bottom, darker(s.bottom, 0.3));
    out += felt([[cx - 70, hipY + 22], [cx - 30, hipY + 30], [cx - 34, hipY + 50], [cx - 74, hipY + 44]], s.boots, { deep: darker(s.boots, 0.4), seed: 7, fuzz: 0.3 }) + felt([[cx + 20, hipY + 38], [cx + 62, hipY + 26], [cx + 66, hipY + 50], [cx + 22, hipY + 56]], s.boots, { deep: darker(s.boots, 0.4), seed: 8, fuzz: 0.3 });
  }
  // torso
  const tw = adult ? 42 : 56; const tl = cx - tw + lean * 0.3;
  const sleeve = s.cardigan || s.top; const sleeveDeep = darker(sleeve, 0.3);
  // a grown-up is wide at the shoulder, gently narrower at the waist, then straight to the hip (a child stays round)
  const hw = (dy) => (adult ? [30, 42, 41, 36, 35, 38][dy] : 0); const ty = (f) => torsoTop + torsoH * f;
  const torso = adult
    ? [[cx + hw(0) + lean * 0.3, ty(0.04)], [cx + hw(1) + lean * 0.3, ty(0.14)], [cx + hw(2) + lean * 0.3, ty(0.36)], [cx + hw(3) + lean * 0.3, ty(0.62)], [cx + hw(4) + lean * 0.3, ty(0.84)], [cx + hw(5) + lean * 0.3, hipY + 4], [cx - hw(5) + lean * 0.3, hipY + 4], [cx - hw(4) + lean * 0.3, ty(0.84)], [cx - hw(3) + lean * 0.3, ty(0.62)], [cx - hw(2) + lean * 0.3, ty(0.36)], [cx - hw(1) + lean * 0.3, ty(0.14)], [cx - hw(0) + lean * 0.3, ty(0.04)]]
    : [[tl + 8, torsoTop + 6], [cx + tw + lean * 0.3 - 8, torsoTop + 6], [cx + tw + 4 + lean * 0.3, torsoTop + torsoH * 0.5], [cx + tw - 2 + lean * 0.3, hipY + 6], [tl + 2, hipY + 6], [tl - 4, torsoTop + torsoH * 0.5]];
  // arms behind the torso for a hand far from the body would hide under it; draw sleeves after
  out += felt(torso, s.cardigan ? s.top : s.top, { deep: darker(s.top, 0.3), seed: 11, fuzz: 0.5 });
  if (s.bib) {
    out += felt([[cx - 36 + lean * 0.3, torsoTop + 44], [cx + 36 + lean * 0.3, torsoTop + 44], [cx + 40 + lean * 0.3, hipY + 6], [cx - 40 + lean * 0.3, hipY + 6]], s.bottom, { deep: darker(s.bottom, 0.3), seed: 12, fuzz: 0.4, stitch: lighter(s.bottom, 0.6), gap: 10, len: 4.5, sharp: true });
    out += felt([[cx - 18, torsoTop + 78], [cx + 18, torsoTop + 78], [cx + 18, torsoTop + 106], [cx - 18, torsoTop + 106]], darker(s.bottom, 0.12), { deep: darker(s.bottom, 0.35), seed: 13, fuzz: 0.2, stitch: lighter(s.bottom, 0.7), gap: 8, len: 3, sharp: true, puff: false });
    for (const sx of [-1, 1]) out += `<path d="M${cx + sx * 28 + lean * 0.3} ${torsoTop + 44}L${cx + sx * 20} ${torsoTop + 8}" stroke="${s.bottom}" stroke-width="10" stroke-linecap="round"/>` + button(cx + sx * 28 + lean * 0.3, torsoTop + 46, 6, C.marigold.base);
  }
  if (s.check) for (let i = 1; i < 4; i++) { out += running(`M${tl + 4} ${torsoTop + i * 30}H${cx + tw}`, lighter(s.top, 0.5), 2, [6, 5], 0.55); out += running(`M${tl + i * 28} ${torsoTop + 8}V${hipY}`, lighter(s.top, 0.5), 2, [6, 5], 0.55); }
  if (s.vest) out += felt([[tl + 6, torsoTop + 10], [cx - 8, torsoTop + 10], [cx - 8, hipY], [tl + 4, hipY]], s.vest, { deep: darker(s.vest, 0.3), seed: 14, sharp: true, stitch: THREAD, gap: 10, len: 4 }) + felt([[cx + 8, torsoTop + 10], [cx + tw - 6, torsoTop + 10], [cx + tw - 2, hipY], [cx + 8, hipY]], s.vest, { deep: darker(s.vest, 0.3), seed: 15, sharp: true, stitch: THREAD, gap: 10, len: 4 });
  if (s.cardigan) out += `<path d="M${cx} ${torsoTop + 4}V${hipY + 4}" stroke="${darker(s.cardigan, 0.3)}" stroke-width="2.4"/>` + [0, 1, 2].map((i) => button(cx + 8, torsoTop + 28 + i * 34, 5, C.cream.base)).join('');
  // neck
  out += `<rect x="${cx - 14 + tilt * 0.4}" y="${neckY - 12}" width="28" height="24" rx="12" fill="${sk.base}"/>`;
  // arms (sleeves) and hands
  const sh = [[cx - tw + 8, torsoTop + 22], [cx + tw - 8, torsoTop + 22]];
  const hands = [pose.lh, pose.rh];
  hands.forEach((h, i) => {
    const [sx, sy] = sh[i]; const hx = adult ? cx + (h[0] - cx) * 0.9 : h[0]; const hy = (adult ? sy + (h[1] - 150) * 0.84 : h[1]) + drop * (pose.legs === 'stand' ? 0 : 0.7) - (drop ? 14 : 0) + lean * 0;
    const mx = (sx + hx) / 2 + (i ? 10 : -10); const my = (sy + hy) / 2 + 16;
    const d = `M${sx} ${sy}Q${mx} ${my} ${hx} ${hy}`;
    out += tube(d, adult ? 26 : 30, sleeve, sleeveDeep);
    out += blanket(sample([[hx - 11, hy - 14], [hx + 11, hy - 14]], false, 2), lighter(sleeve, 0.55), { gap: 6, len: 3, closed: false, inward: false, width: 1.6 });
    const ang = Math.atan2(hy - my, hx - mx) * 180 / Math.PI - 90;
    out += mitten(hx, hy, ang, adult ? 17 : 19, sk);
  });
  if (pose.prop === 'pail') out += `<g transform="translate(${pose.rh[0]} ${pose.rh[1] + 28})"><path d="M-22 -18Q0 -52 22 -18" fill="none" stroke="#7A5A3A" stroke-width="4"/>${felt([[-26, -14], [26, -14], [20, 34], [-20, 34]], C.teal.base, { deep: C.teal.deep, sharp: true, stitch: THREAD, gap: 9, len: 4, seed: 61 })}</g>`;
  if (pose.prop === 'lantern') out += lanternSvg(pose.rh[0], pose.rh[1] + 36);
  // head
  const hx0 = cx + tilt * 0.6; const hy0 = headY;
  out += `<g transform="rotate(${tilt} ${hx0} ${hy0 + headR})">`;
  if (s.style === 'plait') out += tube(`M${hx0 - headR - 2} ${hy0 + headR + 24}Q${hx0 - headR - 18} ${hy0 + headR + 66} ${hx0 - headR - 6} ${hy0 + headR + 108}`, 20, s.hair, darker(s.hair, 0.4)) + knot(hx0 - headR - 6, hy0 + headR + 110, 7, C.raspberry.base);
  out += felt([[hx0 - headR, hy0], [hx0 - headR * 0.8, hy0 - headR * 0.7], [hx0, hy0 - headR - 2], [hx0 + headR * 0.8, hy0 - headR * 0.7], [hx0 + headR, hy0], [hx0 + headR * 0.8, hy0 + headR * 0.7], [hx0, hy0 + headR + 2], [hx0 - headR * 0.8, hy0 + headR * 0.7]], sk.base, { deep: sk.deep, seed: 31, fuzz: 0.4 });
  // hair on top
  const top = [[hx0 - headR - 3, hy0 + 8], [hx0 - headR + 2, hy0 - 30], [hx0 - 24, hy0 - headR + 2], [hx0, hy0 - headR - 6], [hx0 + 24, hy0 - headR + 2], [hx0 + headR - 2, hy0 - 30], [hx0 + headR + 3, hy0 + 8], [hx0 + headR - 8, hy0 - 12], [hx0 + 20, hy0 - 24], [hx0 - 6, hy0 - 16], [hx0 - 26, hy0 - 24], [hx0 - headR + 8, hy0 - 10]];
  if (s.style === 'swept') top[9] = [hx0 + 10, hy0 - 6];
  out += felt(top, s.hair, { deep: darker(s.hair, 0.4), seed: 22, fuzz: 0.5 });
  if (s.style === 'bun') out += felt([[hx0 - 20, hy0 - headR - 6], [hx0, hy0 - headR - 30], [hx0 + 20, hy0 - headR - 6], [hx0, hy0 - headR + 6]], s.hair, { deep: darker(s.hair, 0.4), seed: 23 });
  if (s.band) out += `<path d="M${hx0 - headR + 4} ${hy0 - 14}Q${hx0} ${hy0 - headR - 8} ${hx0 + headR - 4} ${hy0 - 14}" fill="none" stroke="${s.band}" stroke-width="9" stroke-linecap="round"/>` + running(`M${hx0 - headR + 6} ${hy0 - 15}Q${hx0} ${hy0 - headR - 10} ${hx0 + headR - 6} ${hy0 - 15}`, THREAD, 1.6, [4, 3]);
  // face: bead eyes, cheeks, stitched smile
  const ey = hy0 + 6; const eo = adult ? 20 : 24; const er = adult ? 7 : 8.5;
  for (const sx of [-1, 1]) {
    out += `<circle cx="${hx0 + sx * eo}" cy="${ey}" r="${er}" fill="${INK}"/><circle cx="${hx0 + sx * eo + er * 0.32}" cy="${ey - er * 0.34}" r="${er * 0.38}" fill="#fff"/><circle cx="${hx0 + sx * eo - er * 0.36}" cy="${ey + er * 0.4}" r="${er * 0.17}" fill="#fff" opacity=".7"/>`;
    out += `<ellipse cx="${hx0 + sx * (eo + 14)}" cy="${ey + 18}" rx="${adult ? 10 : 13}" ry="${adult ? 7 : 9}" fill="${CHEEK}" opacity=".8"/>`;
  }
  const my = ey + (adult ? 22 : 26);
  out += pose.smile ? running(`M${hx0 - 18} ${my - 4}Q${hx0} ${my + 20} ${hx0 + 18} ${my - 4}`, '#B04466', 3, [5, 3]) : running(`M${hx0 - 12} ${my}Q${hx0} ${my + 9} ${hx0 + 12} ${my}`, '#B04466', 3, [5, 3]);
  out += '</g>';
  // ponytail (separate swaying group)
  let tail = '';
  if (s.style === 'ponytail') {
    const px = hx0 + headR - 2; const py = hy0 - 16;
    // one soft hank of hair: a rounded, tapering felt bundle with stitched strands, tied with a raspberry band
    const q = (x, y) => [px + 6 + x * 0.7 + y * 0.1, py + y * 0.94];
    const hank = felt([q(-8, -6), q(14, -10), q(34, 6), q(46, 38), q(46, 78), q(34, 110), q(14, 130), q(-4, 124), q(-12, 98), q(-12, 56), q(-12, 16)], s.hair, { deep: darker(s.hair, 0.38), seed: 27, fuzz: 0.5 });
    const strands = [`M${px + 10} ${py + 10}Q${px + 28} ${py + 36} ${px + 32} ${py + 78}Q${px + 32} ${py + 104} ${px + 24} ${py + 118}`, `M${px + 16} ${py + 8}Q${px + 36} ${py + 42} ${px + 40} ${py + 80}`, `M${px + 6} ${py + 22}Q${px + 14} ${py + 62} ${px + 14} ${py + 108}`].map((d, k) => running(d, darker(s.hair, 0.3), 2.6, [9, 5], 0.8 - k * 0.1)).join('');
    const band = `<ellipse cx="${px - 1}" cy="${py + 2}" rx="13" ry="9" fill="${s.tie}" transform="rotate(-24 ${px - 1} ${py + 2})"/>` + running(`M${px - 12} ${py + 6}Q${px - 1} ${py - 6} ${px + 10} ${py - 2}`, THREAD, 1.8, [4, 3]) + knot(px + 1, py + 2, 4, C.marigold.base);
    tail = `<g class="tail" style="transform-origin:${px}px ${py}px">${hank}${strands}${band}</g>`;
  }
  return { out, tail };
}
/** The person as one string (the ponytail first, so it hangs behind her). */
export function personSvg(who, poseName = 'idle') { const { out, tail } = build(who, poseName); return tail + out; }
/** The body and the swaying ponytail apart, so the ponytail can move without the body's filter running again. */
export function personParts(who, poseName = 'idle') { const { out, tail } = build(who, poseName); return { body: out, tail }; }

function satinLock(x, y, ang, len, w, thread, curve) {
  const a = ((ang + 18) * Math.PI) / 180; const dx = Math.sin(a); const dy = Math.cos(a); const nx = dy; const ny = -dx;
  const mid = [x + dx * len * 0.5 + nx * curve, y + dy * len * 0.5 + ny * curve]; const end = [x + dx * len + nx * curve * 1.5, y + dy * len + ny * curve * 1.5];
  const p = (px, py) => `${px.toFixed(1)} ${py.toFixed(1)}`;
  return satin(`M${p(x - nx * w * 0.5, y - ny * w * 0.5)}C${p(mid[0] - nx * w * 0.8, mid[1] - ny * w * 0.8)} ${p(end[0] - nx * w * 0.4, end[1] - ny * w * 0.4)} ${p(end[0], end[1])}C${p(end[0] + nx * w * 0.4, end[1] + ny * w * 0.4)} ${p(mid[0] + nx * w * 0.8, mid[1] + ny * w * 0.8)} ${p(x + nx * w * 0.5, y + ny * w * 0.5)}Z`, 'M');
}

export function lanternSvg(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M-14 -32Q0 -56 14 -32" fill="none" stroke="#5A3A2A" stroke-width="4" stroke-linecap="round"/>${felt([[-16, -30], [16, -30], [18, 22], [-18, 22]], '#FFD38A', { deep: C.marigold.deep, sharp: true, seed: 71, puff: true })}<rect x="-20" y="-36" width="40" height="9" rx="4" fill="#5A3A2A"/><rect x="-20" y="20" width="40" height="9" rx="4" fill="#5A3A2A"/><ellipse cx="0" cy="-2" rx="7" ry="11" fill="#FFF6D0"/></g>`;
}

/** Where the boots and the top of the head are, as fractions of the person box (for placing a figure by its feet). */
export function personMetrics(who, poseName = 'idle') {
  const s = PEOPLE[who] || PEOPLE.audrey; const pose = POSES[poseName] || POSES.idle; const adult = s.kind === 'adult'; const drop = pose.drop || 0;
  const headR = adult ? 46 : 56; const headY = (adult ? 70 : 82) + drop; const neckY = headY + headR - 6; const torsoTop = neckY - 4; const hipY = torsoTop + (adult ? 130 : 108);
  const feet = pose.legs === 'stand' ? hipY + (adult ? 150 : 96) + 12 : pose.legs === 'sit' ? hipY + 46 : hipY + 56;
  const top = headY - headR - 8 - (s.style === 'bun' ? 24 : 0);
  return { feet: feet / PERSON_BOX.h, vis: (feet - top) / PERSON_BOX.h };
}
