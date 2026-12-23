// Every picture of the story: which place, where the camera looks, who stands where (DESIGN.md 6.7).
// Positions are [x, feetY, h] in percent for landscape (l) and portrait (p); h is the figure's visible height for people and the box height for unicorns.
import { thimblePlace } from './story.js';

const U = (id, facts, l, p, o = {}) => ({ t: 'u', id, facts, pos: { l, p }, ...o });
const P = (who, pose, l, p, o = {}) => ({ t: 'p', who, pose, pos: { l, p }, ...o });
const V = { ext: ['barn-ext', 1], int: ['barn-int', 1], ext5: ['barn-ext', 5], int5: ['barn-int', 5], paddock: ['paddock', 2], shed: ['shed', 3], tack: ['tack', 4], meadow: ['meadow', 6] };
const S = (v, cam, actors = []) => ({ view: V[v][0], tone: V[v][1], cam, actors });

export const CARD_SCENES = {
  'c1-roof': S('ext', { x: -0.06, y: -0.1, z: 1.3 }, [P('audrey', 'think', [30, 100, 38], [32, 96, 28])]),
  'c1-door': S('ext', { x: 0, y: 0.04, z: 1.45 }, [P('mommy', 'lantern', [44, 98, 66], [44, 90, 52]), P('audrey', 'idle', [64, 98, 44], [66, 92, 36])]),
  'c1-foal': S('int', { x: 0.04, y: 0, z: 1.1 }, [U('thimble', ['scared', 'wet'], [76, 84, 46], [66, 70, 36], { flip: true }), P('mommy', 'tell', [26, 94, 48], [24, 86, 40]), P('audrey', 'idle', [44, 96, 34], [48, 88, 28])]),
  'c1-tag': S('int', { x: 0.08, y: 0.04, z: 1.35 }, [U('thimble', ['scared'], [62, 116, 92], [58, 108, 68], { flip: true })]),
  'c1-mia': S('ext', { x: 0, y: 0.04, z: 1.3 }, [P('mia', 'wave', [32, 94, 38], [30, 90, 30]), U('clover', ['excited'], [66, 90, 52], [66, 80, 38], { flip: true })]),
  'c1-corner': S('int', { x: 0, y: 0, z: 1 }, [U('thimble', ['scared'], [84, 80, 26], [72, 66, 20], { flip: true }), P('audrey', 'idle', [26, 94, 30], [30, 88, 26])]),
  'c2-mist': S('paddock', { x: 0, y: 0, z: 1.1 }, [U('clover', ['excited'], [70, 90, 50], [66, 80, 38], { flip: true }), P('audrey', 'idle', [30, 94, 34], [30, 90, 26])]),
  'c2-door': S('paddock', { x: -0.1, y: 0, z: 1.5 }, [U('thimble', ['wary'], [26, 90, 60], [30, 78, 44])]),
  'c2-mia': S('paddock', { x: 0, y: 0, z: 1.1 }, [P('audrey', 'idle', [28, 92, 30], [30, 90, 26]), P('mia', 'hold', [52, 90, 34], [54, 86, 28]), U('clover', ['excited'], [76, 90, 50], [72, 82, 38], { flip: true })]),
  'c2-fence': S('paddock', { x: 0, y: 0, z: 1.15 }, [P('audrey', 'reach', [42, 94, 36], [46, 90, 30])]),
  'c2-tumble': S('paddock', { x: 0, y: 0, z: 1.1 }, [U('clover', ['excited'], [52, 86, 56], [52, 80, 42]), P('mia', 'glad', [80, 92, 34], [78, 86, 28]), P('audrey', 'idle', [22, 94, 28], [24, 90, 24])]),
  'c3-sun': S('shed', { x: -0.04, y: 0, z: 1.1 }, [U('biscuit', ['hungry'], [66, 92, 54], [62, 84, 40], { flip: true }), P('audrey', 'idle', [30, 94, 34], [30, 90, 26])]),
  'c3-hugh': S('shed', { x: 0, y: 0, z: 1.1 }, [P('hugh', 'wave', [30, 92, 36], [32, 88, 30]), U('biscuit', ['hungry'], [64, 90, 58], [62, 84, 44], { flip: true })]),
  'c3-bin': S('shed', { x: 0.03, y: 0, z: 1.15 }, [P('mommy', 'hold', [28, 94, 46], [28, 90, 38]), U('biscuit', ['hungry'], [60, 90, 56], [58, 84, 42], { flip: true }), U('thimble', ['wary'], [90, 90, 30], [84, 80, 22], { flip: true })]),
  'c3-scale': S('shed', { x: 0.05, y: 0.05, z: 1.4 }, [P('audrey', 'reach', [38, 100, 50], [44, 96, 40])]),
  'c3-begs': S('shed', { x: 0, y: 0, z: 1.2 }, [U('biscuit', ['hungry'], [60, 114, 90], [56, 106, 68], { flip: true })]),
  'c4-light': S('tack', { x: 0.03, y: 0, z: 1.1 }, [U('maple', ['sore'], [66, 92, 54], [62, 84, 40], { flip: true }), P('audrey', 'think', [30, 94, 34], [30, 90, 26])]),
  'c4-maple': S('tack', { x: 0, y: 0, z: 1.1 }, [P('daddy', 'point', [30, 94, 46], [30, 90, 38]), U('maple', ['cross', 'sore'], [66, 92, 58], [62, 84, 44], { flip: true })]),
  'c4-ears': S('tack', { x: 0.05, y: 0, z: 1.3 }, [U('maple', ['cross', 'sore'], [58, 104, 80], [54, 100, 62], { flip: true })]),
  'c4-hooks': S('tack', { x: -0.04, y: 0, z: 1.2 }, [P('daddy', 'point', [44, 96, 52], [46, 92, 42])]),
  'c4-gate': S('tack', { x: 0.05, y: 0, z: 1.2 }, [P('mommy', 'hips', [38, 100, 58], [40, 94, 46])]),
  'c5-dark': S('ext5', { x: 0, y: -0.04, z: 1.15 }, [P('daddy', 'lantern', [34, 100, 52], [36, 94, 40])]),
  'c5-lantern': S('int5', { x: 0, y: 0, z: 1.1 }, [P('daddy', 'lantern', [38, 94, 48], [40, 90, 38])]),
  'c5-maple': S('int5', { x: 0, y: 0, z: 1.05 }, [U('maple', ['sore'], [64, 90, 56], [58, 82, 42], { flip: true }), U('thimble', ['scared'], [84, 90, 40], [78, 80, 30], { flip: true }), P('mommy', 'tell', [20, 94, 42], [22, 90, 34])]),
  'c5-quilt': S('int5', { x: 0.04, y: 0, z: 1.2 }, [P('audrey', 'think', [40, 96, 40], [42, 92, 32])]),
  'c5-flash': S('int5', { x: 0, y: 0, z: 1.1 }, [P('audrey', 'stroke', [40, 96, 36], [38, 90, 30]), U('thimble', ['scared'], [66, 92, 52], [62, 84, 40], { flip: true })]),
  'c6-meadow': S('meadow', { x: 0, y: 0, z: 1.1 }, [U('thimble', ['easy'], [62, 92, 46], [60, 84, 34], { flip: true }), P('audrey', 'glad', [30, 96, 36], [30, 90, 28])]),
  'c6-pump': S('meadow', { x: 0.05, y: 0, z: 1.2 }, [P('mommy', 'carry', [76, 92, 44], [66, 88, 36])]),
  'c6-friends': S('meadow', { x: -0.03, y: 0, z: 1.15 }, [P('daddy', 'point', [24, 94, 46], [26, 90, 38]), ...['olivia', 'bella', 'luke', 'tristan', 'mia', 'hugh'].map((w, i) => P(w, 'wave', [44 + i * 8, 76, 15], [40 + i * 9, 72, 11]))]),
  'c6-pails': S('meadow', { x: 0, y: 0.04, z: 1.3 }, [P('audrey', 'carry', [34, 98, 46], [40, 94, 36])]),
};

