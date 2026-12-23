// Free play: the sewing room, where Plum the felt unicorn tries on clothes (DESIGN.md 5.2).
import { satinDef } from '../art/felt.js';
import { icon } from '../art/icons.js';
import { C } from '../art/palette.js';
import { UI } from '../lines.js';
import { createUnicornRig } from '../rig.js';
import { plumSpec } from '../art/unicorn.js';
import { LISTS, STARTER, copyLook, findOption, lookSpec, randomLook, sameLook, tidyExtras } from '../wardrobe-data.js';
import { OUTFITS_MAX } from '../save.js';
import { fbtn, h, rbtn } from '../ui.js';

const TABS = [['coat', UI.wardrobe.coat, 'heart'], ['maneColor', UI.wardrobe.maneColor, 'thread'], ['maneStyle', UI.wardrobe.maneStyle, 'ribbon'], ['horn', UI.wardrobe.horn, 'star'], ['wings', UI.wardrobe.wings, 'flower'], ['cutie', UI.wardrobe.cutie, 'moon'], ['extras', UI.wardrobe.extras, 'button']];
const EMBLEM = { maneStyle: { flow: 'thread', curl: 'turn', braid: 'ribbon', fluff: 'flower', pigtails: 'heart', buns: 'star' }, horn: {}, wings: {}, cutie: { heart: 'heart', stars: 'star', comet: 'next', flower: 'flower', moon: 'moon', gem: 'weight', rainbow: 'quilt', cupcake: 'apple' }, extras: { crown: 'star', bow: 'ribbon', garland: 'flower', necklace: 'button', socks: 'ribbon', glasses: 'heart', cape: 'blanket', dapples: 'sequin' } };

// the sewing room: spools hung on a cord, a shelf with a pincushion and a row of thread, drawn flat and stitched like everything else
const spool = (x, y, c) => `<g transform="translate(${x} ${y})"><rect x="-18" y="-24" width="36" height="8" rx="3" fill="#E8D2B0"/><rect x="-18" y="16" width="36" height="8" rx="3" fill="#E8D2B0"/><rect x="-14" y="-16" width="28" height="32" fill="${c}"/><path d="M-14 -8H14M-14 0H14M-14 8H14" stroke="#FFF1DA" stroke-opacity=".5" stroke-width="2" stroke-dasharray="5 4"/></g>`;
const ROOM_PROPS = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M300 20Q500 70 760 20" stroke="#B98A56" stroke-width="5" fill="none"/>${[[360, 66, '#D83C78'], [450, 86, '#1F9AA6'], [545, 88, '#F2B31F'], [640, 76, '#B79AE3'], [720, 48, '#D83C78']].map(([x, y, c]) => `<path d="M${x} ${y - 46}V${y - 24}" stroke="#E8D2B0" stroke-width="3"/>${spool(x, y, c)}`).join('')}<g transform="translate(0 -70)"><rect x="60" y="360" width="250" height="14" rx="5" fill="#B98A56"/><rect x="80" y="372" width="10" height="26" fill="#8A5A3A"/><rect x="280" y="372" width="10" height="26" fill="#8A5A3A"/>${[[110, '#D83C78'], [150, '#F2B31F'], [190, '#1F9AA6']].map(([x, c]) => spool(x, 334, c)).join('')}<ellipse cx="250" cy="346" rx="34" ry="22" fill="#D83C78"/><path d="M222 342Q250 322 278 342" stroke="#FFD966" stroke-width="3" stroke-dasharray="5 4" fill="none"/>${[[236, 332], [256, 326], [270, 338]].map(([x, y]) => `<path d="M${x} ${y}l0 -18" stroke="#FFF1DA" stroke-width="2.4"/><circle cx="${x}" cy="${y - 20}" r="4.5" fill="#F2B31F"/>`).join('')}</g></svg>`;

