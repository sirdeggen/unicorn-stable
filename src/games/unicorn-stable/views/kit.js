// Shared bits for the puzzle views.
import { h } from '../ui.js';

/** A movable thing: an element with data-piece and an art svg inside. */
export const piece = (id, art, cls = '', attrs = {}) => h('div', { class: `piece ${cls}`, 'data-piece': id, 'data-btn': attrs.btn, ...(attrs.locked ? { 'data-locked': '' } : {}), role: 'button', tabindex: '0', 'aria-label': attrs.label || id, html: art });
export const target = (id, cls = '', attrs = {}) => h('div', { class: `tgt ${cls}`, 'data-target': id, ...attrs });
export const centre = (el, fy = 0.5) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * fy) }; };
