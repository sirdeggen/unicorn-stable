// One real, safe choice a day: two equal cards, a visible consequence, and a way to mend it (DESIGN.md 2.4).
import { aboveCaption, applyScene, CARD_SCENES } from '../scenes.js';
import { createScene } from '../scene.js';
import { choiceState, chapterOf } from '../story.js';
import { createStroke } from '../input/stroke.js';
import { UI } from '../lines.js';
import { fbtn, h } from '../ui.js';
import { icon } from '../art/icons.js';

const PIC = { walk: 'walk', wait: 'wait', gentle: 'gentle', sharp: 'stop', more: 'scoop', enough: 'enough', tell: 'tell', quiet: 'quiet', stay: 'stay', rest: 'rest', sorry: 'sorry', walkslow: 'walkslow', back: 'back' };
const PIC_BY_ID = (id, day) => (id === 'walk' && day === 3 ? 'walkslow' : PIC[id] || 'heart');
const tone = (i) => (i ? 'tone-t' : 'tone-r');

export function openChoice(app, { day, then }) {
  const ch = chapterOf(day).choice; const el = h('div', { class: 'screen choice' });
  const def = CARD_SCENES[ch.scene]; const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, aboveCaption(def)); scene.layout(); el.append(scene.el);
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
    const afterSay = () => {
      const harmed = !mending && !!o.mend; const again = mending && day === 1 && o.id === 'walk';
      mood(harmed || again ? 'flinch' : 'glad');
      showLines(o.result, () => {
        if (harmed) { phase = 'mend'; mood(null); showCards(ch.mend ? [ch.mend] : ch.options); } else if (again) { mood(null); showCards(ch.options); } else finish();
      });
    };
    // saying sorry to Clover and walking Biscuit are done with a slow, soft stroke
    const needsStroke = mending && ch.mend && ch.mend.id === o.id && (day === 2 || day === 3);
    setTimeout(() => (needsStroke ? stroking(afterSay) : afterSay()), o.say ? 900 : 200);
  };
  let zone = null;
  const stroking = (done) => {
    phase = 'stroke'; const a = scene.actors().find((x) => x.kind === 'u'); if (!a) return done();
    const eb = el.getBoundingClientRect(); const r = a.el.getBoundingClientRect();
    zone = h('div', { class: 'strokezone', 'data-btn': 'stroke', role: 'button', 'aria-label': 'Stroke her neck, slowly', style: { left: `${r.left - eb.left + r.width * 0.2}px`, top: `${r.top - eb.top + r.height * 0.1}px`, width: `${r.width * 0.6}px`, height: `${r.height * 0.7}px` } }); el.append(zone);
    let shown = false; let bonus = 0;
    const st = createStroke({ need: 420, onProgress: (p) => { a.rig.setMood(p > 0.5 ? 'glad' : 'glance'); if (p + bonus / 420 >= 1) fin(); }, onFast: () => { a.rig.setMood('flinch'); setTimeout(() => a.rig.setMood('glance'), 500); if (!shown) { shown = true; app.say([['narrator', UI.stroke.gentle]]); } } });
    const fin = () => { if (!zone) return; zone.remove(); zone = null; a.rig.setMood(null); app.felt.play('sigh'); done(); };
    let moved = false;
    zone.addEventListener('pointerdown', (e) => { e.preventDefault(); moved = false; try { zone.setPointerCapture(e.pointerId); } catch { /* mouse */ } st.start(e.clientX, e.clientY, e.timeStamp); });
    zone.addEventListener('pointermove', (e) => { if (e.buttons || e.pressure) { moved = true; st.move(e.clientX, e.clientY, e.timeStamp); } });
    zone.addEventListener('pointerup', () => { st.end(); if (!moved) { bonus += 90; if (bonus >= 420) fin(); else a.rig.setMood('glance'); app.felt.play('snuffle'); } });
    app.say([['narrator', UI.stroke.gentle]], { speak: false });
  };
  const step = () => { const f = after; after = null; app.voice.cancel(); f?.(); };
  const state = choiceState(app.store.get(), day);
  app.store.update((d) => { d.story.where = { screen: 'choice', day, card: 0 }; });
  app.chrome.set({ strip: true });
  if (state === 'mend') { phase = 'mend'; showCards(ch.mend ? [ch.mend] : ch.options); app.say([['narrator', UI.mendAsk]]); } else { app.say([ch.ask]); showCards(ch.options); }
  const off = app.onResize(() => scene.layout());
  return { el, strip: 'bottom', state: () => ({ phase }), next: () => { if (!zone) return null; const r = zone.getBoundingClientRect(); return { kind: 'tap', from: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }, to: null, note: 'a gentle tap on her neck' }; }, destroy() { off(); scene.destroy(); } };
}
