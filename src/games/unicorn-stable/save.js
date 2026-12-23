// The save (DESIGN.md 8). The version is never trusted: every field is read on its own and sanitised, and nothing throws.
import { CHAPTERS } from './lines.js';
import { ALL_IDS, puzzleOf, rulesFor } from './puzzles/index.js';
import { STARTER, copyLook, decodeLook, encodeLook, sameLook } from './wardrobe-data.js';

export const STORAGE_KEY = 'sparkle-games:unicorn-stable';
export const OUTFITS_MAX = 12; export const FREE_MAX = 12; export const PATCH_ITEMS_MAX = 60; export const PATCH_POINTS_MAX = 600;
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const bool = (v, d) => (typeof v === 'boolean' ? v : d);
const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
const num = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
export const SCREENS = ['cards', 'choice', 'jobs', 'puzzle', 'rest', 'quilt', 'sewing'];
export const SHAPES = ['heart', 'star', 'moon', 'flower', 'leaf', 'drop'];
export const BACKS = ['R', 'T', 'L', 'M', 'C'];
const OPTION_IDS = new Set(CHAPTERS.flatMap((c) => (c.choice ? [...c.choice.options.map((o) => o.id), c.choice.mend?.id].filter(Boolean) : [])));

export function emptySave() {
  return {
    v: 2, settings: { voice: true, sound: true },
    story: { day: 1, started: false, done: {}, choices: {}, mended: {}, words: {}, where: null, finished: false, thread: null },
    puzzle: null, work: {}, quilt: { free: [], draft: null }, wardrobe: { look: copyLook(STARTER), outfits: [] },
  };
}

