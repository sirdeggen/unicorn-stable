// Small DOM helpers and the felt buttons (CSS-drawn: felt colour, stitched ring, grain).
import { bindPress } from '../../press.js';
import { icon } from './art/icons.js';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v); else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid !== undefined && kid !== null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
export const TONES = { marigold: 'tone-m', raspberry: 'tone-r', teal: 'tone-t', lilac: 'tone-l', cream: 'tone-c', wine: 'tone-w' };

/** A felt stadium button: icon and word. size: 'main' (84 high), 'sec' (64 high). */
export function fbtn({ name, label, ic = null, tone = 'marigold', size = 'main', onPress, cls = '' }) {
  const b = h('button', { type: 'button', class: `fbtn ${TONES[tone]} ${size} ${cls}`, 'data-btn': name }, ic ? h('span', { class: 'ico', html: icon(ic, { color: tone === 'marigold' || tone === 'cream' ? '#3A1E3C' : '#FFF8EA' }) }) : null, h('span', { class: 'lbl' }, label));
  if (onPress) bindPress(b, onPress);
  return b;
}
/** A round felt icon button with an optional word under it. */
export function rbtn({ name, label = '', ic, tone = 'raspberry', size = 64, aria, onPress, cls = '' }) {
  const b = h('button', { type: 'button', class: `rbtn ${TONES[tone]} s${size} ${cls}`, 'data-btn': name, 'aria-label': aria || label || name }, h('span', { class: 'disc', html: icon(ic) }), label ? h('span', { class: 'cap' }, label) : null);
  if (onPress) bindPress(b, onPress);
  return b;
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
