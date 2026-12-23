// The registry: puzzle id to its data and its rules. A puzzle module has start, apply, isSolved, next, snapshot, restore.
import { CHAPTERS } from '../lines.js';
import { ALL_IDS, APPLES, CARE, PATTERN, POUR, QUILT, SCALE, SORT } from './data.js';
import { apples } from './apples.js';
import { care } from './care.js';
import { pattern } from './pattern.js';
import { pour } from './pour.js';
import { cubbies, labelsFree } from './sort.js';
import { quilt } from './quilt.js';
import { level, order, weigh } from './scale.js';

const cubbiesFree = { ...labelsFree, apply: (p, st, a) => (a.tag ? labelsFree.applyTag(p, st, a) : labelsFree.applyItem(p, st, a)) };
const rules = { care, bunting: pattern, braid: pattern, 'scale-level': level, 'scale-order': order, 'scale-weigh': weigh, cubbies, 'cubbies-free': cubbiesFree, quilt, pour, apples };
const all = [...CARE, ...PATTERN, ...SCALE, ...SORT, ...QUILT, ...POUR, APPLES];
export const PUZZLES_BY_ID = Object.fromEntries(all.map((p) => [p.id, p]));
export const PUZZLE_IDS = ALL_IDS;
export const rulesFor = (p) => rules[p.type];
export const puzzleOf = (id) => PUZZLES_BY_ID[id] || null;
/** Puzzle ids by day, in story order: { 1: [...], ... 6: [...] }. */
export const byDay = () => Object.fromEntries(CHAPTERS.map((c) => [c.id, [...c.jobs]]));
export { ALL_IDS };
