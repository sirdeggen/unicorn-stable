// The story flow: Begin, Continue, New game, a day's pages, the choice, the job board, the puzzle, and what comes after (DESIGN.md 2.5).
import { CHAPTERS, GROWNUPS, UI } from './lines.js';
import { hasStory } from './save.js';
import { afterSolve as _a, choiceDue, chapterOf, currentDay, dayComplete, betweenLines, restPause } from './story.js';
import { endScene, boardScene } from './scenes.js';
import { fbtn, h } from './ui.js';
import { icon } from './art/icons.js';
import { register } from './screens/index.js';
import { openCards, openPages } from './screens/cards.js';
import { openChoice } from './screens/choice.js';
import { openJobs } from './screens/jobs.js';
import { openPuzzle } from './screens/puzzle.js';

void _a;
export function installFlow(app) {
  register('cards', (a, p) => openCards(a, p));
  register('choice', (a, p) => openChoice(a, p));
  register('jobs', (a, p) => openJobs(a, p));
  register('puzzle', (a, p) => openPuzzle(a, p));
  register('lines', (a, p) => openPages(a, p));
  const store = app.store;

  /** After the day's pages: the choice if it comes before the jobs, else the board. */
  const afterCards = (day) => { if (choiceDue(store.get(), day, 0)) app.go('choice', { day, then: () => app.go('jobs', { day }) }); else app.go('jobs', { day }); };
  const startDay = (day, card = 0) => { store.update((d) => { d.story.started = true; d.story.day = day; }, { now: true }); app.felt.ambient(day); if (dayComplete(store.get(), day)) app.go('jobs', { day }); else app.go('cards', { day, i: card, then: () => afterCards(day) }); };
  const board = (day) => app.go('jobs', { day });
  const linesPage = (day, lines, def, then) => app.go('lines', { day, kind: 'lines', pages: [{ def, lines }], then });

  app.begin = () => { startDay(1); };
  app.nextDay = (day) => startDay(day);
  app.openPuzzle = (id, day) => app.go('puzzle', { id, day, then: (info) => app.afterPuzzle(id, day, info) });
  /** Between jobs, the choice that comes after this many jobs, then the board, or the closing, the square and the resting scene. */
  app.afterPuzzle = (id, day, info) => {
    const s = store.get();
    if (!info || info.replay) return board(day);
    const toBoard = () => board(day);
    const choice = () => { if (info.choice) app.go('choice', { day, then: after }); else after(); };
    const after = () => (info.closing ? closing(day) : toBoard());
    if (info.between) linesPage(day, info.between, boardScene(day, info.count), choice); else choice();
    void s;
  };
  const closing = (day) => {
    const ch = CHAPTERS[day - 1];
    linesPage(day, ch.closing, endScene(day), () => { if (day === 6) app.go('finalstitch', { day }); else app.go('square', { day }); });
  };
  app.closing = closing;
  app.rest = (day) => { store.update((d) => { d.story.where = { screen: 'rest', day, card: 0 }; d.story.day = Math.min(6, day); }, { now: true }); app.go('rest', { day }); };
  app.resume = () => {
    const s = store.get(); const w = s.story.where; const day = Math.min(6, Math.max(1, w?.day || s.story.day));
    if (s.puzzle && !dayComplete(s, day) || (s.puzzle && w?.screen === 'puzzle')) { const day2 = w?.day || currentDay(s); return app.openPuzzle(s.puzzle.id, day2); }
    if (!w) return startDay(currentDay(s));
    switch (w.screen) {
      case 'cards': return startDay(day, w.card);
      case 'choice': return app.go('choice', { day, then: () => app.go('jobs', { day }) });
      case 'rest': return app.rest(day);
      case 'quilt': return app.go('quiltview');
      case 'sewing': return app.go('sewing');
      default: return board(day);
    }
  };
  app.askNewGame = () => {
    const box = h('div', { class: 'card ask' }, h('span', { class: 'pic big', html: icon('quilt', { color: '#7A2F66', shadow: '#E8D2B0' }) }), h('p', { class: 'q' }, UI.confirmNew.ask), h('div', { class: 'two' },
      fbtn({ name: 'confirm-yes', label: UI.confirmNew.yes, ic: 'startover', tone: 'raspberry', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); store.reset(); app.session.rests = 0; app.session.pausedShown = false; app.go('title'); } }),
      fbtn({ name: 'confirm-no', label: UI.confirmNew.no, ic: 'back', tone: 'teal', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); } })));
    const ov = app.overlay('confirm', box); app.say([['narrator', UI.confirmNew.ask]]);
  };
  app.openGrownups = () => {
    const g = GROWNUPS; let page = 0;
    const box = h('div', { class: 'card sheet' }); const ov = app.overlay('grownups', box);
    const draw = () => {
      box.replaceChildren(h('h2', {}, g.heading),
        ...(page === 0 ? [h('ul', {}, ...g.teaches.map((t) => h('li', {}, t)))] : [h('p', { class: 'ask' }, g.ask), h('p', { class: 'doaway' }, g.doAway), h('p', { class: 'credits' }, g.credits.join(' '))]),
        h('div', { class: 'two' }, fbtn({ name: 'more', label: page === 0 ? 'More' : UI.sewingMore.back, ic: page === 0 ? 'next' : 'back', tone: 'lilac', size: 'sec', onPress: () => { app.felt.play('button'); page = 1 - page; draw(); } }), fbtn({ name: 'close', label: UI.common.close, ic: 'close', tone: 'teal', size: 'sec', onPress: () => { app.felt.play('button'); ov.close(); } })));
    };
    draw();
  };
  /** A felt helper hand slides in and carries a piece from one place to another (hint rung three). */
  app.demoHand = (loc) => new Promise((resolve) => {
    const hand = h('div', { class: 'helphand', html: icon('hand', { color: '#F06A9B', w: 3.4 }) }); app.stage.append(hand);
    const o = app.stage.getBoundingClientRect(); const at = (pt) => `translate(${pt.x - o.left - 40}px, ${pt.y - o.top - 40}px)`;
    hand.style.transform = `translate(${o.width}px, ${loc.from.y - o.top - 40}px)`;
    requestAnimationFrame(() => { hand.style.transition = 'transform 600ms ease-in-out'; hand.style.transform = at(loc.from); });
    setTimeout(() => { if (loc.to) hand.style.transform = at(loc.to); }, 750);
    setTimeout(() => { hand.style.transition = 'transform 500ms ease-in, opacity 300ms'; hand.style.transform = `translate(${o.width}px, ${loc.from.y - o.top - 40}px)`; hand.style.opacity = '0'; resolve(); setTimeout(() => hand.remove(), 500); }, loc.to ? 1500 : 900);
    app.hold(2200);
  });
  void hasStory; void chapterOf; void betweenLines; void restPause;
}
