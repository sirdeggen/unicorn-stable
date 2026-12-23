// The puzzle host: owns the chrome, the autosave, undo, start over, the hint ladder and the test links (DESIGN.md 9.1).
import { PUZZLES, UI, CARE_TRY } from '../lines.js';
import { boardScene, boardLayout, applyScene } from '../scenes.js';
import { createScene } from '../scene.js';
import { createHints } from '../hint.js';
import { puzzleOf, rulesFor } from '../puzzles/index.js';
import { afterSolve, dayComplete, doneJobs } from '../story.js';
import { createView } from '../views/index.js';
import { fbtn, h } from '../ui.js';
import { icon } from '../art/icons.js';

export function openPuzzle(app, { id, day, then }) {
  const p = puzzleOf(id); const rules = rulesFor(p); const T = PUZZLES[id];
  const save = app.store.get();
  const replay = !!save.story.done[id] || dayComplete(save, day);
  let state = save.puzzle && save.puzzle.id === id && save.puzzle.snap ? save.puzzle.snap : rules.start(p);
  let history = []; let solved = false; let finished = false; let reopened = false;
  const el = h('div', { class: `screen puzzle t-${p.type}`, 'data-puzzle': id });
  const def = boardLayout(boardScene(day, replay ? 3 : doneJobs(save, day).length), p.type);
  const scene = createScene(app, { view: def.view, tone: def.tone, noBunting: p.type === 'bunting' || p.type === 'braid' }); applyScene(scene, def); scene.feetMax = p.type === 'care' ? 62 : 86; el.append(scene.el);
  // the very first puzzle of the game shows her what a move looks like after a short quiet, once; everywhere else the wiggle is 25 s and only a wiggle
  const firstEver = id === 'c1-hello' && Object.keys(save.story.done).length === 0; let demoed = false;
  const hints = createHints({ idleMs: firstEver ? 8000 : undefined, onWiggle: () => { app.chrome.wiggleHelp(); if (firstEver && !demoed && !solved) { demoed = true; const step = rules.next(p, state); const loc = step && view.locate(step); if (loc && loc.action) view.demo(loc); } } });
  const asked = new Set();
  // Audrey reaches when a piece goes in, and is glad when the job is done
  let poseT = null;
  const audrey = (pose, ms) => { const a = scene.actors().find((x) => x.kind === 'p' && x.who === 'audrey'); if (!a) return; clearTimeout(poseT); if (a.pose !== pose) a.setPose(pose); if (ms) poseT = setTimeout(() => { if (!solved) a.setPose('idle'); }, ms); };
  const host = {
    app, p, rules, day, scene, el, replay, say: (l, o) => app.say(l, o), felt: app.felt,
    get state() { return state; }, get solved() { return solved; },
    /** Apply an action; returns the rules' answer. A good move is saved at once, so a reload finds the same board. */
    act(action) {
      // a finished board takes no more moves, unless she asked to look again (the other ways, the other finish)
      if ((solved || finished) && !reopened) return { state, result: 'noeffect' };
      const o = rules.apply(p, state, action);
      if (o.result === 'done') {
        history.push(state); if (history.length > 50) history.shift(); state = o.state; hints.progress();
        app.store.update((d) => { d.puzzle = { id, snap: rules.snapshot(state) }; }, { now: true });
        view.render(state, { result: o, action });
        if (!solved && rules.isSolved(p, state)) host.solve(); else audrey('reach', 900);
      } else view.refuse?.(o, action, asked);
      return o;
    },
    /** Replace the state without a move (apples rest, look again). */
    set(next, opts = {}) { if (solved || finished) reopened = true; if (opts.keep !== false) history.push(state); state = next; app.store.update((d) => { d.puzzle = { id, snap: rules.snapshot(state) }; }, { now: true }); view.render(state, opts); },
    async solve() {
      if (solved) return; solved = true;
      const info = afterSolve(app.store.get(), day, id);
      app.store.update((d) => { d.story.done[id] = Math.min(99, (d.story.done[id] || 0) + 1); d.puzzle = null; const w = view.work?.(state); if (w !== undefined && !info.replay) d.work[id] = w; else if (w !== undefined && d.work[id] === undefined) d.work[id] = w; }, { now: true });
      host.info = info; audrey('glad', 0);
      app.felt.play('solved'); app.say([['narrator', T.glad]]);
      await Promise.race([view.celebrate?.(state), new Promise((r) => setTimeout(r, 1600))]);
      finished = true; nextBtn.hidden = false; app.hold(300);
    },
    progress: () => view.progress?.(state) || { placed: state.log?.length ?? JSON.stringify(state).length % 97, total: p.solution?.length ?? 1 },
  };
  const view = createView(host);
  el.append(view.el);
  const nextBtn = fbtn({ name: 'next', label: UI.common.next, ic: 'next', size: 'main', cls: 'b-next', onPress: () => { app.felt.play('button'); app.voice.cancel(); then?.(host.info); } });
  nextBtn.hidden = true; el.append(nextBtn);
  // chrome
  const clearRings = () => { for (const r of el.querySelectorAll('.hintring')) r.remove(); };
  const ring = (target) => { const r = target.getBoundingClientRect(); const o = el.getBoundingClientRect(); const d = h('div', { class: 'hintring', style: { left: `${r.left - o.left - 8}px`, top: `${r.top - o.top - 8}px`, width: `${r.width + 16}px`, height: `${r.height + 16}px` } }); el.append(d); setTimeout(() => d.remove(), 4000); };
  const help = async () => {
    const rung = hints.press(); const step = rules.next(p, state); clearRings();
    if (!step) { app.say([['narrator', T.hints[Math.min(2, rung - 1)]]]); return; }
    const loc = view.locate(step);
    // a care puzzle names the card the real next step needs, so the words follow her board, not a fixed list
    app.say([['narrator', rung === 2 && step.kind === 'card' && CARE_TRY[step.card] ? CARE_TRY[step.card] : T.hints[rung - 1]]]);
    if (!loc) return;
    if (rung === 1) for (const e of loc.look || []) ring(e);
    else if (rung === 2) for (const e of loc.step || []) ring(e);
    else if (loc.action) await view.demo(loc);
  };
  const startOver = () => {
    const box = h('div', { class: 'card ask' }, h('p', { class: 'q' }, UI.puzzle.startOverAsk), h('div', { class: 'two' },
      fbtn({ name: 'confirm-yes', label: UI.puzzle.startOverYes, ic: 'startover', tone: 'raspberry', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); state = rules.start(p); history = []; solved = false; finished = false; reopened = false; nextBtn.hidden = true; app.store.update((d) => { d.puzzle = { id, snap: rules.snapshot(state) }; }, { now: true }); view.render(state, { instant: true }); } }),
      fbtn({ name: 'confirm-no', label: UI.puzzle.startOverNo, ic: 'back', tone: 'teal', size: 'main', onPress: () => { app.felt.play('button'); ov.close(); } })));
    const ov = app.overlay('confirm', box); app.say([['narrator', UI.puzzle.startOverAsk]], { caption: false });
  };
  const undo = () => { if (!history.length || ((finished || solved) && !reopened)) return; state = history.pop(); hints.progress(); app.store.update((d) => { d.puzzle = { id, snap: rules.snapshot(state) }; }, { now: true }); view.render(state, { instant: true, undo: true }); };
  app.chrome.set({ help: true, undo: true, startover: true, strip: true }, { help, undo, startover: startOver });
  app.store.update((d) => { if (!replay) { d.story.where = { screen: 'puzzle', day, card: 0 }; d.story.day = day; } d.puzzle = d.puzzle && d.puzzle.id === id ? d.puzzle : { id, snap: rules.snapshot(state) }; }, { now: true });
  const asks = (replay ? [] : T.intro ? [T.intro] : []).concat([]);
  app.say([...asks.map((l) => ['narrator', l]), ...T.ask.map((l) => ['narrator', l])]);
  hints.start();
  const anyInput = () => hints.input();
  el.addEventListener('pointerdown', anyInput, true);
  const off = app.onResize(() => { scene.layout(); view.layout?.(); });
  scene.layout(); view.render(state, { instant: true, first: true });
  if (rules.isSolved(p, state) && !solved) {
    if (!replay) host.solve();
    else { solved = true; finished = true; nextBtn.hidden = false; host.info = afterSolve(app.store.get(), day, id); app.store.update((d) => { d.puzzle = null; }, { now: true }); }
  }
  return {
    el, strip: 'top', destroy() { clearTimeout(poseT); off(); hints.destroy(); view.destroy?.(); scene.destroy(); app.chrome.set({}); },
    state: () => ({ puzzle: { id, type: p.type, solved: solved || finished, progress: host.progress() } }),
    next: () => { const step = rules.next(p, state); if (!step) return solved && !nextBtn.hidden ? null : null; const loc = view.locate(step); return loc ? { kind: loc.kind, from: loc.from, to: loc.to || null, note: loc.note || '' } : null; },
    solution: () => p.solution || p.solutions || p.solutionGrid || null,
    puzzles: () => null,
  };
}
void icon;
