// Every line at most 12 words, every speaker known, every job has text. `node docs/design/lines-check.mjs`
import { UI, GROWNUPS, CHAPTERS, PUZZLES, CARE_PLEASED, CARE_NOT_YET } from '../../src/games/unicorn-stable/lines.js';
import { ALL_IDS } from '../../src/games/unicorn-stable/puzzles/data.js';
const WHO = new Set(['narrator', 'audrey', 'mommy', 'daddy', 'mia', 'hugh']);
const lines = []; const add = (where, text) => { if (typeof text === 'string' && text) lines.push([where, text]); else if (Array.isArray(text)) text.forEach((t, i) => add(`${where}[${i}]`, t)); else if (text && typeof text === 'object') for (const [k, v] of Object.entries(text)) add(`${where}.${k}`, v); };
let bad = 0; const fail = (m) => { bad += 1; console.log('FAIL', m); };
add('UI', UI); add('GROWNUPS', GROWNUPS); add('CARE_PLEASED', CARE_PLEASED); add('CARE_NOT_YET', CARE_NOT_YET);
for (const [id, p] of Object.entries(PUZZLES)) add(`puzzle.${id}`, p);
for (const ch of CHAPTERS) {
  const pair = (where, [who, text]) => { if (!WHO.has(who)) fail(`${where} unknown speaker ${who}`); add(where, text); };
  ch.cards.forEach((c, i) => c.lines.forEach((l, j) => pair(`ch${ch.id}.card${i}.${j}`, l)));
  if (ch.word) add(`ch${ch.id}.word`, ch.word[1]); if (ch.wordLine) pair(`ch${ch.id}.wordLine`, ch.wordLine);
  if (ch.choice) { pair(`ch${ch.id}.choice.ask`, ch.choice.ask); for (const o of ch.choice.options) { add(`ch${ch.id}.opt.${o.id}.label`, o.label); add(`ch${ch.id}.opt.${o.id}.say`, o.say); o.result.forEach((l, i) => pair(`ch${ch.id}.opt.${o.id}.r${i}`, l)); }
    if (ch.choice.settle) pair(`ch${ch.id}.settle`, ch.choice.settle);
    if (ch.choice.mend) { add(`ch${ch.id}.mend`, ch.choice.mend.label); add(`ch${ch.id}.mend.say`, ch.choice.mend.say); ch.choice.mend.result.forEach((l, i) => pair(`ch${ch.id}.mend.r${i}`, l)); } }
  for (const [k, ls] of Object.entries(ch.between || {})) { if (!/^[1-9]$/.test(k)) fail(`between key ${k} must be a number of jobs`); } for (const [k, ls] of Object.entries(ch.between || {})) ls.forEach((l, i) => pair(`ch${ch.id}.between.${k}.${i}`, l));
  ch.closing.forEach((l, i) => pair(`ch${ch.id}.closing.${i}`, l)); add(`ch${ch.id}.square`, ch.square); if (ch.finalStitch) add(`ch${ch.id}.final`, ch.finalStitch);
  for (const j of ch.jobs) if (!PUZZLES[j]) fail(`no text for ${j}`);
}
for (const id of ALL_IDS) if (!PUZZLES[id]) fail(`puzzle ${id} has no text`);
let longest = ['', '']; let words = 0;
for (const [where, text] of lines) { const n = text.trim().split(/\s+/).length; words += n; if (n > 12 && !where.startsWith('GROWNUPS')) fail(`${where} has ${n} words: ${text}`); if (text.length > longest[1].length && !where.startsWith('GROWNUPS')) longest = [where, text]; }
console.log(`${lines.length} lines, ${words} words. Longest spoken line (${longest[1].length} characters): ${longest[0]}: "${longest[1]}"`);
console.log(bad ? `${bad} problems` : 'OK lines');
process.exit(bad ? 1 : 0);
