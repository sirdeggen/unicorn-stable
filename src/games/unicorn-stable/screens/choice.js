// One real, safe choice a day: two equal cards, a visible consequence, and a way to mend it (DESIGN.md 2.4).
import { applyScene, CARD_SCENES } from '../scenes.js';
import { createScene } from '../scene.js';
import { choiceState, chapterOf } from '../story.js';
import { fbtn, h } from '../ui.js';
import { icon } from '../art/icons.js';

const PIC = { walk: 'walk', wait: 'wait', gentle: 'gentle', sharp: 'stop', more: 'scoop', enough: 'enough', tell: 'tell', quiet: 'quiet', stay: 'stay', rest: 'rest', sorry: 'sorry', walkslow: 'walkslow', back: 'back' };
const PIC_BY_ID = (id, day) => (id === 'walk' && day === 3 ? 'walkslow' : PIC[id] || 'heart');
const tone = (i) => (i ? 'tone-t' : 'tone-r');

export function openChoice(app, { day, then }) {
  const ch = chapterOf(day).choice; const el = h('div', { class: 'screen choice' });
  const def = CARD_SCENES[ch.scene]; const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, def); scene.layout(); el.append(scene.el);
  const cards = h('div', { class: 'ccards' }); el.append(cards);
  const next = fbtn({ name: 'next', label: 'Next', ic: 'next', size: 'main', cls: 'b-next', onPress: () => { app.felt.play('button'); step(); } }); next.hidden = true; el.append(next);
  let phase = 'ask'; let queue = []; let after = null;
  const mood = (m) => { for (const a of scene.actors()) if (a.kind === 'u') { a.rig.setMood(m); } };
  const card = (o, i) => { const b = h('button', { type: 'button', class: `ccard ${tone(i)}`, 'data-btn': `option:${o.id}`, 'aria-label': o.label }, h('span', { class: 'pic', html: icon(PIC_BY_ID(o.id, day), { w: 3 }) }), h('span', { class: 'w' }, o.label)); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pick(o); }); b.addEventListener('click', (e) => { e.stopPropagation(); }); return b; };
  const showCards = (opts) => { cards.replaceChildren(...opts.map(card)); cards.hidden = false; next.hidden = true; };
  const showLines = (lines, fn) => { cards.hidden = true; next.hidden = false; app.say(lines); after = fn; };
  const finish = () => { app.store.update((d) => { d.story.mended[day] = true; }, { now: true }); const settle = ch.settle; if (settle) { phase = 'settle'; showLines([settle], () => then?.()); } else then?.(); };
  const pick = (o) => {
    app.felt.play('button');
    const mending = phase === 'mend'; phase = mending ? 'mend' : 'said';
    if (!mending) app.store.update((d) => { d.story.choices[day] = o.id; }, { now: true });
    app.say(o.say ? [['audrey', o.say]] : [['narrator', o.label]], { who: 'audrey' });
    cards.hidden = true; next.hidden = true;
    setTimeout(() => {
      const harmed = !mending && !!o.mend; const again = mending && day === 1 && o.id === 'walk';
      mood(harmed || again ? 'flinch' : 'glad');
      showLines(o.result, () => {
        if (harmed) { phase = 'mend'; mood(null); showCards(ch.mend ? [ch.mend] : ch.options); } else if (again) { mood(null); showCards(ch.options); } else finish();
      });
    }, o.say ? 900 : 200);
  };
  const step = () => { const f = after; after = null; app.voice.cancel(); f?.(); };
  const state = choiceState(app.store.get(), day);
  app.store.update((d) => { d.story.where = { screen: 'choice', day, card: 0 }; });
  app.chrome.set({ strip: true });
  if (state === 'mend') { phase = 'mend'; showCards(ch.mend ? [ch.mend] : ch.options); } else { app.say([ch.ask]); showCards(ch.options); }
  const off = app.onResize(() => scene.layout());
  return { el, strip: 'bottom', state: () => ({ phase }), destroy() { off(); scene.destroy(); } };
}
