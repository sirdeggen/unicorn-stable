// Story cards, and the single pages that say a few lines over a scene (between jobs, the closing).
import { CHAPTERS } from '../lines.js';
import { aboveCaption, applyScene, CARD_SCENES } from '../scenes.js';
import { createScene } from '../scene.js';
import { fbtn, h } from '../ui.js';

/** A screen that shows scene defs one after another with the lines under them and a Next button. */
export function openPages(app, { pages, day, kind = 'cards', start = 0, then }) {
  const el = h('div', { class: `screen pages ${kind}` });
  let i = start; let scene = null; let key = '';
  const make = (def) => { const s = createScene(app, { view: def.view, tone: def.tone }); applyScene(s, aboveCaption(def)); s.layout(); return s; };
  const show = (n, first = false) => {
    const page = pages[n]; const def = page.def; const k = `${def.view}:${def.tone}`;
    app.store.update((d) => { d.story.where = { screen: kind === 'cards' ? 'cards' : 'jobs', day, card: Math.min(9, n) }; });
    if (first || k !== key) {
      const next = make(def); next.el.classList.add('enter'); el.prepend(next.el); const old = scene; scene = next; key = k;
      if (old) { old.el.classList.add('leave'); setTimeout(() => { old.destroy(); old.el.remove(); }, 420); }
      requestAnimationFrame(() => next.el.classList.remove('enter'));
    } else { scene.clearActors(); applyScene(scene, aboveCaption(def)); scene.layout(); }
    app.say(page.lines); app.felt.play('page');
    const look = pages.slice(n + 1, n + 4).flatMap((p) => p.lines.map((l) => ({ text: l[1], who: l[0] })));
    for (const it of look.slice(0, 3)) app.voice.prepare([it], { who: it.who });
    next.disabled = false;
  };
  const next = fbtn({ name: 'next', label: 'Next', ic: 'next', size: 'main', cls: 'b-next', onPress: () => { app.felt.play('button'); if (i + 1 < pages.length) { i += 1; show(i); } else { app.voice.cancel(); then?.(); } } });
  el.append(next);
  const off = app.onResize(() => scene?.layout());
  app.chrome.set({ strip: true });
  show(i, true);
  return { el, strip: 'bottom', state: () => ({ page: i }), destroy() { off(); scene?.destroy(); } };
}

export function openCards(app, { day, i = 0, then }) {
  const ch = CHAPTERS[day - 1];
  const pages = ch.cards.map((c) => ({ def: CARD_SCENES[c.scene], lines: c.lines }));
  return openPages(app, { pages, day, kind: 'cards', start: i, then });
}
