// A day is sewn into a square, from what she actually did (DESIGN.md 5.1, 6.9).
import { CHAPTERS } from '../lines.js';
import { daySquare } from '../art/quilt-art.js';
import { applyScene, endScene } from '../scenes.js';
import { createScene } from '../scene.js';
import { fbtn, h } from '../ui.js';

export function openSquare(app, { day }) {
  const ch = CHAPTERS[day - 1]; const el = h('div', { class: 'screen square' });
  const def = endScene(day); const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, def); scene.clearActors(); scene.layout(); el.append(scene.el);
  const hoop = h('div', { class: 'hoop' }, h('div', { class: 'sqwrap', html: daySquare(day, app.store.get()) }), h('i', { class: 'needle' }));
  el.append(hoop);
  // one Audrey, kneeling at the hoop with the day's animal looking on
  scene.unicorn({ id: ['thimble', 'clover', 'biscuit', 'maple', 'thimble', 'thimble'][day - 1], facts: ['easy'], pos: { l: [15, 94, 31], p: [20, 90, 22] } });
  scene.person({ who: 'audrey', pose: 'kneel', pos: { l: [86, 96, 36], p: [80, 94, 22] } });
  const next = fbtn({ name: 'next', label: 'Next', ic: 'next', size: 'main', cls: 'b-next', onPress: () => { app.felt.play('button'); app.rest(day, true); } }); next.hidden = true; el.append(next);
  let done = false;
  const finish = () => { if (done) return; done = true; hoop.classList.add('skip'); next.hidden = false; };
  el.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-btn]')) finish(); });
  const t = setTimeout(finish, 6200);
  app.chrome.set({ strip: true }); app.say([['narrator', ch.square]]); app.felt.play('square'); app.felt.tune(day);
  const off = app.onResize(() => scene.layout());
  return { el, strip: 'bottom', state: () => ({}), destroy() { clearTimeout(t); off(); scene.destroy(); } };
}
