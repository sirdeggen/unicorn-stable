// The felt-and-brass balance, in three puzzles (levelling, ordering, weighing) and the heavy apple (DESIGN.md 4.1).
import { bindPick } from '../input/pick.js';
import { apple, labelTag, leafMarker, sack, scaleBeam, scalePan, scalePost, weightPiece } from '../art/props.js';
import { C } from '../art/palette.js';
import { PUZZLES, UI } from '../lines.js';
import { apples as appleRules, candidates } from '../puzzles/apples.js';
import { MAX_ON_PAN, level, order, tilt, weigh, weights, weighTotals } from '../puzzles/scale.js';
import { fbtn, h, wait } from '../ui.js';
import { icon } from '../art/icons.js';
import { centre, piece, target } from './kit.js';

const L = 34; const PX = 50; const PY = 15;
/** The balance itself: a beam that tilts with a little overshoot, two pans that follow it. */
function buildBoard() {
  const box = h('div', { class: 'scalebox' });
  const post = h('div', { class: 'post', html: scalePost() }); const beam = h('div', { class: 'beam', html: scaleBeam() });
  const mk = (side) => { const pan = target(`pan:${side}`, `pan ${side}`, { 'data-btn': `pan:${side}` }); pan.append(h('div', { class: 'panart', html: scalePan() }), h('div', { class: 'items' })); return pan; };
  const left = mk('left'); const right = mk('right');
  box.append(post, beam, left, right);
  let phi = 0;
  const angle = (deg) => {
    phi = deg; beam.style.transform = `rotate(${deg}deg)`; const r = (deg * Math.PI) / 180;
    const pos = (pan, sx) => { pan.style.left = `${PX + sx * L * Math.cos(r)}%`; pan.style.top = `${((PY + sx * L * Math.sin(r)) / 56) * 100}%`; };
    pos(left, -1); pos(right, 1);
  };
  angle(0);
  return { box, left, right, beam, angle, get phi() { return phi; }, items: (side) => (side === 'left' ? left : right).querySelector('.items') };
}

