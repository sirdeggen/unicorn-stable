// Bunting and the braid: flags and beads that keep a pattern going (DESIGN.md 4.1).
import { bindPick } from '../input/pick.js';
import { bead, beadSlot, bowl, flag, flagSlot } from '../art/props.js';
import { PUZZLES, UI } from '../lines.js';
import { conflictIndex, isGiven, left, pattern } from '../puzzles/pattern.js';
import { fbtn, h, wait } from '../ui.js';
import { centre, piece, target } from './kit.js';

export function createPatternView(host) {
  const { app, p } = host; const T = PUZZLES[p.id];
  const braid = p.type === 'braid'; const el = h('div', { class: `board pattern ${braid ? 'braid' : 'bunting'}` });
  const ropes = h('div', { class: 'ropes' }); const bowls = h('div', { class: 'bowls', 'data-target': 'tray' }); const found = h('div', { class: 'found' });
  el.append(ropes, bowls, found);
  const letters = Object.keys(p.basket);
  const bowlPieces = {};
  for (const L of letters) {
    const b = h('div', { class: 'bowlwrap' }, piece(`b:${L}`, braid ? bead(L) : flag(L), 'src', { label: `${L}` }), h('div', { class: 'bowlart', html: bowl(L, braid) }), p.useAll ? h('div', { class: 'cnt', 'data-letter': L }) : null);
    bowls.append(b); bowlPieces[L] = b.querySelector('.piece');
  }
  const lookBtn = fbtn({ name: 'lookagain', label: UI.puzzle.lookAgain, ic: 'back', tone: 'teal', size: 'sec', cls: 'b-look', onPress: () => { app.felt.play('button'); host.set(pattern.lookAgain(p, host.state), { keep: false }); } }); lookBtn.hidden = true; el.append(lookBtn);
  let slotEls = []; let pieceEls = {};
  const rowsFor = (li) => { const e = p.lines[li].expect || p.lines[li].slots; if (!braid) return [[...Array(e.length).keys()]]; const out = []; let cur = []; for (let i = 0; i < e.length; i++) { if (cur.length && e[i] !== e[i - 1]) { out.push(cur); cur = []; } cur.push(i); } out.push(cur); return out; };
  const targetsFor = (pid) => { const out = []; for (const [k, s] of Object.entries(slotEls)) { const [li, i] = k.split(':').map(Number); if (!isGiven(p, li, i)) out.push(s); } if (pid.startsWith('f:')) out.push(bowls); return out; };
  const picker = bindPick(host.el, {
    targets: (pid) => targetsFor(pid), pieceEl: (pid) => (pid.startsWith('b:') ? bowlPieces[pid.slice(2)] : pieceEls[pid.slice(2)]),
    drop(pid, tid) {
      if (tid === 'tray') { if (pid.startsWith('f:')) { const [, li, i] = pid.split(':').map(Number); host.act({ line: li, i, lift: true }); } return; }
      const [, li, i] = tid.split(':').map(Number);
      if (pid.startsWith('b:')) { const o = host.act({ line: li, i, letter: pid.slice(2) }); void o; return; }
      const [, fl, fi] = pid.split(':').map(Number); const letter = host.state.rows[fl][fi];
      if (fl === li && fi === i) return;
      const o = host.act({ line: fl, i: fi, lift: true }); if (o.result === 'done') host.act({ line: li, i, letter });
    },
  });
  let lastFound = 0;
  const render = (state, o = {}) => {
    ropes.replaceChildren(); slotEls = {}; pieceEls = {};
    state.rows.forEach((row, li) => {
      const bad = conflictIndex(p.lines[li], row);
      const rope = h('div', { class: 'rope' });
      for (const group of rowsFor(li)) {
        const g = h('div', { class: 'grp' });
        for (const i of group) {
          const ch = row[i]; const slot = target(`s:${li}:${i}`, 'slot', { 'data-btn': `slot:${li}:${i}` });
          slot.append(h('div', { class: 'seg', html: `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8Q50 ${i === bad ? 34 : 8} 100 8" stroke="#7A5A3A" stroke-width="5" fill="none" stroke-linecap="round"/></svg>` }), h('div', { class: 'ghost', html: braid ? beadSlot() : flagSlot() }));
          if (ch !== '.') { const pe = piece(`f:${li}:${i}`, braid ? bead(ch) : flag(ch), `placed${i === bad ? ' bad' : ''}${isGiven(p, li, i) ? ' given' : ''}`, { locked: isGiven(p, li, i), label: `${ch} flag ${i + 1}` }); slot.append(pe); pieceEls[`${li}:${i}`] = pe; if (o.result && o.action && o.action.line === li && o.action.i === i && !o.action.lift) pe.classList.add('settle'); }
          slotEls[`${li}:${i}`] = slot; g.append(slot);
        }
        rope.append(g);
      }
      ropes.append(rope);
    });
    if (p.useAll) { const lf = left(p, state); for (const L of letters) { const c = bowls.querySelector(`.cnt[data-letter="${L}"]`); c.replaceChildren(...Array.from({ length: Math.max(0, lf[L]) }, () => h('i', { class: 'dot' }))); } }
    if (p.useAll) { found.replaceChildren(...state.found.map((s) => h('span', { class: 'thumb', html: [...s].map((c) => `<i class="d d${c}"></i>`).join('') }))); lookBtn.hidden = !(state.found.length > 0 && !state.rows.some((r) => r.includes('.')) && !pattern.allFound(p, state)); if (state.found.length > lastFound && lastFound > 0) host.say([['narrator', pattern.allFound(p, state) ? T.all : T.more]], { speak: true }); lastFound = state.found.length; }
    if (o.undo) lastFound = state.found.length;
  };
  return {
    el, picker,
    render,
    refuse(o) { app.felt.play('whisp'); app.hold(300); },
    locate(step) {
      const bowlEl = (L) => bowlPieces[L]; const slot = (li, i) => slotEls[`${li}:${i}`];
      if (step.kind === 'place') { const from = bowlEl(step.letter); const to = slot(step.line, step.i); return { kind: 'drag', from: centre(from), to: centre(to), action: { line: step.line, i: step.i, letter: step.letter }, note: `flag ${step.letter} to slot ${step.i}`, look: [ropes], step: [from, to] }; }
      const from = pieceEls[`${step.line}:${step.i}`]; return { kind: 'drag', from: centre(from), to: centre(bowls), action: { line: step.line, i: step.i, lift: true }, note: 'lift the flag', look: [from], step: [from, bowls] };
    },
    async demo(loc) { await app.demoHand(loc); host.act(loc.action); },
    work: (state) => (p.useAll ? [...state.found] : undefined),
    progress: (state) => ({ placed: state.rows.join('').replace(/\./g, '').length, total: p.lines.reduce((n, l) => n + l.slots.length, 0) }),
    async celebrate(state) { const flags = [...el.querySelectorAll('.placed')]; flags.forEach((f, i) => { f.style.animationDelay = `${i * 60}ms`; f.classList.add('wave'); }); for (const a of host.scene.actors()) if (a.kind === 'u') a.rig.setMood('glad'); app.felt.play('sew', { i: 8 }); await wait(Math.min(1400, 400 + flags.length * 60)); if (!braid) { ropes.classList.add('rehung'); await wait(1300); } if (p.useAll) host.say([['narrator', T.glad]]); void state; },
    layout() {}, destroy() { picker.destroy(); },
  };
}
