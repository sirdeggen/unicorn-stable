// The patch bench: stitch a square to sew onto the quilt (DESIGN.md 5.2).
import { freeSquare } from '../art/quilt-art.js';
import { icon } from '../art/icons.js';
import { SHAPES, BACKS, PATCH_ITEMS_MAX, PATCH_POINTS_MAX, FREE_MAX } from '../save.js';
import { UI } from '../lines.js';
import { fbtn, h, rbtn } from '../ui.js';

const COLS = ['#D83C78', '#1F9AA6', '#F2B31F', '#B79AE3', '#FFF1DA', '#7A2F66'];
const BACK_COL = { R: '#D83C78', T: '#1F9AA6', L: '#B79AE3', M: '#F2B31F', C: '#FFF1DA' };
export function openPatch(app) {
  const el = h('div', { class: 'screen patchbench' }); el.append(h('div', { class: 'room' }, h('div', { class: 'rtable' })));
  const sq = app.store.get().quilt.draft ? JSON.parse(JSON.stringify(app.store.get().quilt.draft)) : { bg: 'R', items: [] }; const undo = []; let tool = 'thread'; let color = COLS[4]; let shape = 'heart'; let drawing = null; let down = false; let dragIt = null;
  const hoop = h('div', { class: 'phoop' }); const art = h('div', { class: 'part' }); hoop.append(art); el.append(hoop);
  const draw = () => { art.innerHTML = freeSquare(sq, { size: 400 }); };
  // the patch she is stitching is kept as she goes, so Back, Home or a reload does not lose it
  const keepDraft = () => app.store.update((d) => { d.quilt.draft = sq.items.length || sq.bg !== 'R' ? JSON.parse(JSON.stringify(sq)) : null; });
  const snap = () => { undo.push(JSON.stringify(sq)); if (undo.length > 40) undo.shift(); };
  const ptOf = (e) => { const r = art.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  hoop.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-btn]')) return; const [x, y] = ptOf(e); down = true; try { hoop.setPointerCapture(e.pointerId); } catch { /* mouse */ }
    if (sq.items.length >= PATCH_ITEMS_MAX) return app.say([['narrator', UI.patchTools.thread]], { speak: false });
    snap();
    if (tool === 'thread') { drawing = { t: 'thread', pts: [[x, y]], c: color }; sq.items.push(drawing); }
    else if (tool === 'felt') { dragIt = { t: 'felt', shape, x, y, s: 1, r: 0, c: color }; sq.items.push(dragIt); app.felt.play('sew', { i: 3 }); }
    else { sq.items.push({ t: tool === 'buttons' ? 'button' : 'sequin', x, y, s: 1, c: color, h: 2 }); dragIt = sq.items[sq.items.length - 1]; app.felt.play('hook'); }
    draw();
  });
  hoop.addEventListener('pointermove', (e) => {
    if (!down) return; const [x, y] = ptOf(e);
    if (drawing) { const last = drawing.pts[drawing.pts.length - 1]; const total = sq.items.filter((i) => i.t === 'thread').reduce((n, i) => n + i.pts.length, 0); if (Math.hypot(x - last[0], y - last[1]) > 0.012 && total < PATCH_POINTS_MAX) { drawing.pts.push([x, y]); draw(); } }
    else if (dragIt) { dragIt.x = x; dragIt.y = y; draw(); }
  });
  const end = () => { down = false; if (drawing && drawing.pts.length < 2) { sq.items.pop(); undo.pop(); draw(); } drawing = null; dragIt = null; keepDraft(); };
  hoop.addEventListener('pointerup', end); hoop.addEventListener('pointercancel', end);
  const last = () => [...sq.items].reverse().find((i) => i.t !== 'thread');
  const tools = h('div', { class: 'ptools' });
  const tbtn = (k, label, ic) => { const b = fbtn({ name: `tool:${k}`, label, ic, tone: 'raspberry', size: 'sec', cls: 'tl', onPress: () => { app.felt.play('button'); tool = k; sync(); } }); return b; };
  const toolBtns = { thread: tbtn('thread', UI.patchTools.thread, 'thread'), felt: tbtn('felt', UI.patchTools.felt, 'heart'), buttons: tbtn('buttons', UI.patchTools.buttons, 'button'), sequins: tbtn('sequins', UI.patchTools.sequins, 'sequin') };
  tools.append(...Object.values(toolBtns));
  const sizes = h('div', { class: 'psizes' }, ...[['small', 0.7], ['middle', 1.1], ['big', 1.7]].map(([k, v]) => fbtn({ name: `size:${k}`, label: UI.patchTools[k], tone: 'teal', size: 'sec', onPress: () => { const it = last(); if (it) { snap(); it.s = v; draw(); keepDraft(); } } })), fbtn({ name: 'turn', label: UI.patchTools.turn, ic: 'turn', tone: 'teal', size: 'sec', onPress: () => { const it = last(); if (it && it.t === 'felt') { snap(); it.r = (it.r + 45) % 360; draw(); keepDraft(); } } }));
  const shapes = h('div', { class: 'pshapes' }, ...SHAPES.map((k) => { const b = h('button', { type: 'button', class: 'swatch shp', 'data-btn': `shape:${k}`, 'aria-label': k, html: icon(k, { color: '#3A1E3C', shadow: '#FFF1DA' }) }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); shape = k; app.felt.play('button'); sync(); }); return b; }));
  const colors = h('div', { class: 'pcolors' }, ...COLS.map((c) => { const b = h('button', { type: 'button', class: 'swatch', 'data-btn': `color:${c}`, 'aria-label': `thread ${c}`, style: { background: c } }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); color = c; app.felt.play('button'); sync(); }); return b; }));
  const backs = h('div', { class: 'pbacks' }, ...BACKS.map((k) => { const b = h('button', { type: 'button', class: 'swatch', 'data-btn': `back:${k}`, 'aria-label': `backing ${k}`, style: { background: BACK_COL[k] } }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); snap(); sq.bg = k; app.felt.play('button'); draw(); keepDraft(); sync(); }); return b; }));
  const keep = fbtn({ name: 'keep', label: UI.sewing.keep, ic: 'keep', tone: 'marigold', size: 'main', cls: 'b-keep', onPress: () => { app.felt.play('button'); if (app.store.get().quilt.free.length >= FREE_MAX) return app.say([['narrator', UI.sewingMore.patchFull]]); app.store.update((d) => { d.quilt.free.push(JSON.parse(JSON.stringify(sq))); d.quilt.draft = null; }, { now: true }); app.felt.play('square'); app.go('quiltview'); } });
  const back = rbtn({ name: 'back', label: UI.sewingMore.back, ic: 'back', tone: 'lilac', size: 84, aria: 'Back', onPress: () => { app.felt.play('button'); app.go('sewing'); }, cls: 'b-back sewback' });
  el.append(tools, sizes, shapes, colors, backs, keep, back);
  const sync = () => { for (const [k, b] of Object.entries(toolBtns)) b.classList.toggle('on', k === tool); shapes.hidden = tool !== 'felt'; for (const c of colors.children) c.classList.toggle('on', c.dataset.btn === `color:${color}`); for (const c of shapes.children) c.classList.toggle('on', c.dataset.btn === `shape:${shape}`); };
  const undoFn = () => { const p = undo.pop(); if (!p) return; const o = JSON.parse(p); sq.bg = o.bg; sq.items = o.items; draw(); keepDraft(); sync(); };
  app.chrome.set({ undo: true, strip: false }, { undo: undoFn });
  draw(); sync();
  return { el, strip: 'top', state: () => ({}), destroy() { app.chrome.set({}); } };
}
