// Pails: a pail is a measure; nothing may be spilled (DESIGN.md 4.1).
import { bindPick } from '../input/pick.js';
import { pail } from '../art/props.js';
import { C } from '../art/palette.js';
import { PUZZLES } from '../lines.js';
import { h, wait } from '../ui.js';
import { icon } from '../art/icons.js';
import { centre, piece, target } from './kit.js';

export function createPourView(host) {
  const { app, p } = host; const T = PUZZLES[p.id]; const n = p.caps.length;
  const el = h('div', { class: `board pour n${n}` });
  const row = h('div', { class: 'pails' });
  const well = p.well ? target('well', 'well', { 'data-btn': 'well', 'aria-label': 'The well: fill', html: `<span class="wic">${icon('drop', { color: '#FFF8EA' })}</span><span class="wl">Well</span>` }) : null;
  const flowers = p.well ? target('flowers', 'flowers', { 'data-btn': 'flowers', 'aria-label': 'The flower bed: empty', html: `<span class="wic">${icon('flower', { color: '#FFF8EA' })}</span><span class="wl">Flowers</span>` }) : null;
  const trough = h('div', { class: 'trough', 'aria-hidden': 'true' }, h('i', { class: 'water' }), h('i', { class: 'tleg l' }), h('i', { class: 'tleg r' }));
  el.append(trough, row); if (well) el.append(well, flowers);
  host.scene.clearActors();
  // the animals stand on the grass with all four legs, facing the trough that stands between them; the pails sit on a plank below
  host.scene.person({ who: 'audrey', pose: 'carry', pos: { l: [13, 97, 31], p: [15, 96, 22] } });
  const three = p.caps.length === 3;
  const th = host.scene.unicorn({ id: 'thimble', facts: ['easy'], pos: { l: three ? [64, 68, 38] : [60, 68, 40], p: three ? [70, 62, 25] : [68, 62, 28] }, flip: true });
  const mp = three ? host.scene.unicorn({ id: 'maple', facts: ['sore'], pos: { l: [36, 68, 38], p: [32, 62, 25] }, flip: false }) : null;
  el.classList.add(three ? 'two-drink' : 'one-drink');
  th.rig.setMood('thinking'); mp?.rig.setMood('thinking');
  const pails = {}; const names = p.caps.length === 3 ? ['barrel', 'five', 'three'] : ['five', 'three'];
  const COL = [C.teal, { base: '#2B7E8F', deep: '#14505C' }, C.lilac];
  const levels = [];
  p.caps.forEach((cap, i) => {
    const pa = pail(cap, { color: p.caps.length === 3 ? (i === 0 ? { base: '#8A5A3A', deep: '#4A2E1A' } : COL[i]) : COL[i] }); const sizeCls = `cap${cap}`;
    const wrap = target(`p:${i}`, `pailw ${sizeCls}`);
    const pe = piece(`p:${i}`, pa.svg, 'pail', { label: `${cap} cup pail`, btn: `pailp:${i}` }); pe.style.setProperty('--hh', pa.hh);
    const water = h('i', { class: 'level' }); water.style.bottom = `${(12 / pa.H) * 100}%`; pe.append(water, h('span', { class: 'cap' }, `${cap}`)); levels.push(water);
    wrap.append(pe); pails[i] = { wrap, pe, water, cap, hh: pa.hh, H: pa.H }; row.append(wrap);
  });
  const targetsFor = (pid) => { const i = +pid.slice(2); const out = []; for (let j = 0; j < n; j++) if (j !== i) out.push(pails[j].wrap); if (well) { out.push(well, flowers); } return out; };
  const picker = bindPick(host.el, {
    targets: targetsFor, pieceEl: (pid) => pails[+pid.slice(2)].pe,
    drop(pid, tid) { const i = +pid.slice(2); const move = tid === 'well' ? ['fill', i] : tid === 'flowers' ? ['empty', i] : ['pour', i, +tid.slice(2)]; host.act({ move }); },
  });
  const setLevels = (amounts) => amounts.forEach((a, i) => { const { water, cap, hh, H } = pails[i]; const full = (hh - 18) / H; water.style.height = `${(a / cap) * full * 100}%`; water.dataset.amount = a; });
  const render = (state, o = {}) => {
    if (o.result && o.action?.move && !o.instant) {
      const [kind, i, j] = o.action.move; const src = pails[i].pe; app.felt.play(kind === 'pour' ? 'pour' : 'drip'); app.hold(1100);
      if (kind === 'pour') { const tgt = pails[j].wrap.getBoundingClientRect(); const s = src.getBoundingClientRect(); const dir = tgt.left > s.left ? 1 : -1; src.style.transition = 'transform 300ms'; src.style.transform = `rotate(${40 * dir}deg)`; setTimeout(() => { src.style.transform = ''; }, 800); }
    }
    setLevels(state.amounts);
  };
  return {
    el, picker, render,
    refuse() { app.felt.play('whisp'); },
    locate(step) {
      const [kind, i, j] = step.move; const from = pails[i].pe; const to = kind === 'fill' ? well : kind === 'empty' ? flowers : pails[j].wrap;
      return { kind: 'drag', from: centre(from), to: centre(to), action: { move: step.move }, note: `${kind} ${i}${j !== undefined ? ' into ' + j : ''}`, look: [row], step: [from, to] };
    },
    async demo(loc) { await app.demoHand(loc); host.act(loc.action); },
    work: () => undefined,
    progress: (state) => ({ placed: state.moves.length, total: p.solution.length }),
    async celebrate(state) {
      const goal = p.goal; const idx = goal.anyEquals !== undefined ? [state.amounts.indexOf(goal.anyEquals)] : state.amounts.map((a, i) => (a === goal.twoEqual ? i : -1)).filter((i) => i >= 0);
      trough.classList.add('full'); for (const a of host.scene.actors()) if (a.kind === 'u') a.rig.setMood('drink'); app.felt.play('pour');
      for (const i of idx) { const src = pails[i].pe; src.style.transition = 'transform 400ms'; src.style.transform = 'translateY(-60px) rotate(40deg)'; }
      await wait(1300); for (const i of idx) pails[i].pe.style.transform = '';
      void T;
    },
    layout() {}, destroy() { picker.destroy(); },
  };
}