export function createScaleView(host) {
  const { app, p } = host; const T = PUZZLES[p.id]; const type = p.type;
  const el = h('div', { class: `board scale ${type}` }); const board = buildBoard(); el.append(board.box);
  const shelf = target('shelf', 'shelf'); el.append(shelf);
  let rowEl = null; let cards = null; const pieces = {};
  if (type === 'scale-order') { rowEl = h('div', { class: 'srow' }); for (let i = 0; i < 4; i++) rowEl.append(target(`row:${i}`, 'rslot', { 'data-btn': `row:${i}` })); el.append(rowEl); }
  if (type === 'scale-weigh') {
    cards = h('div', { class: 'gcards' });
    for (const u of ['thimble', 'clover', 'biscuit']) cards.append(target(`give:${u}`, 'gcard', { 'data-btn': `give:${u}` }), null);
    el.append(cards);
  }
  const ID = { thimble: 'L', clover: 'R', biscuit: 'T' };
  const art = (id, state) => {
    if (type === 'scale-level') { const i = +id; return sack(p.shelf[i], { color: i % 2 ? C.straw : { base: '#D8B878', deep: '#8A6A3A' } }); }
    if (type === 'scale-order') return sack(0, { letter: 'ABCD'[+id], color: C.straw });
    if (id[0] === 'w') return weightPiece(p.shelf[+id.slice(1)]);
    return sack(0, { letter: id.toUpperCase(), color: { base: '#C9B27A', deep: '#7A6A3A' }, sealed: true });
  };
  const idsAll = () => (type === 'scale-level' ? p.shelf.map((_, i) => `${i}`) : type === 'scale-order' ? p.hidden.map((_, i) => `${i}`) : weigh.ids(p));
  const mkPiece = (id, state) => {
    const pe = piece(`p:${id}`, art(id, state), `${id[0] === 'w' ? 'weight' : 'sack'}`, { label: id, btn: `p:${id}` });
    if (type === 'scale-weigh' && state.tags[id] !== undefined) pe.append(h('span', { class: 'tagnum' }, `${state.tags[id]}`));
    pieces[id] = pe; return pe;
  };
  const places = (state) => {
    if (type === 'scale-level') return { left: state.left.map(String), right: state.right.map(String), row: [] };
    if (type === 'scale-order') return { left: state.left === null ? [] : [`${state.left}`], right: state.right === null ? [] : [`${state.right}`], row: state.row.map((v) => (v === null ? null : `${v}`)) };
    return { left: state.left, right: state.right, row: [] };
  };
  const toApply = (id, where) => {
    if (type === 'scale-level') return { sack: +id, to: where };
    if (type === 'scale-order') return { sack: +id, to: where };
    return { id, to: where };
  };
  const targetsFor = (pid) => {
    const id = pid.slice(2); const out = [board.left, board.right, shelf];
    if (rowEl) out.push(...rowEl.children);
    if (cards && host.state.tags[id] !== undefined) out.push(...cards.querySelectorAll('.gcard'));
    return out;
  };
  const picker = bindPick(host.el, {
    targets: targetsFor, pieceEl: (pid) => pieces[pid.slice(2)],
    drop(pid, tid) {
      const id = pid.slice(2);
      if (tid.startsWith('give:')) return void host.act({ give: id, to: tid.slice(5) });
      const where = tid === 'shelf' ? 'shelf' : tid.startsWith('pan:') ? tid.slice(4) : { row: +tid.slice(4) };
      host.act(toApply(id, where));
    },
  });
  const render = (state, o = {}) => {
    for (const e of [board.items('left'), board.items('right'), shelf, ...(rowEl ? [...rowEl.children] : [])]) e.replaceChildren();
    for (const k of Object.keys(pieces)) delete pieces[k];
    const pl = places(state); const given = state.given || {};
    const placed = new Set([...pl.left, ...pl.right, ...pl.row.filter(Boolean)]);
    if (type === 'scale-level') { const sealed = piece('sealed', sack(p.sealed.left[0], { color: { base: '#C9B27A', deep: '#7A6A3A' }, sealed: true }), 'sack locked', { locked: true, label: 'the sealed sack' }); board.items('left').append(sealed); }
    for (const side of ['left', 'right']) for (const id of pl[side]) board.items(side).append(mkPiece(id, state));
    pl.row.forEach((id, i) => { if (id) rowEl.children[i].append(mkPiece(id, state)); });
    for (const id of idsAll()) if (!placed.has(id) && !given[id]) shelf.append(mkPiece(id, state));
    if (cards) { const need = p.needs; cards.replaceChildren(...['thimble', 'clover', 'biscuit'].map((u) => { const got = Object.entries(given).find(([, w]) => w === u); const c = target(`give:${u}`, `gcard${got ? ' full' : ''}`, { 'data-btn': `give:${u}`, 'aria-label': `${u}, ${need[u]} scoops` }); c.append(h('div', { class: 'face', html: labelTag('whose', ID[u]) }), h('div', { class: 'bucket' }, h('i', { style: { height: got ? '100%' : '0%' } }), h('b', {}, '•'.repeat(need[u])))); return c; })); }
    // the beam leans by the difference
    let deg = 0;
    if (type === 'scale-level') { const w = weights(p, state); deg = -tilt(w.left - w.right); }
    else if (type === 'scale-order') deg = -tilt(order.lean(p, state) * 4, 3.5);
    else { const t = weighTotals(p, state); deg = -tilt(t.left - t.right); }
    board.angle(deg); if (!o.instant && Math.abs(deg) > 0) app.felt.play('tilt');
    if (type === 'scale-level' && level.isSolved(p, state)) board.box.classList.add('level'); else board.box.classList.remove('level');
    if (type === 'scale-weigh' && o.result && o.action && !o.action.give) { const id = o.action.id; if (state.tags[id] !== undefined && !(o.prevTags || {})[id]) { const k = [1, 4, 7].indexOf(state.tags[id]); if (k >= 0) host.say([['narrator', T.weighed[k]]], { speak: false }); } }
    if (type === 'scale-weigh' && o.result && o.action?.give) app.felt.play('drip');
  };
  return {
    el, picker, render,
    refuse(o, action, asked) {
      app.felt.play('whisp'); app.hold(300);
      if (o.result === 'early' && !asked.has('early')) { asked.add('early'); host.say([['narrator', T.early]], { speak: false }); }
      if (o.result === 'toomuch' || o.result === 'toolittle') { const c = cards.querySelector(`[data-target="give:${action.to}"]`); c?.classList.add(o.result); setTimeout(() => c?.classList.remove(o.result), 900); }
    },
    locate(step) {
      const P = (id) => pieces[id]; const pan = (s) => (s === 'left' ? board.left : board.right);
      if (step.kind === 'sack' && type === 'scale-level') { const to = step.to === 'shelf' ? shelf : pan(step.to); return { kind: 'drag', from: centre(P(`${step.sack}`)), to: centre(to), action: { sack: step.sack, to: step.to }, note: `sack ${step.sack}`, look: [board.box], step: [P(`${step.sack}`), to] }; }
      if (type === 'scale-order') {
        let action;
        if (step.kind === 'compare') action = order.compareAction(host.state, step.a, step.b) || { sack: step.a, to: 'left' }; else action = { sack: step.sack, to: step.to };
        const to = action.to === 'shelf' ? shelf : typeof action.to === 'object' ? rowEl.children[action.to.row] : pan(action.to);
        return { kind: 'drag', from: centre(P(`${action.sack}`)), to: centre(to), action, note: 'compare or place', look: [board.box], step: [P(`${action.sack}`), to] };
      }
      if (type === 'scale-weigh') {
        if (step.kind === 'give') { const to = cards.querySelector(`[data-target="give:${step.to}"]`); return { kind: 'drag', from: centre(P(step.sack)), to: centre(to), action: { give: step.sack, to: step.to }, note: 'give the sack', look: [cards], step: [P(step.sack), to] }; }
        const to = step.to === 'shelf' ? shelf : pan(step.to); return { kind: 'drag', from: centre(P(step.id)), to: centre(to), action: { id: step.id, to: step.to }, note: `${step.id} onto the ${step.to} pan`, look: [board.box], step: [P(step.id), to] };
      }
      return null;
    },
    async demo(loc) { await app.demoHand(loc); host.act(loc.action); },
    work: (state) => (type === 'scale-order' ? state.row.map(Number) : undefined),
    progress: (state) => ({ placed: Object.keys(state.given || {}).length + (state.row ? state.row.filter((v) => v !== null).length : 0) + (state.left?.length ?? (state.left !== null ? 1 : 0)) + (state.right?.length ?? (state.right !== null ? 1 : 0)), total: 8 }),
    async celebrate() { board.box.classList.add('level'); for (const a of host.scene.actors()) if (a.kind === 'u') a.rig.setMood('glad'); if (type === 'scale-weigh') for (const c of cards.querySelectorAll('.bucket i')) c.style.height = '100%'; await wait(1100); },
    layout() {}, destroy() { picker.destroy(); },
  };
}