/** The day's place and where Thimble is on the job board, with how many jobs are done. */
export function boardScene(day, done) {
  const { x, trust } = thimblePlace(day, done);
  const th = (l, p, o = {}) => U('thimble', [trust], l, p, { flip: true, ...o });
  switch (day) {
    case 1: return S('int', { x: 0, y: 0, z: 1 }, [th([x, 82, 34], [Math.min(x, 74), 78, 24]), P('audrey', 'idle', [24, 94, 30], [28, 90, 24])]);
    case 2: return S('paddock', { x: 0, y: 0, z: 1 }, [th([x, 86, 34], [Math.max(x, 30), 80, 24]), P('audrey', 'idle', [34, 94, 30], [40, 92, 24])]);
    case 3: return S('shed', { x: 0, y: 0, z: 1 }, [th([x, 90, 30], [Math.min(x, 82), 80, 22]), U('biscuit', [], [64, 90, 42], [58, 80, 30], { flip: true }), P('audrey', 'idle', [26, 94, 30], [28, 90, 24])]);
    case 4: return S('tack', { x: 0, y: 0, z: 1 }, [th([x, 92, 30], [Math.min(x, 82), 80, 22]), U('maple', ['sore'], [68, 92, 46], [56, 80, 32], { flip: true }), P('audrey', 'idle', [26, 94, 30], [28, 90, 24])]);
    case 5: return S('int5', { x: 0, y: 0, z: 1 }, [th([x, 90, 34], [Math.min(x, 70), 80, 24]), U('maple', ['sore'], [84, 90, 40], [80, 80, 28], { flip: true }), P('audrey', 'idle', [26, 94, 30], [28, 90, 24])]);
    default: return S('meadow', { x: 0, y: 0, z: 1 }, [th([x, 88, 34], [Math.min(x, 70), 80, 24]), P('audrey', 'idle', [22, 94, 30], [26, 92, 24])]);
  }
}
/** The place a day ends in, for the closing lines. */
export const endScene = (day) => boardScene(day, 3);
/** The same place with the animals and people larger, standing lower middle, for the resting scene. */
export function restScene(day) {
  const d = boardScene(day, 3);
  // the squares hang along the top, so the figures stand low and no taller than a third of the screen
  const big = (pos, k) => (pos ? [pos[0], 73, Math.min(34, pos[2] * k)] : pos);
  return { ...d, actors: d.actors.map((a) => ({ ...a, pos: { l: big(a.pos.l, 1.0), p: a.pos.p ? [a.pos.p[0], 77, Math.min(26, a.pos.p[2] * 1.0)] : a.pos.p } })) };
}

