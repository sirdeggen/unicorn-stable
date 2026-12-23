// A scene: four quilted layers with a camera, actors, weather and light (DESIGN.md 6.6, 6.7).
import { buildView } from './art/sets.js';
import { createUnicornRig, createPersonRig } from './rig.js';
import { personMetrics } from './art/people.js';
import { createWeather } from './weather.js';
import { h } from './ui.js';

const LAYERS = ['far', 'mid', 'near', 'fore'];
const PARALLAX = { far: 0.25, mid: 0.6, near: 1, fore: 1.3 };
/** Light and weather of each view and tone: where the key light is, how strong, and what falls. */
export const LOOKS = {
  'barn-ext': { 1: { weather: 'rain', light: [0.64, 0.5, '#FFD38A', 0.4], day: 1 }, 2: { weather: 'mist', light: [0.1, 0.6, '#FFE2B8', 0.4], day: 2 }, 3: { weather: 'butterflies', light: [0.85, 0.1, '#FFF3C4', 0.3], day: 3 }, 4: { weather: 'dust', light: [0.9, 0.4, '#FFC27A', 0.4], day: 4 }, 5: { weather: 'rain', light: [0.64, 0.5, '#FFC76B', 0.35], day: 5 } },
  'barn-int': { 1: { weather: 'dust', light: [0.5, 0.3, '#FFD38A', 0.4], day: 1 }, 5: { weather: 'rain', light: [0.5, 0.3, '#FFC76B', 0.3], day: 5 } },
};
const look = (view, tone) => (LOOKS[view] && (LOOKS[view][tone] || LOOKS[view][1])) || { weather: null, light: [0.5, 0.3, '#FFD38A', 0.3], day: tone };

export function createScene(app, { view, tone = 1, camera = null, noBunting = false }) {
  const el = h('div', { class: 'scene', 'data-view': view });
  const layerEls = {}; let land = null; let cam = camera || { x: 0, y: 0, z: 1 };
  for (const k of LAYERS) { layerEls[k] = h('div', { class: `layer ${k}` }); }
  const actorsEl = h('div', { class: 'actors' });
  el.append(layerEls.far, layerEls.mid, layerEls.near, actorsEl, layerEls.fore);
  const lk = look(view, tone);
  const canvas = h('canvas', { class: 'weather', 'aria-hidden': 'true' });
  const lightEl = h('div', { class: 'light' }); const vig = h('div', { class: 'vignette' }); const grain = h('div', { class: 'grain' }); const flashEl = h('div', { class: 'flash' });
  // mist lies in the field behind the figures, not across their faces; rain and dust fall in front
  el.append(lightEl, flashEl, vig, grain);
  if (lk.weather === 'mist') el.insertBefore(canvas, actorsEl); else el.insertBefore(canvas, lightEl);
  lightEl.style.background = `radial-gradient(circle at ${lk.light[0] * 100}% ${lk.light[1] * 100}%, ${lk.light[2]}${Math.round(lk.light[3] * 255).toString(16).padStart(2, '0')} 0%, transparent 62%)`;
  const weather = lk.weather ? createWeather(canvas, lk.weather, lk.day) : null;
  if (weather) weather.onFlash = () => { flashEl.classList.add('on'); setTimeout(() => flashEl.classList.remove('on'), 300); app.felt.play('thunder'); };
  const actors = [];
  const rebuild = () => {
    const now = app.layout.land;
    if (now === land) return; land = now;
    const v = buildView(view, now, tone, { noBunting });
    for (const k of LAYERS) layerEls[k].innerHTML = `<svg viewBox="0 0 ${v.W} ${v.H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${v.layers[k]}</svg>`;
    scene.geo = v.geo;
  };
  const applyCam = (ms) => {
    for (const k of LAYERS) {
      const p = PARALLAX[k]; const z = 1 + (cam.z - 1) * (k === 'far' ? 0.5 : 1);
      layerEls[k].style.transitionDuration = ms === undefined ? '' : `${ms}ms`;
      layerEls[k].style.transform = `translate(${-cam.x * 100 * p}%, ${-cam.y * 100 * p}%) scale(${z})`;
    }
  };
  const place = (a) => {
    const pos = app.layout.land ? a.pos.l : a.pos.p; if (!pos) { a.el.hidden = true; return; } a.el.hidden = false;
    const [x, hh] = [pos[0], pos[2]]; const y = scene.feetMax && app.layout.W < 560 ? Math.min(pos[1], scene.feetMax) : pos[1]; const st = a.el.style; const fl = a.flip ? -1 : 1;
    st.left = `${x}%`; st.top = `${y}%`;
    if (a.kind === 'u') { const cap = (0.52 * app.layout.W) / (1.0667 * app.layout.H) * 100; st.height = `${Math.min(cap, a.id === 'thimble' ? hh * 0.84 : hh)}%`; st.transform = `translate(-50%,-92.7%) scaleX(${fl})`; }
    else { const m = personMetrics(a.who, a.pose); st.height = `${hh / m.vis}%`; st.transform = `translate(-50%,-${m.feet * 100}%) scaleX(${fl})`; }
  };
  const scene = {
    el, geo: null, weather, feetMax: 0,
    camera(c, ms) { cam = { x: 0, y: 0, z: 1, ...c }; applyCam(ms); },
    /** { id, facts, mood, pos: { l: [x, y, h], p: [x, y, h] }, flip, peek, shadow } placed by the hooves, h = box height in percent of the stage. */
    unicorn(o) {
      const rig = createUnicornRig(o.id, { facts: o.facts || [], mood: o.mood || null });
      const wrap = h('div', { class: `actor ua${o.peek ? ' peek' : ''}` }, h('div', { class: 'shadow' }), rig.el);
      const a = { kind: 'u', el: wrap, rig, pos: o.pos, flip: !!o.flip, id: o.id, remove() { rig.off?.(); wrap.remove(); actors.splice(actors.indexOf(a), 1); } };
      rig.off = app.ticker.add((dt) => rig.tick(dt)); actorsEl.append(wrap); actors.push(a); place(a); rig.settle(); return a;
    },
    /** { who, pose, pos, flip } where h is the visible height of the figure in percent of the stage. */
    person(o) {
      const rig = createPersonRig(o.who, o.pose || 'idle');
      const wrap = h('div', { class: 'actor pa' }, h('div', { class: 'shadow' }), rig.el);
      const a = { kind: 'p', el: wrap, rig, who: o.who, pose: o.pose || 'idle', pos: o.pos, flip: !!o.flip, setPose(p) { a.pose = p; rig.setPose(p); place(a); }, remove() { wrap.remove(); actors.splice(actors.indexOf(a), 1); } };
      actorsEl.append(wrap); actors.push(a); place(a); return a;
    },
    actors: () => actors.slice(),
    clearActors() { for (const a of actors.slice()) a.remove(); },
    layout() { rebuild(); applyCam(0); for (const a of actors) place(a); const r = el.getBoundingClientRect(); if (weather && r.width) weather.resize(r.width, r.height); },
    tick(dt) { weather?.draw(dt); },
    destroy() { scene.clearActors(); off(); },
  };
  const off = app.ticker.add((dt) => scene.tick(dt));
  rebuild(); applyCam(0);
  return scene;
}
