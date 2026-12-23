// The last stitch: the quilt is whole but for one seam, and she sews it in a thread she chooses (DESIGN.md 2.5).
import { CHAPTERS, UI } from '../lines.js';
import { daySquare } from '../art/quilt-art.js';
import { applyScene, endScene } from '../scenes.js';
import { createScene } from '../scene.js';
import { C } from '../art/palette.js';
import { fbtn, h, rbtn } from '../ui.js';

const THREADS = { R: C.raspberry, T: C.teal, M: C.marigold };
export function openFinalStitch(app) {
  const ch = CHAPTERS[5]; const save = app.store.get(); const el = h('div', { class: 'screen final' });
  const def = endScene(6); const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, def); scene.layout(); el.append(scene.el);
  const quilt = h('div', { class: 'whole' }); quilt.append(...[1, 2, 3, 4, 5, 6].map((d) => h('div', { class: 'cellq', html: daySquare(d, save) })));
  const seam = h('div', { class: 'seam' }, h('svg', { viewBox: '0 0 100 4', preserveAspectRatio: 'none', class: 'seamsvg' }));
  seam.innerHTML = '<svg viewBox="0 0 100 4" preserveAspectRatio="none" class="seamsvg" aria-hidden="true"><path class="open" d="M1 2H99" stroke="#FFF1DA" stroke-width="3" stroke-dasharray="1.2 1.8" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path class="sewn" d="M1 2H99" stroke="#D83C78" stroke-width="5" stroke-dasharray="5 4" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="100"/></svg>';
  quilt.append(seam); el.append(quilt);
  const picks = h('div', { class: 'threads' });
  let thread = 'M'; let t = 0; let dir = 1;
  const sewn = () => seam.querySelector('.sewn');
  const draw = (v) => { const len = 100; sewn().style.strokeDasharray = `${v} ${len}`; sewn().style.strokeDashoffset = '0'; };
  draw(0); sewn().style.stroke = THREADS.M.base; sewn().style.transformBox = 'fill-box'; sewn().style.transformOrigin = 'center';
  for (const k of Object.keys(THREADS)) picks.append(rbtn({ name: `thread:${k}`, label: { R: 'Raspberry', T: 'Teal', M: 'Marigold' }[k], ic: 'thread', tone: { R: 'raspberry', T: 'teal', M: 'marigold' }[k], size: 84, cls: k === 'M' ? 'chosen' : '', aria: `${k} thread`, onPress: () => { app.felt.play('button'); thread = k; for (const s of ['R', 'T', 'M']) picks.querySelector(`[data-btn="thread:${s}"]`).classList.toggle('chosen', s === k); sewn().style.stroke = THREADS[k].base; app.say([['narrator', 'Now sew along the seam with your finger.']]); } }));
  el.append(picks);
  const next = fbtn({ name: 'next', label: UI.common.next, ic: 'next', size: 'main', cls: 'b-next', onPress: () => { app.felt.play('button'); app.rest(6, true); } }); next.hidden = true; el.append(next);
  const bounds = () => seam.getBoundingClientRect();
  let down = false; let finished = false;
  const progress = (x, y) => { const r = bounds(); if (Math.abs(y - (r.top + r.height / 2)) > 70) return; const u0 = (x - r.left) / r.width; if (t === 0) { dir = u0 > 0.5 ? -1 : 1; sewn().style.transform = dir === 1 ? '' : 'scaleX(-1)'; } const u = dir === 1 ? u0 : 1 - u0; if (u > t - 0.05 && u < t + 0.35) { t = Math.max(t, Math.min(1, u)); seam.classList.add('started'); draw(t * 100); app.felt.play('sew', { i: Math.floor(t * 9) }); if (t >= 0.97 && !finished) { finished = true; draw(100); app.store.update((d) => { d.story.thread = thread; d.story.finished = true; }, { now: true }); app.say([['narrator', ch.finalStitch.done]]); app.felt.play('solved'); next.hidden = false; app.hold(500); } } };
  seam.addEventListener('pointerdown', (e) => { if (finished) return; down = true; try { seam.setPointerCapture(e.pointerId); } catch { /* mouse */ } progress(e.clientX, e.clientY); });
  seam.addEventListener('pointermove', (e) => { if (down) progress(e.clientX, e.clientY); });
  seam.addEventListener('pointerup', () => { down = false; }); seam.addEventListener('pointercancel', () => { down = false; });
  app.chrome.set({ strip: true }); app.say([['narrator', ch.finalStitch.ask]]);
  const off = app.onResize(() => scene.layout());
  return {
    el, strip: 'top', state: () => ({}), destroy() { off(); scene.destroy(); },
    next: () => { if (finished) return null; const r = bounds(); return { kind: 'drag', from: { x: Math.round(r.left + 4), y: Math.round(r.top + r.height / 2) }, to: { x: Math.round(r.right - 2), y: Math.round(r.top + r.height / 2) }, note: 'sew the seam' }; },
  };
}
