// The tack room cubbies: whose it is and what it is (DESIGN.md 4.1).
import { bindPick } from '../input/pick.js';
import { cubbyItem, labelTag } from '../art/props.js';
import { PUZZLES, UI } from '../lines.js';
import { cubbies, labelsFree } from '../puzzles/sort.js';
import { fbtn, h, wait } from '../ui.js';
import { centre, piece, target } from './kit.js';

export function createSortView(host) {
  const { app, p } = host; const T = PUZZLES[p.id]; const free = p.type === 'cubbies-free';
  const R = free ? 3 : p.rows.values.length; const C = free ? 3 : p.cols.values.length;
  const el = h('div', { class: `board cubbies${free ? ' free' : ''}` }); el.style.setProperty('--cols', C); el.style.setProperty('--rows', R);
  const wall = h('div', { class: 'cwall' }); const rail = target('rail', 'rail'); const tray = free ? target('tray', 'tagtray') : null;
  el.append(wall, rail); if (tray) el.append(tray);
  const pieces = {}; let cells = {}; let heads = {};
  const lookBtn = fbtn({ name: 'lookagain', label: UI.puzzle.lookAgain, ic: 'back', tone: 'teal', size: 'sec', cls: 'b-look', onPress: () => { app.felt.play('button'); host.set(labelsFree.start(p), { keep: false }); lookBtn.hidden = true; host.say([['narrator', T.more]]); } }); lookBtn.hidden = true; el.append(lookBtn);
  const itemArt = (it) => cubbyItem(it.kind, it.whose, free ? it.trim : null);
  const targetsFor = (pid) => {
    if (pid.startsWith('t:')) return [...Object.values(heads).filter((x) => x.dataset.free === '1'), tray];
    const out = [rail]; for (const [k, c] of Object.entries(cells)) { const [r, cc] = k.split(':').map(Number); if (!c.querySelector('.piece') && (!free || labelsFree.cellReady(host.state, r, cc))) out.push(c); } return out;
  };
  const picker = bindPick(host.el, {
    targets: targetsFor, pieceEl: (pid) => pieces[pid],
    drop(pid, tid) {
      if (pid.startsWith('t:')) { const [, attr, val] = pid.split(':'); return void host.act({ tag: [attr, val], to: tid === 'tray' ? 'tray' : [tid.split(':')[1], +tid.split(':')[2]] }); }
      const id = pid.slice(2); host.act({ item: id, to: tid === 'rail' ? 'rail' : tid.slice(2).split(':').map(Number) });
    },
  });
  const header = (axis, i, state) => {
    let value; let attr;
    if (free) { const tags = axis === 'row' ? state.rowTags : state.colTags; attr = axis === 'row' ? state.rowAttr : state.colAttr; value = tags[i]; }
    else { const def = axis === 'row' ? p.rows : p.cols; attr = def.attr; value = def.values[i]; }
    const hd = target(`h:${axis}:${i}`, `hd ${axis}`, { 'data-free': free ? '1' : '0', 'data-btn': `h:${axis}:${i}` });
    heads[`${axis}:${i}`] = hd;
    if (value !== null && value !== undefined) {
      if (free) { const pe = piece(`t:${attr}:${value}`, labelTag(attr, value), 'tag placed', { label: `${attr} ${value}` }); pieces[`t:${attr}:${value}`] = pe; hd.append(pe); } else hd.append(h('div', { class: 'tagart', html: labelTag(attr, value) }));
    }
    const hidden = !free && p.hidden.some((x) => x.axis === axis && x.index === i);
    if (hidden && !cubbies.coverLifted(p, state, { axis, index: i })) hd.append(h('div', { class: 'cover', html: '<svg viewBox="0 0 100 90" aria-hidden="true"><path d="M10 14H90V80H10Z" fill="#7A2F66"/><path d="M10 14H90V80H10Z" fill="none" stroke="#FFF1DA" stroke-width="3" stroke-dasharray="9 7"/><g fill="#FFF1DA"><ellipse cx="50" cy="56" rx="14" ry="12"/><circle cx="30" cy="38" r="6"/><circle cx="44" cy="30" r="6"/><circle cx="58" cy="30" r="6"/><circle cx="72" cy="38" r="6"/></g></svg>' }));
    else if (hidden) hd.classList.add('lifted');
    return hd;
  };
  const render = (state, o = {}) => {
    wall.replaceChildren(); rail.replaceChildren(); tray?.replaceChildren(); cells = {}; heads = {}; for (const k of Object.keys(pieces)) delete pieces[k];
    wall.append(h('div', { class: 'corner' }));
    for (let c = 0; c < C; c++) wall.append(header('col', c, state));
    for (let r = 0; r < R; r++) {
      wall.append(header('row', r, state));
      for (let c = 0; c < C; c++) { const ready = !free || labelsFree.cellReady(state, r, c); const cell = target(`c:${r}:${c}`, `cell${ready ? '' : ' off'}`, { 'data-btn': `cell:${r}:${c}` }); cells[`${r}:${c}`] = cell; wall.append(cell); }
    }
    const onWall = {}; for (const [id, [r, c]] of Object.entries(state.placed)) onWall[id] = [r, c];
    for (const it of p.items) {
      const locked = !free && !!p.placed[it.id]; const pe = piece(`i:${it.id}`, itemArt(it), `item${locked ? ' locked' : ''}`, { locked, label: `${it.kind} of ${it.whose}`, btn: `i:${it.id}` }); pieces[`i:${it.id}`] = pe;
      if (onWall[it.id]) { cells[onWall[it.id].join(':')].append(pe); if (o.action?.item === it.id && o.result) pe.classList.add('settle'); } else rail.append(pe);
    }
    if (free) {
      const used = new Set([...state.rowTags.map((v) => v && `${state.rowAttr}:${v}`), ...state.colTags.map((v) => v && `${state.colAttr}:${v}`)].filter(Boolean));
      for (const attr of ['whose', 'kind', 'trim']) for (const v of p.tags[attr]) if (!used.has(`${attr}:${v}`)) { const pe = piece(`t:${attr}:${v}`, labelTag(attr, v), 'tag', { label: `${attr} ${v}`, btn: `t:${attr}:${v}` }); pieces[`t:${attr}:${v}`] = pe; tray.append(pe); }
    }
    if (o.result && o.action && o.result.result === 'done') app.felt.play('hook');
    const solvedNow = free ? labelsFree.isSolved(p, state) : cubbies.isSolved(p, state);
    if (free) lookBtn.hidden = !(solvedNow && host.solved);
  };
  const crooked = (cell) => { if (!cell) return; cell.classList.add('crooked'); setTimeout(() => cell.classList.remove('crooked'), 1000); };
  return {
    el, picker, render,
    refuse(o, action) {
      app.felt.play('whisp'); app.hold(400);
      const why = o.result.split(':')[1] || ''; const [r, c] = Array.isArray(action.to) ? action.to : [-1, -1];
      if (action.tag) { const ring = heads[`${action.to[0]}:${action.to[1]}`]; ring?.classList.add('pulse'); setTimeout(() => ring?.classList.remove('pulse'), 900); return; }
      if (r >= 0) { crooked(cells[`${r}:${c}`]); if (why.includes('col')) { heads[`col:${c}`]?.classList.add('pulse'); setTimeout(() => heads[`col:${c}`]?.classList.remove('pulse'), 1000); } if (why.includes('row')) { heads[`row:${r}`]?.classList.add('pulse'); setTimeout(() => heads[`row:${r}`]?.classList.remove('pulse'), 1000); } const cov = (heads[`row:${r}`] || {}).querySelector?.('.cover'); if (cov && why.includes('row')) { cov.classList.add('pulse'); setTimeout(() => cov.classList.remove('pulse'), 1000); } }
    },
    locate(step) {
      if (step.kind === 'item') { const from = pieces[`i:${step.item}`]; const to = step.to === 'rail' ? rail : cells[step.to.join(':')]; return { kind: 'drag', from: centre(from), to: centre(to), action: { item: step.item, to: step.to }, note: `${step.item} to cubby ${step.to}`, look: step.to === 'rail' ? [wall] : [heads[`row:${step.to[0]}`], heads[`col:${step.to[1]}`]].filter(Boolean), step: [from, to] }; }
      const [attr, val] = step.tag; const from = pieces[`t:${attr}:${val}`]; const to = step.to === 'tray' ? tray : heads[`${step.to[0]}:${step.to[1]}`];
      return { kind: 'drag', from: centre(from), to: centre(to), action: { tag: step.tag, to: step.to }, note: `label ${val}`, look: [heads[`${step.to[0]}:${step.to[1]}`], tray].filter(Boolean), step: [from, to] };
    },
    async demo(loc) { await app.demoHand(loc); host.act(loc.action); },
    work: (state) => (free ? { rowAttr: state.rowAttr, colAttr: state.colAttr } : undefined),
    progress: (state) => ({ placed: Object.keys(state.placed).length + (free ? state.rowTags.filter(Boolean).length + state.colTags.filter(Boolean).length : 0), total: p.items.length + (free ? 6 : 0) }),
    async celebrate() { const cs = [...wall.querySelectorAll('.cell')]; cs.forEach((c, i) => setTimeout(() => c.classList.add('glow'), i * 110)); for (const a of host.scene.actors()) if (a.kind === 'u') a.rig.setMood('glad'); app.felt.play('hook'); await wait(1000 + cs.length * 60); if (free) lookBtn.hidden = false; },
    layout() {}, destroy() { picker.destroy(); },
  };
}