export function createApplesView(host) {
  const { app, p } = host; const T = PUZZLES[p.id];
  const el = h('div', { class: 'board scale apples' }); const board = buildBoard(); el.append(board.box);
  const basket = target('shelf', 'shelf basket'); const spools = h('div', { class: 'spools' });
  const weighBtn = fbtn({ name: 'weigh', label: UI.puzzle.weigh, ic: 'weigh', tone: 'raspberry', size: 'main', cls: 'b-weigh', onPress: () => { app.felt.play('button'); host.act({ weigh: true }); } });
  let marking = false;
  const markBtn = h('button', { type: 'button', class: 'markbtn rbtn tone-t s64', 'data-btn': 'mark', 'aria-label': 'Leaf markers' }, h('span', { class: 'disc', html: icon('leaf') }), h('span', { class: 'cap' }, 'Markers'));
  markBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); marking = !marking; markBtn.classList.toggle('on', marking); app.felt.play('button'); if (marking) host.say([['narrator', 'Tap an apple to pin a leaf on it.']]); });
  el.append(basket, spools, weighBtn, markBtn);
  const pieces = {};
  host.scene.clearActors();
  host.scene.person({ who: 'audrey', pose: 'idle', pos: { l: [14, 94, 30], p: [14, 92, 22] } });
  const thimble = host.scene.unicorn({ id: 'thimble', facts: ['easy'], pos: { l: [84, 82, 34], p: [80, 76, 26] }, flip: true });
  if (thimble) { thimble.el.dataset.target = 'give:thimble'; thimble.el.classList.add('hit'); thimble.rig.set(['easy'], null); }
  const targetsFor = () => [board.left, board.right, basket, ...(thimble ? [thimble.el] : [])];
  const picker = bindPick(host.el, {
    targets: targetsFor, pieceEl: (pid) => pieces[pid.slice(2)],
    drop(pid, tid) { const i = +pid.slice(2); if (tid === 'give:thimble') return void host.act({ give: i }); host.act({ apple: i, to: tid === 'shelf' ? 'basket' : tid.slice(4) }); },
  });
  // in marker mode a tap on an apple pins or changes its leaf instead of selecting it
  host.el.addEventListener('pointerdown', (e) => { const pe = e.target.closest?.('[data-piece]'); if (marking && pe && pe.dataset.piece.startsWith('a:')) { e.stopPropagation(); e.preventDefault(); marking = false; markBtn.classList.remove('on'); host.act({ mark: +pe.dataset.piece.slice(2) }); } }, true);
  let resting = false;
  const render = (state, o = {}) => {
    for (const e of [board.items('left'), board.items('right'), basket]) e.replaceChildren();
    for (const k of Object.keys(pieces)) delete pieces[k];
    const mk = (i) => { const pe = piece(`a:${i}`, apple(i + 1), 'apple', { label: `apple ${i + 1}`, btn: `a:${i}` }); const m = state.markers[i]; if (m) pe.append(h('span', { class: `leafm ${m}`, html: leafMarker(m) })); pieces[i] = pe; return pe; };
    for (const i of state.left) board.items('left').append(mk(i)); for (const i of state.right) board.items('right').append(mk(i));
    for (let i = 0; i < p.count; i++) if (!state.left.includes(i) && !state.right.includes(i)) basket.append(mk(i));
    spools.replaceChildren(...Array.from({ length: p.weighingsPerTry }, (_, k) => h('i', { class: `spool${k < state.spools ? '' : ' used'}` })));
    weighBtn.disabled = state.spools <= 0; weighBtn.classList.toggle('dim', state.spools <= 0);
    // the tilt shows only a direction; it stays until she moves an apple
    let deg = 0; const last = state.log[state.log.length - 1];
    if (o.result?.tilt) deg = o.result.tilt === '>' ? -14 : o.result.tilt === '<' ? 14 : 0;
    else if (o.action?.weigh === undefined && o.instant && last) deg = 0;
    board.angle(deg); if (o.result?.tilt) app.felt.play('tilt');
    if (o.result?.solved) host.solve();
    if (o.result && o.action && o.action.give !== undefined && o.result.result === 'done') return;
    if (appleRules.needsRest(p, state) && !resting && o.action?.weigh) { resting = true; setTimeout(() => { host.say([['narrator', T.rest]]); host.set(appleRules.rest(p, host.state, Math.floor(Math.random() * p.count)), { keep: false, instant: true }); resting = false; }, 1700); }
  };
  return {
    el, picker, render,
    refuse(o, action) {
      app.felt.play('whisp'); app.hold(300);
      if (o.result === 'unsure') host.say([['narrator', T.unsure]], { speak: true });
      if (o.result === 'sniff' && thimble) { thimble.rig.setMood('glance'); setTimeout(() => thimble.rig.setMood(null), 900); app.felt.play('snuffle'); }
      void action;
    },
    locate(step) {
      if (step.kind === 'weigh') return { kind: 'tap', from: centre(weighBtn), to: null, action: { weigh: true }, note: 'Weigh', look: [board.box], step: [weighBtn] };
      if (step.kind === 'give') return { kind: 'drag', from: centre(pieces[step.apple]), to: centre(thimble.el), action: { give: step.apple }, note: 'give the heavy apple', look: [pieces[step.apple]], step: [pieces[step.apple], thimble.el] };
      const to = step.to === 'basket' ? basket : step.to === 'left' ? board.left : board.right;
      return { kind: 'drag', from: centre(pieces[step.apple]), to: centre(to), action: { apple: step.apple, to: step.to }, note: `apple ${step.apple + 1}`, look: [board.box], step: [pieces[step.apple], to] };
    },
    async demo(loc) { if (loc.kind === 'tap') { await app.demoHand({ from: loc.from, to: null }); } else await app.demoHand(loc); host.act(loc.action); },
    work: (state) => state.heavy,
    progress: (state) => ({ placed: state.log.length * 10 + state.left.length + state.right.length, total: 24 }),
    async celebrate() { if (thimble) { thimble.rig.setMood('glad'); } await wait(1000); },
    layout() {}, destroy() { picker.destroy(); },
  };
}
void candidates; void MAX_ON_PAN;
