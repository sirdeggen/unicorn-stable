// The title: a living illustration of the barn as she left it (DESIGN.md 6.10).
import { bindPress } from '../../../press.js';
import { felt, knot, running, circlePts } from '../art/felt.js';
import { C, THREAD } from '../art/palette.js';
import { daysFinished, hasStory } from '../save.js';
import { CHAPTERS, UI } from '../lines.js';
import { createScene } from '../scene.js';
import { fbtn, h, rbtn } from '../ui.js';
import { icon } from '../art/icons.js';

/** What the barn looks like after this many finished days. Positions are [x, feetY, height] in percent, landscape l and portrait p. */
export function titleState(level) {
  const A = (pose, l, p) => ({ t: 'p', who: 'audrey', pose, pos: { l: [l[0] * 0.64, l[1], l[2]], p: [p[0], Math.min(p[1], 76), p[2]] } });
  // Thimble stands in the doorway, large, with her hooves above the row of buttons
  const T = (facts, l, p, o = {}) => ({ t: 'u', id: 'thimble', facts, pos: { l: [l[0], Math.min(l[1], 84), Math.min(Math.round(l[2] * 1.3), 42)], p: [p[0], Math.min(p[1], 76), p[2]] }, ...o });
  switch (level) {
    case 0: return { view: 'barn-ext', tone: 1, actors: [T(['scared'], [56, 82, 30], [52, 81, 26], { flip: true }), A('lantern', [18, 93, 30], [24, 86, 25])] };
    case 1: return { view: 'barn-ext', tone: 1, actors: [T(['wary'], [51, 82, 36], [52, 81, 28], { flip: true }), A('sit', [17, 94, 30], [22, 94, 25])] };
    case 2: return { view: 'barn-ext', tone: 2, actors: [T(['wary'], [56, 84, 38], [56, 82, 29], { flip: true, mood: 'glance' }), A('hold', [20, 93, 30], [24, 86, 25])] };
    case 3: return { view: 'barn-ext', tone: 3, actors: [T(['wary'], [62, 87, 40], [60, 84, 30], { flip: true }), A('carry', [30, 93, 30], [34, 86, 25])] };
    case 4: return { view: 'barn-ext', tone: 4, actors: [{ t: 'u', id: 'maple', facts: ['sore'], pos: { l: [82, 85, 40], p: [80, 84, 30] }, flip: true }, T(['easy'], [58, 88, 36], [56, 86, 28], { flip: true }), A('idle', [30, 93, 30], [28, 86, 25])] };
    case 5: return { view: 'barn-ext', tone: 5, actors: [T(['easy'], [58, 88, 38], [58, 86, 29], { flip: true }), A('stroke', [38, 93, 30], [34, 86, 25])] };
    default: return { view: 'barn-ext', tone: 3, actors: [T(['easy'], [66, 90, 46], [60, 88, 34], { flip: true, mood: 'glad' }), A('glad', [24, 93, 30], [26, 86, 25])] };
  }
}

function banner() {
  const head = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${felt(circlePts(0, 0, 34, 30, 9, 1), C.lilac.base, { deep: C.lilac.deep, seed: 3 })}${felt([[-9, -24], [9, -24], [3, -66]], '#FFF1DA', { sharp: true, seed: 4, deep: C.cream.deep })}${felt([[-26, -20], [-30, -50], [-12, -30]], C.lilac.base, { sharp: true, seed: 5, deep: C.lilac.deep })}<circle cx="10" cy="-2" r="6" fill="#241028"/><circle cx="12" cy="-4" r="2" fill="#fff"/><ellipse cx="14" cy="14" rx="7" ry="4" fill="#F4A1C2"/></g>`;
  const body = [[110, 84], [550, 76], [990, 84], [1000, 296], [550, 322], [100, 296]];
  return `<svg viewBox="0 0 1100 380" class="bsvg" role="img" aria-label="${UI.title.name}"><g filter="url(#felt)"><path d="M92 6L170 84M1008 6L930 84" stroke="#F2B31F" stroke-width="7" stroke-linecap="round"/>${felt(body, C.raspberry.base, { deep: C.raspberry.deep, seed: 21, stitch: '#FFF1DA', gap: 15, len: 8, shadow: true })}${head(70, 196, false)}${head(1030, 196, true)}</g><g font-family="Sniglet,sans-serif" font-weight="800" font-size="150" text-anchor="middle" textLength="780"><text x="552" y="228" textLength="780" lengthAdjust="spacingAndGlyphs" fill="#2A0F2E" opacity=".45">${UI.title.name}</text><text x="550" y="222" textLength="780" lengthAdjust="spacingAndGlyphs" fill="url(#satin-M)" stroke="#8C1F4E" stroke-width="3" stroke-dasharray="14 7" paint-order="stroke">${UI.title.name}</text></g><g class="bknots">${knot(130, 112, 7, '#FFD966')}${knot(970, 112, 7, '#FFD966')}</g></svg>`;
}

export function openTitle(app) {
  const save = app.store.get(); const level = daysFinished(save); const story = hasStory(save);
  const st = titleState(level);
  const el = h('div', { class: 'screen title', 'data-level': level });
  const scene = createScene(app, { view: st.view, tone: st.tone });
  for (const a of st.actors) { if (a.t === 'u') scene.unicorn(a); else scene.person(a); }
  el.append(scene.el, h('div', { class: 'banner', html: banner() }));
  const where = save.story.where; const day = Math.min(6, save.story.day);
  const sub = where?.screen === 'sewing' ? UI.title.sewing : `Day ${day}: ${CHAPTERS[day - 1].title}`;
  const main = story
    ? fbtn({ name: 'continue', label: UI.title.continue, ic: 'next', size: 'main', cls: 'b-main', onPress: () => { app.felt.play('button'); app.resume(); } })
    : fbtn({ name: 'begin', label: UI.title.begin, ic: 'next', size: 'main', cls: 'b-main', onPress: () => { app.felt.play('button'); app.begin(); } });
  if (story) { main.classList.add('has-sub'); main.append(h('span', { class: 'sub' }, sub)); }
  const btns = [main];
  if (story) btns.push(fbtn({ name: 'newgame', label: UI.title.newGame, ic: 'startover', tone: 'raspberry', size: 'sec', cls: 'b-new', onPress: () => { app.felt.play('button'); app.askNewGame(); } }));
  btns.push(fbtn({ name: 'sewing', label: UI.title.sewing, ic: 'sewing', tone: 'raspberry', size: 'main', cls: 'b-sew', onPress: () => { app.felt.play('button'); app.go('sewing'); } }));
  btns.push(fbtn({ name: 'quilt', label: UI.title.quilt, ic: 'quilt', tone: 'teal', size: 'main', cls: 'b-quilt', onPress: () => { app.felt.play('button'); app.go('quiltview'); } }));
  const gu = rbtn({ name: 'grownups', label: UI.title.grownups, ic: 'grownups', tone: 'lilac', size: 64, aria: UI.title.grownups, onPress: () => { app.felt.play('button'); app.openGrownups(); }, cls: 'b-gu' });
  el.append(...btns, gu);
  app.chrome.set({});
  const off = app.onResize(() => scene.layout()); scene.layout();
  app.felt.ambient(null);
  return { el, scene, strip: 'top', destroy() { off(); scene.destroy(); } };
}