/** Put a scene description onto a live scene. */
export function applyScene(scene, def) {
  scene.camera(def.cam || {}, 0);
  // in portrait the floor of every place begins at about 76%: nobody stands higher up the wall
  const grounded = (a) => (!a.free && a.pos && a.pos.p && a.pos.p[1] < 76 ? { ...a, pos: { ...a.pos, p: [a.pos.p[0], 76, a.pos.p[2]] } } : a);
  for (const a of (def.actors || []).map(grounded)) { if (a.t === 'u') scene.unicorn(a); else scene.person(a); }
  return scene;
}
export const VIEW_OF_DAY = { 1: V.int, 2: V.paddock, 3: V.shed, 4: V.tack, 5: V.int5, 6: V.meadow };

/**
 * Pages with a caption along the bottom: whoever would stand behind the caption stands just above it instead
 * (close-ups that are meant to run off the edge are left alone).
 */
export function aboveCaption(def) {
  const lift = (pos, cap, k) => (pos && pos[1] > cap && pos[1] <= 100 ? [pos[0], cap, pos[2] * k] : pos);
  return { ...def, actors: (def.actors || []).map((a) => ({ ...a, pos: { l: lift(a.pos.l, 84, 0.93), p: lift(a.pos.p, 82, 0.93) } })) };
}

/**
 * On the boards (cubbies and the quilt) the board fills the middle and the top, so the people and animals stand in a band along the floor
 * below it, Audrey first, the animals beside her, nobody under a board and nobody under the tray.
 */
export function boardLayout(def, type) {
  // the care tray takes the bottom of the screen: everyone stands on the floor above it
  if (type === 'care') return { ...def, actors: def.actors.map((a) => ({ ...a, pos: { l: a.pos.l && [a.pos.l[0], Math.min(a.pos.l[1], 80), a.pos.l[2]], p: a.pos.p && [a.pos.p[0], Math.min(a.pos.p[1], 66), a.pos.p[2]], free: true } })) };
  // bunting and braids hang over the middle and the bowls sit below it: Audrey on the left, the animal on the right
  if (type === 'bunting' || type === 'braid') { let seen = false; return { ...def, actors: def.actors.map((a) => (a.t === 'p' ? { ...a, pos: { l: [17, 95, 32], p: [20, 90, 24] } } : seen ? { ...a, pos: { l: [86, 94, 30], p: [80, 86, 24] } } : (seen = true, { ...a, pos: { l: [84, 94, 36], p: [78, 88, 27] } }))) }; }
  // the balances: the sacks and the scale take the middle, so Audrey stands at the left and the animals in a band at the right
  if (type === 'scale-level' || type === 'scale-order' || type === 'scale-weigh') {
    let ui = 0;
    return { ...def, actors: [...def.actors].sort((a, b) => (b.id === 'biscuit') - (a.id === 'biscuit')).filter((a) => a.t === 'p' || type !== 'scale-weigh').map((a) => {
      if (a.t === 'p') return { ...a, pos: { l: [12, 97, 32], p: [11, 98, 21] } };
      const k = Math.min(ui++, 1);
      return { ...a, pos: { l: k ? [74, 97, 21] : [87, 97, 33], p: k ? null : [88, 97, 15] } };
    }) };
  }
  if (type !== 'cubbies' && type !== 'cubbies-free' && type !== 'quilt') return def;
  const us = def.actors.filter((a) => a.t === 'u'); const free = type === 'cubbies-free'; const slots = { l: free ? [[30, 96, 30], [46, 96, 32]] : [[37, 96, 33], [54, 96, 35]], p: [[46, 79, 21], [76, 79, 22]] };
  let ui = 0;
  return { ...def, actors: def.actors.map((a) => {
    // the free-labels board has two trays to hold in portrait, so nobody stands there; the barn is still behind it
    const pp = type === 'cubbies-free' ? null : undefined;
    if (a.t === 'p') return { ...a, pose: 'idle', pos: { l: [free ? 13 : 20, 96, 29], p: pp === null ? null : [15, 80, 20] } };
    const k = Math.min(ui++, 1); void us;
    return { ...a, pos: { l: slots.l[k], p: pp === null ? null : slots.p[k] } };
  }) };
}
