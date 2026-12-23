// The job board: the finished jobs of the day and, the first time through, one card for the next job (DESIGN.md 4.2).
import { CHAPTERS, PUZZLES, UI } from '../lines.js';
import { boardScene, applyScene } from '../scenes.js';
import { createScene } from '../scene.js';
import { dayComplete, doneJobs, nextJob } from '../story.js';
import { puzzleOf } from '../puzzles/index.js';
import { fbtn, h } from '../ui.js';
import { icon } from '../art/icons.js';

const JOB_ICON = { care: 'hand', bunting: 'flower', braid: 'thread', 'scale-level': 'weigh', 'scale-order': 'sack', 'scale-weigh': 'weight', cubbies: 'ribbon', 'cubbies-free': 'brushitem', quilt: 'quilt', pour: 'pail', apples: 'apple' };
export const jobIcon = (id) => JOB_ICON[puzzleOf(id).type];

export function openJobs(app, { day }) {
  const save = app.store.get(); const ch = CHAPTERS[day - 1]; const done = doneJobs(save, day).length; const complete = dayComplete(save, day);
  const el = h('div', { class: 'screen jobs' });
  const def = boardScene(day, done); const scene = createScene(app, { view: def.view, tone: def.tone }); applyScene(scene, def); scene.layout();
  el.append(scene.el);
  const word = h('button', { type: 'button', class: 'bigword', 'data-btn': 'word', 'aria-label': ch.word[0] }, h('span', { class: 'k' }, UI.puzzle.big), h('span', { class: 'v' }, ch.word[0]));
  word.addEventListener('pointerdown', (e) => { e.preventDefault(); app.felt.play('button'); app.say([['narrator', ch.wordLine ? ch.wordLine[1] : `${ch.word[0]}: ${ch.word[1]}`]]); });
  const row = h('div', { class: 'jcards' });
  const next = complete ? null : nextJob(save, day);
  const shown = complete ? ch.jobs : [...doneJobs(save, day), ...(next ? [next] : [])];
  for (const id of shown) {
    const isDone = !!save.story.done[id]; const isNext = id === next;
    const b = h('button', { type: 'button', class: `jcard${isDone ? ' done' : ''}${isNext ? ' next' : ''}`, 'data-btn': `job:${id}`, 'aria-label': `${PUZZLES[id].name}${isDone ? ', ' + UI.jobs.again : ''}` }, h('span', { class: 'pic', html: icon(isDone ? 'check' : jobIcon(id), { w: 3 }) + (isNext ? '<i class="loop"></i>' : '') }), h('span', { class: 'nm' }, PUZZLES[id].name), isDone ? h('span', { class: 'again' }, UI.jobs.again) : null);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); app.felt.play('button'); app.openPuzzle(id, day); });
    row.append(b);
  }
  el.append(word, h('div', { class: 'jboard' }, row));
  if (complete) el.append(fbtn({ name: 'days', label: UI.quiltView.days, ic: 'quilt', tone: 'teal', size: 'sec', cls: 'b-days', onPress: () => { app.felt.play('button'); app.go('quiltview'); } }));
  if (!complete) app.store.update((d) => { d.story.where = { screen: 'jobs', day, card: 0 }; d.story.day = day; });
  app.chrome.set({ strip: false });
  app.felt.ambient(day);
  if (!save.story.words[day] && !complete) { if (ch.wordLine) app.say([['narrator', ch.wordLine[1]]]); app.store.update((d) => { d.story.words[day] = true; }); }
  const off = app.onResize(() => scene.layout());
  return { el, strip: 'bottom', state: () => ({}), destroy() { off(); scene.destroy(); } };
}
