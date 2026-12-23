// The felt and thread recipes (DESIGN.md 6.3). They make SVG strings and import no DOM, so node can test them.
import { PLUM, THREAD } from './palette.js';

export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rng = (seed = 1) => { let s = (typeof seed === 'string' ? hash(seed) : seed) >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) / 16777216; }; };
const f = (n) => Math.round(n * 10) / 10;

/** Catmull-Rom through points as one smooth cubic path. */
export function smooth(pts, closed = true) {
  const n = pts.length;
  const at = (i) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
/** Dense points along the same smooth curve (steps per segment). */
export function sample(pts, closed = true, steps = 8) {
  const n = pts.length; const out = [];
  const at = (i) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]; const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let s = 0; s < steps; s++) {
      const t = s / steps; const u = 1 - t;
      out.push([u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export const length = (poly, closed = false) => { let L = 0; for (let i = 1; i < poly.length; i++) L += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); if (closed) L += Math.hypot(poly[0][0] - poly[poly.length - 1][0], poly[0][1] - poly[poly.length - 1][1]); return L; };
/** Points spaced `gap` apart along a polyline, each with a unit tangent. */
export function along(poly, gap, closed = false) {
  const pts = closed ? [...poly, poly[0]] : poly; const out = [];
  let acc = 0; let next = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; const seg = Math.hypot(x1 - x0, y1 - y0);
    if (!seg) continue;
    const tx = (x1 - x0) / seg; const ty = (y1 - y0) / seg;
    while (next <= acc + seg) { const t = next - acc; out.push({ x: x0 + tx * t, y: y0 + ty * t, tx, ty }); next += gap; }
    acc += seg;
  }
  return out;
}
const reach = along;

/** Extra points along straight sides, so stitches follow a polygon. */
export function densify(pts, closed = true, step = 6) {
  const out = []; const n = pts.length; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) { const [x0, y0] = pts[i]; const [x1, y1] = pts[(i + 1) % n]; const k = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let j = 0; j < k; j++) out.push([x0 + ((x1 - x0) * j) / k, y0 + ((y1 - y0) * j) / k]); }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
/** A zigzag outline for tags, strips and squares. */
export function pinked(w, h, tooth = 9) {
  let d = 'M0 0';
  const nx = Math.max(2, Math.round(w / (tooth * 2))); const ny = Math.max(2, Math.round(h / (tooth * 2)));
  for (let i = 0; i < nx; i++) d += `L${f(((i + 0.5) * w) / nx)} ${-tooth * 0.6}L${f(((i + 1) * w) / nx)} 0`;
  for (let i = 0; i < ny; i++) d += `L${f(w + tooth * 0.6)} ${f(((i + 0.5) * h) / ny)}L${w} ${f(((i + 1) * h) / ny)}`;
  for (let i = nx; i > 0; i--) d += `L${f(((i - 0.5) * w) / nx)} ${f(h + tooth * 0.6)}L${f(((i - 1) * w) / nx)} ${h}`;
  for (let i = ny; i > 0; i--) d += `L${-tooth * 0.6} ${f(((i - 0.5) * h) / ny)}L0 ${f(((i - 1) * h) / ny)}`;
  return d + 'Z';
}
/** A stadium (pill) path. */
export const stadium = (w, h, r = h / 2) => `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 ${r} 0Z`;
export const roundRect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
export const circlePts = (cx, cy, rx, ry = rx, n = 10, rot = 0) => Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

