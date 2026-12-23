import test from 'node:test';
import assert from 'node:assert/strict';
import { CARE_NOT_YET, CARE_PLEASED, CHAPTERS, GROWNUPS, PUZZLES, UI } from '../src/games/unicorn-stable/lines.js';
import { SPEAKERS } from '../src/voice/speakers.js';
import { ALL_IDS } from '../src/games/unicorn-stable/puzzles/data.js';

const WHO = new Set(SPEAKERS);
const collect = () => {
  const lines = []; const add = (where, text) => { if (typeof text === 'string' && text) lines.push([where, text]); else if (Array.isArray(text)) text.forEach((t, i) => add(`${where}[${i}]`, t)); else if (text && typeof text === 'object') for (const [k, v] of Object.entries(text)) add(`${where}.${k}`, v); };
  const speakers = []; const pair = (where, [who, text]) => { speakers.push([where, who]); add(where, text); };
  add('UI', UI); add('GROWNUPS', GROWNUPS); add('CARE_PLEASED', CARE_PLEASED); add('CARE_NOT_YET', CARE_NOT_YET);
  for (const [id, p] of Object.entries(PUZZLES)) add(`puzzle.${id}`, p);
  for (const ch of CHAPTERS) {
    ch.cards.forEach((c, i) => c.lines.forEach((l, j) => pair(`ch${ch.id}.card${i}.${j}`, l)));
    if (ch.wordLine) pair(`ch${ch.id}.wordLine`, ch.wordLine); add(`ch${ch.id}.word`, ch.word[1]);
    if (ch.choice) { pair(`ch${ch.id}.ask`, ch.choice.ask); for (const o of ch.choice.options) { add(`ch${ch.id}.${o.id}.label`, o.label); add(`ch${ch.id}.${o.id}.say`, o.say); o.result.forEach((l, i) => pair(`ch${ch.id}.${o.id}.r${i}`, l)); } if (ch.choice.settle) pair(`ch${ch.id}.settle`, ch.choice.settle); if (ch.choice.mend) { add(`ch${ch.id}.mend`, ch.choice.mend.label); ch.choice.mend.result.forEach((l, i) => pair(`ch${ch.id}.mend.r${i}`, l)); } }
    for (const [k, ls] of Object.entries(ch.between || {})) ls.forEach((l, i) => pair(`ch${ch.id}.between.${k}.${i}`, l));
    ch.closing.forEach((l, i) => pair(`ch${ch.id}.closing.${i}`, l)); add(`ch${ch.id}.square`, ch.square);
  }
  return { lines, speakers };
};

test('lines: at most twelve words a line and every speaker is a known voice', () => {
  const { lines, speakers } = collect();
  for (const [where, who] of speakers) assert.ok(WHO.has(who), `${where} speaker ${who}`);
  for (const [where, text] of lines) if (!where.startsWith('GROWNUPS')) assert.ok(text.trim().split(/\s+/).length <= 12, `${where}: ${text}`);
  assert.ok(lines.length > 300);
});

test('lines: every job has its words; between keys are numbers of jobs within the day; choices sit within the day', () => {
  for (const id of ALL_IDS) { const t = PUZZLES[id]; assert.ok(t.name && t.ask.length && t.glad && t.hints.length === 3, id); }
  for (const ch of CHAPTERS) {
    for (const k of Object.keys(ch.between || {})) assert.ok(+k >= 1 && +k < ch.jobs.length + 1, `between ${k} in day ${ch.id}`);
    if (ch.choice) assert.ok(ch.choice.after >= 0 && ch.choice.after < ch.jobs.length);
    assert.equal(ch.cards.length, 4 + (ch.id === 1 ? 1 : 0)); assert.ok(ch.closing.length >= 2);
  }
});

test('lines: the longest spoken line is the sacks line, at most 74 characters', () => {
  const { lines } = collect(); let longest = ['', ''];
  for (const [w, t] of lines) if (!w.startsWith('GROWNUPS') && !w.startsWith('UI.confirm') && t.length > longest[1].length) longest = [w, t];
  assert.ok(longest[1].length <= 74, `${longest[0]} ${longest[1].length}`);
});
