// DOM rigs: a unicorn built from posable parts, and a person (DESIGN.md 6.5, 6.9).
import { approach } from '../../kit/motion.js';
import { BOX, PART_ORDER, UNICORNS, plumSpec, unicornParts } from './art/unicorn.js';
import { PERSON_BOX, personParts } from './art/people.js';
import { reducedMotion } from './ticker.js';

const PIVOT_PART = (p) => `${((p.pivot[0] / BOX.w) * 100).toFixed(2)}% ${((p.pivot[1] / BOX.h) * 100).toFixed(2)}%`;
const FEET = (500 + 56) / BOX.h; // where the hooves stand, as a fraction of the box
export const UNICORN_ASPECT = BOX.w / BOX.h;
export const PERSON_ASPECT = PERSON_BOX.w / PERSON_BOX.h;

/** What the facts say about the body: targets for the rig (degrees and pixels in box units). */
export function targetFor(facts = [], mood = null) {
  const has = (x) => facts.includes(x);
  const t = { neck: [0, 0, 0], earN: 0, earF: 0, tail: 0, leg: 0, body: [0, 0, 1], eye: 'open', tremor: [0, 0], bounce: [0, 0], swish: [0, 0], breath: 0.015, jerk: 0, lash: 0, stamp: 0, tongue: false, rumble: false };
  const trust = has('scared') ? 'scared' : has('wary') ? 'wary' : 'easy';
  if (has('cross')) { t.neck = [8, 0, 6]; t.earN = -70; t.earF = -70; t.tail = -8; t.lash = 24; t.stamp = 1; }
  else if (trust === 'scared') { t.neck = [-14, -6, -4]; t.earN = 18; t.earF = 26; t.tail = -16; t.body = [-12, 0, 1]; t.tremor = [1.4, 9]; t.eye = 'white'; t.jerk = 1; }
  else if (trust === 'wary') { t.neck = [0, 12, 2]; t.earN = 10; t.earF = -10; t.leg = -14; t.tail = 4; }
  else { t.neck = [10, 0, 6]; t.earN = 14; t.earF = -8; t.tail = 0; }
  if (has('excited')) { t.neck = [-16, 0, -4]; t.earN = 18; t.earF = 18; t.tail = 40; t.bounce = [10, 2.4]; t.eye = 'open'; t.leg = -10; }
  if (has('wet')) { t.body = [t.body[0], 4, 1]; t.tremor = [1.6, 12]; t.neck[2] += 6; }
  if (has('hungry') && !has('asleep')) { t.neck = [t.neck[0] + 8, t.neck[1], t.neck[2]]; t.rumble = true; }
  if (has('thirsty') && !has('asleep')) t.tongue = true;
  if (has('sore')) { t.leg = -12; t.neck[2] += 6; }
  if (has('warm')) { t.tremor = [0, 0]; t.earN = Math.min(t.earN, 12); }
  if (has('asleep')) { t.neck = [34, 0, 10]; t.earN = 34; t.earF = -20; t.eye = 'shut'; t.tremor = [0, 0]; t.tail = -4; t.leg = 0; t.breath = 0.022; t.body = [0, 5, 1]; t.rumble = false; t.tongue = false; t.bounce = [0, 0]; }
  if (mood === 'glad') { t.neck = [-10, 0, -2]; t.earN = 16; t.earF = 16; t.swish = [14, 1.2]; t.eye = 'open'; }
  if (mood === 'thinking') { t.neck = [6, 4, 0]; t.earN = 14; t.earF = -16; }
  if (mood === 'flinch') { t.neck = [-20, -14, -8]; t.earN = 30; t.earF = 30; t.body = [-16, 0, 1]; t.eye = 'white'; t.tail = -20; }
  if (mood === 'glance') { t.neck = [-4, 8, 0]; }
  if (mood === 'drink') { t.neck = [34, 10, 22]; t.earN = 26; t.earF = 8; t.eye = 'shut'; t.tail = 6; t.swish = [8, 0.8]; t.tremor = [0, 0]; }
  return t;
}

