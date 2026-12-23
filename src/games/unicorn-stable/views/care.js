// Care: cards onto a unicorn. Her body shows what is wrong; there is no checklist (DESIGN.md 3.2, 4.1).
import { bindPick } from '../input/pick.js';
import { CARE_CARDS, CARE_NOT_YET, CARE_PLEASED } from '../lines.js';
import { icon } from '../art/icons.js';
import { h } from '../ui.js';
import { wait } from '../ui.js';

const CARD_TONE = { hand: 'lilac', towel: 'teal', apple: 'raspberry', water: 'teal', blanket: 'marigold', hum: 'lilac', brush: 'raspberry', run: 'marigold' };

export function createCareView(host) {
  const { app, p, scene, day } = host;
  const el = h('div', { class: 'board care' });
  const tray = h('div', { class: 'tray' });
  el.append(tray);
  const ids = Object.keys(p.unicorns); const two = ids.length > 1;
  // Audrey reaches toward the animals; the unicorns are the targets
  scene.clearActors();
  scene.person({ who: 'audrey', pose: 'reach', pos: { l: [16, 82, 31], p: [15, 77, 24] } });
  const actors = {};
  // everyone stands on the floor line of the barn (74% of the picture), above the tray of cards
  const slots = two ? { thimble: { l: [44, 82, 52], p: [47, 77, 28] }, clover: { l: [82, 83, 52], p: [80, 77, 31] } } : { thimble: { l: [66, 83, 62], p: [64, 77, 38] } };
  for (const id of ids) {
    const a = scene.unicorn({ id, facts: [], pos: slots[id], flip: true }); a.el.dataset.target = `u:${id}`; a.el.classList.add('hit'); actors[id] = a;
  }
  const cardEls = {};
  for (const c of p.cards) {
    const b = h('div', { class: `ccard care-card tone-${CARD_TONE[c][0]}`, 'data-piece': `card:${c}`, 'data-btn': `card:${c}`, role: 'button', tabindex: '0', 'aria-label': CARE_CARDS[c] }, h('span', { class: 'pic', html: icon(c, { w: 3, color: '#FFF8EA' }) }), h('span', { class: 'w' }, CARE_CARDS[c]));
    cardEls[c] = b; tray.append(b);
  }
  const targetEls = () => ids.map((i) => actors[i].el);
  const picker = bindPick(host.el, {
    targets: () => targetEls(), pieceEl: (id) => cardEls[id.slice(5)],
    drop(pid, tid) { const o = host.act({ card: pid.slice(5), to: tid.slice(2) }); void o; },
  });
  // keyboard and switch control: Enter picks a card, Enter on a unicorn places it
  let held = null;
  const key = (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const t = e.target; if (t.dataset.piece) { held = t.dataset.piece; picker.machine.deselect(); e.preventDefault(); } };
  host.el.addEventListener('keydown', key);
  const apply = (state, { instant = false } = {}) => {
    for (const id of ids) { actors[id].rig.set(state.facts[id], null); if (instant) actors[id].rig.settle(); }
  };
  let first = true;
  return {
    el, picker,
    render(state, o = {}) {
      apply(state, o);
      if (o.result && o.action) {
        const { card, to } = o.action; const rig = actors[to].rig; app.felt.play(`pleased-${card}`); rig.setMood('glad'); app.hold(900);
        const pl = CARE_PLEASED[card]; const line = Array.isArray(pl) ? (state.facts[to].includes('easy') || !state.facts[to].includes('wary') ? pl[1] : pl[0]) : pl;
        host.say([['narrator', line]], { speak: false });
        setTimeout(() => rig.setMood(null), 900);
      }
      first = false; void first;
    },
    refuse(o, action, asked) {
      const rig = actors[action.to].rig; const why = o.result.split(':')[1] || o.result;
      const key = o.result === 'noeffect' ? 'noeffect' : why;
      app.felt.play('whisp'); rig.setMood(key === 'scared' || key === 'loud' || key === 'excited' ? 'flinch' : 'glance'); app.hold(800); setTimeout(() => rig.setMood(null), 800);
      if (!asked.has(key)) { asked.add(key); host.say([['narrator', CARE_NOT_YET[key] || CARE_NOT_YET.noeffect]], { speak: false }); }
    },
    locate(step) {
      const from = cardEls[step.card]; const to = actors[step.to].el;
      if (!from) return null;
      const c = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.45) }; };
      return { kind: 'drag', from: c(from), to: c(to), note: `${step.card} onto ${step.to}`, action: { card: step.card, to: step.to }, look: [actors[step.to].el], step: [from, to] };
    },
    async demo(loc) { await app.demoHand(loc); host.act(loc.action); },
    work: (state) => state.log.map((l) => [l[0], l[1]]),
    progress: (state) => ({ placed: state.log.length, total: p.solution.length }),
    celebrate: async () => { for (const id of ids) actors[id].rig.setMood(null); await wait(900); },
    layout() {}, destroy() { picker.destroy(); },
  };
}
