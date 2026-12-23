// Where a day ends: the quilt on a line, the animals in evening light, and three equal choices (DESIGN.md 2.5, 6.6).
import { CHAPTERS, UI } from '../lines.js';
import { daySquare, freeSquare } from '../art/quilt-art.js';
import { applyScene, restScene } from '../scenes.js';
import { createScene } from '../scene.js';
import { dayComplete, restPause } from '../story.js';
import { fbtn, h } from '../ui.js';

/** The quilt hung on a line: the finished day squares, then her free squares. onPick(kind, index). */
export function quiltLine(app, { free = false, onPick } = {}) {
  const save = app.store.get(); const wrap = h('div', { class: `qline${free ? ' all' : ''}` });
  wrap.append(h('div', { class: 'cord', html: '<svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 8 100 2" stroke="#7A5A3A" stroke-width="2.4" fill="none" vector-effect="non-scaling-stroke"/></svg>' }));
  const done = CHAPTERS.filter((c) => dayComplete(save, c.id));
  for (const c of done) {
    const b = h('button', { type: 'button', class: 'sqb', 'data-btn': `square:${c.id}`, 'aria-label': `${c.square}`, html: daySquare(c.id, save) + '<i class="peg l"></i><i class="peg r"></i>' });
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); app.felt.play('button'); onPick?.('day', c.id); }); wrap.append(b);
  }
  if (free) save.quilt.free.forEach((sq, i) => { const b = h('button', { type: 'button', class: 'sqb free', 'data-btn': `free:${i}`, 'aria-label': 'A square you stitched', html: freeSquare(sq, { size: 200 }) + '<i class="peg l"></i><i class="peg r"></i>' }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); app.felt.play('button'); onPick?.('free', i); }); wrap.append(b); });
  wrap.style.setProperty('--n', Math.max(1, wrap.querySelectorAll('.sqb').length));
  return wrap;
}

export function openRest(app, { day, fresh = false }) {
  const ch = CHAPTERS[day - 1]; const el = h('div', { class: 'screen rest' });
  const def = restScene(day); const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, def); scene.layout(); el.append(scene.el);
  el.append(quiltLine(app, { onPick: (k, i) => app.go('jobs', { day: i }) }));
  const next = day < 6 ? fbtn({ name: 'rest-next', label: UI.rest.next, ic: 'next', tone: 'marigold', size: 'main', cls: 'b-r1', onPress: () => { app.felt.play('button'); app.voice.cancel(); app.nextDay(day + 1); } })
    : fbtn({ name: 'rest-next', label: UI.quiltView.days, ic: 'quilt', tone: 'marigold', size: 'main', cls: 'b-r1', onPress: () => { app.felt.play('button'); app.go('quiltview'); } });
  const look = fbtn({ name: 'rest-look', label: UI.rest.look, ic: 'stay', tone: 'teal', size: 'main', cls: 'b-r0', onPress: () => { app.felt.play('button'); explore(true); } });
  const sew = fbtn({ name: 'rest-sew', label: UI.rest.sew, ic: 'sewing', tone: 'raspberry', size: 'main', cls: 'b-r2', onPress: () => { app.felt.play('button'); app.go('sewing'); } });
  const back = fbtn({ name: 'rest-back', label: UI.quilt.back, ic: 'back', tone: 'teal', size: 'main', cls: 'b-r0', onPress: () => { app.felt.play('button'); explore(false); } }); back.hidden = true;
  el.append(look, next, sew, back);
  const taps = [];
  const explore = (on) => { for (const b of [look, next, sew]) b.hidden = on; back.hidden = !on; el.classList.toggle('looking', on); for (const a of scene.actors()) a.el.classList.toggle('hit', on && (a.kind === 'u' || a.who === 'audrey')); };
  let lastTap = 0;
  const tapAnimal = (e) => {
    const a = scene.actors().find((x) => (x.kind === 'u' || x.who === 'audrey') && x.el.contains(e.target)); if (!a) return;
    const key = a.kind === 'u' ? a.id : 'audrey'; const now = Date.now();
    if (a.kind === 'u') { app.felt.play('whicker'); a.rig.setMood('glad'); taps.push(setTimeout(() => a.rig.setMood(null), 1200)); } else { app.felt.play('sew', { i: 5 }); a.setPose('wave'); taps.push(setTimeout(() => a.setPose('idle'), 1400)); }
    if (UI.rest.tap[key] && now - lastTap > 1500) { lastTap = now; app.say([['narrator', UI.rest.tap[key]]]); }
  };
  el.addEventListener('pointerdown', (e) => { if (el.classList.contains('looking')) tapAnimal(e); });
  app.store.update((d) => { d.story.where = { screen: 'rest', day, card: 0 }; }, { now: true });
  app.chrome.set({ strip: true });
  if (restPause(app.session, fresh)) app.say(UI.rest.pause.map((t) => ['narrator', t])); else app.say([['narrator', ch.square]]);
  app.felt.tune(day); app.felt.ambient(null);
  const off = app.onResize(() => scene.layout());
  return { el, strip: 'mid', state: () => ({}), destroy() { off(); taps.forEach(clearTimeout); scene.destroy(); } };
}