function cleanWork(id, w) {
  const p = puzzleOf(id); if (!p || w === undefined || w === null) return undefined;
  if (id === 'p4-ways') return Array.isArray(w) ? w.filter((s) => p.solutions.includes(s)).slice(0, 3) : undefined;
  if (id === 's2-order') return Array.isArray(w) && w.length === 4 && [...w].sort().join() === '0,1,2,3' ? w : undefined;
  if (id === 't3-make-labels') return isRec(w) && ['whose', 'kind', 'trim'].includes(w.rowAttr) && ['whose', 'kind', 'trim'].includes(w.colAttr) && w.rowAttr !== w.colAttr ? { rowAttr: w.rowAttr, colAttr: w.colAttr } : undefined;
  if (id === 'q3-fold-or-turn') return isRec(w) && (w.which === 'mirror' || w.which === 'halfTurn') && Array.isArray(w.grid) && w.grid.length === 4 && w.grid.every((r) => Array.isArray(r) && r.length === 4 && r.every((c) => typeof c === 'string' && /^[RTML]{4}$/.test(c))) ? { which: w.which, grid: w.grid } : undefined;
  if (id === 'c3-two') return Array.isArray(w) ? w.filter((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string').slice(0, 20).map((x) => [x[0].slice(0, 12), x[1].slice(0, 12)]) : undefined;
  if (id === 'r2-heavy-apple') return Number.isInteger(w) && w >= 0 && w < 9 ? w : undefined;
  return undefined;
}

function cleanPatch(raw) {
  if (!isRec(raw) || !BACKS.includes(raw.bg)) return null;
  let budget = PATCH_POINTS_MAX; const items = [];
  for (const it of Array.isArray(raw.items) ? raw.items : []) {
    if (items.length >= PATCH_ITEMS_MAX || !isRec(it)) continue;
    const c = typeof it.c === 'string' && /^[#\w]{1,9}$/.test(it.c) ? it.c : 'M';
    if (it.t === 'felt' && SHAPES.includes(it.shape)) items.push({ t: 'felt', shape: it.shape, x: num(it.x, 0, 1, 0.5), y: num(it.y, 0, 1, 0.5), s: num(it.s, 0.5, 3, 1), r: num(it.r, 0, 360, 0), c });
    else if ((it.t === 'button' || it.t === 'sequin') && true) items.push({ t: it.t, x: num(it.x, 0, 1, 0.5), y: num(it.y, 0, 1, 0.5), s: num(it.s, 0.5, 3, 1), c, h: it.h === 4 ? 4 : 2 });
    else if (it.t === 'thread' && Array.isArray(it.pts)) {
      const pts = []; for (const q of it.pts) { if (budget <= 0) break; if (Array.isArray(q) && q.length === 2) { pts.push([num(q[0], 0, 1, 0), num(q[1], 0, 1, 0)]); budget--; } }
      if (pts.length > 1) items.push({ t: 'thread', pts, c });
    }
  }
  return { bg: raw.bg, items };
}

function migrateV1(raw) {
  const s = emptySave();
  s.wardrobe.look = decodeLook(raw.look);
  const outfits = [];
  for (const o of Array.isArray(raw.album) ? raw.album : []) { if (!isRec(o) || outfits.length >= OUTFITS_MAX) continue; const l = decodeLook(o); if (!outfits.some((x) => sameLook(x, l))) outfits.push(l); }
  s.wardrobe.outfits = outfits;
  return s;
}

/** Total: never throws, always returns a complete v2 object. */
export function sanitizeSave(raw) {
  if (!isRec(raw)) return emptySave();
  if (raw.v === 1 || (!isRec(raw.story) && (raw.look || raw.album))) return migrateV1(raw);
  const s = emptySave();
  if (isRec(raw.settings)) s.settings = { voice: bool(raw.settings.voice, true), sound: bool(raw.settings.sound, true) };
  const st = isRec(raw.story) ? raw.story : {};
  s.story.day = int(st.day, 1, 6, 1); s.story.started = bool(st.started, false); s.story.finished = bool(st.finished, false);
  s.story.thread = ['R', 'T', 'M'].includes(st.thread) ? st.thread : null;
  if (isRec(st.done)) for (const [id, n] of Object.entries(st.done)) if (ALL_IDS.includes(id) && Number.isInteger(n) && n >= 1) s.story.done[id] = Math.min(99, n);
  for (const key of ['mended', 'words']) if (isRec(st[key])) for (const [d, v] of Object.entries(st[key])) if (/^[1-6]$/.test(d) && v === true) s.story[key][d] = true;
  if (isRec(st.choices)) for (const [d, v] of Object.entries(st.choices)) if (/^[1-5]$/.test(d) && typeof v === 'string' && OPTION_IDS.has(v) && CHAPTERS[d - 1].choice.options.some((o) => o.id === v)) s.story.choices[d] = v;
  if (isRec(st.where) && SCREENS.includes(st.where.screen)) s.story.where = { screen: st.where.screen, day: int(st.where.day, 1, 6, s.story.day), card: int(st.where.card, 0, 9, 0) };
  if (isRec(raw.puzzle) && typeof raw.puzzle.id === 'string' && ALL_IDS.includes(raw.puzzle.id)) {
    const p = puzzleOf(raw.puzzle.id); let snap = null;
    try { snap = rulesFor(p).restore(p, raw.puzzle.snap); } catch { snap = null; }
    s.puzzle = { id: raw.puzzle.id, snap };
  }
  if (isRec(raw.work)) for (const [id, w] of Object.entries(raw.work)) { const c = ALL_IDS.includes(id) ? cleanWork(id, w) : undefined; if (c !== undefined) s.work[id] = c; }
  if (isRec(raw.quilt) && raw.quilt.draft) s.quilt.draft = cleanPatch(raw.quilt.draft);
  if (isRec(raw.quilt) && Array.isArray(raw.quilt.free)) for (const p of raw.quilt.free) { const c = s.quilt.free.length < FREE_MAX ? cleanPatch(p) : null; if (c) s.quilt.free.push(c); }
  if (isRec(raw.wardrobe)) {
    s.wardrobe.look = decodeLook(raw.wardrobe.look);
    for (const o of Array.isArray(raw.wardrobe.outfits) ? raw.wardrobe.outfits : []) { if (!isRec(o) || s.wardrobe.outfits.length >= OUTFITS_MAX) continue; const l = decodeLook(o); if (!s.wardrobe.outfits.some((x) => sameLook(x, l))) s.wardrobe.outfits.push(l); }
  }
  return s;
}

export const encodeSave = (s) => ({ ...s, wardrobe: { look: encodeLook(s.wardrobe.look), outfits: s.wardrobe.outfits.map(encodeLook) } });
/** Does she have a story to continue? */
export const hasStory = (s) => s.story.started || Object.keys(s.story.done).length > 0 || s.puzzle !== null;
/** How many days are finished (a day is finished when all its jobs are done once). */
export const daysFinished = (s) => { let n = 0; for (const c of CHAPTERS) { if (c.jobs.every((id) => s.story.done[id])) n++; else break; } return n; };

const safeStorage = () => { try { return globalThis.localStorage; } catch { return null; } };
export function readStorage(storage) { try { return sanitizeSave(JSON.parse(storage.getItem(STORAGE_KEY) || 'null')); } catch { return emptySave(); } }

/** The store keeps the live save in memory; if storage throws, the game still plays. */
export function createStore(storage = safeStorage(), { delay = 250, schedule = (fn, ms) => setTimeout(fn, ms), cancel = (t) => clearTimeout(t) } = {}) {
  let state = readStorage(storage); let timer = null; let broken = false;
  const write = () => { timer = null; if (broken || !storage) return; try { storage.setItem(STORAGE_KEY, JSON.stringify(encodeSave(state))); } catch { broken = true; } };
  const api = {
    get: () => state,
    /** fn(draft) edits the state in place; { now: true } writes at once (a solved puzzle, a choice, a kept creation). */
    update(fn, { now = false } = {}) { fn(state); if (now) { if (timer) cancel(timer); write(); } else if (!timer) timer = schedule(write, delay); },
    flush() { if (timer) { cancel(timer); } write(); },
    /** New game: story, puzzle and work start again; settings, the sewing room and free squares stay. */
    reset() { const keep = state; state = emptySave(); state.settings = keep.settings; state.wardrobe = keep.wardrobe; state.quilt.free = keep.quilt.free; state.quilt.draft = keep.quilt.draft; api.flush(); },
    get broken() { return broken; },
  };
  if (globalThis.addEventListener) {
    globalThis.addEventListener('pagehide', api.flush);
    globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden) api.flush(); });
  }
  return api;
}