/**
 * A unicorn element. ticker.add(rig.tick) animates it. facts: array of fact words; mood: optional.
 */
export function createUnicornRig(spec, { facts = [], mood = null } = {}) {
  const s = typeof spec === 'string' ? UNICORNS[spec] : spec;
  const parts = unicornParts(s);
  const el = document.createElement('div');
  el.className = `uni uni-${s.id}`; el.dataset.eye = 'open';
  el.style.setProperty('--feet', FEET);
  const nodes = {};
  for (const name of PART_ORDER) {
    const p = parts[name]; if (!p) continue;
    const sv = document.createElement('div'); sv.className = `up up-${name}`;
    sv.style.transformOrigin = PIVOT_PART(p);
    sv.innerHTML = `<svg viewBox="0 0 ${BOX.w} ${BOX.h}" aria-hidden="true">${['zzz', 'drops'].includes(name) ? p.svg : `<g filter="url(#felt)">${p.svg}</g>`}</svg>`;
    nodes[name] = sv;
    if (!['earFar', 'earNear', 'tongue', 'horn'].includes(name)) el.appendChild(sv);
  }
  // the ears and tongue ride inside the head, so they follow the neck and only add their own turn
  const headSvg = nodes.neckHead.firstElementChild;
  nodes.neckHead.insertBefore(nodes.earFar, headSvg); nodes.neckHead.append(nodes.tongue, nodes.earNear, nodes.horn);
  const cur = { nr: 0, nx: 0, ny: 0, en: 0, ef: 0, tl: 0, lg: 0, bx: 0, by: 0, sc: 1 };
  let target = targetFor(facts, mood); let t = 0; let blinkAt = 3000; let shutUntil = 0; let stampAt = 2500; let stampT = 0; let flickAt = 4200;
  const flags = { still: reducedMotion() };
  const apply = () => {
    nodes.neckHead.style.transform = `translate(${cur.nx}px,${cur.ny + cur.dy}px) rotate(${cur.nr}deg)`;
    nodes.earNear.style.transform = `rotate(${cur.en}deg)`;
    nodes.earFar.style.transform = `rotate(${cur.ef}deg)`;
    nodes.tail.style.transform = `translate(${cur.bx * 0.6}px,${cur.by}px) rotate(${cur.tl}deg)`;
    nodes.legNear.style.transform = `translate(${cur.bx}px,${cur.by * 0.2}px) rotate(${cur.lg}deg)`;
    const bt = `translate(${cur.bx}px,${cur.by}px) scale(1,${cur.sc})`;
    for (const k of ['body', 'wet', 'blanket', 'mud', 'drops', 'rumble', 'wings', 'cape']) if (nodes[k]) nodes[k].style.transform = bt;
    nodes.legFar.style.transform = `translate(${cur.bx}px,${cur.by * 0.2}px)`;
    if (nodes.zzz) nodes.zzz.style.transform = `translate(${cur.nx}px,${cur.ny}px)`;
  };
  cur.dy = 0;
  const show = () => {
    if (nodes.wet) nodes.wet.style.opacity = facts.includes('wet') ? 1 : 0;
    if (nodes.drops) nodes.drops.style.opacity = facts.includes('wet') ? 1 : 0;
    if (nodes.mud) nodes.mud.style.opacity = facts.includes('muddy') ? 1 : 0;
    if (nodes.blanket) nodes.blanket.style.opacity = facts.includes('warm') ? 1 : 0;
    if (nodes.rumble) nodes.rumble.style.opacity = target.rumble ? 1 : 0;
    if (nodes.zzz) nodes.zzz.style.opacity = facts.includes('asleep') ? 1 : 0;
    if (nodes.tongue) nodes.tongue.style.opacity = target.tongue ? 1 : 0;
    el.dataset.eye = target.eye === 'open' ? (shutUntil > t ? 'shut' : 'open') : target.eye;
  };
  show();
  const rig = {
    el, parts: nodes, spec: s,
    set(f, m = null) { facts = f; mood = m; target = targetFor(facts, mood); show(); },
    setMood(m) { mood = m; target = targetFor(facts, mood); show(); },
    get facts() { return facts; },
    /** Jump straight to the target pose with no motion (a restored puzzle). */
    settle() { rig.tick(2000, true); },
    tick(dt, instant = false) {
      t += dt;
      const still = flags.still;
      const k = instant ? 1 : 1;
      const r = (c, tg, rate) => (instant ? tg : approach(c, tg, rate, dt));
      const bounce = still ? 0 : target.bounce[0] * Math.abs(Math.sin((t / 1000) * Math.PI * target.bounce[1])) * -1;
      const trem = still ? 0 : target.tremor[0] * Math.sin((t / 1000) * Math.PI * 2 * target.tremor[1]);
      const jerk = !still && target.jerk ? Math.sin(t / 130) * 9 * (Math.sin(t / 900) > 0.2 ? 1 : 0.2) : 0;
      // a slow nod of the head, and an ear that flicks every six to nine seconds
      const nod = still ? 0 : 1.4 * Math.sin((t / 1000) * Math.PI * 2 * 0.17);
      const flick = !still && t > flickAt && t < flickAt + 280 ? 20 * Math.sin(((t - flickAt) / 280) * Math.PI) : 0;
      if (t >= flickAt + 280) flickAt = t + 6000 + Math.random() * 3000;
      cur.nr = r(cur.nr, target.neck[0] + nod, 7); cur.nx = r(cur.nx, target.neck[1], 7); cur.ny = r(cur.ny, target.neck[2], 7);
      cur.en = r(cur.en, target.earN + jerk + flick, 12); cur.ef = r(cur.ef, target.earF - jerk, 12);
      const swish = still ? 0 : target.swish[0] * Math.sin((t / 1000) * Math.PI * 2 * (target.swish[1] || 0)) + target.lash * Math.sin((t / 1000) * Math.PI * 2 * 1.8);
      const sway = still ? 0 : 3 * Math.sin((t / 1000) * Math.PI * 2 * 0.3);
      cur.tl = r(cur.tl, target.tail + swish + sway, 5);
      cur.lg = r(cur.lg, target.leg, 8);
      cur.bx = r(cur.bx, target.body[0], 6); cur.by = r(cur.by, target.body[1] + bounce + trem * 0.5, 14);
      const br = target.breath * (still ? 0.5 : 1);
      cur.sc = 1 + br * Math.sin((t / 1000) * Math.PI * 2 * (facts.includes('asleep') ? 0.12 : 0.22));
      cur.dy = 0;
      // blinking and stamping
      if (!still && t > blinkAt) { blinkAt = t + 3000 + Math.random() * 3000; shutUntil = t + 140; if (target.eye === 'open') el.dataset.eye = 'shut'; }
      if (shutUntil && t > shutUntil && target.eye === 'open') { el.dataset.eye = 'open'; shutUntil = 0; }
      if (!still && target.stamp && t > stampAt) { stampAt = t + 2500; stampT = t; }
      if (stampT && t - stampT < 400) cur.lg += (t - stampT < 200 ? -14 : 0) * 1; else stampT = 0;
      void k;
      apply();
    },
    stop() {},
  };
  rig.tick(16, true);
  return rig;
}

/** A person: one svg per pose, swapped on setPose. Breath and a swaying ponytail come from CSS. */
export function createPersonRig(who, pose = 'idle') {
  const el = document.createElement('div'); el.className = `person person-${who}`;
  const render = (p) => { const { body, tail } = personParts(who, p); el.innerHTML = `<div class="pb"><svg viewBox="0 0 ${PERSON_BOX.w} ${PERSON_BOX.h}" aria-hidden="true">${tail}<g filter="url(#felt)">${body}</g></svg></div>`; el.dataset.pose = p; };
  render(pose);
  return { el, who, get pose() { return el.dataset.pose; }, setPose(p) { if (p !== el.dataset.pose) render(p); } };
}
export { PERSON_BOX };
