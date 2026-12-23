// The quilt: every square she has sewn, hung in the stable yard, and each one a way back into that day (DESIGN.md 5.1).
import { UI } from '../lines.js';
import { freeSquare } from '../art/quilt-art.js';
import { applyScene, endScene } from '../scenes.js';
import { createScene } from '../scene.js';
import { daysFinished } from '../save.js';
import { fbtn, h, rbtn } from '../ui.js';
import { icon } from '../art/icons.js';
import { quiltLine } from './rest.js';

export function openQuiltView(app) {
  const save = app.store.get(); const el = h('div', { class: 'screen quiltview' }); const n = daysFinished(save);
  const def = { view: 'barn-ext', tone: 4, cam: { x: 0, y: 0, z: 1 }, actors: [{ t: 'u', id: 'thimble', facts: [n > 3 ? 'easy' : 'wary'], pos: { l: [14, 94, 40], p: [20, 96, 30] }, flip: false }] };
  const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, def); scene.layout(); el.append(scene.el);
  void endScene;
  if (n === 0 && !save.quilt.free.length) {
    el.append(h('div', { class: 'hoopnote' }, h('div', { class: 'hoopring', html: icon('sewing', { color: '#FFF8EA', w: 3 }) }), h('p', {}, UI.quiltView.first)));
    app.chrome.set({ strip: false });
  } else {
    el.append(quiltLine(app, { free: true, onPick: (k, i) => (k === 'day' ? app.go('jobs', { day: i }) : bigFree(i)) }));
    app.chrome.set({ strip: false });
  }
  const bigFree = (i) => {
    const box = h('div', { class: 'card sheet' }, h('div', { class: 'bigsq', html: freeSquare(app.store.get().quilt.free[i], { size: 320 }) }),
      h('div', { class: 'two' }, fbtn({ name: 'takeoff', label: UI.quiltView.takeOff, ic: 'close', tone: 'raspberry', size: 'sec', onPress: () => { app.felt.play('button'); ov.close(); ask(i); } }), fbtn({ name: 'close', label: UI.common.close, ic: 'back', tone: 'teal', size: 'sec', onPress: () => { app.felt.play('button'); ov.close(); } })));
    const ov = app.overlay('confirm', box);
  };
  const ask = (i) => {
    const box = h('div', { class: 'card ask' }, h('p', { class: 'q' }, UI.quiltView.takeOffAsk), h('div', { class: 'two' },
      fbtn({ name: 'confirm-yes', label: UI.quiltView.takeOffYes, ic: 'close', tone: 'raspberry', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); app.store.update((d) => { d.quilt.free.splice(i, 1); }, { now: true }); app.go('quiltview', {}, { instant: true }); } }),
      fbtn({ name: 'confirm-no', label: UI.quiltView.takeOffNo, ic: 'back', tone: 'teal', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); } })));
    const ov = app.overlay('confirm', box); app.say([['narrator', UI.quiltView.takeOffAsk]]);
  };
  el.append(rbtn({ name: 'back', label: UI.quilt.back, ic: 'back', tone: 'lilac', size: 84, aria: UI.quilt.back, onPress: () => { app.felt.play('button'); app.go('title'); }, cls: 'b-back' }));
  app.store.update((d) => { d.story.where = { screen: 'quilt', day: Math.min(6, d.story.day), card: 0 }; });
  const off = app.onResize(() => scene.layout());
  return { el, strip: 'top', state: () => ({}), destroy() { off(); scene.destroy(); } };
}