const shadowAttrs = `stroke="${PLUM}" stroke-opacity="0.4" stroke-linecap="round" fill="none"`;
/** Running stitch: dashes with a shadow stroke offset below (unfiltered) and a thin highlight. */
export function running(d, color, width = 3, dash = [7, 5], opacity = 1) {
  const dd = dash.join(' ');
  return `<g opacity="${opacity}"><path d="${d}" ${shadowAttrs} stroke-width="${width}" stroke-dasharray="${dd}" transform="translate(.8 1.2)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${dd}"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${f(width * 0.3)}" stroke-linecap="round" stroke-dasharray="${dd}" transform="translate(-.5 -.6)"/></g>`;
}
/** Blanket stitch along a polyline: a base thread and L-shaped stitches standing off the edge. */
export function blanket(poly, color, { gap = 11, len = 7, width = 2.4, inward = true, closed = true, seed = 5 } = {}) {
  const r = rng(seed); const sgn = inward ? 1 : -1; let d = '';
  for (const p of reach(poly, gap, closed)) {
    const nx = p.ty * sgn; const ny = -p.tx * sgn; const l = len + (r() - 0.5) * 1.2;
    d += `M${f(p.x - nx * 1.2)} ${f(p.y - ny * 1.2)}L${f(p.x + nx * l)} ${f(p.y + ny * l)}`;
  }
  const base = 'M' + poly.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + (closed ? 'Z' : '');
  return `<g><path d="${d}" ${shadowAttrs} stroke-width="${width}" transform="translate(.8 1.2)"/><path d="${base}" fill="none" stroke="${color}" stroke-width="${f(width * 0.8)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8" stroke-linecap="round" transform="translate(-.5 -.5)"/></g>`;
}
/** French knot, button and sequin (DESIGN.md 6.3 item 7). */
export const knot = (cx, cy, r, color) => `<g><circle cx="${f(cx + 0.7)}" cy="${f(cy + 1)}" r="${r}" fill="${PLUM}" opacity=".35"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${color}"/><circle cx="${f(cx - r * 0.3)}" cy="${f(cy - r * 0.3)}" r="${f(r * 0.35)}" fill="#fff" opacity=".4"/></g>`;
export function button(cx, cy, r, color, { holes = 2, thread = '#F6E3F0' } = {}) {
  const o = r * 0.26; const pts = holes === 4 ? [[-o, -o], [o, -o], [-o, o], [o, o]] : [[-o, -o], [o, o]];
  const cross = holes === 4 ? `M${f(cx - o)} ${f(cy - o)}L${f(cx + o)} ${f(cy + o)}M${f(cx + o)} ${f(cy - o)}L${f(cx - o)} ${f(cy + o)}` : `M${f(cx - o)} ${f(cy - o)}L${f(cx + o)} ${f(cy + o)}M${f(cx + o)} ${f(cy - o)}L${f(cx - o)} ${f(cy + o)}`;
  return `<g><circle cx="${f(cx + 1)}" cy="${f(cy + 1.8)}" r="${r}" fill="${PLUM}" opacity=".4"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${color}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.74)}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="${f(r * 0.14)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="url(#sequin)"/>${pts.map(([x, y]) => `<circle cx="${f(cx + x)}" cy="${f(cy + y)}" r="${f(r * 0.11)}" fill="#241028"/>`).join('')}<path d="${cross}" stroke="${thread}" stroke-width="${f(r * 0.1)}" stroke-linecap="round" fill="none"/></g>`;
}
export const sequin = (cx, cy, r, color) => `<g><circle cx="${f(cx + 0.6)}" cy="${f(cy + 1)}" r="${r}" fill="${PLUM}" opacity=".35"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${color}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="url(#sequin)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.22)}" fill="#241028" opacity=".8"/></g>`;
/** A satin-stitched shape: slanted thread pattern fill, a darker edge and a sheen. thread: R M L T C. */
export function satin(d, thread, { edge = 'rgba(42,15,46,.45)' } = {}) {
  const key = thread.length > 1 ? `h${thread.slice(1)}` : thread;
  return `<g><path d="${d}" fill="url(#satin-${key})" stroke="${edge}" stroke-width="1.2" stroke-linejoin="round"/><path d="${d}" fill="url(#sheen)" style="mix-blend-mode:soft-light"/></g>`;
}
/**
 * A felt piece: the shape in its colour, a puffy light across it, a fine rim, and short fibres standing off the edge.
 * pts are smoothed through; opts.stitch: colour for a blanket stitch inside the edge.
 */
