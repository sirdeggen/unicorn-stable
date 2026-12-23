// The storm quilt: place patches, turn them, and fold to test the symmetry (DESIGN.md 4.1).
import { bindPick } from '../input/pick.js';
import { patch, patchSlot } from '../art/props.js';
import { PUZZLES, UI } from '../lines.js';
import { foldMismatch, gridOf, quilt, rotN, str } from '../puzzles/quilt.js';
import { fbtn, h, wait } from '../ui.js';
import { centre, piece, target } from './kit.js';

export function createQuiltView(host) {
  const { app, p } = host; const T = PUZZLES[p.id]; const turnPuzzle = p.axes[0] === 'h-or-half-turn';
  const el = h('div', { class: 'board quilt' }); el.style.setProperty('--cols', p.cols); el.style.setProperty('--rows', p.rows);
  const frame = h('div', { class: 'qframe', 'data-ax': turnPuzzle ? 'h' : p.axes.join('') }); const grid = h('div', { class: 'qgrid' }); const ghosts = h('div', { class: 'ghosts' }); const basket = target('basket', 'qbasket');
  frame.append(grid, ghosts); el.append(frame, basket);
  const btns = h('div', { class: 'qbtns' });
  const foldBtn = (axis, label, ic) => fbtn({ name: `fold:${axis}`, label, ic, tone: 'raspberry', size: 'main', cls: 'b-fold', onPress: () => { app.felt.play('fold'); fold(axis); } });
  const list = turnPuzzle ? [['h', UI.puzzle.foldDown, 'fold'], ['turn', UI.puzzle.turn, 'turn']] : p.axes.map((a) => [a, a === 'v' ? UI.puzzle.foldAcross : UI.puzzle.foldDown, 'fold']);
  for (const [a, l, i] of list) btns.append(foldBtn(a, l, i));
  const otherBtn = fbtn({ name: 'other', label: UI.puzzle.otherWay, ic: 'turn', tone: 'teal', size: 'sec', cls: 'b-other', onPress: () => { app.felt.play('button'); otherBtn.hidden = true; host.set(quilt.tryOther(p, host.state), { keep: true }); host.say([['narrator', T.more]]); } }); otherBtn.hidden = true;
  el.append(btns, otherBtn);
  const pieces = {}; const cellEls = {};
  const targetsFor = () => [basket, ...Object.entries(cellEls).filter(([, c]) => !c.querySelector('.piece')).map(([, c]) => c)];
  const picker = bindPick(host.el, {
    targets: targetsFor, pieceEl: (pid) => pieces[pid.slice(2)],
    drop(pid, tid) { const b = +pid.slice(2); host.act({ b, to: tid === 'basket' ? 'basket' : tid.slice(2).split(':').map(Number) }); },
    tap(pid) { const b = +pid.slice(2); const st = host.state; for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) if (st.cells[r][c]?.b === b) { app.felt.play('turn'); host.act({ turn: [r, c] }); } },
  });
  let busyFold = false;
  const fold = async (axis) => {
    if (busyFold) return; busyFold = true; ghosts.replaceChildren(); clearMarks();
    const st = host.state; const g = gridOf(p, st); const bad = new Set(foldMismatch(p, st, axis).map(([r, c]) => `${r}:${c}`));
    const R = p.rows; const C = p.cols; const made = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const half = axis === 'v' ? c < C / 2 : axis === 'h' ? r < R / 2 : r * C + c < (R * C) / 2; if (!half || !g[r][c]) continue;
      const [tr, tc] = axis === 'v' ? [r, C - 1 - c] : axis === 'h' ? [R - 1 - r, c] : [R - 1 - r, C - 1 - c];
      const gh = h('div', { class: 'ghost', style: { left: `${(c / C) * 100}%`, top: `${(r / R) * 100}%`, width: `${100 / C}%`, height: `${100 / R}%` }, html: patch(str(g[r][c])) });
      const fits = !bad.has(`${tr}:${tc}`); gh.classList.add(fits ? 'fit' : 'miss'); ghosts.append(gh); made.push([gh, tr - r, tc - c, fits, tr, tc]);
    }
    await wait(40);
    for (const [gh, dr, dc] of made) { const t = axis === 'v' ? `translate(${dc * 100}%,0) scaleX(-1)` : axis === 'h' ? `translate(0,${dr * 100}%) scaleY(-1)` : `translate(${dc * 100}%,${dr * 100}%) rotate(180deg)`; gh.style.transform = t; }
    await wait(760); for (const [, , , fits, tr, tc] of made) { const c = cellEls[`${tr}:${tc}`]; c?.classList.add(fits ? 'glint' : 'differ'); }
    await wait(host.solved ? 1100 : 2200); clearMarks(); ghosts.replaceChildren(); busyFold = false;
  };
  const clearMarks = () => { for (const c of Object.values(cellEls)) c.classList.remove('glint', 'differ'); };
  const render = (state, o = {}) => {
    grid.replaceChildren(); basket.replaceChildren(); for (const k of Object.keys(pieces)) delete pieces[k]; for (const k of Object.keys(cellEls)) delete cellEls[k];
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      const cell = target(`c:${r}:${c}`, 'qcell', { 'data-btn': `cell:${r}:${c}` }); cell.append(h('div', { class: 'qslot', html: patchSlot() })); cellEls[`${r}:${c}`] = cell; grid.append(cell);
      const v = state.cells[r][c];
      if (v?.given) cell.append(h('div', { class: 'piece given', 'data-piece': `g:${r}:${c}`, 'data-locked': '', html: patch(v.given, { seed: r * 4 + c }) }));
      else if (v) { const pe = piece(`q:${v.b}`, patch(str(p.basket[v.b]), { seed: v.b }), 'placed', { label: `patch ${v.b}`, btn: `q:${v.b}` }); if (p.rotate) pe.setAttribute('data-tapturn', ''); pe.style.transform = `rotate(${v.k * 90}deg)`; pieces[v.b] = pe; cell.append(pe); if (o.action?.b === v.b || (o.action?.turn && o.action.turn[0] === r && o.action.turn[1] === c)) pe.classList.add('settle'); }
    }
    for (const b of quilt.inBasket(p, state)) { const pe = piece(`q:${b}`, patch(str(p.basket[b]), { seed: b }), 'basketed', { label: `patch ${b}`, btn: `q:${b}` }); pieces[b] = pe; basket.append(pe); }
    if (o.result && o.action) app.felt.play(o.action.turn ? 'turn' : 'sew', { i: o.action.b ?? 2 });
    otherBtn.hidden = !(turnPuzzle && host.solved && !quilt.isSolved(p, state));
  };
  return {
    el, picker, render,
    refuse() { app.felt.play('whisp'); },
    locate(step) {
      if (step.kind === 'place') { const from = pieces[step.b]; const to = cellEls[step.to.join(':')]; return { kind: 'drag', from: centre(from), to: centre(to), action: { b: step.b, to: step.to }, turns: step.turns, note: `patch ${step.b} to ${step.to}`, look: [frame], step: [from, to], after: step.turns }; }
      if (step.kind === 'turn') { const pe = cellEls[step.at.join(':')].querySelector('.piece'); return { kind: 'tap', from: centre(pe), to: null, action: { turn: step.at }, note: 'turn the patch', look: [frame], step: [pe] }; }
      const pe = cellEls[step.at.join(':')].querySelector('.piece'); return { kind: 'drag', from: centre(pe), to: centre(basket), action: { lift: step.at }, note: 'lift the patch', look: [pe], step: [pe, basket] };
    },
    async demo(loc) { await app.demoHand(loc); host.act(loc.action); },
    work: (state) => (turnPuzzle ? { which: quilt.which(p, state) || 'mirror', grid: gridOf(p, state).map((r) => r.map(str)) } : undefined),
    progress: (state) => ({ placed: state.cells.flat().filter(Boolean).length, total: p.rows * p.cols }),
    async celebrate(state) {
      const axes = turnPuzzle ? [quilt.which(p, state) === 'halfTurn' ? 'turn' : 'h'] : p.axes;
      for (const a of axes) { app.felt.play('fold'); await fold(a); }
      for (const a of host.scene.actors()) if (a.kind === 'u') a.rig.setMood('glad');
      if (turnPuzzle) otherBtn.hidden = false;
    },
    layout() {}, destroy() { picker.destroy(); },
  };
}
void rotN;