/** Make sure the page knows the thread colours of a mane. */
export function ensureThreads(app, hexes) {
  const defs = app.stage.querySelector('.defs defs'); if (!defs) return;
  for (const hex of hexes) if (!defs.querySelector(`#satin-h${hex.slice(1)}`)) defs.insertAdjacentHTML('beforeend', satinDef(hex));
}
export const miniLook = (look) => { const c = findOption('coat', look.coat) || { base: '#FFF1DA' }; const m = findOption('maneColor', look.maneColor) || { threads: ['#D46A8C'] }; const hn = findOption('horn', look.horn) || { color: '#F2B31F' };
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 30Q4 36 8 52Q18 46 22 34Z" fill="${m.threads[0]}"/><path d="M16 22Q8 30 14 44Q22 36 26 26Z" fill="${m.threads[m.threads.length - 1]}"/><ellipse cx="32" cy="36" rx="17" ry="15" fill="${c.base}" stroke="#7A2F66" stroke-opacity=".4"/><path d="M26 24L32 4L38 24Z" fill="${hn.color}" stroke="#B07C08" stroke-width="1"/><circle cx="38" cy="34" r="2.6" fill="#241028"/><ellipse cx="30" cy="42" rx="4" ry="2.6" fill="#F4A1C2"/><path d="M22 22L18 10L28 18Z" fill="${c.base}" stroke="#7A2F66" stroke-opacity=".4"/></svg>`; };

export function openSewing(app) {
  const save = app.store.get(); let look = copyLook(save.wardrobe.look); const undo = []; let tab = 'coat'; let selPeg = -1;
  const el = h('div', { class: 'screen sewing' });
  const room = h('div', { class: 'room' }, h('div', { class: 'rwin' }), h('div', { class: 'rprops', html: ROOM_PROPS }), h('div', { class: 'rtable' })); el.append(room);
  const stand = h('div', { class: 'plum' }); el.append(stand);
  let rig = null;
  const build = () => {
    const spec = lookSpec(look); ensureThreads(app, spec.mane);
    const next = createUnicornRig(plumSpec(spec), { facts: ['easy'], mood: null });
    next.off = app.ticker.add((dt) => next.tick(dt)); next.el.classList.add('plumrig');
    const old = rig; rig = next; stand.append(next.el); next.settle();
    if (old) { old.off(); old.el.remove(); }
  };
  const persist = () => app.store.update((d) => { d.wardrobe.look = copyLook(look); d.story.where = { screen: 'sewing', day: Math.min(6, d.story.day), card: 0 }; });
  const change = (fn) => { undo.push(copyLook(look)); if (undo.length > 30) undo.shift(); fn(look); persist(); build(); renderPanel(); app.felt.play('sew', { i: undo.length }); };
  const panel = h('div', { class: 'opanel' }); const tabs = h('div', { class: 'tabs' }); const grid = h('div', { class: 'ogrid' });
  const patchBtn = fbtn({ name: 'patchbench', label: UI.sewing.patch, ic: 'quilt', tone: 'teal', size: 'sec', cls: 'b-patch', onPress: () => { app.felt.play('button'); app.go('patch'); } });
  panel.append(tabs, grid, patchBtn); el.append(panel);
  const tabBtn = (k, label, ic) => { const b = h('button', { type: 'button', class: `tab${tab === k ? ' on' : ''}`, 'data-btn': `tab:${k}`, 'aria-label': label }, h('span', { class: 'ti', html: icon(ic, { w: 3.4, color: tab === k ? '#3A1E3C' : '#FFF8EA' }) }), h('span', { class: 'tl' }, label)); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); app.felt.play('button'); tab = k; renderPanel(); }); return b; };
  const optBtn = (cat, o) => {
    const on = cat === 'extras' ? look.extras.includes(o.id) : look[cat] === o.id;
    const sw = cat === 'coat' ? `<i style="background:${o.base}"></i>` : cat === 'maneColor' ? `<i style="background:linear-gradient(90deg,${o.threads.join(',')})"></i>` : cat === 'horn' ? `<i style="background:${o.color}"></i>` : `<span class="em">${icon(EMBLEM[cat]?.[o.id] || (cat === 'wings' ? 'flower' : cat === 'horn' ? 'star' : 'heart'), { color: '#3A1E3C', shadow: '#FFF1DA', w: 3.4 })}</span>`;
    const b = h('button', { type: 'button', class: `opt${on ? ' on' : ''}`, 'data-btn': `opt:${cat}:${o.id}`, 'aria-label': o.label, 'aria-pressed': String(on) }, h('span', { class: 'sw', html: sw }), h('span', { class: 'ol' }, o.label.replace(/ (coat|mane|horn|wings|mark)$/i, '')));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); change((l) => { if (cat === 'extras') l.extras = tidyExtras(l.extras.includes(o.id) ? l.extras.filter((x) => x !== o.id) : [...l.extras, o.id]); else l[cat] = o.id; }); }); return b;
  };
  const renderPanel = () => {
    tabs.replaceChildren(...TABS.map(([k, l, ic]) => tabBtn(k, l, ic)));
    const mix = h('button', { type: 'button', class: 'tab', 'data-btn': 'mix', 'aria-label': UI.sewing.mix }, h('span', { class: 'ti', html: icon('mix', { w: 3.4 }) }), h('span', { class: 'tl' }, UI.sewing.mix));
    mix.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); app.felt.play('button'); change((l) => { Object.assign(l, randomLook()); }); }); tabs.append(mix);
    grid.replaceChildren(...LISTS[tab].map((o) => optBtn(tab, o)));
  };
  // pegs: outfits she has kept
  const pegs = h('div', { class: 'pegs' }); const keep = fbtn({ name: 'keep', label: UI.sewing.keep, ic: 'keep', tone: 'marigold', size: 'main', cls: 'b-keep', onPress: () => { app.felt.play('button'); const o = app.store.get().wardrobe.outfits; if (o.some((x) => sameLook(x, look))) return app.say([['narrator', UI.sewingMore.already]]); if (o.length >= OUTFITS_MAX) return app.say([['narrator', UI.sewingMore.full]]); app.store.update((d) => { d.wardrobe.outfits.push(copyLook(look)); }, { now: true }); renderPegs(); app.say([['narrator', UI.sewingMore.kept]]); } });
  const takeOff = fbtn({ name: 'pegoff', label: UI.wardrobe.takeOffPeg, ic: 'close', tone: 'raspberry', size: 'sec', cls: 'b-peg', onPress: () => { app.felt.play('button'); askPeg(); } }); takeOff.hidden = true;
  const askPeg = () => { const box = h('div', { class: 'card ask' }, h('p', { class: 'q' }, UI.wardrobe.takeOffPegAsk), h('div', { class: 'two' }, fbtn({ name: 'confirm-yes', label: UI.wardrobe.yes, ic: 'close', tone: 'raspberry', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); app.store.update((d) => { d.wardrobe.outfits.splice(selPeg, 1); }, { now: true }); selPeg = -1; renderPegs(); } }), fbtn({ name: 'confirm-no', label: UI.wardrobe.no, ic: 'back', tone: 'teal', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); } }))); const ov = app.overlay('confirm', box); };
  const renderPegs = () => {
    const outfits = app.store.get().wardrobe.outfits; pegs.replaceChildren(...(outfits.length ? [h('div', { class: 'pegrail' })] : []), ...outfits.map((o, i) => { const b = h('button', { type: 'button', class: `peg${i === selPeg ? ' on' : ''}`, 'data-btn': `peg:${i}`, 'aria-label': `Outfit ${i + 1}`, html: miniLook(o) }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); app.felt.play('button'); selPeg = i === selPeg ? -1 : i; if (selPeg >= 0) change((l) => { Object.assign(l, copyLook(o)); }); else renderPegs(); renderPegs(); }); return b; }));
    takeOff.hidden = selPeg < 0;
  };
  const back = rbtn({ name: 'back', label: UI.sewingMore.back, ic: 'back', tone: 'lilac', size: 84, aria: 'Back', onPress: () => { app.felt.play('button'); app.go('title'); }, cls: 'b-back sewback' });
  el.append(pegs, keep, takeOff, back);
  // a touch on Plum: the horn chimes, an ear flicks, the tail swishes, the wings flutter
  stand.addEventListener('pointerdown', (e) => {
    if (!rig) return; const r = rig.el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
    if (x > 0.7 && y < 0.34) { app.felt.play('sew', { i: 6 + Math.floor(Math.random() * 3) }); rig.setMood('glad'); } else if (x < 0.22) { rig.setMood('glad'); app.felt.play('whicker'); } else { app.felt.play('snuffle'); rig.setMood('glance'); }
    setTimeout(() => rig.setMood(null), 900);
  });
  const undoFn = () => { const l = undo.pop(); if (!l) return; look = l; persist(); build(); renderPanel(); };
  app.chrome.set({ undo: true, strip: false }, { undo: undoFn });
  app.store.update((d) => { d.story.where = { screen: 'sewing', day: Math.min(6, d.story.day), card: 0 }; });
  app.felt.ambient(null);
  build(); renderPanel(); renderPegs();
  return { el, strip: 'top', state: () => ({}), destroy() { rig?.off(); app.chrome.set({}); } };
}
void C; void STARTER;