export function felt(pts, fill, { deep = null, closed = true, stitch = null, gap = 10, len = 6, fuzz = 0.5, seed = 3, puff = true, shadow = false, sharp = false, rim = true } = {}) {
  const d = sharp ? `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}${closed ? 'Z' : ''}` : smooth(pts, closed);
  const poly = sharp ? densify(pts, closed, 6) : sample(pts, closed, 5); const r = rng(seed);
  let fibres = '';
  if (fuzz > 0) {
    const step = 5.5 / fuzz;
    for (const p of reach(poly, step, closed)) { const nx = p.ty; const ny = -p.tx; const l = 1.4 + r() * 2.4; const o = (r() - 0.5) * 0.9; fibres += `M${f(p.x + nx * -0.6)} ${f(p.y + ny * -0.6)}l${f(nx * l + o)} ${f(ny * l - o)}`; }
  }
  return `<g>${shadow ? `<path d="${d}" fill="${PLUM}" opacity=".3" transform="translate(2.5 4)"/>` : ''}<path d="${d}" fill="${fill}"/>${fibres ? `<path d="${fibres}" fill="none" stroke="${fill}" stroke-width="1" stroke-linecap="round" opacity=".9"/>` : ''}${puff ? `<path d="${d}" fill="url(#puff)"/>` : ''}${rim ? `<path d="${d}" fill="none" stroke="${deep || PLUM}" stroke-opacity="${deep ? 0.55 : 0.22}" stroke-width="1.3" stroke-linejoin="round"/>` : ''}${stitch ? blanket(poly, stitch, { gap, len, width: 2, inward: true, closed, seed: seed + 1 }) : ''}</g>`;
}
/** Global defs, inserted once into the page: felt filter, puff, sequin, sheen and the satin threads. */
export function defs() {
  const satinP = (id, rot, base, light, dark) => `<pattern id="satin-${id}" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><rect width="2.6" height="2.6" fill="${base}"/><rect width="1.2" height="2.6" fill="${light}"/><rect x="2.1" width=".5" height="2.6" fill="${dark}"/></pattern>`;
  return `<defs>
<filter id="felt" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="wob"/><feDisplacementMap in="SourceGraphic" in2="wob" scale="4" xChannelSelector="R" yChannelSelector="G" result="cut"/><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" result="fib"/><feDisplacementMap in="cut" in2="fib" scale="2.4" xChannelSelector="G" yChannelSelector="B" result="fray"/><feTurbulence type="fractalNoise" baseFrequency="0.9 0.55" numOctaves="3" seed="11" result="wool"/><feColorMatrix in="wool" type="matrix" values="0 0 0 0 0.12 0 0 0 0 0.04 0 0 0 0 0.16 0.9 0 0 0 -0.42" result="woolA"/><feColorMatrix in="wool" type="matrix" values="0 0 0 0 1 0 0 0 0 0.98 0 0 0 0 0.95 0 0.9 0 0 -0.44" result="fluffA"/><feComposite in="woolA" in2="fray" operator="in" result="woolIn"/><feComposite in="fluffA" in2="fray" operator="in" result="fluffIn"/><feMerge><feMergeNode in="fray"/><feMergeNode in="woolIn"/><feMergeNode in="fluffIn"/></feMerge></filter>
<filter id="felt-lite" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="6" xChannelSelector="R" yChannelSelector="G" result="c"/><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="c" in2="n" scale="2.6" xChannelSelector="G" yChannelSelector="B"/></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<radialGradient id="puff" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${PLUM}" stop-opacity=".3"/></radialGradient>
<radialGradient id="sequin" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${PLUM}" stop-opacity=".18"/></linearGradient>
${satinP('R', 62, '#d83c78', '#f06a9b', '#8c1f4e')}${satinP('M', -70, '#f2b31f', '#ffd966', '#b07c08')}${satinP('L', 80, '#b79ae3', '#dccbf6', '#7b5db0')}${satinP('T', 70, '#1f9aa6', '#7fd3d8', '#0f5f6b')}${satinP('C', 75, '#fff1da', '#ffffff', '#e8d2b0')}
</defs>`;
}
export { THREAD };

/** A satin pattern for any hex thread colour (Plum's manes), as a <pattern> string to add to the page defs. */
export function satinDef(hex, rot = 62) {
  const mixc = (c, t, to) => { const n = parseInt(c.slice(1), 16); const m = parseInt(to.slice(1), 16); const ch = (sh) => Math.round(((n >> sh) & 255) + ((((m >> sh) & 255) - ((n >> sh) & 255)) * t)); return `#${[16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, '0')).join('')}`; };
  return `<pattern id="satin-h${hex.slice(1)}" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><rect width="2.6" height="2.6" fill="${hex}"/><rect width="1.2" height="2.6" fill="${mixc(hex, 0.4, '#FFFFFF')}"/><rect x="2.1" width=".5" height="2.6" fill="${mixc(hex, 0.4, '#2A0F2E')}"/></pattern>`;
}
